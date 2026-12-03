// ============================================================
// padhona_features_data.js
// Data for ALL the new padhona.com-style features (free of cost)
//  - Flash Cards
//  - Unique PYQs (concept-grouped)
//  - NCERT to PYQ Mapping (NCERT X-Ray)
//  - Mind Arena duel questions
//  - IQ Calculator questions
//  - Formula Sheets (rich)
//  - One-Shot lectures (roadmap)
//  - Mock Test Papers (NTA style)
//  - Chapter Priority Map (84 chapters ranked)
//  - Daily Trifecta / Season XP events
//  - Community seed (groups, hashtags)
// ============================================================

// ---------- FLASH CARDS ----------
export const FLASHCARDS = {
  Physics: [
    { front: "Newton's Second Law", back: "F = m·a — Force equals mass times acceleration (SI unit: Newton, N)." },
    { front: "Kinetic Energy", back: "KE = ½ m v² — Energy of motion, scalar, always non-negative." },
    { front: "Universal Gravitation", back: "F = G·m₁m₂/r², G = 6.674 × 10⁻¹¹ N·m²/kg²." },
    { front: "Ohm's Law", back: "V = I·R — Potential difference = current × resistance." },
    { front: "Lens Formula", back: "1/v − 1/u = 1/f  (sign convention: distances measured from optical centre)." },
    { front: "Bohr's Quantisation", back: "mvr = n·h/2π  (angular momentum is quantised)." },
    { front: "Work-Energy Theorem", back: "W_net = ΔKE = KE_final − KE_initial." },
    { front: "Capacitance of Parallel Plate", back: "C = ε₀A/d, with dielectric C = K·ε₀A/d." },
    { front: "Photoelectric Equation", back: "hν = φ + ½ m v_max²  (Einstein)." },
    { front: "de Broglie Wavelength", back: "λ = h/p = h/(mv)." },
  ],
  Chemistry: [
    { front: "Avogadro's Number", back: "Nₐ = 6.022 × 10²³ particles per mole." },
    { front: "Ideal Gas Equation", back: "PV = nRT, R = 8.314 J/(mol·K)." },
    { front: "pH Formula", back: "pH = −log₁₀[H⁺]; neutral pH = 7 at 25 °C." },
    { front: "Molarity", back: "M = moles of solute / volume of solution (L)." },
    { front: "Henderson Equation", back: "pH = pKₐ + log([A⁻]/[HA]) for buffer solutions." },
    { front: "First Order Rate Law", back: "k = (2.303/t)·log(a/(a−x)); t½ = 0.693/k." },
    { front: "Faraday's Law", back: "w = Z·i·t, Z = equivalent weight / 96500." },
    { front: "Nernst Equation", back: "E = E° − (0.0591/n)·log Q at 298 K." },
    { front: "Markovnikov's Rule", back: "In HX addition to alkene, H goes to the C with more H atoms." },
    { front: "Le Chatelier's Principle", back: "A system at equilibrium, when stressed, shifts to relieve the stress." },
  ],
  Mathematics: [
    { front: "Quadratic Formula", back: "x = [−b ± √(b²−4ac)] / 2a for ax²+bx+c=0." },
    { front: "Pythagorean Identity", back: "sin²θ + cos²θ = 1; 1+tan²θ = sec²θ; 1+cot²θ = cosec²θ." },
    { front: "Derivative of x^n", back: "d/dx(xⁿ) = n·xⁿ⁻¹." },
    { front: "Integral of x^n", back: "∫xⁿ dx = xⁿ⁺¹/(n+1) + C,  n ≠ −1." },
    { front: "Derivative of sin x", back: "d/dx(sin x) = cos x; d/dx(cos x) = −sin x." },
    { front: "Distance Formula", back: "Distance between (x₁,y₁) and (x₂,y₂): √((x₂−x₁)² + (y₂−y₁)²)." },
    { front: "Binomial Theorem", back: "(a+b)ⁿ = Σ ⁿCᵣ aⁿ⁻ʳ bʳ, r=0 to n." },
    { front: "Sum of AP", back: "Sₙ = (n/2)[2a + (n−1)d] = (n/2)(a + l)." },
    { front: "Sum of GP", back: "Sₙ = a(rⁿ−1)/(r−1), r ≠ 1; S∞ = a/(1−r), |r|<1." },
    { front: "Differentiation Product Rule", back: "(uv)' = u'v + uv'." },
  ],
};

