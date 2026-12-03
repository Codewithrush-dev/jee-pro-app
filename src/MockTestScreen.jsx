import { useState, useEffect, useRef } from 'react';
import { db } from './firebase';
import { collection, addDoc } from 'firebase/firestore';
import { MOCK_PAPERS, MOCK_QUESTION_BANK } from './padhona_features_data';

// Mock test — NTA-style exam interface with question palette, marked-for-review & timer.
export default function MockTestScreen({ user, onComplete }) {
  const [phase, setPhase] = useState('list'); // list | exam | result
  const [paper, setPaper] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({}); // {idx: optionIdx}
  const [marked, setMarked] = useState({}); // {idx: true}
  const [visited, setVisited] = useState({ 0: true });
  const [timeLeft, setTimeLeft] = useState(0);
  const [result, setResult] = useState(null);
  const timerRef = useRef(null);

  const startPaper = (p) => {
    const shuffled = [...MOCK_QUESTION_BANK].sort(() => Math.random() - 0.5).slice(0, p.questions);
    setPaper(p); setQuestions(shuffled); setCurrent(0); setAnswers({}); setMarked({}); setVisited({ 0: true });
    setTimeLeft(p.duration * 60); setPhase('exam');
  };

  useEffect(() => {
    if (phase !== 'exam') return;
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timerRef.current); submitExam(); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [phase]);

  const goto = (i) => { setCurrent(i); setVisited(v => ({ ...v, [i]: true })); };

  const setAnswer = (optIdx) => {
    setAnswers(a => ({ ...a, [current]: optIdx }));
  };
  const clearAnswer = () => {
    setAnswers(a => { const n = { ...a }; delete n[current]; return n; });
  };
  const toggleMark = () => setMarked(m => ({ ...m, [current]: !m[current] }));

  const submitExam = async () => {
    clearInterval(timerRef.current);
    let correct = 0, attempted = 0;
    questions.forEach((q, i) => {
      if (answers[i] !== undefined) {
        attempted++;
        if (answers[i] === q.ans) correct++;
      }
    });
    // JEE marking: +4 correct, -1 wrong
    const wrong = attempted - correct;
    const score = correct * 4 - wrong;
    const res = {
      type: 'mock',
      name: paper.name,
      score,
      total: questions.length * 4,
      correct, wrong, attempted, unattempted: questions.length - attempted,
      time: Date.now(),
    };
    setResult(res);
    setPhase('result');
    if (user) {
      try { await addDoc(collection(db, 'test_results'), { userId: user.uid, ...res }); } catch (e) { console.error(e); }
    }
    if (onComplete) onComplete(res);
  };

  const fmt = (s) => `${String(Math.floor(s/3600)).padStart(2,'0')}:${String(Math.floor((s%3600)/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;

  if (phase === 'list') {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-1">📋 Mock Test Papers</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">NTA-style full JEE Main papers on the real exam screen. Free.</p>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          {MOCK_PAPERS.map(p => (
            <div key={p.id} className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-600">{p.year} {p.shift}</span>
                <span className="text-xs text-gray-400">{p.questions} Q · {p.duration} min</span>
              </div>
              <h4 className="font-bold text-gray-800 dark:text-white mb-3">{p.name}</h4>
              <button onClick={() => startPaper(p)} className="w-full bg-orange-600 hover:bg-orange-700 text-white py-2.5 rounded-xl text-sm font-bold">Start Mock →</button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (phase === 'exam') {
    const q = questions[current];
    const paletteState = (i) => {
      if (marked[i] && answers[i] !== undefined) return 'bg-rose-500 text-white';
      if (marked[i]) return 'bg-rose-300 text-rose-900';
      if (answers[i] !== undefined) return 'bg-green-500 text-white';
      if (visited[i]) return 'bg-red-200 text-red-700 dark:bg-red-900/40 dark:text-red-300';
      return 'bg-gray-200 dark:bg-slate-700 text-gray-500';
    };
    return (
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-gray-100 dark:border-slate-700 mb-4 flex items-center justify-between flex-wrap gap-3">
          <div>
            <h3 className="font-bold text-gray-800 dark:text-white text-sm">{paper.name}</h3>
            <p className="text-xs text-gray-400">{paper.questions} questions · +4 / -1 marking</p>
          </div>
          <div className={`text-lg font-bold ${timeLeft < 60 ? 'text-red-500 animate-pulse' : 'text-orange-600'}`}>⏱️ {fmt(timeLeft)}</div>
        </div>

        <div className="grid lg:grid-cols-[1fr_280px] gap-4">
          {/* Question area */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-100 dark:border-slate-700">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-bold text-orange-600">Question {current + 1} / {questions.length}</span>
              <span className="text-xs text-gray-400">{q.subject}</span>
            </div>
            <p className="text-base font-semibold text-gray-800 dark:text-white mb-5">{q.q}</p>
            <div className="grid sm:grid-cols-2 gap-3 mb-5">
              {q.options.map((opt, i) => (
                <button key={i} onClick={() => setAnswer(i)}
                  className={`text-left p-3 rounded-xl border-2 text-sm transition-colors ${answers[current] === i ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300' : 'border-gray-200 dark:border-slate-600 hover:border-orange-400 text-gray-700 dark:text-gray-200'}`}>
                  <span className="font-bold mr-2">{String.fromCharCode(65+i)}.</span> {opt}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => goto((current - 1 + questions.length) % questions.length)} className="px-4 py-2 rounded-xl bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-200 text-sm font-bold">← Prev</button>
              <button onClick={clearAnswer} className="px-4 py-2 rounded-xl bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-200 text-sm font-bold">Clear</button>
              <button onClick={toggleMark} className={`px-4 py-2 rounded-xl text-sm font-bold ${marked[current] ? 'bg-rose-600 text-white' : 'bg-rose-100 dark:bg-rose-900/30 text-rose-600'}`}>{marked[current] ? '★ Marked' : '☆ Mark for review'}</button>
              <button onClick={() => goto((current + 1) % questions.length)} className="ml-auto px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold">Save & Next →</button>
            </div>
          </div>

          {/* Palette */}
          <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-gray-100 dark:border-slate-700 h-fit">
            <h4 className="text-xs font-bold text-gray-500 uppercase mb-3">Question Palette</h4>
            <div className="grid grid-cols-6 gap-2 mb-4">
              {questions.map((_, i) => (
                <button key={i} onClick={() => goto(i)} className={`w-9 h-9 rounded-lg text-xs font-bold transition-transform hover:scale-110 ${paletteState(i)} ${current === i ? 'ring-2 ring-orange-600 ring-offset-1 dark:ring-offset-slate-800' : ''}`}>{i+1}</button>
              ))}
            </div>
            <div className="space-y-1 text-[10px] text-gray-500 mb-4">
              <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-green-500"></span> Answered</div>
              <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-red-200 dark:bg-red-900/40"></span> Not answered</div>
              <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-rose-500"></span> Marked</div>
              <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-gray-200 dark:bg-slate-700"></span> Not visited</div>
            </div>
            <button onClick={submitExam} className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-bold text-sm">Submit Exam</button>
          </div>
        </div>
      </div>
    );
  }

  // result
  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-gray-100 dark:border-slate-700 shadow-sm text-center">
        <div className="text-6xl mb-3">{result.score >= result.total*0.6 ? '🏆' : result.score >= result.total*0.4 ? '👍' : '💪'}</div>
        <h2 className="text-3xl font-extrabold text-gray-800 dark:text-white mb-2">Exam Submitted!</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-6">{paper.name}</p>
        <div className="bg-gradient-to-r from-orange-600 to-rose-600 text-white p-6 rounded-2xl mb-5">
          <p className="text-xs uppercase opacity-90 tracking-wider">Your Score</p>
          <p className="text-5xl font-extrabold">{result.score}<span className="text-2xl opacity-70">/{result.total}</span></p>
        </div>
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-xl">
            <p className="text-2xl font-bold text-green-600">{result.correct}</p>
            <p className="text-xs text-gray-400">Correct</p>
          </div>
          <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-xl">
            <p className="text-2xl font-bold text-red-600">{result.wrong}</p>
            <p className="text-xs text-gray-400">Wrong</p>
          </div>
          <div className="bg-gray-50 dark:bg-slate-700 p-4 rounded-xl">
            <p className="text-2xl font-bold text-gray-600 dark:text-gray-300">{result.unattempted}</p>
            <p className="text-xs text-gray-400">Skipped</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setPhase('list')} className="flex-1 bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-200 py-3 rounded-xl font-bold">← All Papers</button>
          <button onClick={() => startPaper(paper)} className="flex-1 bg-orange-600 hover:bg-orange-700 text-white py-3 rounded-xl font-bold">Retake</button>
        </div>
      </div>
    </div>
  );
}
