import { useState } from 'react';
import { ONE_SHOTS, FORMULA_SHEETS, CHAPTER_PRIORITY } from './padhona_features_data';

// Roadmap screen — 3 tabs: One-Shot lectures, Formula Sheets, Chapter Priority Map.
export default function RoadmapScreen() {
  const [tab, setTab] = useState('oneshots');
  const [cls, setCls] = useState('12');
  const [formulaSubject, setFormulaSubject] = useState('Physics');
  const [copied, setCopied] = useState(null);

  const copyFormula = (text, id) => {
    navigator.clipboard?.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-1">🛣️ Free Roadmap</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">One-shot lectures, formula sheets & chapter priority map — no login required.</p>
      </div>

      <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
        {[
          { id: 'oneshots', label: '🎬 One Shots' },
          { id: 'formulas', label: '⚡ Formula Sheets' },
          { id: 'priority', label: '🎯 Chapter Priority' },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${tab === t.id ? 'bg-orange-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'oneshots' && (
        <div>
          <div className="flex gap-3 mb-5">
            {['11', '12'].map(c => (
              <button key={c} onClick={() => setCls(c)}
                className={`px-5 py-2 rounded-full font-semibold transition-colors ${cls === c ? 'bg-orange-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300'}`}>
                Class {c}
              </button>
            ))}
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {ONE_SHOTS.filter(o => o.level === `Class ${cls}`).map(o => (
              <a key={o.id} href={o.url} target="_blank" rel="noopener noreferrer"
                className="block bg-white dark:bg-slate-800 p-5 rounded-2xl border border-gray-100 dark:border-slate-700 hover:shadow-lg hover:border-orange-400 transition-all">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-600">{o.subject}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${o.priority === 'Critical' ? 'bg-red-100 dark:bg-red-900/30 text-red-600' : o.priority === 'High' ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-600' : 'bg-gray-100 dark:bg-slate-700 text-gray-500'}`}>{o.priority}</span>
                </div>
                <h4 className="font-bold text-gray-800 dark:text-white mb-1">{o.chapter}</h4>
                <p className="text-xs text-gray-400 mb-3">👨‍🏫 {o.teacher} · ⏱️ {o.duration}</p>
                <div className="text-xs font-bold text-orange-600 flex items-center gap-1">▶ Watch One Shot <span>→</span></div>
              </a>
            ))}
          </div>
        </div>
      )}

      {tab === 'formulas' && (
        <div>
          <div className="flex gap-2 mb-5 flex-wrap">
            {Object.keys(FORMULA_SHEETS).map(s => (
              <button key={s} onClick={() => setFormulaSubject(s)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${formulaSubject === s ? 'bg-orange-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300'}`}>
                {s}
              </button>
            ))}
          </div>
          <div className="space-y-4">
            {FORMULA_SHEETS[formulaSubject].map((topic, i) => (
              <div key={i} className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-gray-100 dark:border-slate-700">
                <h4 className="font-bold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-md bg-orange-100 dark:bg-orange-900/30 text-orange-600 flex items-center justify-center text-xs">{i+1}</span>
                  {topic.topic}
                </h4>
                <div className="grid sm:grid-cols-2 gap-2">
                  {topic.formulas.map((f, j) => (
                    <button key={j} onClick={() => copyFormula(f, `${i}-${j}`)}
                      className="text-left p-3 rounded-xl bg-gray-50 dark:bg-slate-700 hover:bg-orange-50 dark:hover:bg-slate-600 transition-colors group">
                      <p className="text-sm font-mono text-gray-700 dark:text-gray-200">{f}</p>
                      <span className="text-[10px] text-orange-500 opacity-0 group-hover:opacity-100">{copied === `${i}-${j}` ? '✓ Copied!' : '📋 Copy'}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'priority' && (
        <div>
          <div className="bg-gradient-to-r from-orange-600 to-rose-600 text-white p-5 rounded-2xl mb-5">
            <h3 className="font-bold text-lg mb-1">🎯 84 Chapters Ranked by Importance</h3>
            <p className="text-xs opacity-90">Top {CHAPTER_PRIORITY.length} high-weightage chapters. Focus on these first.</p>
          </div>
          <div className="space-y-2">
            {CHAPTER_PRIORITY.map((c, i) => (
              <div key={i} className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-gray-100 dark:border-slate-700 flex items-center gap-3">
                <span className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-sm flex-shrink-0 ${c.weight === 'Critical' ? 'bg-red-500 text-white' : 'bg-orange-500 text-white'}`}>#{c.rank}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-gray-800 dark:text-white truncate">{c.chapter}</p>
                  <p className="text-xs text-gray-400">Class {c.cls} · {c.subject}</p>
                </div>
                <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${c.weight === 'Critical' ? 'bg-red-100 dark:bg-red-900/30 text-red-600' : 'bg-orange-100 dark:bg-orange-900/30 text-orange-600'}`}>{c.weight}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