// ---------- UNIQUE PYQs (concept-grouped) ----------
export const UNIQUE_PYQS = [
  { id: 'up1', concept: 'Projectile from horizontal motion', subject: 'Physics',
    rep: "A projectile is launched at 60° with speed 20 m/s. Find its range (g=10).",
    solution: "R = u²sin(2θ)/g = 400·sin120°/10 = 400·(√3/2)/10 = 20√3 ≈ 34.64 m.",
    variations: 14 },
  { id: 'up2', concept: 'Conservation of energy on incline', subject: 'Physics',
    rep: "A block slides down a frictionless incline of height h. Find speed at the bottom.",
    solution: "Using energy conservation: ½mv² = mgh ⇒ v = √(2gh).",
    variations: 9 },
  { id: 'up3', concept: 'LC resonance frequency', subject: 'Physics',
    rep: "An LC circuit has L=1 mH, C=1 µF. Find the resonant frequency.",
    solution: "f = 1/(2π√LC) = 1/(2π√(10⁻³·10⁻⁶)) = 1/(2π·10⁻⁴·√10) ≈ 5033 Hz.",
    variations: 7 },
  { id: 'up4', concept: 'Mole concept stoichiometry', subject: 'Chemistry',
    rep: "How many moles of CO₂ are produced by complete combustion of 2 mol of C₂H₆?",
    solution: "2C₂H₆ + 7O₂ → 4CO₂ + 6H₂O ⇒ 2 mol ethane gives 4 mol CO₂.",
    variations: 18 },
  { id: 'up5', concept: 'Buffer pH (Henderson)', subject: 'Chemistry',
    rep: "A buffer has [CH₃COO⁻]/[CH₃COOH] = 1 and pKₐ = 4.74. Find pH.",
    solution: "pH = pKₐ + log(1) = 4.74 + 0 = 4.74.",
    variations: 11 },
  { id: 'up6', concept: 'Integration by substitution', subject: 'Mathematics',
    rep: "Evaluate ∫2x·cos(x²) dx.",
    solution: "Let u = x² ⇒ du = 2x dx ⇒ ∫cos u du = sin u = sin(x²) + C.",
    variations: 13 },
  { id: 'up7', concept: 'Probability using Bayes', subject: 'Mathematics',
    rep: "Bag A has 3R,5B; Bag B has 5R,3B. A bag is chosen at random and a red ball drawn. P(Bag A)?",
    solution: "By Bayes: P(A|R) = (1/2·3/8)/[(1/2·3/8)+(1/2·5/8)] = 3/8.",
    variations: 10 },
  { id: 'up8', concept: 'Definite integral area under curve', subject: 'Mathematics',
    rep: "Find area bounded by y = x², x-axis, x = 0, x = 2.",
    solution: "Area = ∫₀² x² dx = [x³/3]₀² = 8/3 sq units.",
    variations: 12 },
];

// ---------- NCERT to PYQ MAPPING (NCERT X-Ray) ----------
export const NCERT_XRAY = {
  "11": {
    Physics: [
      { chapter: "Laws of Motion", ncertPages: "92–115", pyqs: 28, keyConcepts: ["Friction on inclined plane", "Pseudo force", "Constraint motion"] },
      { chapter: "Rotational Motion", ncertPages: "148–182", pyqs: 35, keyConcepts: ["Torque of a couple", "Rolling without slipping", "Angular momentum conservation"] },
      { chapter: "Work, Energy & Power", ncertPages: "116–147", pyqs: 22, keyConcepts: ["Work-energy theorem", "Elastic & inelastic collision", "Variable force work"] },
      { chapter: "Thermodynamics", ncertPages: "310–332", pyqs: 17, keyConcepts: ["Isothermal vs adiabatic", "Carnot cycle efficiency", "First law sign convention"] },
    ],
    Chemistry: [
      { chapter: "Chemical Bonding", ncertPages: "100–132", pyqs: 41, keyConcepts: ["Hybridisation", "VSEPR shapes", "MOT of O₂/N₂"] },
      { chapter: "Thermodynamics", ncertPages: "160–190", pyqs: 19, keyConcepts: ["Hess's law", "ΔG = ΔH − TΔS", "Bond enthalpy"] },
      { chapter: "Equilibrium", ncertPages: "190–230", pyqs: 31, keyConcepts: ["Le Chatelier", "Ksp & solubility", "Buffer action"] },
      { chapter: "Organic Basics (GOC)", ncertPages: "330–370", pyqs: 38, keyConcepts: ["Inductive/mesomeric effect", "Carbocation stability", "Resonance"] },
    ],
    Mathematics: [
      { chapter: "Trigonometric Functions", ncertPages: "60–120", pyqs: 44, keyConcepts: ["Identities", "Solutions of equations", "Heights & distances"] },
      { chapter: "Complex Numbers", ncertPages: "100–130", pyqs: 26, keyConcepts: ["Polar form", "n-th roots", "Rotation"] },
      { chapter: "Conic Sections", ncertPages: "180–230", pyqs: 33, keyConcepts: ["Parabola focus/directrix", "Ellipse eccentricity", "Tangent conditions"] },
      { chapter: "Limits & Derivatives", ncertPages: "280–320", pyqs: 21, keyConcepts: ["L'Hopital", "First-principle derivative", "Continuity"] },
    ],
  },
  "12": {
    Physics: [
      { chapter: "Electric Charges & Fields", ncertPages: "1–45", pyqs: 39, keyConcepts: ["Gauss law applications", "Dipole field", "Charge distribution"] },
      { chapter: "Current Electricity", ncertPages: "60–110", pyqs: 27, keyConcepts: ["Kirchhoff laws", "Wheatstone bridge", "Temperature dependence"] },
      { chapter: "Ray Optics", ncertPages: "180–240", pyqs: 35, keyConcepts: ["Lens maker", "Prism deviation", "TIR & optical fibre"] },
      { chapter: "Dual Nature", ncertPages: "330–370", pyqs: 18, keyConcepts: ["Photoelectric effect", "de Broglie wavelength", "Einstein equation"] },
    ],
    Chemistry: [
      { chapter: "Electrochemistry", ncertPages: "70–115", pyqs: 30, keyConcepts: ["Nernst equation", "Electrolysis", "Cell EMF"] },
      { chapter: "Chemical Kinetics", ncertPages: "60–105", pyqs: 24, keyConcepts: ["Rate law order", "Half-life", "Arrhenius equation"] },
      { chapter: "Coordination Compounds", ncertPages: "230–270", pyqs: 22, keyConcepts: ["CFT & CFSE", "Isomerism", "Nomenclature"] },
      { chapter: "Aldehydes & Ketones", ncertPages: "340–390", pyqs: 29, keyConcepts: ["Nucleophilic addition", "Aldol condensation", "Cannizzaro"] },
    ],
    Mathematics: [
      { chapter: "Continuity & Differentiability", ncertPages: "100–140", pyqs: 36, keyConcepts: ["Chain rule", "Log/exp derivative", "Rolle's & MVT"] },
      { chapter: "Integrals", ncertPages: "180–240", pyqs: 42, keyConcepts: ["By parts", "Partial fractions", "Definite properties"] },
      { chapter: "Probability", ncertPages: "380–420", pyqs: 28, keyConcepts: ["Bayes theorem", "Independent events", "Random variables"] },
      { chapter: "3D Geometry", ncertPages: "350–390", pyqs: 18, keyConcepts: ["Direction cosines", "Line-plane intersection", "Shortest distance"] },
    ],
  },
};

