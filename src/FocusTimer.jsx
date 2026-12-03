import { useState, useEffect, useRef } from 'react';
import { auth, db } from './firebase';
import { collection, addDoc, query, orderBy, limit, onSnapshot, where } from 'firebase/firestore';

// Focus music - using free audio URLs that actually work
const FOCUS_MUSIC = [
  { id: 'lofi', name: 'Lo-Fi Beats', emoji: '🎵', url: 'https://cdn.pixabay.com/audio/2022/10/30/audio_347111d654.mp3' },
  { id: 'rain', name: 'Rain Sound', emoji: '🌧️', url: 'https://cdn.pixabay.com/audio/2022/03/15/audio_8e9a3d7d2f.mp3' },
  { id: 'forest', name: 'Forest', emoji: '🌳', url: 'https://cdn.pixabay.com/audio/2022/03/15/audio_c8c8a7d67e.mp3' },
  { id: 'piano', name: 'Piano', emoji: '🎹', url: 'https://cdn.pixabay.com/audio/2022/11/22/audio_febc508d42.mp3' },
  { id: 'none', name: 'Silence', emoji: '🔇', url: '' },
];

const SUBJECTS = ['Physics', 'Chemistry', 'Mathematics', 'Revision', 'Test'];
const PRESETS = [
  { name: 'Pomodoro', focus: 25, break: 5, label: '25/5' },
  { name: 'Deep Work', focus: 50, break: 10, label: '50/10' },
  { name: 'Quick', focus: 15, break: 3, label: '15/3' },
  { name: 'Marathon', focus: 90, break: 20, label: '90/20' },
];

