import { useState } from 'react';
import { FLASHCARDS } from './padhona_features_data';

// Flash cards — flip to reveal, with mastery tracking (localStorage).
export default function FlashcardsScreen() {
  const subjects = Object.keys(FLASHCARDS);
  const [subject, setSubject] = useState(subjects[0]);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(() => JSON.parse(localStorage.getItem('jee_flashcards_known') || '{}'));

  const cards = FLASHCARDS[subject];
  const card = cards[idx];

  const switchSubject = (s) => { setSubject(s); setIdx(0); setFlipped(false); };
  const next = () => { setFlipped(false); setIdx(i => (i + 1) % cards.length); };
  const prev = () => { setFlipped(false); setIdx(i => (i - 1 + cards.length) % cards.length); };
  const markKnown = (mark) => {
    const key = `${subject}-${idx}`;
    const next = { ...known, [key]: mark };
    setKnown(next);
    localStorage.setItem('jee_flashcards_known', JSON.stringify(next));
    setTimeout(next, 300);
  };

  const knownCount = cards.filter((_, i) => known[`${subject}-${i}`]).length;
  const totalKnown = subjects.reduce((acc, s) => acc + FLASHCARDS[s].filter((_, i) => known[`${s}-${i}`]).length, 0);

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-1">🃏 Flash Cards</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">Active recall revision — flip, mark known, move on.</p>
      </div>

      <div className="flex gap-2 mb-4 flex-wrap">
        {subjects.map(s => (
          <button key={s} onClick={() => switchSubject(s)}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${subject === s ? 'bg-orange-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300'}`}>
            {s}
          </button>
        ))}
        <span className="ml-auto text-xs text-gray-400 self-center">Total mastered: <b className="text-green-600">{totalKnown}</b></span>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-3 mb-4 text-xs text-gray-500">
        <span>{idx + 1} / {cards.length}</span>
        <div className="flex-1 h-2 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
          <div className="h-full bg-green-500 transition-all" style={{width: `${(knownCount/cards.length)*100}%`}}></div>
        </div>
        <span className="text-green-600">{knownCount} known</span>
      </div>

      {/* Card */}
      <div className="relative h-80 mb-5" style={{ perspective: '1200px' }}>
        <button onClick={() => setFlipped(!flipped)}
          className="absolute inset-0 w-full h-full transition-transform duration-500"
          style={{ transformStyle: 'preserve-3d', transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}>
          {/* Front */}
          <div className="absolute inset-0 rounded-3xl border-2 border-orange-200 dark:border-orange-900 bg-white dark:bg-slate-800 shadow-xl flex flex-col items-center justify-center p-8"
            style={{ backfaceVisibility: 'hidden' }}>
            <p className="text-xs text-orange-500 uppercase font-bold tracking-wider mb-4">{subject} · Concept</p>
            <h3 className="text-2xl font-bold text-gray-800 dark:text-white text-center">{card.front}</h3>
            <p className="absolute bottom-4 text-xs text-gray-400">👆 Click to flip</p>
          </div>
          {/* Back */}
          <div className="absolute inset-0 rounded-3xl border-2 border-rose-200 dark:border-rose-900 bg-gradient-to-br from-orange-50 to-rose-50 dark:from-slate-800 dark:to-slate-900 shadow-xl flex flex-col items-center justify-center p-8"
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
            <p className="text-xs text-rose-500 uppercase font-bold tracking-wider mb-3">{subject} · Answer</p>
            <p className="text-base text-gray-700 dark:text-gray-200 text-center leading-relaxed whitespace-pre-wrap">{card.back}</p>
          </div>
        </button>
      </div>

      <div className="flex items-center justify-between gap-3">
        <button onClick={prev} className="px-4 py-3 rounded-xl bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-200 font-bold">← Prev</button>
        <div className="flex gap-2">
          <button onClick={() => markKnown(false)} className="px-5 py-3 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 font-bold text-sm">🔁 Still learning</button>
          <button onClick={() => markKnown(true)} className="px-5 py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold text-sm">✓ I knew it</button>
        </div>
        <button onClick={next} className="px-4 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold">Next →</button>
      </div>
    </div>
  );
}
