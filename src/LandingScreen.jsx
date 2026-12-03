import { useState, useEffect, useRef } from 'react';
import { auth } from './firebase';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import AuthScreen from './AuthScreen';

// Padhona.com-inspired landing — dark, neon-orange accent, "spaces" structure.
const NAV_LINKS = ['Home', 'Learn', 'Plan & Focus', 'Community', 'Pricing', 'Play & Compete', 'Free Resources'];

const HERO_STATS = [
  { value: '13,618', label: 'PYQs' },
  { value: '3,771', label: 'concepts' },
  { value: '40', label: 'tools' },
  { value: '1,299', label: 'tests' },
];

// Demo preview cards (the "poke it" tiles from padhona)
const DEMO_CARDS = [
  { id: 'pyq', title: 'Unique PYQs', accent: 'orange',
    body: (
      <div className="space-y-1.5">
        {['1 attempt', '3 attempts', '5 attempts', '8 attempts', '12 attempts'].map((a, i) => (
          <div key={i} className="flex items-center justify-between text-[11px]">
            <span className="text-gray-400 truncate">Q{i + 1}. {['Rotational Motion', 'Thermodynamics', 'Current Electricity', 'Optics', 'Vectors'][i]}</span>
            <span className={`px-1.5 py-0.5 rounded ${i < 2 ? 'bg-orange-500/20 text-orange-300' : 'bg-white/5 text-gray-500'}`}>{a}</span>
          </div>
        ))}
      </div>
    ) },
  { id: 'focus', title: 'Focus Mode', accent: 'amber',
    body: (
      <div className="flex flex-col items-center justify-center py-3">
        <div className="text-4xl font-extrabold bg-gradient-to-r from-orange-400 to-amber-300 bg-clip-text text-transparent">25:00</div>
        <div className="w-full h-1.5 bg-white/10 rounded-full mt-2 overflow-hidden">
          <div className="h-full w-2/3 bg-gradient-to-r from-orange-500 to-amber-400 rounded-full"></div>
        </div>
        <p className="text-[10px] text-gray-500 mt-1.5">Physics · in session</p>
      </div>
    ) },
  { id: 'arena', title: 'Mind Arena', accent: 'rose',
    body: (
      <div className="flex flex-col items-center py-3">
        <div className="text-3xl font-extrabold text-white">1200</div>
        <p className="text-[10px] text-gray-500 mb-1">your rating</p>
        <span className="px-2 py-1 rounded-full bg-green-500/15 text-green-400 text-[10px] font-bold">+12 ↑</span>
      </div>
    ) },
  { id: 'papers', title: 'PYQ Papers', accent: 'orange',
    body: (
      <div className="grid grid-cols-5 gap-1 py-1">
        {Array.from({ length: 15 }).map((_, i) => (
          <div key={i} className={`aspect-square rounded text-[8px] flex items-center justify-center font-bold ${
            [0, 2, 5, 7, 9].includes(i) ? 'bg-orange-500/30 text-orange-200' : [1, 3, 11].includes(i) ? 'bg-amber-400/20 text-amber-300' : 'bg-white/5 text-gray-600'
          }`}>{i + 1}</div>
        ))}
      </div>
    ) },
  { id: 'planner', title: 'Planner', accent: 'amber',
    body: (
      <div className="space-y-1.5 py-1">
        {['Theory', 'DPP', 'PYQs', 'Revision', 'Test'].map((s, i) => (
          <div key={s} className="flex items-center gap-2 text-[11px]">
            <span className={`w-3 h-3 rounded-full ${i < 2 ? 'bg-green-500' : i === 2 ? 'bg-orange-500' : 'bg-white/10'}`}></span>
            <span className={i < 2 ? 'text-gray-400 line-through' : 'text-gray-300'}>{s}</span>
          </div>
        ))}
      </div>
    ) },
  { id: 'season', title: 'Season XP', accent: 'rose',
    body: (
      <div className="py-1">
        <div className="flex items-center justify-between text-[11px] mb-1.5">
          <span className="text-gray-400">Daily Trifecta</span>
          <span className="text-orange-300 font-bold">1 / 3</span>
        </div>
        <div className="space-y-1">
          {['15 PYQs', 'Focus block', 'DPP'].map((t, i) => (
            <div key={t} className="flex items-center gap-2 text-[11px]">
              <span className={`w-3 h-3 rounded ${i === 0 ? 'bg-green-500' : 'border border-white/20'}`}></span>
              <span className={i === 0 ? 'text-gray-500 line-through' : 'text-gray-300'}>{t}</span>
            </div>
          ))}
        </div>
      </div>
    ) },
];

