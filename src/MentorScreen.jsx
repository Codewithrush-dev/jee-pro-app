import { useState, useEffect } from 'react';
import { db } from './firebase';
import { collection, addDoc, query, where, onSnapshot, orderBy } from 'firebase/firestore';

// AI Mentor — generates an honest 7-day plan from backlog, focus hours and exam date.
// 100% rule-based (free of cost, no API key needed).
export default function MentorScreen({ user, focusSessions = [] }) {
  const [examDate, setExamDate] = useState('');
  const [focusHours, setFocusHours] = useState(6);
  const [backlog, setBacklog] = useState('');
  const [plan, setPlan] = useState(null);
  const [savedPlans, setSavedPlans] = useState([]);

  // Load user's previously generated plans
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'mentor_plans'), where('userId', '==', user.uid), orderBy('time', 'desc'));
    const unsub = onSnapshot(q, (snap) => setSavedPlans(snap.docs.map(d => ({ id: d.id, ...d.data() }))),
      (e) => console.error('Mentor plan load error:', e));
    return () => unsub();
  }, [user]);

  const generatePlan = async () => {
    if (!examDate) { alert('Please pick your exam date'); return; }
    const today = new Date();
    const exam = new Date(examDate);
    const daysLeft = Math.max(1, Math.ceil((exam - today) / (1000 * 60 * 60 * 24)));
    const backlogChapters = backlog.split(/[,\n]/).map(s => s.trim()).filter(Boolean);
    const chaptersToCover = backlogChapters.length || 5;

    // Build 7-day plan
    const days = [];
    const perDayChapters = Math.max(1, Math.ceil(chaptersToCover / 7));
    const focusBlockMins = focusHours * 60;
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const startIdx = i * perDayChapters;
      const todays = backlogChapters.slice(startIdx, startIdx + perDayChapters);
      days.push({
        day: i + 1,
        date: date.toDateString(),
        chapters: todays.length ? todays : ['Revision of previous chapters'],
        focusMinutes: focusBlockMins,
        tasks: [
          `Theory + DPP for: ${todays.length ? todays.join(', ') : 'review'}`,
          `${Math.max(10, focusBlockMins / 6 | 0)} PYQs from today's topics`,
          `1 focus block of ${Math.min(90, focusBlockMins)} min`,
          `15 min revision of yesterday's notes`,
        ],
      });
    }

    const newPlan = {
      examDate,
      daysLeft,
      focusHours,
      backlog: backlogChapters,
      generatedAt: new Date().toISOString(),
      days,
    };
    setPlan(newPlan);

    if (user) {
      try {
        await addDoc(collection(db, 'mentor_plans'), { userId: user.uid, ...newPlan, time: Date.now() });
      } catch (e) { console.error('Save plan error:', e); }
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-1">🤖 AI Mentor</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">An honest 7-day plan built from your backlog, focus hours and exam date.</p>
      </div>

      {!plan && (
        <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-gray-100 dark:border-slate-700 shadow-sm">
          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-2">🎯 Exam Date</label>
              <input type="date" value={examDate} onChange={e => setExamDate(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-xl focus:outline-none focus:border-orange-500" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-2">⏰ Daily Focus Hours: <span className="text-orange-600">{focusHours}h</span></label>
              <input type="range" min="2" max="12" value={focusHours} onChange={e => setFocusHours(parseInt(e.target.value))}
                className="w-full accent-orange-600" />
            </div>
          </div>
          <div className="mt-5">
            <label className="block text-xs font-bold text-gray-500 uppercase mb-2">📚 Backlog Chapters (comma or new-line separated)</label>
            <textarea value={backlog} onChange={e => setBacklog(e.target.value)} rows="4" placeholder="e.g. Rotational Motion, Electrochemistry, Conic Sections..."
              className="w-full px-4 py-3 border border-gray-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-xl focus:outline-none focus:border-orange-500 resize-none" />
          </div>
          <button onClick={generatePlan}
            className="mt-6 w-full bg-gradient-to-r from-orange-600 to-rose-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-orange-500/30 hover:scale-[1.02] transition-transform">
            🚀 Generate My 7-Day Plan
          </button>
        </div>
      )}

      {plan && (
        <div className="space-y-5">
          <div className="bg-gradient-to-r from-orange-600 to-rose-600 text-white p-6 rounded-3xl shadow-xl flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs opacity-90 uppercase tracking-wider">Days to exam</p>
              <p className="text-4xl font-extrabold">{plan.daysLeft}</p>
            </div>
            <div>
              <p className="text-xs opacity-90 uppercase tracking-wider">Daily focus</p>
              <p className="text-4xl font-extrabold">{plan.focusHours}h</p>
            </div>
            <div>
              <p className="text-xs opacity-90 uppercase tracking-wider">Chapters in backlog</p>
              <p className="text-4xl font-extrabold">{plan.backlog.length}</p>
            </div>
            <button onClick={() => setPlan(null)} className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-xl text-sm font-bold transition-colors">
              ↻ New Plan
            </button>
          </div>

          <div className="grid gap-4">
            {plan.days.map(d => (
              <div key={d.day} className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <span className="inline-block bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 text-xs font-bold px-2 py-0.5 rounded-full">Day {d.day}</span>
                    <h4 className="font-bold text-gray-800 dark:text-white mt-1">{d.date}</h4>
                  </div>
                  <span className="text-xs text-gray-400">⏱️ {d.focusMinutes} min focus</span>
                </div>
                <div className="flex flex-wrap gap-2 mb-3">
                  {d.chapters.map((c, i) => (
                    <span key={i} className="text-xs bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 px-2 py-1 rounded-lg">{c}</span>
                  ))}
                </div>
                <ul className="space-y-1.5">
                  {d.tasks.map((t, i) => (
                    <li key={i} className="text-sm text-gray-600 dark:text-gray-300 flex items-start gap-2">
                      <span className="text-green-500 mt-0.5">✓</span> {t}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {savedPlans.length > 0 && (
        <div className="mt-8 bg-white dark:bg-slate-800 p-5 rounded-2xl border border-gray-100 dark:border-slate-700">
          <h3 className="font-bold text-gray-800 dark:text-white mb-3">🗂️ Saved Plans</h3>
          <div className="space-y-2">
            {savedPlans.slice(0, 5).map(p => (
              <button key={p.id} onClick={() => setPlan(p)} className="w-full text-left p-3 bg-gray-50 dark:bg-slate-700 rounded-xl hover:bg-orange-50 dark:hover:bg-slate-600 transition-colors">
                <p className="text-sm font-semibold text-gray-800 dark:text-white">Plan for {p.examDate}</p>
                <p className="text-xs text-gray-400">{p.daysLeft} days left · {p.backlog.length} chapters · {new Date(p.time).toLocaleDateString()}</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
