import { useState, useEffect, useRef } from 'react';
import { db } from './firebase';
import { collection, addDoc, query, where, onSnapshot, orderBy, limit, doc, updateDoc, increment } from 'firebase/firestore';
import { COMMUNITY_GROUPS, COMMUNITY_HASHTAGS } from './padhona_features_data';

// Community screen — 3 tabs: Global Chat, Feed, Peers & Groups (free of cost).
export default function CommunityScreen({ user }) {
  const [tab, setTab] = useState('chat');
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-1">💬 Community</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">Social learning for JEE aspirants — chat, share, find peers.</p>
      </div>
      <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
        {[
          { id: 'chat', label: '🌍 Global Chat' },
          { id: 'feed', label: '📰 Feed' },
          { id: 'groups', label: '👥 Groups' },
          { id: 'peers', label: '🤝 Peers' },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${tab === t.id ? 'bg-orange-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300'}`}>
            {t.label}
          </button>
        ))}
      </div>
      {tab === 'chat' && <GlobalChat user={user} />}
      {tab === 'feed' && <Feed user={user} />}
      {tab === 'groups' && <Groups />}
      {tab === 'peers' && <Peers user={user} />}
    </div>
  );
}

function GlobalChat({ user }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    const q = query(collection(db, 'global_chat'), orderBy('time', 'asc'), limit(100));
    const unsub = onSnapshot(q, (snap) => {
      setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }, (e) => console.error('Chat error:', e));
    return () => unsub();
  }, []);

  const send = async () => {
    if (!text.trim()) return;
    try {
      await addDoc(collection(db, 'global_chat'), {
        userId: user.uid,
        name: user.displayName || user.email?.split('@')[0] || 'Student',
        avatar: (user.displayName || user.email || 'S').charAt(0).toUpperCase(),
        text: text.trim().slice(0, 500),
        time: Date.now(),
      });
      setText('');
    } catch (e) { alert('Error: ' + e.message); }
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col h-[70vh]">
      <div className="p-4 border-b border-gray-100 dark:border-slate-700 flex items-center justify-between">
        <div>
          <h3 className="font-bold text-gray-800 dark:text-white">Global Chat</h3>
          <p className="text-xs text-gray-400">One live text-only room for all JEE aspirants.</p>
        </div>
        <span className="text-xs text-green-600 flex items-center gap-1"><span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span> Live</span>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 ? (
          <div className="text-center text-gray-400 py-10">Be the first to say hi! 👋</div>
        ) : messages.map(m => (
          <div key={m.id} className={`flex gap-2 ${m.userId === user.uid ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 ${m.userId === user.uid ? 'bg-orange-500' : 'bg-gray-400 dark:bg-slate-600'}`}>{m.avatar}</div>
            <div className={`max-w-[70%] ${m.userId === user.uid ? 'items-end text-right' : ''}`}>
              <p className="text-[10px] text-gray-400 mb-0.5">{m.name} · {new Date(m.time).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</p>
              <div className={`inline-block px-3 py-2 rounded-2xl text-sm ${m.userId === user.uid ? 'bg-orange-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-200'}`}>{m.text}</div>
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <div className="p-3 border-t border-gray-100 dark:border-slate-700 flex gap-2">
        <input value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="Type a message…" className="flex-1 px-4 py-2.5 bg-gray-50 dark:bg-slate-700 dark:text-white rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500" />
        <button onClick={send} className="bg-orange-600 hover:bg-orange-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm">Send</button>
      </div>
    </div>
  );
}

function Feed({ user }) {
  const [posts, setPosts] = useState([]);
  const [text, setText] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'feed_posts'), orderBy('time', 'desc'), limit(50));
    const unsub = onSnapshot(q, (snap) => setPosts(snap.docs.map(d => ({ id: d.id, ...d.data() }))),
      (e) => console.error('Feed error:', e));
    return () => unsub();
  }, []);

  const post = async () => {
    if (!text.trim()) return;
    try {
      await addDoc(collection(db, 'feed_posts'), {
        userId: user.uid,
        name: user.displayName || user.email?.split('@')[0] || 'Student',
        avatar: (user.displayName || user.email || 'S').charAt(0).toUpperCase(),
        text: text.trim().slice(0, 1000),
        likes: 0,
        time: Date.now(),
      });
      setText('');
    } catch (e) { alert('Error: ' + e.message); }
  };

  const like = async (p) => {
    try { await updateDoc(doc(db, 'feed_posts', p.id), { likes: increment(1) }); }
    catch (e) { console.error(e); }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-gray-100 dark:border-slate-700">
        <textarea value={text} onChange={e => setText(e.target.value)} rows="3" placeholder="Ask a doubt, share notes, discuss strategy…"
          className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-700 dark:text-white rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none" />
        <div className="flex justify-between items-center mt-2">
          <div className="flex flex-wrap gap-1">
            {COMMUNITY_HASHTAGS.slice(0, 4).map(h => (
              <button key={h} onClick={() => setText(t => `${t} ${h}`)} className="text-[10px] text-orange-600 hover:underline">{h}</button>
            ))}
          </div>
          <button onClick={post} className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-xl text-sm font-bold">Post</button>
        </div>
      </div>
      {posts.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 p-10 rounded-2xl border border-gray-100 dark:border-slate-700 text-center">
          <div className="text-5xl mb-2">📰</div>
          <p className="text-gray-500 dark:text-gray-400">No posts yet. Start the conversation!</p>
        </div>
      ) : posts.map(p => (
        <div key={p.id} className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-gray-100 dark:border-slate-700">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-orange-500 text-white flex items-center justify-center font-bold text-sm">{p.avatar}</div>
            <div>
              <p className="font-semibold text-sm text-gray-800 dark:text-white">{p.name}</p>
              <p className="text-[10px] text-gray-400">{new Date(p.time).toLocaleString()}</p>
            </div>
          </div>
          <p className="text-sm text-gray-700 dark:text-gray-200 whitespace-pre-wrap">{p.text}</p>
          <div className="mt-3 flex gap-3 text-xs">
            <button onClick={() => like(p)} className="text-gray-500 hover:text-pink-500 flex items-center gap-1">❤️ {p.likes || 0}</button>
            <button className="text-gray-500 hover:text-orange-500">💬 Reply</button>
            <button className="text-gray-500 hover:text-red-500 ml-auto">⚑ Report</button>
          </div>
        </div>
      ))}
    </div>
  );
}

function Groups() {
  const [joined, setJoined] = useState(() => JSON.parse(localStorage.getItem('jee_joined_groups') || '[]'));
  const toggle = (id) => {
    const next = joined.includes(id) ? joined.filter(j => j !== id) : [...joined, id];
    setJoined(next); localStorage.setItem('jee_joined_groups', JSON.stringify(next));
  };
  return (
    <div className="grid sm:grid-cols-2 gap-4">
      {COMMUNITY_GROUPS.map(g => (
        <div key={g.id} className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-gray-100 dark:border-slate-700">
          <div className="text-3xl mb-2">{g.emoji}</div>
          <h4 className="font-bold text-gray-800 dark:text-white">{g.name}</h4>
          <p className="text-xs text-gray-400 mb-2">{g.members.toLocaleString()} members</p>
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">{g.desc}</p>
          <button onClick={() => toggle(g.id)}
            className={`w-full py-2 rounded-xl text-sm font-bold transition-colors ${joined.includes(g.id) ? 'bg-green-100 dark:bg-green-900/30 text-green-600' : 'bg-orange-600 text-white hover:bg-orange-700'}`}>
            {joined.includes(g.id) ? '✓ Joined' : 'Join Group'}
          </button>
        </div>
      ))}
    </div>
  );
}

function Peers({ user }) {
  const [peers, setPeers] = useState([]);
  const [filter, setFilter] = useState('');
  useEffect(() => {
    const q = query(collection(db, 'leaderboard'), limit(20));
    const unsub = onSnapshot(q, (snap) => setPeers(snap.docs.map(d => ({ id: d.id, ...d.data() }))),
      (e) => console.error('Peers error:', e));
    return () => unsub();
  }, []);
  const filtered = peers.filter(p => p.id !== user.uid && (p.name || '').toLowerCase().includes(filter.toLowerCase()));
  return (
    <div>
      <input value={filter} onChange={e => setFilter(e.target.value)} placeholder="🔍 Search peers by name…"
        className="w-full mb-4 px-4 py-2.5 bg-gray-50 dark:bg-slate-700 dark:text-white rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500" />
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 p-10 rounded-2xl text-center border border-gray-100 dark:border-slate-700">
          <div className="text-5xl mb-2">🤝</div>
          <p className="text-gray-500 dark:text-gray-400">No peers found yet. Invite friends to join!</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {filtered.map(p => (
            <div key={p.id} className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-gray-100 dark:border-slate-700 flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-orange-500 text-white flex items-center justify-center font-bold">{p.avatar || 'S'}</div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-gray-800 dark:text-white truncate">{p.name}</p>
                <p className="text-xs text-gray-400">🏆 {p.points || 0} pts · {p.tests || 0} tests</p>
              </div>
              <button className="text-xs bg-orange-600 hover:bg-orange-700 text-white px-3 py-1.5 rounded-lg font-bold">Connect</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