// The five "spaces" — each is a numbered section with a description and feature bullets.
const SPACES = [
  { num: '01', name: 'Learn', tagline: 'Study Physics, Chemistry and Maths chapter by chapter.',
    desc: 'Notes, linked PYQs and mentors to clear your doubts — all in one place.',
    features: ['Chapter Priority Map', 'Topic Lists', 'PYQ Papers', 'Chapter-wise PYQ Tests', 'Unique PYQs', 'PYQ Analysis & 2027 Predictor', 'Test Series & Mocks', 'Notes Library', 'Flash Cards', 'NCERT to PYQ Mapping'] },
  { num: '02', name: 'Plan & Focus', tagline: 'Build a study plan that fits your exam date.',
    desc: 'Stay focused with timed sessions and track every hour you put in.',
    features: ['AI Mentor — 7-day plan from your backlog', 'Planner Maker — stage-by-stage tracking', 'Focus Mode — distraction-free timer', 'Mistakes Journal', 'Self-Test Analysis', 'Season XP & Prizes'] },
  { num: '03', name: 'Community', tagline: 'Follow friends, share notes, find your tribe.',
    desc: 'Lakhs of JEE aspirants discussing problems and strategy together.',
    features: ['Global Chat — one live room', 'Social Profile & Feed', 'Search for Peers', 'Exam Communities & Batches', 'College Counselling'] },
  { num: '04', name: 'Play & Compete', tagline: 'Weekly contests, leaderboards, quick duels.',
    desc: 'Sharpen your brain with rated duels and climb the leaderboard.',
    features: ['Exam Contests', 'Rating & Leaderboards', 'Mind Arena — 1-3 min duels', 'IQ Calculator'] },
  { num: '05', name: 'Free Resources', tagline: 'Chapter roadmap, one-shots, free material.',
    desc: 'No login needed. Free one-shot lectures, notes, PYQs and formula sheets.',
    features: ['Chapter Roadmap & One Shots', 'One Shot Planner', 'Manzil & Mission One Shots', 'Free Study Material', 'JEE Main & Advanced PYQs', 'Formula Sheets', 'Cut-offs & Ranks'] },
];

const ACCENT = {
  orange: 'from-orange-500/20 to-transparent border-orange-500/30 text-orange-300',
  amber: 'from-amber-400/20 to-transparent border-amber-400/30 text-amber-200',
  rose: 'from-rose-500/20 to-transparent border-rose-500/30 text-rose-300',
};

