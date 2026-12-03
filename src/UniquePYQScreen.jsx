import { useState } from 'react';
import { UNIQUE_PYQS, NCERT_XRAY, PYQ_ANALYSIS } from './padhona_features_data';

// Two combined screens accessible via tabs: Unique PYQs + NCERT X-Ray + PYQ Analysis.
export default function UniquePYQScreen() {
  const [tab, setTab] = useState('unique');
  const [cls, setCls] = useState('11');
  const [revealed, setRevealed] = useState({});
  const [filterSubject, setFilterSubject] = useState('All');

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-1">🧠 Unique PYQs & X-Ray</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">13,618 PYQs grouped into 3,771 unique concepts. Solve one, cover the group.</p>
      </div>

      <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
        {[
          { id: 'unique', label: '🧩 Unique PYQs' },
          { id: 'xray', label: '🔬 NCERT X-Ray' },
          { id: 'analysis', label: '📊 PYQ Analysis' },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${tab === t.id ? 'bg-orange-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'unique' && (
        <div className="space-y-4">
          {UNIQUE_PYQS.map(u => (
            <div key={u.id} className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm">
              <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-600">{u.subject}</span>
                <span className="text-xs text-gray-400">{u.variations} variations covered</span>
              </div>
              <p className="text-xs uppercase font-bold text-gray-400 mb-2">Concept</p>
              <h4 className="font-bold text-gray-800 dark:text-white mb-3">{u.concept}</h4>
              <p className="text-xs uppercase font-bold text-gray-400 mb-1">Representative PYQ</p>
              <p className="text-sm text-gray-700 dark:text-gray-200 mb-3">{u.rep}</p>
              {revealed[u.id] ? (
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-3 rounded-xl">
                  <p className="text-xs font-bold text-green-700 dark:text-green-400 mb-1">✓ Solution</p>
                  <p className="text-sm text-gray-700 dark:text-gray-200">{u.solution}</p>
                </div>
              ) : (
                <button onClick={() => setRevealed(r => ({ ...r, [u.id]: true }))}
                  className="text-sm font-bold text-orange-600 hover:underline">👁 Reveal solution</button>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'xray' && (
        <div>
          <div className="flex gap-3 mb-5">
            {['11', '12'].map(c => (
              <button key={c} onClick={() => setCls(c)}
                className={`px-5 py-2 rounded-full font-semibold transition-colors ${cls === c ? 'bg-orange-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300'}`}>
                Class {c}
              </button>
            ))}
          </div>
          {Object.keys(NCERT_XRAY[cls]).map(subject => (
            <div key={subject} className="mb-6">
              <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs bg-orange-500">{subject.charAt(0)}</span>
                {subject}
              </h3>
              <div className="space-y-3">
                {NCERT_XRAY[cls][subject].map((c, i) => (
                  <div key={i} className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-gray-100 dark:border-slate-700">
                    <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                      <h4 className="font-bold text-sm text-gray-800 dark:text-white">{c.chapter}</h4>
                      <span className="text-xs font-bold text-orange-600 bg-orange-50 dark:bg-orange-900/30 px-2 py-0.5 rounded-full">{c.pyqs} PYQs</span>
                    </div>
                    <p className="text-xs text-gray-400 mb-2">📄 NCERT pages: {c.ncertPages}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {c.keyConcepts.map((k, j) => (
                        <span key={j} className="text-[10px] bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-md">{k}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'analysis' && (
        <div className="space-y-5">
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-gray-100 dark:border-slate-700 text-center">
              <p className="text-2xl font-bold text-orange-600">{PYQ_ANALYSIS.totalPYQs.toLocaleString()}</p>
              <p className="text-xs text-gray-400">Total PYQs</p>
            </div>
            <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-gray-100 dark:border-slate-700 text-center">
              <p className="text-2xl font-bold text-green-600">{PYQ_ANALYSIS.uniqueConcepts.toLocaleString()}</p>
              <p className="text-xs text-gray-400">Unique Concepts</p>
            </div>
            <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-gray-100 dark:border-slate-700 text-center">
              <p className="text-2xl font-bold text-rose-600">{PYQ_ANALYSIS.yearsCovered}</p>
              <p className="text-xs text-gray-400">Years Covered</p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-gray-100 dark:border-slate-700">
            <h3 className="font-bold text-gray-800 dark:text-white mb-4">📈 Top Weightage Chapters (avg questions/year)</h3>
            <div className="space-y-2">
              {PYQ_ANALYSIS.topWeightage.map((t, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="w-6 text-xs text-gray-400">{i+1}.</span>
                  <div className="flex-1">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-700 dark:text-gray-200">{t.subject} — {t.chapter}</span>
                      <span className="text-gray-400">{t.avgQuestions} Q/yr {t.trend}</span>
                    </div>
                    <div className="h-2 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-orange-500 to-rose-500" style={{width: `${(t.avgQuestions/3.5)*100}%`}}></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-600 to-rose-600 text-white p-5 rounded-2xl">
            <h3 className="font-bold mb-4">🔮 2027 Topic Predictor</h3>
            <div className="space-y-2">
              {PYQ_ANALYSIS.predictor2027.map((p, i) => (
                <div key={i} className="bg-white/10 p-3 rounded-xl">
                  <div className="flex justify-between mb-1">
                    <span className="font-bold text-sm">{p.chapter}</span>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${p.probability === 'High' ? 'bg-green-400/30' : p.probability === 'Skip' ? 'bg-red-400/30' : 'bg-yellow-400/30'}`}>{p.probability}</span>
                  </div>
                  <p className="text-xs opacity-80">{p.reason}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
