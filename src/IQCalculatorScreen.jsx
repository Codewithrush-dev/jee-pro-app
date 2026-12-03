import { useState, useEffect, useRef } from 'react';
import { db } from './firebase';
import { doc, updateDoc, getDoc, increment } from 'firebase/firestore';
import { IQ_BANK } from './padhona_features_data';

// IQ Calculator — 12-question timed aptitude test, gives estimated IQ score.
export default function IQCalculatorScreen({ user }) {
  const [phase, setPhase] = useState('idle');
  const [questions, setQuestions] = useState([]);
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(360); // 6 minutes
  const [bestIQ, setBestIQ] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    (async () => {
      if (!user) return;
      try {
        const snap = await getDoc(doc(db, 'leaderboard', user.uid));
        if (snap.exists() && snap.data().bestIQ) setBestIQ(snap.data().bestIQ);
      } catch (e) { console.error(e); }
    })();
  }, [user]);

  const startTest = () => {
    const shuffled = [...IQ_BANK].sort(() => Math.random() - 0.5).slice(0, 12);
    setQuestions(shuffled); setQIdx(0); setAnswers({}); setTimeLeft(360); setPhase('test');
  };

  useEffect(() => {
    if (phase !== 'test') return;
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timerRef.current); finishTest(answers); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [phase]);

  const answer = (i) => {
    const next = { ...answers, [qIdx]: i };
    setAnswers(next);
    if (qIdx + 1 < questions.length) setQIdx(q => q + 1);
    else finishTest(next);
  };

  const finishTest = async (finalAnswers) => {
    clearInterval(timerRef.current);
    let correct = 0;
    questions.forEach((q, i) => { if (finalAnswers[i] === q.ans) correct++; });
    // Map 12 correct → IQ 145, 6 → 100, 0 → 70
    const iq = Math.round(70 + (correct / 12) * 75);
    setPhase('result');
    if (iq > bestIQ) {
      setBestIQ(iq);
      if (user) {
        try { await updateDoc(doc(db, 'leaderboard', user.uid), { bestIQ: iq, points: increment(50) }); }
        catch (e) { console.error(e); }
      }
    }
    setQuestions(prev => ({ ...prev, _score: correct, _iq: iq }));
  };

  const fmt = (s) => `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;

  if (phase === 'idle') {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="mb-6 text-center">
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-1">🧮 IQ Calculator</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Measure your aptitude. Track progress. Unlock potential.</p>
        </div>
        {bestIQ > 0 && (
          <div className="bg-gradient-to-r from-orange-600 to-rose-600 text-white p-6 rounded-2xl text-center mb-5">
            <p className="text-xs uppercase opacity-90 tracking-wider">Your Best IQ Score</p>
            <p className="text-5xl font-extrabold">{bestIQ}</p>
          </div>
        )}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-100 dark:border-slate-700">
          <h3 className="font-bold text-gray-800 dark:text-white mb-3">Test Details</h3>
          <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-2">
            <li>🧠 12 mixed aptitude questions (series, logic, puzzles)</li>
            <li>⏱️ 6 minutes total — average 30 seconds per question</li>
            <li>📊 IQ score range: 70 – 145</li>
            <li>🏆 Your best score is saved to the leaderboard</li>
          </ul>
          <button onClick={startTest} className="mt-5 w-full bg-gradient-to-r from-orange-600 to-rose-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-orange-500/30 hover:scale-[1.02] transition-transform">
            🚀 Start IQ Test
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'test' && questions[qIdx]) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-bold text-gray-700 dark:text-gray-200">Question {qIdx + 1}/12</span>
          <span className={`text-sm font-bold ${timeLeft < 60 ? 'text-red-500' : 'text-orange-600'}`}>⏱️ {fmt(timeLeft)}</span>
        </div>
        <div className="w-full h-2 bg-gray-200 dark:bg-slate-700 rounded-full mb-5 overflow-hidden">
          <div className="h-full bg-orange-600 transition-all" style={{width: `${((qIdx)/12)*100}%`}}></div>
        </div>
        <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-gray-100 dark:border-slate-700 shadow-sm">
          <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-6">{questions[qIdx].q}</h3>
          <div className="grid gap-3">
            {questions[qIdx].options.map((opt, i) => (
              <button key={i} onClick={() => answer(i)} className="text-left p-4 rounded-xl border-2 border-gray-200 dark:border-slate-600 hover:border-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/20 text-sm font-medium text-gray-700 dark:text-gray-200 transition-colors">
                <span className="font-bold text-orange-600 mr-2">{String.fromCharCode(65+i)}.</span> {opt}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // result
  const score = questions._score || 0;
  const iq = questions._iq || 100;
  const band = iq >= 130 ? 'Highly gifted' : iq >= 115 ? 'Above average' : iq >= 85 ? 'Average' : 'Developing';
  return (
    <div className="max-w-2xl mx-auto text-center">
      <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-gray-100 dark:border-slate-700 shadow-sm">
        <div className="text-6xl mb-3">🧠</div>
        <h2 className="text-3xl font-extrabold text-gray-800 dark:text-white mb-2">Your IQ Score</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-6">{band}</p>
        <div className="bg-gradient-to-r from-orange-600 to-rose-600 text-white p-8 rounded-2xl mb-5">
          <p className="text-7xl font-extrabold">{iq}</p>
          {iq >= bestIQ && <p className="text-sm mt-2 opacity-90">🎉 New personal best!</p>}
        </div>
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-gray-50 dark:bg-slate-700 p-4 rounded-xl">
            <p className="text-2xl font-bold text-green-600">{score}/12</p>
            <p className="text-xs text-gray-400">Correct</p>
          </div>
          <div className="bg-gray-50 dark:bg-slate-700 p-4 rounded-xl">
            <p className="text-2xl font-bold text-orange-600">{bestIQ}</p>
            <p className="text-xs text-gray-400">Personal Best</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setPhase('idle')} className="flex-1 bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-200 py-3 rounded-xl font-bold">← Back</button>
          <button onClick={startTest} className="flex-1 bg-orange-600 hover:bg-orange-700 text-white py-3 rounded-xl font-bold">Retake</button>
        </div>
      </div>
    </div>
  );
}