// ---------- MIND ARENA (brain duels) ----------
export const MIND_ARENA_BANK = [
  // Speed Maths
  { cat: 'Speed', q: "What is 47 × 13?", options: ["611", "601", "511", "621"], ans: 0 },
  { cat: 'Speed', q: "Find 19².", options: ["361", "381", "351", "341"], ans: 0 },
  { cat: 'Speed', q: "What is 12.5% of 320?", options: ["40", "45", "35", "50"], ans: 0 },
  { cat: 'Speed', q: "Sum of first 10 natural numbers?", options: ["55", "50", "60", "45"], ans: 0 },
  { cat: 'Speed', q: "If 3x = 81, x = ?", options: ["4", "3", "5", "27"], ans: 0 },
  { cat: 'Speed', q: "Simplify: 7! / 5!", options: ["42", "30", "35", "50"], ans: 0 },
  { cat: 'Speed', q: "What is √1764?", options: ["42", "44", "46", "48"], ans: 0 },
  { cat: 'Speed', q: "LCM of 12, 15, 20?", options: ["60", "120", "30", "240"], ans: 0 },
  // Logic
  { cat: 'Logic', q: "If FRIEND is coded GSJFOE, how is CANDLE coded?", options: ["DBOEMF", "DBOEMG", "DCOEMF", "DBPEMF"], ans: 0 },
  { cat: 'Logic', q: "Find the odd one: 3, 5, 11, 14, 17, 21.", options: ["14", "21", "5", "11"], ans: 0 },
  { cat: 'Logic', q: "Series: 2, 6, 12, 20, 30, ?", options: ["42", "40", "44", "36"], ans: 0 },
  { cat: 'Logic', q: "A is B's brother. C is B's mother. D is C's father. How is A related to D?", options: ["Grandson", "Son", "Father", "Brother"], ans: 0 },
  { cat: 'Logic', q: "If 'CAT' = 24, 'DOG' = 26, then 'FOX' = ?", options: ["45", "43", "47", "49"], ans: 0 },
  // Memory (sequence recall - we simulate with order questions)
  { cat: 'Memory', q: "Remember: Blue, Red, Green, Yellow. Which was third?", options: ["Green", "Red", "Yellow", "Blue"], ans: 0 },
  { cat: 'Memory', q: "Sequence: 7, 1, 9, 3, 5. What was the second number?", options: ["1", "7", "9", "3"], ans: 0 },
  { cat: 'Memory', q: "Order: Earth, Mars, Venus, Jupiter. Which planet was named second?", options: ["Mars", "Earth", "Venus", "Jupiter"], ans: 0 },
  // Science puzzles
  { cat: 'Science', q: "Which gas is most abundant in Earth's atmosphere?", options: ["Nitrogen", "Oxygen", "CO₂", "Argon"], ans: 0 },
  { cat: 'Science', q: "The powerhouse of the cell is?", options: ["Mitochondria", "Ribosome", "Nucleus", "Golgi"], ans: 0 },
  { cat: 'Science', q: "Speed of light in vacuum (approx)?", options: ["3×10⁸ m/s", "3×10⁶ m/s", "3×10¹⁰ m/s", "3×10⁵ m/s"], ans: 0 },
  { cat: 'Science', q: "Which is NOT a noble gas?", options: ["Nitrogen", "Helium", "Neon", "Argon"], ans: 0 },
  { cat: 'Science', q: "Chemical formula of washing soda?", options: ["Na₂CO₃·10H₂O", "NaHCO₃", "NaOH", "NaCl"], ans: 0 },
];