function Reveal({ children, delay = 0, className = '' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.12 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return (
    <div ref={ref} className={className}
      style={{ opacity: visible ? 1 : 0, transform: visible ? 'translateY(0)' : 'translateY(36px)',
        transition: `opacity 0.8s cubic-bezier(0.16,1,0.3,1) ${delay}ms, transform 0.8s cubic-bezier(0.16,1,0.3,1) ${delay}ms` }}>
      {children}
    </div>
  );
}

export default function LandingScreen() {
  const [showAuth, setShowAuth] = useState(false);
  const [lang, setLang] = useState('EN');

  const quickGoogleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try { await signInWithPopup(auth, provider); }
    catch (e) { setShowAuth(true); }
  };
  if (showAuth) return <AuthScreen />;

  return (
    <div className="min-h-screen bg-[#030407] text-white overflow-x-hidden relative">

      {/* Aurora background blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute w-[600px] h-[600px] rounded-full blur-[120px] opacity-30"
          style={{ background: 'radial-gradient(circle, #3cfbab, transparent 70%)', top: '-5%', left: '10%' }}></div>
        <div className="absolute w-[500px] h-[500px] rounded-full blur-[100px] opacity-20"
          style={{ background: 'radial-gradient(circle, #00ff95, transparent 70%)', top: '35%', right: '5%' }}></div>
        <div className="absolute w-[400px] h-[400px] rounded-full blur-[100px] opacity-15"
          style={{ background: 'radial-gradient(circle, #48ec5e, transparent 70%)', bottom: '5%', left: '40%' }}></div>
      </div>

      {/* Grid overlay */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.025]"
        style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)', backgroundSize: '50px 50px' }}></div>

      {/* ============ NAVBAR ============ */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-black/40 border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-amber-500 rounded-lg flex items-center justify-center font-extrabold text-sm shadow-lg shadow-orange-500/40">J</div>
            <div className="flex flex-col leading-none">
              <span className="text-base font-extrabold">JEE PRO</span>
              <span className="text-[9px] text-gray-500">by Rush </span>
            </div>
          </div>
          <div className="hidden lg:flex items-center gap-5 text-sm text-gray-400">
            {NAV_LINKS.map(l => <a key={l} href="#spaces" className="hover:text-white transition-colors">{l}</a>)}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setLang(lang === 'EN' ? 'हिं' : 'EN')}
              className="hidden sm:inline-flex text-xs font-bold text-gray-400 hover:text-white px-2 py-1 rounded border border-white/10">
              {lang === 'EN' ? 'EN' : 'हिं'}
            </button>
            <button onClick={() => setShowAuth(true)} className="text-sm text-gray-300 px-3 py-2 hover:text-white transition-colors">Log in</button>
            <button onClick={quickGoogleLogin}
              className="text-sm font-bold bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2 rounded-lg shadow-lg shadow-orange-500/30 hover:shadow-orange-500/50 hover:scale-[1.03] transition-all">
              Join Free
            </button>
          </div>
        </div>
      </nav>

      {/* ============ HERO ============ */}
      <section className="relative pt-32 pb-16 px-4">
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <Reveal>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-medium mb-6">
              <span className="text-orange-400">✦</span>
              JEE Main & Advanced · 2027
              <span className="text-orange-400">→</span>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tighter leading-[1.05] mb-6">
               JEE prep tough? <br/>
               Fix your JEE prep.{' '}
              <span className="bg-gradient-to-r from-orange-400 via-amber-300 to-orange-400 bg-clip-text text-transparent" style={{ backgroundSize: '200% 200%', animation: 'gradientShift 6s ease infinite' }}>
               join JEE Pro now!
              </span>
            </h1>
          </Reveal>

          <Reveal delay={200}>
            <p className="text-base md:text-lg text-gray-400 max-w-2xl mx-auto mb-4">
              JEE Main & Advanced, all in one place.
            </p>
            <p className="text-xs text-gray-600 mb-8"></p>
          </Reveal>

          <Reveal delay={300}>
            <div className="flex flex-col sm:flex-row gap-3 justify-center items-center mb-12">
              <button onClick={quickGoogleLogin}
                className="group bg-gradient-to-r from-orange-500 to-amber-500 px-7 py-3.5 rounded-xl font-bold shadow-xl shadow-orange-500/40 hover:shadow-orange-500/60 flex items-center gap-2 transition-all hover:scale-[1.03]">
                Start free
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </button>
              <a href="#spaces" className="text-gray-300 hover:text-white px-7 py-3.5 rounded-xl font-bold border border-white/10 hover:bg-white/5 transition-all">
                See what's inside
              </a>
            </div>
          </Reveal>

          {/* Hero stats */}
          <Reveal delay={400}>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
              {HERO_STATS.map((s, i) => (
                <div key={i} className="text-center">
                  <div className="text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-white to-gray-500 bg-clip-text text-transparent">{s.value}</div>
                  <div className="text-xs text-gray-500 mt-1">{s.label}</div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============ DEMO CARDS (poke it) ============ */}
      <section className="relative px-4 pb-20">
        <div className="max-w-6xl mx-auto">
          <Reveal>
            <p className="text-center text-sm text-orange-400 font-bold mb-6">Bas Jee PRO Nothing else.</p>
          </Reveal>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {DEMO_CARDS.map((c, i) => (
              <Reveal key={c.id} delay={i * 70}>
                <div className={`group p-3 rounded-2xl bg-white/[0.03] border border-white/10 bg-gradient-to-br ${ACCENT[c.accent]} hover:scale-[1.03] transition-all cursor-pointer h-full`}>
                  <p className={`text-[10px] font-bold uppercase tracking-wider mb-2 ${ACCENT[c.accent].split(' ').pop()}`}>{c.title}</p>
                  {c.body}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ FIVE SPACES ============ */}
      <section id="spaces" className="relative px-4 py-20">
        <div className="max-w-5xl mx-auto">
          <Reveal className="text-center mb-14">
            <h2 className="text-4xl md:text-5xl font-extrabold mb-3">Five spaces</h2>
            <p className="text-gray-500 max-w-xl mx-auto">Everything a JEE day needs, in the order you need it.</p>
          </Reveal>

          <div className="space-y-16">
            {SPACES.map((sp, i) => (
              <Reveal key={sp.num} delay={i * 80}>
                <div className="grid md:grid-cols-[auto_1fr] gap-6 md:gap-10 items-start">
                  {/* Number + name */}
                  <div className="flex md:flex-col items-center md:items-start gap-3">
                    <span className="text-5xl md:text-6xl font-extrabold bg-gradient-to-b from-orange-500/40 to-orange-500/10 bg-clip-text text-transparent">{sp.num}</span>
                  </div>
                  <div>
                    <h3 className="text-2xl md:text-3xl font-extrabold mb-1">{sp.name}</h3>
                    <p className="text-orange-300 text-sm font-medium mb-2">{sp.tagline}</p>
                    <p className="text-gray-400 text-sm mb-4 max-w-2xl">{sp.desc}</p>
                    <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-1.5 max-w-2xl">
                      {sp.features.map(f => (
                        <li key={f} className="flex items-start gap-2 text-sm text-gray-300">
                          <span className="text-orange-400 mt-0.5">✦</span>
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                    <button onClick={quickGoogleLogin}
                      className="mt-5 text-sm font-bold text-orange-400 hover:text-orange-300 inline-flex items-center gap-1.5 group">
                      Open {sp.name} <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </button>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ FINAL CTA ============ */}
      <section className="px-4 py-24 relative">
        <div className="max-w-3xl mx-auto text-center">
          <Reveal>
            <div className="relative p-10 md:p-14 rounded-3xl bg-gradient-to-br from-orange-500/10 to-amber-500/5 border border-white/10 overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-orange-500/20 rounded-full blur-3xl"></div>
              <div className="relative">
                <h2 className="text-3xl md:text-4xl font-extrabold mb-3">padhlo chahe kahi se manzil milegi yahi se.</h2>
                <p className="text-gray-400 mb-7 max-w-md mx-auto">Join thousands of aspirants who prepped smart, not scattered.</p>
                <button onClick={quickGoogleLogin}
                  className="bg-white text-black px-7 py-3.5 rounded-xl font-bold hover:scale-105 shadow-2xl transition-transform">
                  Start free →
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============ FOOTER ============ */}
      <footer className="border-t border-white/5 px-4 py-12">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 bg-gradient-to-br from-orange-500 to-amber-500 rounded-lg flex items-center justify-center font-extrabold text-sm">J</div>
              <span className="font-extrabold">JEE PRO</span>
            </div>
            <p className="text-xs text-gray-500">Ask. Share. Learn. Grow Together. India's all-in-one community for JEE aspirants.</p>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Resources</h4>
            <ul className="space-y-2 text-sm text-gray-500">
              <li className="hover:text-white cursor-pointer">JEE Main PYQs</li>
              <li className="hover:text-white cursor-pointer">JEE Advanced PYQs</li>
              <li className="hover:text-white cursor-pointer">Formula Sheets</li>
              <li className="hover:text-white cursor-pointer">NCERT Mapping</li>
              <li className="hover:text-white cursor-pointer">Self-Test Analysis</li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Explore</h4>
            <ul className="space-y-2 text-sm text-gray-500">
              <li className="hover:text-white cursor-pointer">Learn</li>
              <li className="hover:text-white cursor-pointer">Plan & Focus</li>
              <li className="hover:text-white cursor-pointer">Community</li>
              <li className="hover:text-white cursor-pointer">Play & Compete</li>
              <li className="hover:text-white cursor-pointer">Free Resources</li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Support</h4>
            <ul className="space-y-2 text-sm text-gray-500">
              <li className="hover:text-white cursor-pointer">About Us</li>
              <li className="hover:text-white cursor-pointer">Help Centre</li>
              <li className="hover:text-white cursor-pointer">Privacy Policy</li>
              <li className="hover:text-white cursor-pointer">Terms of Use</li>
              <li className="hover:text-white cursor-pointer">Contact Us</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/5 pt-6 text-center text-xs text-gray-600">
          © 2026 JEE PRO · by Rush · All rights reserved.
        </div>
      </footer>
    </div>
  );
}
