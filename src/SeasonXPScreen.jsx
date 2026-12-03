import { useState, useEffect } from 'react';
import { db } from './firebase';
import { doc, getDoc, updateDoc, increment } from 'firebase/firestore';
import { SEASON_INFO } from './padhona_features_data';

// Season XP — Daily Trifecta tracker + Season events + leaderboard-style XP display.
export default function SeasonXPScreen({ user, focusSessions = [], testResults = [] }) {
  const [xp, setXp] = useState(0);
  const [trifecta, setTrifecta] = useState({ pyq: false, focus: false, planner: false });
  const todayKey = new Date().toDateString();
  const storageKey = `jee_trifecta_${todayKey}`;

  useEffect(() => {
    setTrifecta(JSON.parse(localStorage.getItem(storageKey) || '{"pyq":false,"focus":false,"planner":false}'));
    (async () => {
      if (!user) return;
      try {
        const snap = await getDoc(doc(db, 'leaderboard', user.uid));
        if (snap.exists() && snap.data().seasonXp) setXp(snap.data().seasonXp);
      } catch (e) { console.error(e); }
    })();
  }, [user, storageKey]);

  const toggleTask = async (key) => {
    const next = { ...trifecta, [key]: !trifecta[key] };
    setTrifecta(next);
    localStorage.setItem(storageKey, JSON.stringify(next));
    // Award 500 XP per task completed (only on transition to true)
    if (next[key] && !trifecta[key]) {
      const newXp = xp + 500;
      setXp(newXp);
      if (user) {
        try { await updateDoc(doc(db, 'leaderboard', user.uid), { seasonXp: newXp, points: increment(100) }); }
        catch (e) { console.error(e); }
      }
    }
  };

  const allDone = trifecta.pyq && trifecta.focus && trifecta.planner;
  const todayFocusMins = focusSessions.filter(s => new Date(s.time).toDateString() === todayKey).reduce((a, s) => a + (s.duration || 0), 0);
  const todayTests = testResults.filter(t => new Date(t.time).toDateString() === todayKey).length;

  const level = Math.floor(xp / 2000) + 1;
  const levelProgress = ((xp % 2000) / 2000) * 100;

  const isSunday = new Date().getDay() === 0;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-1">🏆 {SEASON_INFO.name}</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">Earn XP for real study. Build streaks. Win prizes: {SEASON_INFO.prize}.</p>
      </div>

      {/* XP & Level */}
      <div className="bg-gradient-to-br from-orange-600 via-rose-600 to-pink-600 text-white p-6 rounded-3xl shadow-xl mb-6">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div>
            <p className="text-xs uppercase opacity-90 tracking-wider">Total Season XP</p>
            <p className="text-5xl font-extrabold">{xp.toLocaleString()}</p>
          </div>
          <div className="text-right">
            <p className="text-xs uppercase opacity-90 tracking-wider">Level</p>
            <p className="text-5xl font-extrabold">{level}</p>
          </div>
        </div>
        <div className="bg-white/20 rounded-full h-3 overflow-hidden">
          <div className="h-full bg-white transition-all" style={{width: `${levelProgress}%`}}></div>
        </div>
        <p className="text-xs opacity-90 mt-2 text-center">{2000 - (xp % 2000)} XP to next level</p>
      </div>

      {/* Daily Trifecta */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-gray-100 dark:border-slate-700 shadow-sm mb-6">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div>
            <h3 className="font-bold text-gray-800 dark:text-white">⚡ Daily Trifecta</h3>
            <p className="text-xs text-gray-400">Complete all 3 today for +1,500 bonus XP</p>
          </div>
          {allDone && <span className="text-xs font-bold bg-green-100 dark:bg-green-900/30 text-green-600 px-3 py-1 rounded-full">🎉 Done today!</span>}
        </div>
        <div className="grid md:grid-cols-3 gap-3">
          <TrifectaCard
            title="15 PYQs or a chapter test"
            icon="📝" desc={`Today: ${todayTests} test(s) taken`}
            done={trifecta.pyq} onToggle={() => toggleTask('pyq')} />
          <TrifectaCard
            title="One focus block"
            icon="⏱️" desc={`Today: ${todayFocusMins} min focused`}
            done={trifecta.focus} onToggle={() => toggleTask('focus')} />
          <TrifectaCard
            title="1 planner stage OR 3 mistakes fixed"
            icon="📅" desc="Mark in planner or saved mistakes"
            done={trifecta.planner} onToggle={() => toggleTask('planner')} />
        </div>
      </div>

      {/* Season Events */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-gray-100 dark:border-slate-700 shadow-sm">
        <h3 className="font-bold text-gray-800 dark:text-white mb-4">🎯 Season Events</h3>
        <div className="grid sm:grid-cols-2 gap-3">
          {SEASON_INFO.events.map(ev => (
            <div key={ev.id} className={`p-4 rounded-2xl border ${ev.id === 'blitz' && isSunday ? 'border-pink-400 bg-pink-50 dark:bg-pink-900/20' : 'border-gray-100 dark:border-slate-700'}`}>
              <div className="flex items-center justify-between mb-1">
                <h4 className="font-bold text-sm text-gray-800 dark:text-white">{ev.name}</h4>
                {ev.xp > 0 && <span className="text-xs font-bold text-orange-600">+{ev.xp.toLocaleString()} XP</span>}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">{ev.desc}</p>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-gray-100 dark:bg-slate-700 text-gray-500">{ev.type}</span>
              {ev.id === 'blitz' && isSunday && <p className="text-xs text-pink-600 font-bold mt-2">🔴 Live tonight 8 PM!</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TrifectaCard({ title, icon, desc, done, onToggle }) {
  return (
    <button onClick={onToggle} className={`text-left p-4 rounded-2xl border-2 transition-all ${done ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-gray-200 dark:border-slate-600 hover:border-orange-400'}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-2xl">{icon}</span>
        <span className={`text-xl ${done ? 'text-green-500' : 'text-gray-300 dark:text-slate-600'}`}>{done ? '✓' : '○'}</span>
      </div>
      <p className="text-sm font-bold text-gray-800 dark:text-white mb-1">{title}</p>
      <p className="text-[10px] text-gray-400">{desc}</p>
    </button>
  );
}