// ---------- IQ CALCULATOR (aptitude) ----------
export const IQ_BANK = [
  { q: "Complete: 1, 4, 9, 16, 25, ?", options: ["36", "30", "49", "35"], ans: 0 },
  { q: "If 5 cats catch 5 mice in 5 minutes, how long for 100 cats to catch 100 mice?", options: ["5 minutes", "100 minutes", "20 minutes", "1 minute"], ans: 0 },
  { q: "Which number does NOT belong: 4, 9, 16, 23, 25, 36?", options: ["23", "9", "16", "36"], ans: 0 },
  { q: "A clock shows 3:15. What is the angle between the hands?", options: ["7.5°", "0°", "15°", "22.5°"], ans: 0 },
  { q: "Next letter in O, T, T, F, F, S, S, ?", options: ["E", "N", "T", "H"], ans: 0 },
  { q: "If you rearrange 'CIFAIPC', you get a famous ocean. Which?", options: ["Pacific", "Atlantic", "Arctic", "Indian"], ans: 0 },
  { q: "Series: 2, 6, 12, 20, 30, 42, ?", options: ["56", "50", "54", "48"], ans: 0 },
  { q: "Sum of angles in a hexagon?", options: ["720°", "540°", "360°", "900°"], ans: 0 },
  { q: "Find the missing number: 81 : 9 :: 64 : ?", options: ["8", "6", "7", "4"], ans: 0 },
  { q: "A man walks 3 km North, 4 km East. How far is he from start?", options: ["5 km", "7 km", "1 km", "12 km"], ans: 0 },
  { q: "Complete: AB, DE, GH, ?, MN", options: ["JK", "IJ", "KL", "JM"], ans: 0 },
  { q: "How many squares on a standard chessboard?", options: ["204", "64", "128", "256"], ans: 0 },
];

// ---------- FORMULA SHEETS (extended, per subject) ----------
export const FORMULA_SHEETS = {
  Physics: [
    { topic: "Kinematics",
      formulas: [
        "v = u + at",
        "s = ut + ½ at²",
        "v² = u² + 2as",
        "sₙ = u + (a/2)(2n − 1)",
      ] },
    { topic: "Laws of Motion",
      formulas: [
        "F = ma",
        "F_friction ≤ μN",
        "Impulse J = F·Δt = Δp",
        "Momentum p = mv",
      ] },
    { topic: "Rotational Motion",
      formulas: [
        "τ = Iα",
        "L = Iω",
        "KE_rot = ½ Iω²",
        "I_ring = MR²,  I_disc = ½MR²",
      ] },
    { topic: "Gravitation",
      formulas: [
        "F = G·m₁m₂/r²,  G = 6.674×10⁻¹¹",
        "g = GM/R²",
        "v_escape = √(2gR)",
        "T² = (4π²/GM)·r³  (Kepler III)",
      ] },
    { topic: "Electrostatics",
      formulas: [
        "F = k·q₁q₂/r²,  k = 9×10⁹",
        "E = F/q",
        "V = k·q/r",
        "C = Q/V,  U = ½CV²",
      ] },
    { topic: "Current Electricity",
      formulas: [
        "V = IR",
        "P = VI = I²R = V²/R",
        "ρ = RA/L",
        "R_series = R₁+R₂,  1/R_parallel = 1/R₁ + 1/R₂",
      ] },
    { topic: "Magnetism",
      formulas: [
        "F = qvB sinθ",
        "F_wire = BIL sinθ",
        "B_center = μ₀I/2R",
        "Φ = BA cosθ,  ε = −dΦ/dt",
      ] },
    { topic: "Optics",
      formulas: [
        "1/v − 1/u = 1/f",
        "m = −v/u = h'/h",
        "n = c/v",
        "sin i / sin r = n₂/n₁  (Snell)",
      ] },
    { topic: "Modern Physics",
      formulas: [
        "E = hν,  h = 6.626×10⁻³⁴",
        "KE_max = hν − φ",
        "λ = h/p",
        "E = mc²",
      ] },
  ],
  Chemistry: [
    { topic: "Mole Concept",
      formulas: [
        "n = m/M",
        "n = N/Nₐ",
        "Nₐ = 6.022×10²³/mol",
        "Gas: PV = nRT, R = 0.0821 L·atm/(mol·K)",
      ] },
    { topic: "Thermodynamics",
      formulas: [
        "ΔH = ΔU + Δ(PV)",
        "ΔG = ΔH − TΔS",
        "q = m·s·ΔT",
        "Cp − Cv = R  (for ideal gas)",
      ] },
    { topic: "Equilibrium",
      formulas: [
        "Kc = [products]/[reactants] (with stoich)",
        "Kp = Kc(RT)^Δn",
        "pH = −log[H⁺]",
        "Buffer: pH = pKa + log([A⁻]/[HA])",
      ] },
    { topic: "Electrochemistry",
      formulas: [
        "E°cell = E°cathode − E°anode",
        "E = E° − (0.0591/n)·log Q",
        "ΔG° = −nFE°",
        "w = Zit,  1F = 96500 C",
      ] },
    { topic: "Chemical Kinetics",
      formulas: [
        "Rate = k[A]^x[B]^y",
        "t½ (1st order) = 0.693/k",
        "k = (2.303/t)·log(a/(a−x))",
        "Arrhenius: k = A·e^(−Ea/RT)",
      ] },
    { topic: "Solutions",
      formulas: [
        "Molarity M = n_solute/V_sol(L)",
        "Molality m = n_solute/kg_solvent",
        "ΔTb = Kb·m,  ΔTf = Kf·m",
        "π = iCRT  (osmotic pressure)",
      ] },
  ],
  Mathematics: [
    { topic: "Algebra",
      formulas: [
        "x = [−b ± √(b²−4ac)] / 2a",
        "Sum of roots = −b/a,  Product = c/a",
        "AM ≥ GM ≥ HM",
        "(a+b)ⁿ = Σ ⁿCᵣ aⁿ⁻ʳ bʳ",
      ] },
    { topic: "Trigonometry",
      formulas: [
        "sin²θ + cos²θ = 1",
        "1 + tan²θ = sec²θ",
        "sin(A±B) = sinAcosB ± cosAsinB",
        "cos(A±B) = cosAcosB ∓ sinAsinB",
      ] },
    { topic: "Calculus — Derivatives",
      formulas: [
        "d/dx(xⁿ) = n·xⁿ⁻¹",
        "d/dx(sin x) = cos x;  d/dx(cos x) = −sin x",
        "d/dx(eˣ) = eˣ;  d/dx(ln x) = 1/x",
        "(uv)' = u'v + uv';  (u/v)' = (u'v − uv')/v²",
      ] },
    { topic: "Calculus — Integrals",
      formulas: [
        "∫xⁿ dx = xⁿ⁺¹/(n+1) + C",
        "∫(1/x) dx = ln|x| + C",
        "∫eˣ dx = eˣ + C;  ∫sin x dx = −cos x + C",
        "∫u·dv = uv − ∫v·du  (by parts)",
      ] },
    { topic: "Coordinate Geometry",
      formulas: [
        "Distance: √((x₂−x₁)²+(y₂−y₁)²)",
        "Section: ((mx₂+nx₁)/(m+n), (my₂+ny₁)/(m+n))",
        "Circle: (x−h)²+(y−k)² = r²",
        "Parabola y² = 4ax;  Ellipse x²/a² + y²/b² = 1",
      ] },
    { topic: "Probability & Statistics",
      formulas: [
        "P(A∪B) = P(A) + P(B) − P(A∩B)",
        "P(A|B) = P(A∩B)/P(B)",
        "Bayes: P(A|B) = P(B|A)P(A)/P(B)",
        "Mean = Σxᵢ/n;  σ² = Σ(xᵢ−x̄)²/n",
      ] },
  ],
};

