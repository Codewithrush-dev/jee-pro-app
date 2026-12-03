import { useState, useEffect, useRef } from 'react';
import { db } from './firebase';
import { doc, updateDoc, increment, getDoc } from 'firebase/firestore';
import { MIND_ARENA_BANK } from './padhona_features_data';

// Mind Arena — 1-3 minute brain duels with chess-style rating.
export default function MindArenaScreen({ user }) {
  const [rating, setRating] = useState(1200);
  const [phase, setPhase] = useState('idle'); // idle | playing | result
  const [duel, setDuel] = useState([]); // 5 questions
  const [qIdx, setQIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(180);
  const timerRef = useRef(null);

  useEffect(() => {
    (async () => {
      if (!user) return;
      try {
        const snap = await getDoc(doc(db, 'leaderboard', user.uid));
        if (snap.exists() && snap.data().arenaRating) setRating(snap.data().arenaRating);
      } catch (e) { console.error(e); }
    })();
  }, [user]);

  const startDuel = () => {
    const shuffled = [...MIND_ARENA_BANK].sort(() => Math.random() - 0.5).slice(0, 5);
    setDuel(shuffled); setQIdx(0); setSelected(null); setScore(0); setTimeLeft(180); setPhase('playing');
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timerRef.current); finishDuel(score); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [phase]);

  const answer = (i) => {
    if (selected !== null) return;
    setSelected(i);
    if (i === duel[qIdx].ans) setScore(s => s + 1);
    setTimeout(() => {
      if (qIdx + 1 < duel.length) { setQIdx(q => q + 1); setSelected(null); }
      else { finishDuel(score + (i === duel[qIdx].ans ? 1 : 0)); }
    }, 700);
  };

  const finishDuel = async (finalScore) => {
    clearInterval(timerRef.current);
    setPhase('result');
    // Chess-style rating: +score*20 - (5-score)*8
    const delta = finalScore * 20 - (5 - finalScore) * 8;
    const newRating = Math.max(800, rating + delta);
    setRating(newRating);
    if (user) {
      try { await updateDoc(doc(db, 'leaderboard', user.uid), { arenaRating: newRating, points: increment(Math.max(0, delta)) }); }
      catch (e) { console.error(e); }
    }
  };

  const fmt = (s) => `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;

  if (phase === 'idle') {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="mb-6 text-center">
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-1">⚡ Mind Arena</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">1-3 minute brain duels. Rated like chess. Win rating, lose rating.</p>
        </div>
        <div className="bg-gradient-to-br from-orange-600 to-rose-600 text-white p-8 rounded-3xl text-center shadow-xl mb-6">
          <p className="text-xs uppercase opacity-90 tracking-wider mb-1">Your Rating</p>
          <p className="text-6xl font-extrabold mb-2">{rating}</p>
          <p className="text-xs opacity-75">{rating >= 1800 ? 'Grandmaster' : rating >= 1500 ? 'Expert' : rating >= 1300 ? 'Intermediate' : 'Rookie'}</p>
        </div>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-100 dark:border-slate-700">
          <h3 className="font-bold text-gray-800 dark:text-white mb-3">How it works</h3>
          <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-2">
            <li>⚡ 5 rapid-fire questions across Maths speed, Logic, Memory & Science puzzles</li>
            <li>⏱️ 3-minute timer — answer fast for momentum</li>
            <li>🏆 Each correct answer = +20 rating; each wrong = −8 rating</li>
            <li>📊 Your rating is saved to the leaderboard</li>
          </ul>
          <button onClick={startDuel} className="mt-5 w-full bg-gradient-to-r from-orange-600 to-rose-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-orange-500/30 hover:scale-[1.02] transition-transform">
            ⚔️ Start a Duel
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'playing' && duel[qIdx]) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-bold text-gray-700 dark:text-gray-200">Q {qIdx + 1}/5 · {duel[qIdx].cat}</span>
          <span className={`text-sm font-bold ${timeLeft < 30 ? 'text-red-500' : 'text-orange-600'}`}>⏱️ {fmt(timeLeft)}</span>
        </div>
        <div className="w-full h-2 bg-gray-200 dark:bg-slate-700 rounded-full mb-5 overflow-hidden">
          <div className="h-full bg-orange-600 transition-all" style={{width: `${((qIdx)/5)*100}%`}}></div>
        </div>
        <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-gray-100 dark:border-slate-700 shadow-sm">
          <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-6">{duel[qIdx].q}</h3>
          <div className="grid gap-3">
            {duel[qIdx].options.map((opt, i) => {
              let style = 'border-2 border-gray-200 dark:border-slate-600 hover:border-orange-500 bg-white dark:bg-slate-800';
              if (selected !== null) {
                if (i === duel[qIdx].ans) style = 'border-2 border-green-500 bg-green-50 dark:bg-green-900/30';
                else if (i === selected) style = 'border-2 border-red-500 bg-red-50 dark:bg-red-900/30';
                else style = 'border-2 border-gray-200 dark:border-slate-600 opacity-50';
              }
              return (
                <button key={i} onClick={() => answer(i)} className={`text-left p-4 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-200 transition-colors ${style}`}>
                  <span className="font-bold text-orange-600 mr-2">{String.fromCharCode(65+i)}.</span> {opt}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // result
  const delta = score * 20 - (5 - score) * 8;
  return (
    <div className="max-w-2xl mx-auto text-center">
      <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-gray-100 dark:border-slate-700 shadow-sm">
        <div className="text-6xl mb-3">{score >= 4 ? '🏆' : score >= 3 ? '🎯' : '💪'}</div>
        <h2 className="text-3xl font-extrabold text-gray-800 dark:text-white mb-2">Duel Complete!</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-6">You scored <b className="text-orange-600">{score}/5</b></p>
        <div className="bg-gradient-to-r from-orange-600 to-rose-600 text-white p-6 rounded-2xl mb-5">
          <p className="text-xs uppercase opacity-90 tracking-wider">Rating Change</p>
          <p className="text-4xl font-extrabold">{delta >= 0 ? '+' : ''}{delta}</p>
          <p className="text-sm opacity-90 mt-1">New rating: <b>{rating}</b></p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setPhase('idle')} className="flex-1 bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-200 py-3 rounded-xl font-bold">← Back</button>
          <button onClick={startDuel} className="flex-1 bg-orange-600 hover:bg-orange-700 text-white py-3 rounded-xl font-bold">⚔️ Another Duel</button>
        </div>
      </div>
    </div>
  );
}
