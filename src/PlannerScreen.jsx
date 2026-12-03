import { useState, useEffect } from 'react';
import { db } from './firebase';
import { collection, addDoc, query, where, onSnapshot, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { CHAPTER_PRIORITY } from './padhona_features_data';

const STAGES = [
  { id: 'theory', label: 'Theory', icon: '📖', color: 'orange' },
  { id: 'dpp', label: 'DPP', icon: '✍️', color: 'green' },
  { id: 'pyq', label: 'PYQs', icon: '📝', color: 'blue' },
  { id: 'rev1', label: 'Revision 1', icon: '🔁', color: 'rose' },
  { id: 'rev2', label: 'Revision 2', icon: '🏆', color: 'orange' },
];

const colorMap = {
  orange: 'bg-orange-500', green: 'bg-green-500', blue: 'bg-blue-500',
  rose: 'bg-rose-500', orange: 'bg-orange-500',
};

// 5-stage chapter planner: each chapter moves through Theory → DPP → PYQs → Rev1 → Rev2.
export default function PlannerScreen({ user }) {
  const [cls, setCls] = useState('12');
  const [planner, setPlanner] = useState([]); // [{id, chapter, subject, stage, examDate}]
  const [examDate, setExamDate] = useState('');
  const [selectedChapter, setSelectedChapter] = useState('');

  // Load planner from Firestore
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'planner'), where('userId', '==', user.uid));
    const unsub = onSnapshot(q, (snap) => {
      setPlanner(snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (a.addedAt || 0) - (b.addedAt || 0)));
    }, (e) => console.error('Planner load error:', e));
    return () => unsub();
  }, [user]);

  const chaptersForClass = CHAPTER_PRIORITY.filter(c => c.cls === cls);

  const addChapter = async () => {
    if (!selectedChapter) { alert('Pick a chapter first'); return; }
    const ch = CHAPTER_PRIORITY.find(c => `${c.cls}|${c.subject}|${c.chapter}` === selectedChapter);
    if (!ch) return;
    try {
      await addDoc(collection(db, 'planner'), {
        userId: user.uid,
        chapter: ch.chapter,
        subject: ch.subject,
        cls: ch.cls,
        stage: 0, // 0..5 (5 = done)
        examDate,
        addedAt: Date.now(),
      });
      setSelectedChapter('');
    } catch (e) { alert('Error: ' + e.message); }
  };

  const advanceStage = async (id, currentStage) => {
    const next = Math.min(5, currentStage + 1);
    try { await updateDoc(doc(db, 'planner', id), { stage: next }); }
    catch (e) { console.error(e); }
  };

  const resetChapter = async (id) => {
    try { await updateDoc(doc(db, 'planner', id), { stage: 0 }); }
    catch (e) { console.error(e); }
  };

  const removeChapter = async (id) => {
    try { await deleteDoc(doc(db, 'planner', id)); }
    catch (e) { console.error(e); }
  };

  const stageLabel = (stage) => stage >= 5 ? 'Completed' : STAGES[stage]?.label || 'Theory';
  const stageIcon = (stage) => stage >= 5 ? '✅' : STAGES[stage]?.icon || '📖';

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-1">📅 Planner Maker</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">5-stage chapter planner: Theory → DPP → PYQs → Revision 1 → Revision 2.</p>
      </div>

      {/* Add chapter */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-gray-100 dark:border-slate-700 shadow-sm mb-6">
        <div className="flex gap-3 mb-4">
          {['11', '12'].map(c => (
            <button key={c} onClick={() => setCls(c)}
              className={`px-5 py-2 rounded-full font-semibold transition-colors ${cls === c ? 'bg-orange-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300'}`}>
              Class {c}
            </button>
          ))}
        </div>
        <div className="grid md:grid-cols-3 gap-3">
          <select value={selectedChapter} onChange={e => setSelectedChapter(e.target.value)}
            className="md:col-span-2 px-4 py-3 border border-gray-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-xl focus:outline-none focus:border-orange-500">
            <option value="">Select chapter to add…</option>
            {chaptersForClass.map(c => (
              <option key={`${c.cls}|${c.subject}|${c.chapter}`} value={`${c.cls}|${c.subject}|${c.chapter}`}>
                {c.subject} — {c.chapter} ({c.weight})
              </option>
            ))}
          </select>
          <input type="date" value={examDate} onChange={e => setExamDate(e.target.value)}
            className="px-4 py-3 border border-gray-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-xl focus:outline-none focus:border-orange-500" />
        </div>
        <button onClick={addChapter}
          className="mt-4 w-full bg-gradient-to-r from-orange-600 to-rose-600 text-white py-3 rounded-xl font-bold shadow-lg shadow-orange-500/30 hover:scale-[1.01] transition-transform">
          ➕ Add to Planner
        </button>
      </div>

      {/* Planner list */}
      {planner.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 p-10 rounded-2xl border border-gray-100 dark:border-slate-700 text-center">
          <div className="text-5xl mb-3">📅</div>
          <p className="text-gray-500 dark:text-gray-400">No chapters in your planner yet. Add one above to begin.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {planner.map(p => (
            <div key={p.id} className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm">
              <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                <div>
                  <p className="font-bold text-gray-800 dark:text-white">{p.chapter}</p>
                  <p className="text-xs text-gray-400">Class {p.cls} · {p.subject}{p.examDate ? ` · Exam: ${p.examDate}` : ''}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => resetChapter(p.id)} title="Reset" className="text-xs px-2 py-1 rounded-lg bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200">↺</button>
                  <button onClick={() => removeChapter(p.id)} title="Remove" className="text-xs px-2 py-1 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-500 hover:bg-red-100">✕</button>
                </div>
              </div>
              {/* Stage progress bar */}
              <div className="flex items-center gap-1">
                {STAGES.map((s, i) => {
                  const done = p.stage > i;
                  const current = p.stage === i;
                  return (
                    <div key={s.id} className="flex-1">
                      <div className={`h-2 rounded-full ${done ? colorMap[s.color] : current ? colorMap[s.color] + ' opacity-60 animate-pulse' : 'bg-gray-200 dark:bg-slate-700'}`}></div>
                      <p className={`text-[10px] mt-1 text-center ${done ? 'text-gray-700 dark:text-gray-200 font-bold' : 'text-gray-400'}`}>{s.label}</p>
                    </div>
                  );
                })}
                {p.stage >= 5 && <div className="flex-1"><div className="h-2 rounded-full bg-green-500"></div><p className="text-[10px] mt-1 text-center text-green-600 font-bold">Done</p></div>}
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-xs text-gray-500">Current stage: <b className="text-orange-600">{stageIcon(p.stage)} {stageLabel(p.stage)}</b></span>
                <button onClick={() => advanceStage(p.id, p.stage)} disabled={p.stage >= 5}
                  className={`text-xs font-bold px-4 py-2 rounded-xl transition-colors ${p.stage >= 5 ? 'bg-gray-100 dark:bg-slate-700 text-gray-400' : 'bg-green-600 hover:bg-green-700 text-white'}`}>
                  {p.stage >= 5 ? '✅ Completed' : 'Mark next stage →'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