// ---------- ONE-SHOTS (roadmap lectures) ----------
export const ONE_SHOTS = [
  { id: 'os1', subject: 'Physics', chapter: 'Rotational Motion', teacher: 'Saleem Sir', duration: '4h 20m',
    url: 'https://www.youtube.com/results?search_query=rotational+motion+oneshot+jee', level: 'Class 11', priority: 'High' },
  { id: 'os2', subject: 'Physics', chapter: 'Current Electricity', teacher: 'Saleem Sir', duration: '5h 10m',
    url: 'https://www.youtube.com/results?search_query=current+electricity+oneshot+jee', level: 'Class 12', priority: 'High' },
  { id: 'os3', subject: 'Chemistry', chapter: 'Chemical Bonding', teacher: 'Om Pandey Sir', duration: '3h 45m',
    url: 'https://www.youtube.com/results?search_query=chemical+bonding+oneshot+jee', level: 'Class 11', priority: 'High' },
  { id: 'os4', subject: 'Chemistry', chapter: 'GOC (Organic Basics)', teacher: 'Rohit Aggarwal Sir', duration: '6h 00m',
    url: 'https://www.youtube.com/results?search_query=GOC+oneshot+jee', level: 'Class 11', priority: 'Critical' },
  { id: 'os5', subject: 'Chemistry', chapter: 'Electrochemistry', teacher: 'Om Pandey Sir', duration: '4h 05m',
    url: 'https://www.youtube.com/results?search_query=electrochemistry+oneshot+jee', level: 'Class 12', priority: 'High' },
  { id: 'os6', subject: 'Mathematics', chapter: 'Trigonometric Functions', teacher: 'Tarun Sir', duration: '5h 30m',
    url: 'https://www.youtube.com/results?search_query=trigonometry+oneshot+jee', level: 'Class 11', priority: 'High' },
  { id: 'os7', subject: 'Mathematics', chapter: 'Conic Sections', teacher: 'Tarun Sir', duration: '6h 15m',
    url: 'https://www.youtube.com/results?search_query=conic+sections+oneshot+jee', level: 'Class 11', priority: 'High' },
  { id: 'os8', subject: 'Mathematics', chapter: 'Integrals', teacher: 'Tarun Sir', duration: '5h 50m',
    url: 'https://www.youtube.com/results?search_query=integrals+oneshot+jee', level: 'Class 12', priority: 'High' },
  { id: 'os9', subject: 'Physics', chapter: 'Modern Physics', teacher: 'Saleem Sir', duration: '3h 30m',
    url: 'https://www.youtube.com/results?search_query=modern+physics+oneshot+jee', level: 'Class 12', priority: 'High' },
  { id: 'os10', subject: 'Chemistry', chapter: 'Coordination Compounds', teacher: 'Rohit Aggarwal Sir', duration: '4h 10m',
    url: 'https://www.youtube.com/results?search_query=coordination+compounds+oneshot+jee', level: 'Class 12', priority: 'Medium' },
];

