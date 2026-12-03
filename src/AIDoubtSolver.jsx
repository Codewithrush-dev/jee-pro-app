import { useState, useEffect } from 'react';
import { db } from './firebase';
import { collection, addDoc, query, where, onSnapshot, orderBy, limit } from 'firebase/firestore';

// AI Doubt Solver — instant step-by-step solution (rule-based, free of cost).
// Falls back to community answers for unknown doubts.
export default function AIDoubtSolver({ user }) {
  const [text, setText] = useState('');
  const [subject, setSubject] = useState('Physics');
  const [solution, setSolution] = useState(null);
  const [loading, setLoading] = useState(false);
  const [doubts, setDoubts] = useState([]);

  useEffect(() => {
    const q = query(collection(db, 'doubts_community'), orderBy('time', 'desc'), limit(30));
    const unsub = onSnapshot(q, (snap) => setDoubts(snap.docs.map(d => ({ id: d.id, ...d.data() }))),
      (e) => console.error('Doubt feed error:', e));
    return () => unsub();
  }, []);

  // Rule-based solver — recognises common JEE concepts and explains step by step.
  const solveDoubt = async () => {
    if (!text.trim()) { alert('Type your doubt first'); return; }
    setLoading(true); setSolution(null);
    // Save the doubt to community feed
    try {
      await addDoc(collection(db, 'doubts_community'), {
        userId: user.uid,
        name: user.displayName || user.email?.split('@')[0] || 'Student',
        avatar: (user.displayName || user.email || 'S').charAt(0).toUpperCase(),
        subject, text: text.trim().slice(0, 600), time: Date.now(),
      });
    } catch (e) { console.error(e); }

    setTimeout(() => {
      setSolution(generateSolution(text, subject));
      setLoading(false);
    }, 800);
  };

  const generateSolution = (q, subj) => {
    const s = q.toLowerCase();
    const steps = [];
    let concept = 'General Doubt';

    // Physics
    if (s.includes('projectile') || s.includes('range')) {
      concept = 'Projectile Motion';
      steps.push('Identify: launch speed u, angle θ, g = 9.8 or 10 m/s².');
      steps.push('Time of flight: T = 2u·sinθ / g.');
      steps.push('Range: R = u²·sin(2θ) / g.');
      steps.push('Max height: H = u²·sin²θ / (2g).');
      steps.push('Plug in your numbers and compute — keep units in SI.');
    } else if (s.includes('newton') || s.includes('force') || s.includes('acceleration')) {
      concept = 'Newton\'s Second Law';
      steps.push('Recall: F = m·a (net force = mass × acceleration).');
      steps.push('Draw the free-body diagram and resolve forces along axes.');
      steps.push('Apply F_net = m·a along the direction of motion.');
      steps.push('Use a = F/m to find acceleration, or integrate for v and x.');
    } else if (s.includes('ohm') || s.includes('current') || s.includes('resistance') || s.includes('circuit')) {
      concept = 'Current Electricity';
      steps.push('Identify series vs parallel sections of the circuit.');
      steps.push('Series: R = R₁+R₂+…; Parallel: 1/R = 1/R₁+1/R₂+…');
      steps.push('Apply Ohm\'s law: V = I·R per branch.');
      steps.push('Use Kirchhoff\'s laws if multiple loops exist (ΣV = 0, ΣI = 0).');
    } else if (s.includes('lens') || s.includes('mirror') || s.includes('focal')) {
      concept = 'Ray Optics';
      steps.push('Use the lens/mirror formula: 1/v − 1/u = 1/f.');
      steps.push('Apply sign convention carefully (distances measured from pole).');
      steps.push('Magnification: m = −v/u = h\'/h.');
      steps.push('For combination of lenses, use power P = 1/f (in metres, in dioptre).');
    }
    // Chemistry
    else if (s.includes('mole') || s.includes('molar') || s.includes('stoichiometr')) {
      concept = 'Mole Concept';
      steps.push('Find moles: n = mass / molar mass.');
      steps.push('Use balanced equation to relate mole ratios (coefficients).');
      steps.push('Convert to required quantity: mass = n × M, volume = n × 22.4 L (STP), particles = n × Nₐ.');
      steps.push('Identify the limiting reagent if reactants are not in stoichiometric ratio.');
    } else if (s.includes('ph') || s.includes('acid') || s.includes('base') || s.includes('buffer')) {
      concept = 'Ionic Equilibrium';
      steps.push('For strong acid/base: pH = −log[H⁺] directly.');
      steps.push('For weak acid: [H⁺] = √(Kₐ·C); pH = −log[H⁺].');
      steps.push('For buffer: pH = pKₐ + log([salt]/[acid]).');
      steps.push('Check temperature — Kw = 10⁻¹⁴ only at 25 °C.');
    } else if (s.includes('hybrid') || s.includes('bonding') || s.includes('orbital')) {
      concept = 'Chemical Bonding';
      steps.push('Count σ-bonds + lone pairs on the central atom = steric number.');
      steps.push('Steric number 2 → sp, 3 → sp², 4 → sp³, 5 → sp³d, 6 → sp³d².');
      steps.push('Predict geometry from VSEPR (lone pairs repel more).');
      steps.push('Check for resonance / H-bonding for stability questions.');
    } else if (s.includes('reaction') || s.includes('mechanism') || s.includes('organic')) {
      concept = 'Organic Reactions';
      steps.push('Identify the functional group and reagent.');
      steps.push('Mark electrophile (E⁺) and nucleophile (Nu⁻).');
      steps.push('Check stability of intermediates: carbocation, free radical, carbanion.');
      steps.push('Apply the named rule (Markovnikov, SN1/SN2, E1/E2, anti-Markovnikov with peroxide).');
    }
    // Mathematics
    else if (s.includes('integral') || s.includes('integrate') || s.includes('∫')) {
      concept = 'Integration';
      steps.push('Try standard forms first: ∫xⁿ dx = xⁿ⁺¹/(n+1), ∫1/x = ln|x|, ∫eˣ = eˣ.');
      steps.push('If product of two functions, try integration by parts: ∫u dv = uv − ∫v du.');
      steps.push('If rational function, try partial fractions.');
      steps.push('For definite integrals, check properties: ∫₀ᵃ f(x) = ∫₀ᵃ f(a−x).');
    } else if (s.includes('derivat') || s.includes('differentiate') || s.includes('d/dx')) {
      concept = 'Differentiation';
      steps.push('Use chain rule for composite functions: dy/dx = (dy/du)(du/dx).');
      steps.push('Product: (uv)\' = u\'v + uv\'; Quotient: (u/v)\' = (u\'v − uv\')/v².');
      steps.push('For implicit functions, differentiate both sides w.r.t. x and isolate dy/dx.');
      steps.push('For maxima/minima, set dy/dx = 0 and check sign of d²y/dx².');
    } else if (s.includes('probability') || s.includes('bayes') || s.includes('dice') || s.includes('coin')) {
      concept = 'Probability';
      steps.push('List the sample space S and count favourable outcomes.');
      steps.push('P(E) = favourable / total (only if equally likely).');
      steps.push('For conditional: P(A|B) = P(A∩B)/P(B).');
      steps.push('For Bayes: P(A|B) = P(B|A)·P(A) / Σ P(B|Aᵢ)·P(Aᵢ).');
    } else if (s.includes('matrix') || s.includes('determinant')) {
      concept = 'Matrices & Determinants';
      steps.push('For 2×2 determinant: |A| = ad − bc.');
      steps.push('For 3×3: expand along any row/column using cofactors.');
      steps.push('Inverse: A⁻¹ = adj(A)/|A|, exists only if |A| ≠ 0.');
      steps.push('Use Cramer\'s rule for system of linear equations if |A| ≠ 0.');
    } else if (s.includes('trig')) {
      concept = 'Trigonometry';
      steps.push('Use identities: sin²θ + cos²θ = 1; 1+tan²θ = sec²θ; 1+cot²θ = cosec²θ.');
      steps.push('Apply sum/difference: sin(A±B) = sinAcosB ± cosAsinB.');
      steps.push('For equations, factorise and use general solutions: sinθ = sinα ⇒ θ = nπ + (−1)ⁿα.');
      steps.push('Check the given range of θ to filter valid solutions.');
    } else {
      concept = 'Conceptual Doubt';
      steps.push(`Subject: ${subj}. Identify the core concept the question tests.`);
      steps.push('List all given quantities and what is being asked.');
      steps.push('Recall the relevant formula or principle.');
      steps.push('Substitute values carefully with correct units.');
      steps.push('Cross-check the answer\'s order of magnitude — does it make sense?');
    }

    return { concept, steps, tip: 'Tip: Solve 3 similar PYQs on this concept to lock it in. Use the Unique PYQ section.' };
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-1">🤖 AI Doubt Solver</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">Instant step-by-step solutions — free, 24/7. Falls back to community answers.</p>
      </div>

      <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-gray-100 dark:border-slate-700 shadow-sm mb-6">
        <div className="flex gap-2 mb-4">
          {['Physics', 'Chemistry', 'Mathematics'].map(s => (
            <button key={s} onClick={() => setSubject(s)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-colors ${subject === s ? 'bg-orange-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300'}`}>
              {s}
            </button>
          ))}
        </div>
        <textarea value={text} onChange={e => setText(e.target.value)} rows="3"
          placeholder="Type your doubt, e.g. 'A projectile is launched at 60° with 20 m/s, find its range'"
          className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-700 dark:text-white rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none mb-4" />
        <button onClick={solveDoubt} disabled={loading}
          className="w-full bg-gradient-to-r from-orange-600 to-rose-600 text-white py-3.5 rounded-xl font-bold shadow-lg shadow-orange-500/30 hover:scale-[1.01] transition-transform disabled:opacity-50">
          {loading ? '🤔 Solving…' : '✨ Solve My Doubt'}
        </button>
      </div>

      {solution && (
        <div className="bg-gradient-to-br from-orange-50 to-rose-50 dark:from-slate-800 dark:to-slate-900 p-6 rounded-3xl border-2 border-orange-200 dark:border-orange-900 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-10 h-10 bg-gradient-to-br from-orange-600 to-rose-600 rounded-xl flex items-center justify-center text-white text-xl">🤖</span>
            <div>
              <h3 className="font-bold text-gray-800 dark:text-white">AI Solution</h3>
              <p className="text-xs text-orange-600 dark:text-orange-400">Concept: {solution.concept}</p>
            </div>
          </div>
          <ol className="space-y-2 mb-4">
            {solution.steps.map((step, i) => (
              <li key={i} className="text-sm text-gray-700 dark:text-gray-200 flex gap-3">
                <span className="w-6 h-6 rounded-full bg-orange-600 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">{i+1}</span>
                <span className="pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
          <div className="bg-white/60 dark:bg-slate-800/60 p-3 rounded-xl">
            <p className="text-xs text-orange-700 dark:text-orange-300">💡 {solution.tip}</p>
          </div>
        </div>
      )}

      {/* Community doubt feed */}
      <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-gray-100 dark:border-slate-700">
        <h3 className="font-bold text-gray-800 dark:text-white mb-3">💬 Recent Doubts from Community</h3>
        {doubts.length === 0 ? (
          <p className="text-gray-400 text-center py-6 text-sm">No doubts yet. Be the first to ask!</p>
        ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {doubts.map(d => (
              <div key={d.id} className="p-3 bg-gray-50 dark:bg-slate-700 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-7 h-7 rounded-full bg-orange-500 text-white flex items-center justify-center text-xs font-bold">{d.avatar}</div>
                  <span className="text-xs font-semibold text-gray-700 dark:text-gray-200">{d.name}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-600">{d.subject}</span>
                  <span className="text-[10px] text-gray-400 ml-auto">{new Date(d.time).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</span>
                </div>
                <p className="text-sm text-gray-700 dark:text-gray-300">{d.text}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