export default function FocusTimer({ user, onComplete }) {
  const [mode, setMode] = useState('setup'); // setup, focus, break, done
  const [subject, setSubject] = useState('Physics');
  const [preset, setPreset] = useState(PRESETS[0]);
  const [customFocus, setCustomFocus] = useState(25);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [strictMode, setStrictMode] = useState(false);
  const [music, setMusic] = useState('none');
  const [showMusic, setShowMusic] = useState(false);
  const [sessions, setSessions] = useState([]);
  const [totalTimeToday, setTotalTimeToday] = useState(0);
  const [streak, setStreak] = useState(0);
  const timerRef = useRef(null);

  const focusTime = preset === 'custom' ? customFocus : preset.focus;
  const breakTime = preset === 'custom' ? 5 : preset.break;

  // Load sessions from Firestore
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'focus_sessions'), where('userId', '==', user.uid), orderBy('time', 'desc'), limit(20));
    const unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setSessions(data);
      // Calculate today's total
      const today = new Date().toDateString();
      const todayMs = data.filter(s => new Date(s.time).toDateString() === today).reduce((acc, s) => acc + (s.duration || 0), 0);
      setTotalTimeToday(todayMs);
      // Calculate streak
      calculateStreak(data);
    }, (err) => console.error('Focus sessions error:', err));
    return () => unsub();
  }, [user]);

  const calculateStreak = (data) => {
    if (data.length === 0) { setStreak(0); return; }
    const days = new Set();
    data.forEach(s => days.add(new Date(s.time).toDateString()));
    const sortedDays = Array.from(days).map(d => new Date(d)).sort((a, b) => b - a);
    let streakCount = 0;
    let today = new Date();
    today.setHours(0, 0, 0, 0);
    for (const day of sortedDays) {
      const d = new Date(day);
      d.setHours(0, 0, 0, 0);
      const diff = (today - d) / (1000 * 60 * 60 * 24);
      if (diff === streakCount) streakCount++;
      else break;
    }
    setStreak(streakCount);
  };

  // Timer logic
  useEffect(() => {
    if (mode !== 'focus' && mode !== 'break') return;
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          if (mode === 'focus') {
            // Save session to Firestore
            saveSession();
            // Switch to break
            setMode('break');
            return breakTime * 60;
          } else {
            // Break done -> back to focus
            setMode('focus');
            return focusTime * 60;
          }
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [mode]);

  const saveSession = async () => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'focus_sessions'), {
        userId: user.uid,
        subject,
        duration: focusTime, // minutes
        date: new Date().toDateString(),
        time: Date.now()
      });
    } catch (e) { console.error('Save session error:', e); }
  };

  const startSession = () => {
    setTimeLeft(focusTime * 60);
    setMode('focus');
  };

  const stopSession = () => {
    if (strictMode && mode === 'focus') {
      const confirm = window.confirm('Strict Mode is ON! Are you sure you want to quit? This will break your focus streak. 🔒');
      if (!confirm) return;
    }
    clearInterval(timerRef.current);
    setMode('setup');
    setTimeLeft(focusTime * 60);
  };

  const finishSession = () => {
    clearInterval(timerRef.current);
    setMode('setup');
    setTimeLeft(focusTime * 60);
    if (onComplete) onComplete();
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const formatDuration = (minutes) => {
    if (minutes < 60) return `${minutes}m`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  };

  // Progress percentage for circular timer
  const totalSeconds = mode === 'break' ? breakTime * 60 : focusTime * 60;
  const progress = totalSeconds > 0 ? ((totalSeconds - timeLeft) / totalSeconds) * 100 : 0;
  const circumference = 2 * Math.PI * 90;
  const dashOffset = circumference - (progress / 100) * circumference;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-1">⏱️ Focus Timer</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">Stay focused. Track progress. Build streaks.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-gradient-to-br from-pink-500 to-rose-500 text-white p-4 rounded-2xl text-center shadow-lg">
          <div className="text-2xl mb-1">🔥</div>
          <p className="text-2xl font-extrabold">{streak}</p>
          <p className="text-[10px] uppercase opacity-90 tracking-wider">Day Streak</p>
        </div>
        <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl text-center border border-gray-100 dark:border-slate-700">
          <div className="text-2xl mb-1">⏰</div>
          <p className="text-2xl font-extrabold text-pink-600">{formatDuration(totalTimeToday)}</p>
          <p className="text-[10px] text-gray-400 uppercase tracking-wider">Today</p>
        </div>
        <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl text-center border border-gray-100 dark:border-slate-700">
          <div className="text-2xl mb-1">📚</div>
          <p className="text-2xl font-extrabold text-blue-600">{sessions.length}</p>
          <p className="text-[10px] text-gray-400 uppercase tracking-wider">Sessions</p>
        </div>
      </div>

      {/* Setup or Active Timer */}
      {mode === 'setup' ? (
        <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-gray-100 dark:border-slate-700 shadow-sm">
          <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">🎯 Setup Your Focus Session</h3>

          {/* Subject Selection */}
          <div className="mb-6">
            <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Subject</label>
            <div className="grid grid-cols-5 gap-2">
              {SUBJECTS.map(s => (
                <button
                  key={s}
                  onClick={() => setSubject(s)}
                  className={`p-3 rounded-xl text-xs font-bold transition-all ${subject === s ? 'bg-gradient-to-br from-pink-500 to-rose-500 text-white shadow-lg scale-105' : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200'}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Preset Selection */}
          <div className="mb-6">
            <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Duration Preset</label>
            <div className="grid grid-cols-4 gap-2 mb-3">
              {PRESETS.map(p => (
                <button
                  key={p.name}
                  onClick={() => setPreset(p)}
                  className={`p-3 rounded-xl text-xs font-bold transition-all ${preset.name === p.name ? 'bg-blue-600 text-white shadow-lg scale-105' : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200'}`}
                >
                  <div>{p.name}</div>
                  <div className="text-[10px] opacity-80">{p.label} min</div>
                </button>
              ))}
            </div>
          </div>

          {/* Strict Mode Toggle */}
          <div className="mb-6 flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800">
            <div>
              <p className="font-bold text-sm text-gray-800 dark:text-white">🔒 Strict Mode</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Can't quit session early. Stay committed!</p>
            </div>
            <button
              onClick={() => setStrictMode(!strictMode)}
              className={`relative w-12 h-6 rounded-full transition-colors ${strictMode ? 'bg-red-500' : 'bg-gray-300 dark:bg-slate-600'}`}
            >
              <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${strictMode ? 'translate-x-6' : ''}`}></span>
            </button>
          </div>

          {/* Music Selection */}
          <div className="mb-6">
            <label className="block text-xs font-bold text-gray-500 uppercase mb-2">🎵 Focus Music</label>
            <div className="grid grid-cols-4 gap-2">
              {FOCUS_MUSIC.map(m => (
                <button
                  key={m.id}
                  onClick={() => setMusic(m.id)}
                  className={`p-3 rounded-xl text-xs font-bold transition-all ${music === m.id ? 'bg-rose-600 text-white shadow-lg scale-105' : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200'}`}
                >
                  <div className="text-xl mb-1">{m.emoji}</div>
                  {m.name}
                </button>
              ))}
            </div>
          </div>

          {/* Start Button */}
          <button
            onClick={startSession}
            className="w-full bg-gradient-to-r from-pink-600 to-rose-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-pink-500/30 hover:scale-[1.02] transition-transform"
          >
            🚀 Start Focus Session ({focusTime} min)
          </button>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-gray-100 dark:border-slate-700 shadow-sm text-center">
          {/* Circular Timer */}
          <div className="relative w-64 h-64 mx-auto mb-6">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
              <circle cx="100" cy="100" r="90" stroke="currentColor" strokeWidth="8" fill="none" className="text-gray-200 dark:text-slate-700" />
              <circle
                cx="100" cy="100" r="90"
                stroke="url(#gradient)"
                strokeWidth="8"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset 1s linear' }}
              />
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ec4899" />
                  <stop offset="100%" stopColor="#f43f5e" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">{mode === 'focus' ? '🎯 FOCUSING' : '☕ BREAK'}</p>
              <p className="text-5xl font-extrabold text-gray-900 dark:text-white">{formatTime(timeLeft)}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">{subject}</p>
            </div>
          </div>

          {/* Music Player - Real audio that plays */}
          {music !== 'none' && mode === 'focus' && (
            <div className="mb-4">
              <button
                onClick={() => {
                  const audio = document.getElementById('focus-audio');
                  if (audio) {
                    if (audio.paused) {
                      audio.play().catch(e => console.log('Play blocked:', e));
                      setShowMusic(true);
                    } else {
                      audio.pause();
                      setShowMusic(false);
                    }
                  }
                }}
                className="text-xs font-bold text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-2 mx-auto"
              >
                {showMusic ? '⏸ Pause Music' : '▶ Play Music'}
              </button>
              <audio
                id="focus-audio"
                src={FOCUS_MUSIC.find(m => m.id === music)?.url}
                loop
                autoPlay
                className="hidden"
              />
            </div>
          )}

          {/* Controls */}
          <div className="flex gap-2 justify-center">
            {mode === 'break' ? (
              <button
                onClick={finishSession}
                className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-xl font-bold transition-colors"
              >
                ✅ Finish Session
              </button>
            ) : (
              <button
                onClick={stopSession}
                className={`px-8 py-3 rounded-xl font-bold transition-colors ${strictMode ? 'bg-gray-200 dark:bg-slate-700 text-gray-400' : 'bg-red-500 hover:bg-red-600 text-white'}`}
              >
                {strictMode ? '🔒 Strict Mode On' : '⏹ Stop Session'}
              </button>
            )}
          </div>

          {strictMode && mode === 'focus' && (
            <p className="text-xs text-red-500 mt-3">⚠️ Strict mode is ON. You can't quit early!</p>
          )}
        </div>
      )}

      {/* Session History */}
      <div className="mt-6 bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-100 dark:border-slate-700">
        <h3 className="font-bold text-gray-800 dark:text-white mb-4">📊 Recent Sessions</h3>
        {sessions.length === 0 ? (
          <p className="text-gray-400 text-center py-6 text-sm">No sessions yet. Start your first focus session! 🚀</p>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {sessions.slice(0, 10).map(s => (
              <div key={s.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-700 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white text-xs font-bold ${s.subject === 'Physics' ? 'bg-pink-500' : s.subject === 'Chemistry' ? 'bg-green-500' : s.subject === 'Mathematics' ? 'bg-rose-500' : 'bg-blue-500'}`}>
                    {s.subject.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-gray-800 dark:text-white">{s.subject}</p>
                    <p className="text-[10px] text-gray-400">{new Date(s.time).toLocaleDateString()} · {new Date(s.time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                  </div>
                </div>
                <span className="text-sm font-bold text-pink-600">{formatDuration(s.duration)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