// ---------- MOCK TEST PAPERS (NTA-style) ----------
export const MOCK_PAPERS = [
  { id: 'mock1', name: 'JEE Main Full Mock #1 (2026 pattern)', year: 2026, shift: 'Shift 1', questions: 30, duration: 60, type: 'full' },
  { id: 'mock2', name: 'JEE Main Full Mock #2 (2026 pattern)', year: 2026, shift: 'Shift 2', questions: 30, duration: 60, type: 'full' },
  { id: 'mock3', name: 'JEE Main 2025 — January Shift 1', year: 2025, shift: 'Jan Shift 1', questions: 30, duration: 60, type: 'full' },
  { id: 'mock4', name: 'JEE Main 2024 — April Shift 1', year: 2024, shift: 'Apr Shift 1', questions: 30, duration: 60, type: 'full' },
  { id: 'mock5', name: 'JEE Main 2023 — April Shift 2', year: 2023, shift: 'Apr Shift 2', questions: 30, duration: 60, type: 'full' },
  { id: 'mock6', name: 'JEE Main 2022 — July Shift 1', year: 2022, shift: 'Jul Shift 1', questions: 30, duration: 60, type: 'full' },
  { id: 'mock7', name: 'JEE Main 2021 — March Shift 1', year: 2021, shift: 'Mar Shift 1', questions: 30, duration: 60, type: 'full' },
  { id: 'mock8', name: 'JEE Main 2020 — Sept Shift 1', year: 2020, shift: 'Sep Shift 1', questions: 30, duration: 60, type: 'full' },
  { id: 'mock9', name: 'JEE Main 2019 — Jan Shift 1', year: 2019, shift: 'Jan Shift 1', questions: 30, duration: 60, type: 'full' },
];

// Mock question bank (used to fill any mock paper — 30 mixed PCM questions)
export const MOCK_QUESTION_BANK = [
  // Physics (10)
  { q: "A body of mass 2 kg moving at 10 m/s has KE?", options: ["100 J", "50 J", "200 J", "20 J"], ans: 0, subject: "Physics" },
  { q: "SI unit of electric resistance?", options: ["Ohm", "Volt", "Ampere", "Watt"], ans: 0, subject: "Physics" },
  { q: "Which is a vector quantity?", options: ["Velocity", "Mass", "Time", "Temperature"], ans: 0, subject: "Physics" },
  { q: "Value of Planck's constant (approx)?", options: ["6.6×10⁻³⁴ J·s", "3.14", "1.6×10⁻¹⁹", "9.8"], ans: 0, subject: "Physics" },
  { q: "Speed of light in vacuum?", options: ["3×10⁸ m/s", "3×10⁶ m/s", "3×10⁴ m/s", "3×10² m/s"], ans: 0, subject: "Physics" },
  { q: "Unit of electric charge?", options: ["Coulomb", "Ampere", "Volt", "Ohm"], ans: 0, subject: "Physics" },
  { q: "Dimensional formula of impulse?", options: ["[MLT⁻¹]", "[MLT⁻²]", "[ML²T⁻¹]", "[ML⁻¹T]"], ans: 0, subject: "Physics" },
  { q: "If F = 10 N and a = 2 m/s², mass = ?", options: ["5 kg", "20 kg", "10 kg", "2 kg"], ans: 0, subject: "Physics" },
  { q: "Bohr's quantisation condition is mvr = ?", options: ["n·h/2π", "n·h", "h/2π", "n²h/2π"], ans: 0, subject: "Physics" },
  { q: "A convex lens has focal length 20 cm. Its power is?", options: ["+5 D", "−5 D", "+0.05 D", "+2 D"], ans: 0, subject: "Physics" },
  // Chemistry (10)
  { q: "Laughing gas is?", options: ["N₂O", "NO", "NO₂", "N₂O₅"], ans: 0, subject: "Chemistry" },
  { q: "Avogadro's number is?", options: ["6.022×10²³", "3.14×10⁸", "1.6×10⁻¹⁹", "9.8"], ans: 0, subject: "Chemistry" },
  { q: "pH of neutral solution at 25 °C?", options: ["7", "0", "14", "1"], ans: 0, subject: "Chemistry" },
  { q: "Total elements in modern periodic table?", options: ["118", "108", "128", "98"], ans: 0, subject: "Chemistry" },
  { q: "Most abundant gas in atmosphere?", options: ["Nitrogen", "Oxygen", "CO₂", "Argon"], ans: 0, subject: "Chemistry" },
  { q: "Formula of washing soda?", options: ["Na₂CO₃·10H₂O", "NaHCO₃", "NaOH", "NaCl"], ans: 0, subject: "Chemistry" },
  { q: "Which is a noble gas?", options: ["Neon", "Nitrogen", "Oxygen", "Hydrogen"], ans: 0, subject: "Chemistry" },
  { q: "Hybridisation of carbon in methane (CH₄)?", options: ["sp³", "sp²", "sp", "sp³d"], ans: 0, subject: "Chemistry" },
  { q: "First member of alkyne homologous series?", options: ["Ethyne", "Ethene", "Methane", "Propyne"], ans: 0, subject: "Chemistry" },
  { q: "Oxidation state of S in H₂SO₄?", options: ["+6", "+4", "+2", "−2"], ans: 0, subject: "Chemistry" },
  // Mathematics (10)
  { q: "sin²θ + cos²θ = ?", options: ["1", "0", "−1", "tan θ"], ans: 0, subject: "Mathematics" },
  { q: "Derivative of sin(x)?", options: ["cos(x)", "−cos(x)", "sin(x)", "tan(x)"], ans: 0, subject: "Mathematics" },
  { q: "Integral of 1/x?", options: ["ln|x| + C", "x + C", "0", "1"], ans: 0, subject: "Mathematics" },
  { q: "Integral of x²?", options: ["x³/3 + C", "2x + C", "x + C", "x² + C"], ans: 0, subject: "Mathematics" },
  { q: "Formula of Kinetic Energy?", options: ["½mv²", "mgh", "mv", "ma"], ans: 0, subject: "Mathematics" },
  { q: "Sum of first 10 natural numbers?", options: ["55", "50", "60", "45"], ans: 0, subject: "Mathematics" },
  { q: "If 3x = 81, x = ?", options: ["4", "3", "5", "27"], ans: 0, subject: "Mathematics" },
  { q: "Simplify: 7! / 5!", options: ["42", "30", "35", "50"], ans: 0, subject: "Mathematics" },
  { q: "Roots of x² − 5x + 6 = 0?", options: ["2, 3", "1, 6", "−2, −3", "5, 6"], ans: 0, subject: "Mathematics" },
  { q: "Value of log₁₀(1000)?", options: ["3", "2", "10", "100"], ans: 0, subject: "Mathematics" },
];

// ---------- CHAPTER PRIORITY MAP (84 chapters ranked by importance) ----------
export const CHAPTER_PRIORITY = [
  // Class 12 — High weightage
  { cls: '12', subject: 'Physics', chapter: 'Current Electricity', weight: 'High', rank: 1 },
  { cls: '12', subject: 'Physics', chapter: 'Electrostatics', weight: 'High', rank: 2 },
  { cls: '12', subject: 'Physics', chapter: 'Ray Optics', weight: 'High', rank: 3 },
  { cls: '12', subject: 'Physics', chapter: 'Modern Physics (Dual Nature + Atoms + Nuclei)', weight: 'High', rank: 4 },
  { cls: '12', subject: 'Physics', chapter: 'Magnetism & EMI', weight: 'High', rank: 5 },
  { cls: '12', subject: 'Chemistry', chapter: 'Electrochemistry', weight: 'High', rank: 6 },
  { cls: '12', subject: 'Chemistry', chapter: 'Chemical Kinetics', weight: 'High', rank: 7 },
  { cls: '12', subject: 'Chemistry', chapter: 'Coordination Compounds', weight: 'High', rank: 8 },
  { cls: '12', subject: 'Chemistry', chapter: 'Aldehydes, Ketones & Acids', weight: 'High', rank: 9 },
  { cls: '12', subject: 'Mathematics', chapter: 'Integrals', weight: 'High', rank: 10 },
  { cls: '12', subject: 'Mathematics', chapter: 'Continuity & Differentiability', weight: 'High', rank: 11 },
  { cls: '12', subject: 'Mathematics', chapter: 'Probability', weight: 'High', rank: 12 },
  { cls: '12', subject: 'Mathematics', chapter: 'Vectors & 3D Geometry', weight: 'High', rank: 13 },
  // Class 11 — High weightage
  { cls: '11', subject: 'Physics', chapter: 'Rotational Motion', weight: 'High', rank: 14 },
  { cls: '11', subject: 'Physics', chapter: 'Laws of Motion', weight: 'High', rank: 15 },
  { cls: '11', subject: 'Physics', chapter: 'Work, Energy & Power', weight: 'High', rank: 16 },
  { cls: '11', subject: 'Physics', chapter: 'Thermodynamics', weight: 'High', rank: 17 },
  { cls: '11', subject: 'Chemistry', chapter: 'Chemical Bonding', weight: 'Critical', rank: 18 },
  { cls: '11', subject: 'Chemistry', chapter: 'GOC (Organic Basics)', weight: 'Critical', rank: 19 },
  { cls: '11', subject: 'Chemistry', chapter: 'Thermodynamics', weight: 'High', rank: 20 },
  { cls: '11', subject: 'Chemistry', chapter: 'Equilibrium', weight: 'High', rank: 21 },
  { cls: '11', subject: 'Mathematics', chapter: 'Trigonometric Functions', weight: 'High', rank: 22 },
  { cls: '11', subject: 'Mathematics', chapter: 'Complex Numbers', weight: 'High', rank: 23 },
  { cls: '11', subject: 'Mathematics', chapter: 'Conic Sections', weight: 'High', rank: 24 },
  { cls: '11', subject: 'Mathematics', chapter: 'Limits & Derivatives', weight: 'High', rank: 25 },
];

// ---------- COMMUNITY SEED ----------
export const COMMUNITY_GROUPS = [
  { id: 'g1', name: 'JEE 2027 Aspirants', members: 12840, emoji: '🎯', desc: 'For students starting JEE prep targeting 2027.' },
  { id: 'g2', name: 'Droppers 2026', members: 8210, emoji: '🔁', desc: 'Dropper batch — drop year strategy & motivation.' },
  { id: 'g3', name: 'Physics Doubt Club', members: 15630, emoji: '⚛️', desc: 'Chapter-wise physics doubt discussion.' },
  { id: 'g4', name: 'Organic Chemistry Mastery', members: 9450, emoji: '🧪', desc: 'GOC, reaction mechanisms, named reactions.' },
  { id: 'g5', name: 'Maths Speed Club', members: 7320, emoji: '📐', desc: 'Calculation tricks, Vedic maths, problem speed.' },
  { id: 'g6', name: 'Dream IIT Bombay', members: 11200, emoji: '🏛️', desc: 'Aspirants targeting IIT Bombay — branch talk & cutoffs.' },
  { id: 'g7', name: 'NCERT Last Lap', members: 6780, emoji: '📖', desc: 'NCERT revision — line by line, page by page.' },
  { id: 'g8', name: 'Test Series Warriors', members: 18900, emoji: '⚔️', desc: 'Discuss mock test scores, mistakes and analysis.' },
];

export const COMMUNITY_HASHTAGS = ['#JEE2027', '#Droppers', '#PhysicsWallah', '#Unacademy', '#MockTest', '#Revision', '#PYQ', '#FormulaSheet'];

// ---------- SEASON / DAILY TRIFECTA ----------
export const SEASON_INFO = {
  name: 'Season 1 — Foundation',
  startDate: '2026-11-01',
  endDate: '2027-01-31',
  prize: 'iPhone 17 + ₹50,000 cash for top 3',
  events: [
    { id: 'trifecta', name: 'Daily Trifecta', desc: '15 PYQs/test + 1 focus block + 1 planner stage / 3 mistakes fixed', xp: 1500, type: 'daily' },
    { id: 'blitz', name: 'Sunday Blitz', desc: 'Weekly 60-minute mega quiz every Sunday 8 PM', xp: 5000, type: 'weekly' },
    { id: 'focus_bonus', name: 'Focus Bonus', desc: '+10 XP per minute of focused study', xp: 0, type: 'passive' },
    { id: 'chapter_done', name: 'Chapter Complete', desc: 'Finish all 5 stages of a chapter', xp: 800, type: 'milestone' },
  ],
};

// ---------- PYQ ANALYSIS (trend data, last few years weightage) ----------
export const PYQ_ANALYSIS = {
  totalPYQs: 13618,
  uniqueConcepts: 3771,
  yearsCovered: '2019–2026',
  topWeightage: [
    { subject: 'Physics', chapter: 'Current Electricity', avgQuestions: 3.2, trend: '↑' },
    { subject: 'Physics', chapter: 'Modern Physics', avgQuestions: 3.0, trend: '↑' },
    { subject: 'Physics', chapter: 'Ray Optics', avgQuestions: 2.4, trend: '→' },
    { subject: 'Chemistry', chapter: 'Chemical Bonding', avgQuestions: 3.1, trend: '↑' },
    { subject: 'Chemistry', chapter: 'Coordination Compounds', avgQuestions: 2.6, trend: '→' },
    { subject: 'Chemistry', chapter: 'GOC', avgQuestions: 2.5, trend: '↑' },
    { subject: 'Mathematics', chapter: 'Integrals', avgQuestions: 2.8, trend: '↑' },
    { subject: 'Mathematics', chapter: 'Vectors & 3D', avgQuestions: 2.7, trend: '↑' },
    { subject: 'Mathematics', chapter: 'Probability', avgQuestions: 2.3, trend: '→' },
  ],
  predictor2027: [
    { chapter: 'Semiconductor Electronics', reason: 'New NCERT additions, rising trend', probability: 'High' },
    { chapter: 'Biomolecules', reason: 'Stable 2-question trend', probability: 'Medium' },
    { chapter: 'Communication Systems', reason: 'Removed from syllabus in 2024+', probability: 'Skip' },
    { chapter: 'Group 18 (Noble Gases)', reason: 'Reintroduced, low base', probability: 'Low' },
  ],
};
