import { useState, useEffect, useRef } from 'react';
import { COURSE_DATA, BOOKS_DATA, EAJEE_NOTES, PYQ_SHEETS_DATA } from './data';
import { auth, db } from './firebase';
import { onAuthStateChanged, signOut, updateProfile, sendEmailVerification, reload } from 'firebase/auth';
import { collection, addDoc, getDocs, query, orderBy, limit, onSnapshot, where, doc, updateDoc, getDoc, setDoc, deleteDoc } from 'firebase/firestore';
import AuthScreen from './AuthScreen';
import LandingScreen from './LandingScreen';
import FocusTimer from './FocusTimer';
import MentorScreen from './MentorScreen';
import PlannerScreen from './PlannerScreen';
import CommunityScreen from './CommunityScreen';
import MindArenaScreen from './MindArenaScreen';
import FlashcardsScreen from './FlashcardsScreen';
import MockTestScreen from './MockTestScreen';
import UniquePYQScreen from './UniquePYQScreen';
import IQCalculatorScreen from './IQCalculatorScreen';
import SeasonXPScreen from './SeasonXPScreen';
import RoadmapScreen from './RoadmapScreen';
import AIDoubtSolver from './AIDoubtSolver';

// ============ CUSTOM HOOKS ============

// Scroll animation hook - elements fade in when scrolled into view
function useScrollAnimation() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setVisible(true);
    }, { threshold: 0.1 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, visible];
}

// Page transition wrapper
function PageWrapper({ children, sectionId }) {
  const [key, setKey] = useState(0);
  useEffect(() => { setKey(k => k + 1); }, [sectionId]);
  return (
    <div key={key} className="page-enter">
      {children}
    </div>
  );
}

const FALLBACK_QUESTIONS = [
  { q: "What is the SI unit of Force?", options: ["Joule", "Newton", "Watt", "Pascal"], ans: 1, subject: "Physics" },
  { q: "Derivative of sin(x) is?", options: ["cos(x)", "-cos(x)", "sin(x)", "tan(x)"], ans: 0, subject: "Maths" },
  { q: "Which gas is known as laughing gas?", options: ["Nitrogen", "Nitrous Oxide", "Nitric Oxide", "Ammonia"], ans: 1, subject: "Chemistry" },
  { q: "Formula of Kinetic Energy is?", options: ["mgh", "mv", "1/2 mv²", "ma"], ans: 2, subject: "Physics" },
  { q: "Integral of 1/x is?", options: ["ln(x)", "x", "0", "1"], ans: 0, subject: "Maths" },
  { q: "Boiling point of water at sea level?", options: ["100°C", "90°C", "110°C", "80°C"], ans: 0, subject: "Chemistry" },
  { q: "Which is a vector quantity?", options: ["Mass", "Time", "Velocity", "Temperature"], ans: 2, subject: "Physics" },
  { q: "Value of Planck's constant approx?", options: ["6.6 × 10⁻³⁴", "3.14", "1.6 × 10⁻¹⁹", "9.8"], ans: 0, subject: "Physics" },
  { q: "sin²θ + cos²θ equals?", options: ["0", "1", "-1", "tan θ"], ans: 1, subject: "Maths" },
  { q: "Avogadro's number is?", options: ["6.022 × 10²³", "3.14 × 10⁸", "1.6 × 10⁻¹⁹", "9.8"], ans: 0, subject: "Chemistry" },
  { q: "What is the speed of light?", options: ["3 × 10⁸ m/s", "3 × 10⁶ m/s", "3 × 10⁴ m/s", "3 × 10² m/s"], ans: 0, subject: "Physics" },
  { q: "The pH of neutral solution is?", options: ["0", "7", "14", "1"], ans: 1, subject: "Chemistry" },
  { q: "Integral of x² is?", options: ["x³/3 + C", "2x + C", "x + C", "x² + C"], ans: 0, subject: "Maths" },
  { q: "Unit of electric resistance is?", options: ["Volt", "Ampere", "Ohm", "Watt"], ans: 2, subject: "Physics" },
  { q: "Number of elements in periodic table?", options: ["108", "118", "128", "98"], ans: 1, subject: "Chemistry" },
];

const FALLBACK_DPP = [
  { q: "A body of mass 2kg moving with velocity 10m/s. Its KE is?", options: ["50 J", "100 J", "200 J", "20 J"], ans: 1 },
  { q: "Dimensional formula of impulse?", options: ["[MLT⁻¹]", "[MLT⁻²]", "[ML²T⁻¹]", "[ML⁻¹T]"], ans: 0 },
  { q: "If F = 10N and a = 2m/s², mass is?", options: ["5 kg", "20 kg", "10 kg", "2 kg"], ans: 0 },
  { q: "Force of 5N acts on body for 2s. Impulse?", options: ["10 Ns", "5 Ns", "2.5 Ns", "7 Ns"], ans: 0 },
  { q: "Momentum of 10kg body moving at 5m/s?", options: ["50 kg·m/s", "15 kg·m/s", "2 kg·m/s", "5 kg·m/s"], ans: 0 },
];

const TEST_SERIES = [
  { id: 1, name: "Full Mock Test #1", type: "full", subject: "PCM", questions: 10, duration: 10 },
  { id: 2, name: "Physics Subject Test", type: "subject", subject: "Physics", questions: 5, duration: 5 },
  { id: 3, name: "Chemistry Quick Test", type: "subject", subject: "Chemistry", questions: 5, duration: 5 },
  { id: 4, name: "Maths Chapter Test", type: "chapter", subject: "Maths", questions: 5, duration: 5 },
];

const FALLBACK_QUOTES = [
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
  { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
  { text: "Don't watch the clock; do what it does. Keep going.", author: "Steve Jobs" },
  { text: "The only limit to our realization of tomorrow is our doubts of today.", author: "Franklin D. Roosevelt" },
  { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
  { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
  { text: "Success is not the key to happiness. Happiness is the key to success.", author: "Albert Schweitzer" },
  { text: "Your time is limited, don't waste it living someone else's life.", author: "Steve Jobs" },
  { text: "The harder you work for something, the greater you'll feel when you achieve it.", author: "Unknown" },
  { text: "Push yourself, because no one else is going to do it for you.", author: "Unknown" },
  { text: "Great things never come from comfort zones.", author: "Unknown" },
  { text: "Dream it. Wish it. Do it.", author: "Unknown" },
  { text: "Success doesn't just find you. You have to go out and get it.", author: "Unknown" },
  { text: "The key to success is to focus on goals, not obstacles.", author: "Unknown" },
];

const ACHIEVEMENTS = [
  { id: 1, icon: "🔥", title: "7-Day Streak", desc: "Study 7 days in a row", unlocked: false },
  { id: 2, icon: "🏆", title: "First Test", desc: "Complete your first test", unlocked: false },
  { id: 3, icon: "⭐", title: "Top 10", desc: "Reach top 10 on leaderboard", unlocked: false },
  { id: 4, icon: "📚", title: "Bookworm", desc: "Bookmark 10 PDFs", unlocked: false },
  { id: 5, icon: "🎯", title: "Sharp Shooter", desc: "Score 100% in a test", unlocked: false },
  { id: 6, icon: "🚀", title: "Fast Learner", desc: "Complete 5 chapters", unlocked: false },
];

const FORMULAS = {
  physics: [
    { title: "Kinematics", content: "v = u + at\ns = ut + ½ at²\nv² = u² + 2as" },
    { title: "Newton's Laws", content: "F = ma\nF₁ = -F₂ (Action-Reaction)\nMomentum p = mv" },
    { title: "Work, Energy & Power", content: "W = F·d·cosθ\nKE = ½ mv²\nPE = mgh\nP = W/t" },
  ],
  chemistry: [
    { title: "Mole Concept", content: "n = m/M\nn = N/Nₐ\nNₐ = 6.022 × 10²³" },
    { title: "Gas Laws", content: "PV = nRT\nP₁V₁/T₁ = P₂V₂/T₂" },
  ],
  maths: [
    { title: "Trigonometry", content: "sin²θ + cos²θ = 1\n1 + tan²θ = sec²θ\n1 + cot²θ = cosec²θ" },
    { title: "Calculus", content: "d/dx(sin x) = cos x\nd/dx(cos x) = -sin x\n∫xⁿ dx = xⁿ⁺¹/(n+1) + C" },
  ],
};

const SCHEDULE = [
  { day: "Mon", time: "9:00 AM", subject: "Physics", topic: "Laws of Motion", teacher: "Saleem Sir", color: "orange" },
  { day: "Mon", time: "11:00 AM", subject: "Chemistry", topic: "Chemical Bonding", teacher: "Faisal Sir", color: "green" },
  { day: "Tue", time: "9:00 AM", subject: "Mathematics", topic: "Trigonometry", teacher: "Tarun Sir", color: "rose" },
  { day: "Wed", time: "10:00 AM", subject: "Physics", topic: "Rotational Motion", teacher: "Saleem Sir", color: "orange" },
  { day: "Thu", time: "9:00 AM", subject: "Chemistry", topic: "Organic Chemistry", teacher: "Faisal Sir", color: "green" },
  { day: "Fri", time: "11:00 AM", subject: "Mathematics", topic: "Calculus", teacher: "Tarun Sir", color: "rose" },
  { day: "Sat", time: "10:00 AM", subject: "Physics", topic: "Revision + DPP", teacher: "Saleem Sir", color: "orange" },
];

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showLanding, setShowLanding] = useState(true); // Landing page first
  const [activeSection, setActiveSection] = useState('home');
  const [currentClass, setCurrentClass] = useState('11');
  const [currentFormulaSub, setCurrentFormulaSub] = useState('physics');
  const [pdfModal, setPdfModal] = useState({ isOpen: false, file: '', title: '' });
  const [chapterModal, setChapterModal] = useState({ isOpen: false, subject: '', chapter: null });
  const [darkMode, setDarkMode] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsedSections, setCollapsedSections] = useState({ Learn: true, Practice: true, Resources: true });
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [downloads, setDownloads] = useState(0);
  const [downloadedFiles, setDownloadedFiles] = useState([]); // List of downloaded PDFs
  const [showDownloadsModal, setShowDownloadsModal] = useState(false);
  const [notes, setNotes] = useState([]);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [todos, setTodos] = useState([]);
  const [todoInput, setTodoInput] = useState('');
  const [doubts, setDoubts] = useState([]);
  const [doubtText, setDoubtText] = useState('');
  const [doubtSubject, setDoubtSubject] = useState('');
  const [testResults, setTestResults] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [userPoints, setUserPoints] = useState(0);
  const [quote, setQuote] = useState(FALLBACK_QUOTES[0]);
  const [questions, setQuestions] = useState(FALLBACK_QUESTIONS);
  // Profile / Name change states
  const [userName, setUserName] = useState('');
  const [lastNameChange, setLastNameChange] = useState(null);
  const [editName, setEditName] = useState('');
  const [editingName, setEditingName] = useState(false);

  // Quiz states
  const [quizState, setQuizState] = useState({ active: false, questions: [], qIndex: 0, score: 0, finished: false, selected: null, answered: false });
  const [testState, setTestState] = useState({ active: false, test: null, questions: [], answers: {}, timeLeft: 0, finished: false });
  const [dppState, setDppState] = useState({ active: false, questions: [], qIndex: 0, score: 0, finished: false, selected: null, answered: false, timeLeft: 120 });

  // Focus sessions (for Mentor + SeasonXP)
  const [focusSessions, setFocusSessions] = useState([]);

  const searchRef = useRef(null);
  const testTimerRef = useRef(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setLoading(false);
      if (u) setShowLanding(false); // Hide landing if logged in
      // Only create the leaderboard entry once the email is verified,
      // so unverified (possibly fake) accounts never pollute the leaderboard.
      if (u && u.emailVerified) {
        await ensureUserDoc(u);
      }
    });
    return () => unsub();
  }, []);

  // Ensure user exists in leaderboard collection
  const ensureUserDoc = async (user) => {
    try {
      const userRef = doc(db, 'leaderboard', user.uid);
      const userSnap = await getDoc(userRef);
      if (!userSnap.exists()) {
        const initialName = user.displayName || user.email?.split('@')[0] || 'Student';
        await setDoc(userRef, {
          name: initialName,
          email: user.email,
          points: 0,
          tests: 0,
          avatar: initialName.charAt(0).toUpperCase(),
          lastNameChange: null, // null = first time change allowed, no cooldown yet
          time: Date.now()
        });
        setUserName(initialName);
        setLastNameChange(null);
      } else {
        const data = userSnap.data();
        setUserName(data.name || 'Student');
        setLastNameChange(data.lastNameChange || null);
      }
    } catch (e) {
      console.error('Error creating user doc:', e);
    }
  };

  // Name change handler with 2-month cooldown
  const handleChangeName = async () => {
    if (!editName.trim()) { alert('Please enter a new name'); return; }
    if (editName.trim().length < 3) { alert('Name must be at least 3 characters'); return; }

    // 2 months = ~60 days = 60 * 24 * 60 * 60 * 1000 ms
    const TWO_MONTHS_MS = 60 * 24 * 60 * 60 * 1000;
    if (lastNameChange) {
      const elapsed = Date.now() - lastNameChange;
      if (elapsed < TWO_MONTHS_MS) {
        const remainingMs = TWO_MONTHS_MS - elapsed;
        const remainingDays = Math.ceil(remainingMs / (24 * 60 * 60 * 1000));
        alert(`You can change your name again in ${remainingDays} days. Name can only be changed once every 2 months.`);
        return;
      }
    }

    try {
      const userRef = doc(db, 'leaderboard', user.uid);
      const newName = editName.trim();
      await updateDoc(userRef, {
        name: newName,
        avatar: newName.charAt(0).toUpperCase(),
        lastNameChange: Date.now()
      });
      // Also update Firebase Auth profile
      await updateProfile(user, { displayName: newName });
      setUserName(newName);
      setLastNameChange(Date.now());
      setEditingName(false);
      setEditName('');
      alert('Name changed successfully! 🎉 Next change will be available after 2 months.');
    } catch (e) {
      alert('Error changing name: ' + e.message);
    }
  };

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark'); else root.classList.remove('dark');
  }, [darkMode]);

  // Load localStorage data
  useEffect(() => {
    setRecentlyViewed(JSON.parse(localStorage.getItem('jee_recent') || '[]'));
    setDownloadedFiles(JSON.parse(localStorage.getItem('jee_downloaded_list') || '[]'));
    setBookmarks(JSON.parse(localStorage.getItem('jee_bookmarks') || '[]'));
    setDownloads(parseInt(localStorage.getItem('jee_downloads') || '0'));
  }, []);

  // Real-time: Leaderboard from Firestore
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'leaderboard'), orderBy('points', 'desc'), limit(50));
    const unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc, idx) => ({ id: doc.id, rank: idx + 1, ...doc.data() }));
      setLeaderboard(data);
      const me = data.find(d => d.id === user.uid);
      if (me) setUserPoints(me.points);
    }, (err) => {
      console.error('Leaderboard error:', err);
    });
    return () => unsub();
  }, [user]);

  // Real-time: Load questions from Firestore (fallback to hardcoded)
  useEffect(() => {
    const loadQuestions = async () => {
      try {
        const snapshot = await getDocs(collection(db, 'questions'));
        if (!snapshot.empty) {
          const data = snapshot.docs.map(d => d.data());
          setQuestions(data);
        }
      } catch (e) {
        console.error('Questions error:', e);
      }
    };
    loadQuestions();
  }, []);

  // Real-time: Quotes - fetch from Firestore or use fallback, pick random each time
  useEffect(() => {
    const loadQuote = async () => {
      try {
        const snapshot = await getDocs(collection(db, 'quotes'));
        const allQuotes = snapshot.empty ? FALLBACK_QUOTES : snapshot.docs.map(d => d.data());
        // Pick random quote on EVERY load
        const randomIdx = Math.floor(Math.random() * allQuotes.length);
        setQuote(allQuotes[randomIdx]);
      } catch (e) {
        const randomIdx = Math.floor(Math.random() * FALLBACK_QUOTES.length);
        setQuote(FALLBACK_QUOTES[randomIdx]);
      }
    };
    loadQuote();
  }, [activeSection]);

  // Real-time: Notes from Firestore
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'notes'), where('userId', '==', user.uid));
    const unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setNotes(data.sort((a, b) => b.time - a.time));
    }, (err) => console.error('Notes error:', err));
    return () => unsub();
  }, [user]);

  // Real-time: Todos from Firestore
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'todos'), where('userId', '==', user.uid));
    const unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setTodos(data.sort((a, b) => a.time - b.time));
    }, (err) => console.error('Todos error:', err));
    return () => unsub();
  }, [user]);

  // Real-time: Doubts from Firestore
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'doubts'), where('userId', '==', user.uid));
    const unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setDoubts(data.sort((a, b) => b.time - a.time));
    }, (err) => console.error('Doubts error:', err));
    return () => unsub();
  }, [user]);

  // Real-time: Test results from Firestore
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'test_results'), where('userId', '==', user.uid));
    const unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setTestResults(data.sort((a, b) => b.time - a.time));
    }, (err) => console.error('Test results error:', err));
    return () => unsub();
  }, [user]);

  // Real-time: Focus sessions (for Mentor + SeasonXP)
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'focus_sessions'), where('userId', '==', user.uid), orderBy('time', 'desc'), limit(30));
    const unsub = onSnapshot(q, (snapshot) => {
      setFocusSessions(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => console.error('Focus sessions error:', err));
    return () => unsub();
  }, [user]);

  useEffect(() => {
    const handler = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchResults([]);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (testState.active && testState.timeLeft > 0) {
      testTimerRef.current = setInterval(() => {
        setTestState(prev => {
          if (prev.timeLeft <= 1) {
            clearInterval(testTimerRef.current);
            return { ...prev, timeLeft: 0 };
          }
          return { ...prev, timeLeft: prev.timeLeft - 1 };
        });
      }, 1000);
      return () => clearInterval(testTimerRef.current);
    }
  }, [testState.active]);

  const handleSearch = (query) => {
    setSearchQuery(query);
    if (query.length < 2) { setSearchResults([]); return; }
    const results = [];
    const q = query.toLowerCase();
    Object.keys(COURSE_DATA).forEach(cls => {
      Object.keys(COURSE_DATA[cls]).forEach(subject => {
        COURSE_DATA[cls][subject].forEach(chapter => {
          if (chapter.name.toLowerCase().includes(q)) results.push({ ...chapter, subject, cls });
        });
      });
    });
    setSearchResults(results.slice(0, 8));
  };

  const openPDF = (file, title) => {
    if (!file || file === '#') { alert('PDF not available for this topic'); return; }
    setPdfModal({ isOpen: true, file: encodeURIComponent(file), title });
    setChapterModal({ isOpen: false, subject: '', chapter: null });
    const newRecent = [{ file, title, time: Date.now() }, ...recentlyViewed.filter(r => r.file !== file)].slice(0, 5);
    setRecentlyViewed(newRecent);
    localStorage.setItem('jee_recent', JSON.stringify(newRecent));
    const newDownloads = downloads + 1;
    setDownloads(newDownloads);
    localStorage.setItem('jee_downloads', newDownloads.toString());
    // Save to downloaded files list (deduplicated)
    const newDownloaded = [{ file, title, time: Date.now() }, ...downloadedFiles.filter(d => d.file !== file)].slice(0, 50);
    setDownloadedFiles(newDownloaded);
    localStorage.setItem('jee_downloaded_list', JSON.stringify(newDownloaded));
  };

  const toggleBookmark = (file, title) => {
    const existing = bookmarks.find(b => b.file === file);
    let newBookmarks;
    if (existing) newBookmarks = bookmarks.filter(b => b.file !== file);
    else newBookmarks = [...bookmarks, { file, title, time: Date.now() }];
    setBookmarks(newBookmarks);
    localStorage.setItem('jee_bookmarks', JSON.stringify(newBookmarks));
  };

  const openChapter = (subject, chapter) => setChapterModal({ isOpen: true, subject, chapter });

  // Award points to user
  const awardPoints = async (points) => {
    if (!user) return;
    try {
      const userRef = doc(db, 'leaderboard', user.uid);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        const current = userSnap.data();
        await updateDoc(userRef, {
          points: (current.points || 0) + points,
          tests: (current.tests || 0) + 1,
          time: Date.now()
        });
      }
    } catch (e) {
      console.error('Award points error:', e);
    }
  };

  // Save test result to Firestore
  const saveTestResult = async (result) => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'test_results'), {
        userId: user.uid,
        ...result,
        time: Date.now()
      });
      // Award points based on score
      const points = Math.round((result.score / result.total) * 100);
      await awardPoints(points);
    } catch (e) {
      console.error('Save test result error:', e);
    }
  };

  // Quiz functions
  const startQuiz = () => {
    const shuffled = [...questions].sort(() => Math.random() - 0.5).slice(0, 10);
    setQuizState({ active: true, questions: shuffled, qIndex: 0, score: 0, finished: false, selected: null, answered: false });
  };

  const answerQuiz = (idx) => {
    if (quizState.answered) return;
    const correct = quizState.questions[quizState.qIndex].ans;
    setQuizState({ ...quizState, selected: idx, answered: true, score: idx === correct ? quizState.score + 1 : quizState.score });
  };

  const nextQuiz = () => {
    if (quizState.qIndex + 1 < quizState.questions.length) {
      setQuizState({ ...quizState, qIndex: quizState.qIndex + 1, selected: null, answered: false });
    } else {
      setQuizState({ ...quizState, finished: true });
      saveTestResult({ type: 'quiz', name: 'Quick Quiz', score: quizState.score, total: quizState.questions.length });
    }
  };

  const resetQuiz = () => setQuizState({ active: false, questions: [], qIndex: 0, score: 0, finished: false, selected: null, answered: false });

  // Test functions
  const startTest = (test) => {
    const pool = [...questions, ...FALLBACK_DPP.map(q => ({ ...q, subject: 'Physics' }))];
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(test.questions, pool.length));
    setTestState({ active: true, test, questions: shuffled, answers: {}, timeLeft: test.duration * 60, finished: false });
  };

  const submitTest = () => {
    clearInterval(testTimerRef.current);
    let score = 0;
    testState.questions.forEach((q, i) => { if (testState.answers[i] === q.ans) score++; });
    saveTestResult({ type: 'test', name: testState.test.name, score, total: testState.questions.length });
    setTestState({ ...testState, active: false, finished: true });
  };

  const closeTest = () => {
    clearInterval(testTimerRef.current);
    setTestState({ active: false, test: null, questions: [], answers: {}, timeLeft: 0, finished: false });
  };

  // DPP functions
  const startDPP = () => {
    const shuffled = [...FALLBACK_DPP].sort(() => Math.random() - 0.5).slice(0, 5);
    setDppState({ active: true, questions: shuffled, qIndex: 0, score: 0, finished: false, selected: null, answered: false, timeLeft: 120 });
  };

  const answerDPP = (idx) => {
    if (dppState.answered) return;
    const correct = dppState.questions[dppState.qIndex].ans;
    setDppState({ ...dppState, selected: idx, answered: true, score: idx === correct ? dppState.score + 1 : dppState.score });
  };

  const nextDPP = () => {
    if (dppState.qIndex + 1 < dppState.questions.length) {
      setDppState({ ...dppState, qIndex: dppState.qIndex + 1, selected: null, answered: false });
    } else {
      setDppState({ ...dppState, finished: true });
      saveTestResult({ type: 'dpp', name: 'Daily DPP', score: dppState.score, total: dppState.questions.length });
    }
  };

  const resetDPP = () => setDppState({ active: false, questions: [], qIndex: 0, score: 0, finished: false, selected: null, answered: false, timeLeft: 120 });

  // Notes (Firestore)
  const addNote = async () => {
    if (!noteTitle.trim() || !noteContent.trim()) { alert('Please fill both fields'); return; }
    try {
      await addDoc(collection(db, 'notes'), {
        userId: user.uid,
        title: noteTitle.trim(),
        content: noteContent.trim(),
        time: Date.now()
      });
      setNoteTitle('');
      setNoteContent('');
    } catch (e) {
      alert('Error saving note: ' + e.message);
    }
  };

  const deleteNote = async (id) => {
    try { await deleteDoc(doc(db, 'notes', id)); }
    catch (e) { alert('Error: ' + e.message); }
  };

  // Todos (Firestore)
  const addTodo = async () => {
    if (!todoInput.trim()) return;
    try {
      await addDoc(collection(db, 'todos'), {
        userId: user.uid,
        text: todoInput.trim(),
        done: false,
        time: Date.now()
      });
      setTodoInput('');
    } catch (e) { alert('Error: ' + e.message); }
  };

  const toggleTodo = async (id, currentDone) => {
    try { await updateDoc(doc(db, 'todos', id), { done: !currentDone }); }
    catch (e) { console.error(e); }
  };

  const deleteTodo = async (id) => {
    try { await deleteDoc(doc(db, 'todos', id)); }
    catch (e) { console.error(e); }
  };

  // Doubts (Firestore)
  const submitDoubt = async () => {
    if (!doubtSubject || !doubtText) { alert('Please fill subject and doubt'); return; }
    try {
      await addDoc(collection(db, 'doubts'), {
        userId: user.uid,
        subject: doubtSubject,
        text: doubtText,
        status: 'pending',
        time: Date.now()
      });
      setDoubtText('');
      setDoubtSubject('');
      alert('Doubt submitted! Our team will answer soon.');
    } catch (e) { alert('Error: ' + e.message); }
  };

  // Resend verification email to the current (unverified) user.
  const handleResendVerification = async () => {
    if (!auth.currentUser) return;
    try {
      await sendEmailVerification(auth.currentUser, { url: window.location.origin });
      alert('Verification email sent again! Check your inbox (and spam folder).');
    } catch (e) {
      alert('Could not resend: ' + e.message);
    }
  };

  // Reload the current user to pick up the latest emailVerified status.
  const handleRefreshUser = async () => {
    if (!auth.currentUser) return;
    try {
      await reload(auth.currentUser);
      // onAuthStateChanged fires on reload in most cases, but force a state update as a fallback.
      setUser({ ...auth.currentUser });
    } catch (e) {
      alert('Could not refresh: ' + e.message);
    }
  };

  // Show Landing page first (before login)
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 via-orange-50 to-rose-100 dark:from-slate-950 dark:via-slate-900 dark:to-rose-950 relative overflow-hidden">
        {/* Animated blobs */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-orange-300/20 dark:bg-orange-500/10 rounded-full blur-3xl blob"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-rose-300/30 dark:bg-rose-500/15 rounded-full blur-3xl blob" style={{animationDelay: '3s'}}></div>

        <div className="relative flex flex-col items-center">
          {/* Logo with pulse glow */}
          <div className="relative mb-6">
            <div className="absolute inset-0 bg-gradient-to-br from-orange-500 to-rose-500 rounded-3xl blur-xl opacity-50 animate-pulse"></div>
            <div className="relative w-20 h-20 bg-gradient-to-br from-orange-500 via-rose-500 to-amber-500 rounded-3xl flex items-center justify-center text-white font-extrabold text-4xl shadow-2xl shadow-orange-500/40 pulse-glow float">
              J
            </div>
          </div>

          {/* Brand name */}
          <h1 className="text-2xl font-extrabold bg-gradient-to-r from-orange-600 via-rose-500 to-amber-500 bg-clip-text text-transparent mb-4">
            JEE PRO
          </h1>

          {/* Loading dots */}
          <div className="flex gap-2">
            <div className="w-3 h-3 bg-orange-500 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
            <div className="w-3 h-3 bg-red-500 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
            <div className="w-3 h-3 bg-orange-500 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
          </div>

          <p className="text-xs text-gray-500 dark:text-gray-400 mt-4 typing-cursor">Loading your dashboard</p>
        </div>
      </div>
    );
  }

  // If not logged in AND landing is showing -> show Landing page
  if (!user && showLanding) {
    return <LandingScreen />;
  }

  // If not logged in and user clicked "Sign In" -> show AuthScreen
  if (!user) return <AuthScreen />;

  // If logged in but email NOT verified -> show verification screen (Google users are auto-verified)
  if (!user.emailVerified) {
    return <VerifyEmailScreen user={user} onResend={handleResendVerification} onRefresh={handleRefreshUser} />;
  }

  const navItems = [
    { section: 'Home', collapsible: false, items: [
      { id: 'home', label: 'Dashboard', icon: '🏠' },
      { id: 'focus', label: 'Focus Timer', icon: '⏱️' },
    ]},
    { section: 'Learn', collapsible: true, items: [
      { id: 'library', label: 'Study Material', icon: '📚' },
      { id: 'roadmap', label: 'Free Roadmap', icon: '🛣️' },
      { id: 'flashcards', label: 'Flash Cards', icon: '🃏' },
      { id: 'doubtai', label: 'AI Doubt Solver', icon: '🤖' },
    ]},
    { section: 'Practice', collapsible: true, items: [
      { id: 'mock', label: 'Mock Tests (NTA)', icon: '📋' },
      { id: 'uniquepyq', label: 'Unique PYQs + X-Ray', icon: '🧩' },
      { id: 'dpp', label: 'Daily DPP', icon: '✍️' },
      { id: 'test', label: 'Test Series', icon: '📝' },
      { id: 'quiz', label: 'Quick Quiz', icon: '🧠' },
      { id: 'iq', label: 'IQ Calculator', icon: '🧮' },
    ]},
    { section: 'Plan & Compete', collapsible: true, items: [
      { id: 'mentor', label: 'AI Mentor', icon: '🧠' },
      { id: 'planner', label: '5-Stage Planner', icon: '📅' },
      { id: 'arena', label: 'Mind Arena', icon: '⚡' },
      { id: 'season', label: 'Season XP', icon: '🏆' },
      { id: 'leaderboard', label: 'Leaderboard', icon: '🏅' },
      { id: 'achievements', label: 'Achievements', icon: '🎖️' },
    ]},
    { section: 'Resources', collapsible: true, items: [
      { id: 'pyq', label: 'PYQ & Sheets', icon: '📄' },
      { id: 'books', label: 'Full Books', icon: '📖' },
      { id: 'eajee', label: 'EAJEE Notes', icon: '📒' },
      { id: 'formulas', label: 'Formula Book', icon: '⚡' },
      { id: 'notes', label: 'My Notes', icon: '📝' },
      { id: 'bookmarks', label: 'Bookmarks', icon: '⭐' },
    ]},
    { section: 'Account', collapsible: false, items: [
      { id: 'profile', label: 'My Profile', icon: '👤' },
      { id: 'performance', label: 'Performance', icon: '📊' },
      { id: 'schedule', label: 'Schedule', icon: '🗓️' },
      { id: 'todo', label: 'To-Do List', icon: '✅' },
      { id: 'community', label: 'Community Hub', icon: '💬' },
      { id: 'apps', label: 'Apps & Links', icon: '🔗' },
      { id: 'about', label: 'About', icon: 'ℹ️' },
    ]},
  ];

  const materialTypes = [
    { key: 'notes', label: 'Notes', icon: '📖', color: 'gray' },
    { key: 'ncert', label: 'NCERT', icon: '📕', color: 'blue' },
    { key: 'exemplar', label: 'Exemplar', icon: '⭐', color: 'rose' },
    { key: 'dpp', label: 'DPP', icon: '✍️', color: 'green' },
    { key: 'pyq', label: 'PYQ', icon: '📝', color: 'orange' },
    { key: 'sheet', label: 'Practice Sheet', icon: '📄', color: 'red' },
  ];

  const colorMap = {
    gray: 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200',
    blue: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-200',
    rose: 'bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 hover:bg-rose-200',
    green: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 hover:bg-green-200',
    orange: 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 hover:bg-orange-200',
    red: 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-200',
  };

  const subjectColor = (subject) => {
    if (subject.toLowerCase().includes('phys')) return 'bg-orange-500';
    if (subject.toLowerCase().includes('chem')) return 'bg-green-500';
    if (subject.toLowerCase().includes('math')) return 'bg-rose-500';
    return 'bg-blue-500';
  };

  // Find current user rank in leaderboard
  const myRank = leaderboard.findIndex(l => l.id === user.uid) + 1;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#030407] flex flex-col transition-colors duration-500 relative overflow-hidden">

      {/* Animated background blobs */}
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-orange-400/10 dark:bg-orange-500/15 rounded-full blur-3xl pointer-events-none blob"></div>
      <div className="fixed bottom-0 right-1/4 w-96 h-96 bg-amber-300/10 dark:bg-orange-400/10 rounded-full blur-3xl pointer-events-none blob" style={{animationDelay: '5s'}}></div>

      {/* NAVBAR - Glassmorphism */}
      <nav className="bg-white dark:bg-[#0b0e17]/80 backdrop-blur-xl border border-gray-200 dark:border-white/5 h-16 flex items-center px-4 md:px-6 justify-between sticky top-0 z-40 shadow-lg shadow-orange-500/5">
        <div className="flex items-center gap-3">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-700 dark:text-gray-200 text-xl md:hidden p-2 hover:bg-white/40 dark:hover:bg-slate-700/40 rounded-lg transition-colors">☰</button>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-gradient-to-br from-orange-500 via-rose-500 to-amber-500 rounded-xl flex items-center justify-center text-white font-extrabold shadow-lg shadow-orange-500/40">J</div>
            <span className="text-lg font-extrabold text-gray-900 dark:text-white">JEE PRO</span>
          </div>
          <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-[10px] font-bold">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span> LIVE
          </span>
        </div>

        <div className="hidden md:flex items-center flex-1 max-w-md mx-8 relative" ref={searchRef}>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="🔍 Search chapters, topics..."
            className="w-full pl-4 pr-4 py-2.5 border border-white/40 dark:border-slate-700/50 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl rounded-full text-sm focus:outline-none focus:border-orange-500 focus:bg-white/60 dark:focus:bg-slate-700/60 dark:text-white dark:placeholder:text-gray-400 transition-colors"
          />
          {searchResults.length > 0 && (
            <div className="absolute top-full mt-2 w-full bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-gray-200 dark:border-slate-700 max-h-80 overflow-y-auto z-50">
              {searchResults.map((r, i) => (
                <div key={i} onClick={() => { setCurrentClass(r.cls); openChapter(r.subject, r); setSearchResults([]); setSearchQuery(''); }} className="p-3 hover:bg-orange-50/50 dark:hover:bg-slate-700/50 cursor-pointer flex items-center gap-3 border-b border-white/20 dark:border-slate-700/50 last:border-0">
                  <span className="text-orange-600">📚</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate">{r.name}</p>
                    <p className="text-[10px] text-gray-400 capitalize">Class {r.cls} · {r.subject}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => setDarkMode(!darkMode)} className="p-2.5 rounded-full hover:bg-white/40 dark:hover:bg-slate-700/40 text-gray-600 dark:text-yellow-400 transition-colors">
            {darkMode ? '☀️' : '🌙'}
          </button>
          <button onClick={() => signOut(auth)} className="text-xs bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 text-white px-3 py-2 rounded-lg font-semibold transition-colors shadow-md shadow-orange-500/30">Logout</button>
          <div className="w-9 h-9 bg-gradient-to-br from-orange-500 to-rose-500 rounded-full flex items-center justify-center text-white font-bold shadow-lg shadow-orange-500/40">
            {user.email ? user.email.charAt(0).toUpperCase() : 'U'}
          </div>
        </div>
      </nav>

      <div className="flex flex-1 relative">

        {/* SIDEBAR - Glassmorphism */}
        <aside className={`w-60 fixed h-full bg-white dark:bg-[#0b0e17] border-r border-gray-200 dark:border-white/5 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform z-30 overflow-y-auto`}>
          <div className="p-3 flex flex-col h-full">

            {/* User Profile Card - Trendy Glow Effect */}
            <div className="relative group mb-4">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-orange-500 to-rose-500 rounded-xl opacity-30 blur group-hover:opacity-50 transition-opacity"></div>
              <div className="relative flex items-center gap-3 p-3 bg-orange-50 dark:bg-slate-900 rounded-xl border border-orange-200 dark:border-orange-900/50">
                <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-rose-500 rounded-lg flex items-center justify-center text-white font-bold text-sm flex-shrink-0 shadow-lg shadow-orange-500/40">
                  {user.email ? user.email.charAt(0).toUpperCase() : 'U'}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 leading-none mb-0.5">Welcome back,</p>
                  <h4 className="font-bold text-xs text-gray-900 dark:text-white truncate">{user.email || 'Student'}</h4>
                  <p className="text-[10px] text-orange-600 dark:text-orange-400 font-bold mt-0.5">
                    🏆 {userPoints} pts · #{myRank || '--'}
                  </p>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-2 overflow-y-auto pr-1 -mr-1">
              {navItems.map(group => {
                const isCollapsed = group.collapsible && collapsedSections[group.section];
                const hasActiveItem = group.items.some(item => activeSection === item.id);

                return (
                  <div key={group.section}>
                    {/* Section Header */}
                    <button
                      onClick={() => {
                        if (group.collapsible) {
                          setCollapsedSections({
                            ...collapsedSections,
                            [group.section]: !isCollapsed
                          });
                        }
                      }}
                      className={`w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] transition-colors rounded-md ${group.collapsible ? 'cursor-pointer hover:bg-orange-50/60 dark:hover:bg-slate-800/60' : 'cursor-default'}`}
                    >
                      <span className={`flex items-center gap-2 ${hasActiveItem ? 'text-orange-600 dark:text-orange-400' : 'text-gray-400 dark:text-gray-500'}`}>
                        {group.collapsible && (
                          <svg className={`w-3 h-3 transition-transform ${isCollapsed ? '' : 'rotate-90'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
                        )}
                        {!group.collapsible && (
                          <span className="w-1 h-1 bg-orange-400 rounded-full"></span>
                        )}
                        {group.section}
                      </span>
                      {hasActiveItem && isCollapsed && (
                        <span className="w-1.5 h-1.5 bg-orange-500 rounded-full"></span>
                      )}
                    </button>

                    {/* Items */}
                    {!isCollapsed && (
                      <div className="space-y-0.5 mt-1">
                        {group.items.map(item => {
                          const isActive = activeSection === item.id;
                          return (
                            <button
                              key={item.id}
                              onClick={() => { setActiveSection(item.id); setSidebarOpen(false); }}
                              className={`group relative w-full pl-4 pr-3 py-2 text-left rounded-lg flex items-center gap-2.5 text-sm transition-all ${isActive
                                ? 'bg-orange-50 dark:bg-orange-500/10 text-orange-700 dark:text-orange-300 font-semibold'
                                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800/60 hover:text-orange-600 dark:hover:text-orange-400'
                              }`}
                            >
                              {/* Left accent bar for active */}
                              <span className={`absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-full transition-all ${isActive ? 'bg-gradient-to-b from-orange-500 to-rose-500 opacity-100' : 'opacity-0 group-hover:opacity-30 bg-orange-400'}`}></span>
                              <span className={`text-[15px] leading-none ${isActive ? '' : 'opacity-80 group-hover:opacity-100'}`}>{item.icon}</span>
                              <span className="truncate flex-1">{item.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>

            {/* Logout - Trendy Bottom Button */}
            <div className="mt-4 pt-3 border-t border-gray-200 dark:border-slate-800">
              <button
                onClick={() => signOut(auth)}
                className="w-full px-3 py-2.5 text-left rounded-lg flex items-center gap-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors group"
              >
                <span className="text-base group-hover:scale-110 transition-transform">🚪</span>
                <span className="font-semibold">Logout</span>
              </button>
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="flex-1 md:ml-60 p-5 md:p-8 max-w-full">
          <PageWrapper sectionId={activeSection}>

          {/* HOME SECTION — PadhoNa-style dashboard */}
          {activeSection === 'home' && (
            <div className="max-w-5xl mx-auto">

              {/* Greeting + tagline */}
              <div className="mb-8">
                <p className="text-xs text-orange-500 font-bold uppercase tracking-wider mb-1">✦ Aaj ki list? Dekhte jao.</p>
                <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white mb-1">
                  Hello, {user.email ? user.email.charAt(0).toUpperCase() + user.email.slice(1).split('@')[0] : 'Student'} 👋
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">Everything a JEE day needs, in the order you need it.</p>
              </div>

              {/* Stats row — clean, minimal */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
                <div className="bg-white dark:bg-[#0b0e17] p-5 rounded-2xl border border-gray-200 dark:border-white/5 hover-lift stagger-1">
                  <p className="text-3xl font-extrabold bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent">{userPoints}</p>
                  <p className="text-[10px] text-gray-400 uppercase tracking-wider mt-1">Total Points</p>
                </div>
                <div className="bg-white dark:bg-[#0b0e17] p-5 rounded-2xl border border-gray-200 dark:border-white/5 hover-lift stagger-2">
                  <p className="text-3xl font-extrabold bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent">#{myRank || '--'}</p>
                  <p className="text-[10px] text-gray-400 uppercase tracking-wider mt-1">Your Rank</p>
                </div>
                <div className="bg-white dark:bg-[#0b0e17] p-5 rounded-2xl border border-gray-200 dark:border-white/5 hover-lift stagger-3">
                  <p className="text-3xl font-extrabold bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent">{testResults.length}</p>
                  <p className="text-[10px] text-gray-400 uppercase tracking-wider mt-1">Tests Taken</p>
                </div>
                <div onClick={() => setShowDownloadsModal(true)} className="bg-white dark:bg-[#0b0e17] p-5 rounded-2xl border border-gray-200 dark:border-white/5 hover-lift stagger-4 cursor-pointer hover:border-orange-400 transition-all group">
                  <p className="text-3xl font-extrabold bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent group-hover:scale-110 inline-block transition-transform">{downloads}</p>
                  <p className="text-[10px] text-gray-400 uppercase tracking-wider mt-1 group-hover:text-orange-500 transition-colors">Downloads ↗</p>
                </div>
              </div>

              {/* Daily Boost quote */}
              <div className="bg-gradient-to-r from-orange-500 to-amber-500 text-white p-5 rounded-2xl mb-10">
                <div className="flex gap-4 items-center">
                  <div className="w-11 h-11 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">✦</div>
                  <div>
                    <p className="text-[10px] font-bold opacity-80 mb-0.5 uppercase tracking-wider">Daily Boost</p>
                    <h2 className="text-base font-bold leading-snug">"{quote.text}"</h2>
                    <p className="text-xs opacity-75 mt-0.5">— {quote.author}</p>
                  </div>
                </div>
              </div>

              {/* Five spaces — PadhoNa layout */}
              <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-1">Five spaces</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Pick where you want to begin.</p>

              <div className="space-y-4">
                {[
                  { num: '01', name: 'Learn', desc: 'Notes, linked PYQs, mock tests & doubt solving.', icon: '📚', items: [
                    { id: 'library', label: 'Study Material' }, { id: 'uniquepyq', label: 'Unique PYQs' },
                    { id: 'mock', label: 'Mock Tests' }, { id: 'flashcards', label: 'Flash Cards' }, { id: 'doubtai', label: 'AI Doubt Solver' },
                  ]},
                  { num: '02', name: 'Plan & Focus', desc: 'AI plan, stage-wise tracker & distraction-free timer.', icon: '🎯', items: [
                    { id: 'mentor', label: 'AI Mentor' }, { id: 'planner', label: '5-Stage Planner' }, { id: 'focus', label: 'Focus Timer' }, { id: 'season', label: 'Season XP' },
                  ]},
                  { num: '03', name: 'Community', desc: 'Chat, feed & find study peers near you.', icon: '💬', items: [
                    { id: 'community', label: 'Community Hub' },
                  ]},
                  { num: '04', name: 'Play & Compete', desc: 'Rated duels, leaderboards & IQ test.', icon: '⚡', items: [
                    { id: 'arena', label: 'Mind Arena' }, { id: 'iq', label: 'IQ Calculator' }, { id: 'leaderboard', label: 'Leaderboard' },
                  ]},
                  { num: '05', name: 'Free Resources', desc: 'Roadmap, one-shots, formula sheets — no login.', icon: '🛣️', items: [
                    { id: 'roadmap', label: 'Free Roadmap' }, { id: 'pyq', label: 'PYQ & Sheets' }, { id: 'books', label: 'Full Books' }, { id: 'eajee', label: 'EAJEE Notes' }, { id: 'formulas', label: 'Formula Book' },
                  ]},
                ].map((sp) => (
                  <div key={sp.num} className="group bg-white dark:bg-[#0b0e17] rounded-2xl border border-gray-200 dark:border-white/5 p-5 hover:border-orange-400/50 transition-all">
                    <div className="flex items-start gap-4">
                      <span className="text-4xl font-extrabold bg-gradient-to-b from-orange-500/40 to-orange-500/10 bg-clip-text text-transparent leading-none flex-shrink-0 w-12">{sp.num}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xl">{sp.icon}</span>
                          <h3 className="text-lg font-extrabold text-gray-900 dark:text-white">{sp.name}</h3>
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">{sp.desc}</p>
                        <div className="flex flex-wrap gap-2">
                          {sp.items.map(it => (
                            <button key={it.id} onClick={() => setActiveSection(it.id)}
                              className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-gray-300 hover:bg-orange-500 hover:text-white transition-colors">
                              {it.label} →
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Batch shortcuts */}
              <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white mt-10 mb-4">Select Your Batch</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div onClick={() => { setCurrentClass('11'); setActiveSection('library'); }} className="animated-gradient text-white p-6 rounded-2xl cursor-pointer magnetic-btn hover:scale-[1.02] transition-transform">
                  <h3 className="text-xl font-bold mb-1">Class 11th Batch</h3>
                  <p className="text-sm opacity-90">PCM Complete Course</p>
                  <span className="inline-block mt-3 bg-white text-orange-600 px-4 py-1.5 rounded-lg text-xs font-bold">Start Learning →</span>
                </div>
                <div onClick={() => { setCurrentClass('12'); setActiveSection('library'); }} className="bg-gradient-to-br from-orange-500 to-rose-500 text-white p-6 rounded-2xl cursor-pointer magnetic-btn hover:scale-[1.02] transition-transform">
                  <h3 className="text-xl font-bold mb-1">Class 12th Batch</h3>
                  <p className="text-sm opacity-90">PCM Complete Course</p>
                  <span className="inline-block mt-3 bg-white text-orange-600 px-4 py-1.5 rounded-lg text-xs font-bold">Start Learning →</span>
                </div>
              </div>
            </div>
          )}

          {/* LIBRARY SECTION */}
          {activeSection === 'library' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Study Material - Class {currentClass}</h2>
              <div className="flex gap-3 mb-6">
                <button onClick={() => setCurrentClass('11')} className={`px-6 py-2 rounded-full font-semibold transition-colors ${currentClass === '11' ? 'bg-orange-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300'}`}>Class 11</button>
                <button onClick={() => setCurrentClass('12')} className={`px-6 py-2 rounded-full font-semibold transition-colors ${currentClass === '12' ? 'bg-orange-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300'}`}>Class 12</button>
              </div>

              {Object.keys(COURSE_DATA[currentClass]).map(subject => (
                <div key={subject} className="mb-8">
                  <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                    <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs ${subjectColor(subject)}`}>{subject.charAt(0)}</span>
                    {subject}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {COURSE_DATA[currentClass][subject].map((chapter, idx) => {
                      const matCount = materialTypes.filter(m => chapter[m.key] && chapter[m.key] !== '#').length;
                      return (
                        <div
                          key={idx}
                          onClick={() => openChapter(subject, chapter)}
                          className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-gray-200 dark:border-slate-700 cursor-pointer hover:border-orange-400 hover:shadow-lg transition-all"
                        >
                          <div className="flex items-center gap-3 mb-2">
                            <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center text-orange-600">📁</div>
                            <div>
                              <p className="text-sm font-semibold text-gray-800 dark:text-white">{chapter.name}</p>
                              <p className="text-xs text-gray-400">{matCount} materials available</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* PYQ SECTION - Topic-based */}
          {activeSection === 'pyq' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">📝 PYQ & Practice Sheets</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Chapter-wise Previous Year Questions and Practice Sheets</p>

              {/* Class selector */}
              <div className="flex gap-3 mb-6">
                <button onClick={() => setCurrentClass('11')} className={`px-6 py-2 rounded-full font-semibold transition-colors ${currentClass === '11' ? 'bg-orange-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300'}`}>Class 11</button>
                <button onClick={() => setCurrentClass('12')} className={`px-6 py-2 rounded-full font-semibold transition-colors ${currentClass === '12' ? 'bg-orange-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300'}`}>Class 12</button>
              </div>

              {/* Check if PYQ_SHEETS_DATA exists */}
              {PYQ_SHEETS_DATA && PYQ_SHEETS_DATA[currentClass] ? (
                Object.keys(PYQ_SHEETS_DATA[currentClass]).map(subject => {
                  const items = PYQ_SHEETS_DATA[currentClass][subject] || [];
                  // Group by topic
                  const topicGroups = {};
                  items.forEach(item => {
                    if (!topicGroups[item.topic]) topicGroups[item.topic] = [];
                    topicGroups[item.topic].push(item);
                  });
                  const topics = Object.keys(topicGroups);
                  if (topics.length === 0) return null;

                  return (
                    <div key={subject} className="mb-8">
                      <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                        <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs ${subjectColor(subject)}`}>{subject.charAt(0)}</span>
                        {subject}
                        <span className="text-[10px] text-gray-400 bg-gray-100 dark:bg-slate-700 px-2 py-0.5 rounded-full ml-2">{items.length} PDFs</span>
                      </h3>
                      <div className="space-y-3">
                        {topics.map((topic, tIdx) => (
                          <div key={tIdx} className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-gray-200 dark:border-slate-700 shadow-lg">
                            <p className="text-sm font-bold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                              <span className="text-orange-600">📚</span>
                              {topic}
                              <span className="text-[10px] text-gray-400 ml-auto">{topicGroups[topic].length} files</span>
                            </p>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                              {topicGroups[topic].map((item, i) => (
                                <button
                                  key={i}
                                  onClick={() => openPDF(item.file, item.name)}
                                  className={`text-xs font-bold px-3 py-2.5 rounded-lg transition-colors truncate ${
                                    item.type === 'pyq'
                                      ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 hover:bg-orange-200'
                                      : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-200'
                                  }`}
                                  title={item.name}
                                >
                                  {item.type === 'pyq' ? '📝' : '📄'} {item.name}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-lg text-center">
                  <div className="text-5xl mb-4">📝</div>
                  <p className="text-gray-500 dark:text-gray-400 mb-4">No PYQ or Sheets added yet.</p>
                  <div className="bg-gray-50 dark:bg-slate-700 p-4 rounded-xl text-left max-w-md mx-auto">
                    <p className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-2">To add PYQs/Sheets:</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">Name your PDFs by topic:</p>
                    <code className="block bg-gray-100 dark:bg-slate-800 px-2 py-1 rounded mb-1 text-xs">hydrocarbons pyq.pdf</code>
                    <code className="block bg-gray-100 dark:bg-slate-800 px-2 py-1 rounded mb-1 text-xs">hydrocarbons sheet.pdf</code>
                    <code className="block bg-gray-100 dark:bg-slate-800 px-2 py-1 rounded mb-1 text-xs">kinematics pyq.pdf</code>
                    <code className="block bg-gray-100 dark:bg-slate-800 px-2 py-1 rounded mb-1 text-xs">calculus sheet.pdf</code>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-3 mb-1">For class, use "11" or "12":</p>
                    <code className="block bg-gray-100 dark:bg-slate-800 px-2 py-1 rounded mb-3 text-xs">hydrocarbons pyq 11.pdf</code>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Then run:</p>
                    <code className="block bg-gray-100 dark:bg-slate-800 px-2 py-1 rounded text-xs">node generate_data.js</code>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* FULL BOOKS SECTION */}
          {activeSection === 'books' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">📖 Full Books</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Complete PDF books - PYQ books, Formula books, etc.</p>

              {/* Class selector */}
              <div className="flex gap-3 mb-6">
                <button onClick={() => setCurrentClass('11')} className={`px-6 py-2 rounded-full font-semibold transition-colors ${currentClass === '11' ? 'bg-orange-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300'}`}>Class 11</button>
                <button onClick={() => setCurrentClass('12')} className={`px-6 py-2 rounded-full font-semibold transition-colors ${currentClass === '12' ? 'bg-orange-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300'}`}>Class 12</button>
              </div>

              {/* Check if BOOKS_DATA exists and has books for this class */}
              {BOOKS_DATA && BOOKS_DATA[currentClass] ? (
                Object.keys(BOOKS_DATA[currentClass]).map(subject => {
                  const books = BOOKS_DATA[currentClass][subject] || [];
                  if (books.length === 0) return null;
                  return (
                    <div key={subject} className="mb-8">
                      <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                        <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs ${subjectColor(subject)}`}>{subject.charAt(0)}</span>
                        {subject}
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {books.map((book, idx) => (
                          <div
                            key={idx}
                            onClick={() => openPDF(book.file, book.name)}
                            className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl p-5 rounded-2xl border border-white/40 dark:border-slate-700/50 shadow-lg cursor-pointer hover:border-orange-400 hover:shadow-lg transition-all"
                          >
                            <div className="flex items-center gap-3 mb-3">
                              <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-xl flex items-center justify-center text-orange-600 text-2xl">📖</div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold text-gray-800 dark:text-white truncate">{book.name}</p>
                                <p className="text-xs text-gray-400">{subject}</p>
                              </div>
                            </div>
                            <button className="w-full bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold py-2 rounded-lg transition-colors">
                              📖 Open Book
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })
              ) : (
                // Fallback: Show default books if BOOKS_DATA not in data.js
                <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-lg text-center">
                  <div className="text-5xl mb-4">📖</div>
                  <p className="text-gray-500 dark:text-gray-400 mb-4">No full books added yet.</p>
                  <p className="text-xs text-gray-400">
                    To add full books, name your PDFs like:<br/>
                    <code className="bg-gray-100 dark:bg-slate-700 px-2 py-1 rounded mt-2 inline-block">phy pyq book.pdf</code><br/>
                    <code className="bg-gray-100 dark:bg-slate-700 px-2 py-1 rounded mt-1 inline-block">chem pyq book.pdf</code><br/>
                    <code className="bg-gray-100 dark:bg-slate-700 px-2 py-1 rounded mt-1 inline-block">maths pyq book.pdf</code>
                  </p>
                  <p className="text-xs text-gray-400 mt-4">Then run <code className="bg-gray-100 dark:bg-slate-700 px-2 py-1 rounded">node generate_data.js</code> again</p>
                </div>
              )}
            </div>
          )}

          {/* EAJEE NOTES SECTION */}
          {activeSection === 'eajee' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">📒 EAJEE Notes</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Teacher-wise handwritten notes for JEE preparation</p>

              {/* Class selector */}
              <div className="flex gap-3 mb-6">
                <button onClick={() => setCurrentClass('11')} className={`px-6 py-2 rounded-full font-semibold transition-colors ${currentClass === '11' ? 'bg-orange-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300'}`}>Class 11</button>
                <button onClick={() => setCurrentClass('12')} className={`px-6 py-2 rounded-full font-semibold transition-colors ${currentClass === '12' ? 'bg-orange-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300'}`}>Class 12</button>
              </div>

              {/* Check if EAJEE_NOTES exists */}
              {EAJEE_NOTES && EAJEE_NOTES[currentClass] ? (
                Object.keys(EAJEE_NOTES[currentClass]).map(subject => {
                  const notes = EAJEE_NOTES[currentClass][subject] || [];
                  if (notes.length === 0) return null;
                  return (
                    <div key={subject} className="mb-8">
                      <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                        <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs ${subjectColor(subject)}`}>{subject.charAt(0)}</span>
                        {subject}
                        <span className="text-[10px] text-gray-400 bg-gray-100 dark:bg-slate-700 px-2 py-0.5 rounded-full ml-2">{notes.length} notes</span>
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {notes.map((note, idx) => (
                          <div
                            key={idx}
                            onClick={() => openPDF(note.file, note.name)}
                            className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl p-5 rounded-2xl border border-white/40 dark:border-slate-700/50 shadow-lg cursor-pointer hover:border-orange-400 hover:shadow-lg transition-all"
                          >
                            <div className="flex items-center gap-3 mb-3">
                              <div className="w-12 h-12 bg-rose-100 dark:bg-rose-900/30 rounded-xl flex items-center justify-center text-rose-600 text-2xl">📒</div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold text-gray-800 dark:text-white truncate">{note.teacher}</p>
                                <p className="text-xs text-gray-400">{subject}</p>
                              </div>
                            </div>
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-gray-500">EAJEE Notes</span>
                              <button className="bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors">
                                📖 Open
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })
              ) : (
                // Fallback: Show how to add EAJEE notes
                <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-lg text-center">
                  <div className="text-5xl mb-4">📒</div>
                  <p className="text-gray-500 dark:text-gray-400 mb-4">No EAJEE Notes added yet.</p>
                  <div className="bg-gray-50 dark:bg-slate-700 p-4 rounded-xl text-left max-w-md mx-auto">
                    <p className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-2">To add EAJEE Notes:</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">Name your PDF files like:</p>
                    <code className="block bg-gray-100 dark:bg-slate-800 px-2 py-1 rounded mb-1 text-xs">eajee notes tarun phy.pdf</code>
                    <code className="block bg-gray-100 dark:bg-slate-800 px-2 py-1 rounded mb-1 text-xs">eajee notes faisal chem.pdf</code>
                    <code className="block bg-gray-100 dark:bg-slate-800 px-2 py-1 rounded mb-3 text-xs">eajee notes saleem maths.pdf</code>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Then run:</p>
                    <code className="block bg-gray-100 dark:bg-slate-800 px-2 py-1 rounded text-xs">node generate_data.js</code>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* DPP SECTION */}
          {activeSection === 'dpp' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Daily Practice Problems</h2>

              <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-lg mb-6">
                {!dppState.active && !dppState.finished && (
                  <div className="text-center py-4">
                    <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">✍️</div>
                    <h3 className="font-bold text-xl mb-2 text-gray-800 dark:text-white">Today's DPP</h3>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">5 Questions · Physics · 2 minutes</p>
                    <button onClick={startDPP} className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-xl font-bold transition-colors">Start DPP</button>
                  </div>
                )}

                {dppState.active && !dppState.finished && dppState.questions[dppState.qIndex] && (
                  <div>
                    <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400 mb-4 border-b pb-3 border-gray-200 dark:border-slate-700">
                      <span className="font-semibold text-gray-700 dark:text-gray-200">Question {dppState.qIndex + 1}/5</span>
                      <span>Score: {dppState.score}</span>
                    </div>
                    <h4 className="font-semibold text-gray-800 dark:text-white mb-5 text-lg">{dppState.questions[dppState.qIndex].q}</h4>
                    <div className="space-y-3">
                      {dppState.questions[dppState.qIndex].options.map((opt, i) => {
                        const correct = dppState.questions[dppState.qIndex].ans;
                        let style = 'border-2 border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 hover:border-green-500';
                        if (dppState.answered) {
                          if (i === correct) style = 'border-2 border-green-500 bg-green-50 dark:bg-green-900/30';
                          else if (i === dppState.selected) style = 'border-2 border-red-500 bg-red-50 dark:bg-red-900/30';
                        }
                        return (
                          <button key={i} onClick={() => answerDPP(i)} className={`w-full text-left p-4 rounded-xl text-sm transition-colors ${style}`}>
                            <span className="font-bold mr-2 text-green-600">{String.fromCharCode(65 + i)}.</span> {opt}
                          </button>
                        );
                      })}
                    </div>
                    <button onClick={nextDPP} disabled={!dppState.answered} className="mt-6 w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-semibold disabled:opacity-50 transition-colors">
                      {dppState.qIndex + 1 < dppState.questions.length ? 'Next →' : 'Finish'}
                    </button>
                  </div>
                )}

                {dppState.finished && (
                  <div className="text-center py-4">
                    <div className="text-5xl mb-4">{dppState.score >= 4 ? '🏆' : dppState.score >= 3 ? '👍' : '💪'}</div>
                    <h3 className="font-bold text-2xl text-gray-800 dark:text-white mb-2">Score: {dppState.score}/5</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                      {dppState.score >= 4 ? 'Excellent work! +20 points' : dppState.score >= 3 ? 'Good job! +15 points' : 'Keep practicing! +10 points'}
                    </p>
                    <button onClick={resetDPP} className="bg-gray-100 dark:bg-slate-700 px-6 py-2 rounded-xl text-sm font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors">Retake DPP</button>
                  </div>
                )}
              </div>

              <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">DPP PDFs</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.keys(COURSE_DATA[currentClass]).map(subject =>
                  COURSE_DATA[currentClass][subject].map((chapter, idx) => (
                    chapter.dpp && chapter.dpp !== '#' ? (
                      <div key={`${subject}-${idx}`} className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-gray-200 dark:border-slate-700 shadow-lg cursor-pointer hover:border-green-400" onClick={() => openPDF(chapter.dpp, `${chapter.name} - DPP`)}>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center text-green-600">✍️</div>
                          <div>
                            <p className="text-sm font-semibold text-gray-800 dark:text-white">{chapter.name}</p>
                            <p className="text-xs text-gray-400">{subject}</p>
                          </div>
                        </div>
                      </div>
                    ) : null
                  ))
                )}
              </div>
            </div>
          )}

          {/* FOCUS TIMER SECTION - Regain app style */}
          {activeSection === 'focus' && (
            <FocusTimer user={user} />
          )}

          {/* ============ PADHONA.COM FEATURES ============ */}

          {/* UNIQUE PYQ + NCERT X-RAY + PYQ ANALYSIS */}
          {activeSection === 'uniquepyq' && <UniquePYQScreen />}

          {/* MOCK TESTS (NTA-style) */}
          {activeSection === 'mock' && <MockTestScreen user={user} onComplete={(r) => awardPoints(Math.round((r.score / r.total) * 100))} />}

          {/* FLASH CARDS */}
          {activeSection === 'flashcards' && <FlashcardsScreen />}

          {/* AI DOUBT SOLVER */}
          {activeSection === 'doubtai' && <AIDoubtSolver user={user} />}

          {/* FREE ROADMAP (one-shots, formulas, priority) */}
          {activeSection === 'roadmap' && <RoadmapScreen />}

          {/* AI MENTOR (7-day plan) */}
          {activeSection === 'mentor' && <MentorScreen user={user} focusSessions={focusSessions} />}

          {/* 5-STAGE PLANNER */}
          {activeSection === 'planner' && <PlannerScreen user={user} />}

          {/* MIND ARENA (brain duels) */}
          {activeSection === 'arena' && <MindArenaScreen user={user} />}

          {/* IQ CALCULATOR */}
          {activeSection === 'iq' && <IQCalculatorScreen user={user} />}

          {/* SEASON XP (Daily Trifecta + Events) */}
          {activeSection === 'season' && <SeasonXPScreen user={user} focusSessions={focusSessions} testResults={testResults} />}

          {/* COMMUNITY HUB */}
          {activeSection === 'community' && <CommunityScreen user={user} />}

          {/* TEST SERIES */}
          {activeSection === 'test' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Test Series</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {TEST_SERIES.map(test => (
                  <div key={test.id} className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-lg hover:shadow-lg transition-all">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-xl flex items-center justify-center text-orange-600">📋</div>
                      <div>
                        <h4 className="font-bold text-gray-800 dark:text-white">{test.name}</h4>
                        <p className="text-xs text-gray-500">{test.subject} · {test.questions} Q · {test.duration} min</p>
                      </div>
                    </div>
                    <button onClick={() => startTest(test)} className="w-full bg-orange-600 hover:bg-orange-700 text-white py-2.5 rounded-xl text-sm font-bold transition-colors">Start Test</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* QUIZ SECTION */}
          {activeSection === 'quiz' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Quick Quiz</h2>
              <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-lg max-w-2xl mx-auto">
                {!quizState.active && !quizState.finished && (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">🧠</div>
                    <h3 className="font-bold text-xl mb-2 text-gray-800 dark:text-white">Ready for a challenge?</h3>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">10 random questions · Mixed PCM</p>
                    <button onClick={startQuiz} className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-3 rounded-xl font-bold transition-colors">Start Quiz</button>
                  </div>
                )}

                {quizState.active && !quizState.finished && quizState.questions[quizState.qIndex] && (
                  <div>
                    <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400 mb-4 border-b pb-3 border-gray-200 dark:border-slate-700">
                      <span className="font-semibold text-gray-700 dark:text-gray-200">Question {quizState.qIndex + 1}/10</span>
                      <span>Score: <span className="font-bold text-orange-600">{quizState.score}</span></span>
                    </div>
                    <h4 className="font-semibold text-gray-800 dark:text-white mb-5 text-lg">{quizState.questions[quizState.qIndex].q}</h4>
                    <div className="space-y-3">
                      {quizState.questions[quizState.qIndex].options.map((opt, i) => {
                        const correct = quizState.questions[quizState.qIndex].ans;
                        let style = 'border-2 border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 hover:border-orange-500';
                        if (quizState.answered) {
                          if (i === correct) style = 'border-2 border-green-500 bg-green-50 dark:bg-green-900/30';
                          else if (i === quizState.selected) style = 'border-2 border-red-500 bg-red-50 dark:bg-red-900/30';
                        }
                        return (
                          <button key={i} onClick={() => answerQuiz(i)} className={`w-full text-left p-4 rounded-xl text-sm transition-colors ${style}`}>
                            <span className="font-bold mr-2 text-orange-600">{String.fromCharCode(65 + i)}.</span> {opt}
                          </button>
                        );
                      })}
                    </div>
                    <button onClick={nextQuiz} disabled={!quizState.answered} className="mt-6 w-full bg-orange-600 hover:bg-orange-700 text-white py-3 rounded-xl font-semibold disabled:opacity-50 transition-colors">
                      {quizState.qIndex + 1 < quizState.questions.length ? 'Next →' : 'Finish'}
                    </button>
                  </div>
                )}

                {quizState.finished && (
                  <div className="text-center py-8">
                    <div className="text-5xl mb-4">{quizState.score >= 8 ? '🏆' : quizState.score >= 5 ? '👍' : '💪'}</div>
                    <h3 className="font-bold text-2xl text-gray-800 dark:text-white mb-2">Score: {quizState.score}/10</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                      {quizState.score >= 8 ? 'Outstanding! +' + quizState.score * 10 + ' points' : quizState.score >= 5 ? 'Good effort! +' + quizState.score * 10 + ' points' : 'Keep practicing! +' + quizState.score * 10 + ' points'}
                    </p>
                    <button onClick={resetQuiz} className="bg-gray-100 dark:bg-slate-700 px-6 py-2 rounded-xl text-sm font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors">Retake</button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* PERFORMANCE SECTION */}
          {activeSection === 'performance' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Performance Analytics</h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-lg text-center">
                  <p className="text-xs text-gray-500 uppercase font-semibold mb-3">Total Tests</p>
                  <div className="text-4xl font-bold text-orange-600 dark:text-orange-400 my-4">{testResults.length}</div>
                  <p className="text-xs text-gray-400">Tests taken</p>
                </div>
                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-lg text-center">
                  <p className="text-xs text-gray-500 uppercase font-semibold mb-3">Avg Score</p>
                  <div className="text-4xl font-bold text-green-600 dark:text-green-400 my-4">
                    {testResults.length > 0 ? Math.round(testResults.reduce((acc, t) => acc + (t.score / t.total) * 100, 0) / testResults.length) : 0}%
                  </div>
                  <p className="text-xs text-gray-400">Across all tests</p>
                </div>
                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-lg text-center">
                  <p className="text-xs text-gray-500 uppercase font-semibold mb-3">Total Points</p>
                  <div className="text-4xl font-bold text-rose-600 dark:text-rose-400 my-4">{userPoints}</div>
                  <p className="text-xs text-gray-400">Rank #{myRank || '--'}</p>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-lg mb-6">
                <h3 className="font-bold text-gray-800 dark:text-white mb-4">Recent Test Results</h3>
                {testResults.length === 0 ? (
                  <p className="text-gray-400 text-center py-8">No tests taken yet. Take your first test!</p>
                ) : (
                  <div className="space-y-3">
                    {testResults.slice(0, 10).map((t, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-700 rounded-xl">
                        <div>
                          <p className="font-semibold text-sm text-gray-800 dark:text-white">{t.name || t.type}</p>
                          <p className="text-xs text-gray-400">{new Date(t.time).toLocaleDateString()}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-orange-600">{t.score}/{t.total}</p>
                          <p className="text-xs text-gray-400">{Math.round((t.score / t.total) * 100)}%</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* LEADERBOARD - REAL-TIME */}
          {activeSection === 'leaderboard' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">🏆 Live Leaderboard</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span> Real-time updates
              </p>

              {myRank > 0 && (
                <div className="bg-gradient-to-r from-orange-500 to-rose-500 text-white p-4 rounded-2xl mb-6 flex items-center justify-between">
                  <div>
                    <p className="text-xs opacity-90">Your Position</p>
                    <p className="text-2xl font-bold">Rank #{myRank}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs opacity-90">Your Points</p>
                    <p className="text-2xl font-bold">{userPoints} pts</p>
                  </div>
                </div>
              )}

              <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-lg">
                {leaderboard.length === 0 ? (
                  <p className="text-gray-400 text-center py-8">No data yet. Take a test to appear on leaderboard!</p>
                ) : (
                  <div className="space-y-2">
                    {leaderboard.map(student => (
                      <div key={student.id} className={`flex items-center justify-between p-3 rounded-xl transition-colors ${student.id === user.uid ? 'bg-orange-50 dark:bg-orange-900/20 border-2 border-orange-300 dark:border-orange-700' : 'hover:bg-gray-50 dark:hover:bg-slate-700'}`}>
                        <div className="flex items-center gap-3">
                          <span className={`w-8 text-center text-sm font-bold ${student.rank === 1 ? 'text-yellow-500' : student.rank === 2 ? 'text-gray-400' : student.rank === 3 ? 'text-orange-400' : 'text-gray-400'}`}>
                            {student.rank === 1 ? '🥇' : student.rank === 2 ? '🥈' : student.rank === 3 ? '🥉' : student.rank}
                          </span>
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${student.rank === 1 ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600' : student.rank === 2 ? 'bg-gray-100 dark:bg-gray-700 text-gray-600' : student.rank === 3 ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-600' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600'}`}>
                            {student.avatar || student.name?.charAt(0).toUpperCase() || 'S'}
                          </div>
                          <div>
                            <p className="font-semibold text-sm text-gray-800 dark:text-white">
                              {student.name}
                              {student.id === user.uid && <span className="text-orange-600 ml-1">(You)</span>}
                            </p>
                            <p className="text-[10px] text-gray-400">{student.tests || 0} tests taken</p>
                          </div>
                        </div>
                        <span className="text-sm font-bold text-gray-700 dark:text-gray-300">{student.points || 0} pts</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ACHIEVEMENTS */}
          {activeSection === 'achievements' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Achievements & Badges</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {ACHIEVEMENTS.map(a => {
                  const unlocked = (a.id === 2 && testResults.length > 0) || (a.id === 5 && testResults.some(t => t.score === t.total));
                  return (
                    <div key={a.id} className={`bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl p-5 rounded-2xl border border-white/40 dark:border-slate-700/50 shadow-lg text-center ${unlocked ? '' : 'opacity-40'}`}>
                      <div className="w-16 h-16 mx-auto mb-3 bg-orange-100 dark:bg-orange-900/30 rounded-2xl flex items-center justify-center text-3xl">
                        {unlocked ? a.icon : '🔒'}
                      </div>
                      <h4 className="font-bold text-sm text-gray-800 dark:text-white">{a.title}</h4>
                      <p className="text-xs text-gray-400 mt-1">{a.desc}</p>
                      <span className={`inline-block mt-2 text-[10px] font-bold px-2 py-0.5 rounded-full ${unlocked ? 'bg-green-100 dark:bg-green-900/30 text-green-600' : 'bg-gray-100 dark:bg-slate-700 text-gray-400'}`}>
                        {unlocked ? 'UNLOCKED' : 'LOCKED'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SCHEDULE */}
          {activeSection === 'schedule' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Class Schedule</h2>
              <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-lg">
                <div className="space-y-3">
                  {SCHEDULE.map((s, i) => (
                    <div key={i} className={`flex items-center gap-3 p-3 rounded-xl border-l-4 ${s.color === 'orange' ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20' : s.color === 'green' ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-rose-500 bg-rose-50 dark:bg-rose-900/20'}`}>
                      <div className="text-center px-2">
                        <p className="text-xs font-bold text-gray-700 dark:text-gray-300">{s.time.split(' ')[0]}</p>
                        <p className="text-[10px] text-gray-400">{s.time.split(' ')[1]}</p>
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-sm text-gray-800 dark:text-white">{s.topic}</p>
                        <p className="text-xs text-gray-400">{s.day} · {s.subject} · {s.teacher}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* DOUBTS */}
          {activeSection === 'doubts' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Doubt Solving</h2>

              <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-lg mb-6">
                <h3 className="font-bold text-gray-800 dark:text-white mb-4">Ask a New Doubt</h3>
                <div className="space-y-3">
                  <select value={doubtSubject} onChange={(e) => setDoubtSubject(e.target.value)} className="w-full px-4 py-3 border border-gray-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-700 rounded-xl text-sm focus:outline-none focus:border-orange-500 dark:text-white">
                    <option value="">Select Subject</option>
                    <option value="Physics">Physics</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="Mathematics">Mathematics</option>
                  </select>
                  <textarea value={doubtText} onChange={(e) => setDoubtText(e.target.value)} rows="3" placeholder="Type your doubt here..." className="w-full px-4 py-3 border border-gray-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-700 rounded-xl text-sm focus:outline-none focus:border-orange-500 dark:text-white dark:placeholder:text-gray-400" />
                  <button onClick={submitDoubt} className="bg-orange-600 text-white px-6 py-2 rounded-xl text-sm font-bold hover:bg-orange-700">Submit Doubt</button>
                </div>
              </div>

              <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">Recent Doubts</h3>
              {doubts.length === 0 ? (
                <p className="text-gray-400 text-center py-8">No doubts asked yet.</p>
              ) : (
                <div className="space-y-3">
                  {doubts.map(d => (
                    <div key={d.id} className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-gray-200 dark:border-slate-700 shadow-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-bold text-orange-600 bg-orange-100 dark:bg-orange-900/30 px-2 py-1 rounded">{d.subject}</span>
                        <span className="text-xs text-gray-400">{new Date(d.time).toLocaleDateString()}</span>
                        <span className="text-xs text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30 px-2 py-1 rounded ml-auto">{d.status}</span>
                      </div>
                      <p className="text-sm text-gray-700 dark:text-gray-300">{d.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* FORMULAS */}
          {activeSection === 'formulas' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Quick Revision & Formulas</h2>
              <div className="flex gap-2 mb-6">
                {['physics', 'chemistry', 'maths'].map(sub => (
                  <button key={sub} onClick={() => setCurrentFormulaSub(sub)} className={`px-5 py-2 text-sm font-semibold rounded-full capitalize transition-colors ${currentFormulaSub === sub ? 'bg-orange-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300'}`}>
                    {sub}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {FORMULAS[currentFormulaSub].map((f, i) => (
                  <div key={i} className="bg-white dark:bg-slate-800 p-5 rounded-2xl border-t-4 border-t-orange-600 dark:border-t-orange-400 border border-gray-200 dark:border-slate-700 shadow-md">
                    <h4 className="font-semibold mb-2 text-orange-600 dark:text-orange-400">{f.title}</h4>
                    <pre className="text-sm text-gray-600 dark:text-gray-300 whitespace-pre-wrap font-mono">{f.content}</pre>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* NOTES */}
          {activeSection === 'notes' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">My Notes</h2>
              <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-lg mb-6">
                <div className="flex gap-3 mb-4">
                  <input type="text" value={noteTitle} onChange={(e) => setNoteTitle(e.target.value)} placeholder="Note title" className="flex-1 px-4 py-3 border border-gray-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-700 rounded-xl text-sm focus:outline-none focus:border-orange-500 dark:text-white" />
                </div>
                <textarea value={noteContent} onChange={(e) => setNoteContent(e.target.value)} rows="3" placeholder="Write your note content..." className="w-full px-4 py-3 border border-gray-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-700 rounded-xl text-sm mb-3 focus:outline-none focus:border-orange-500 dark:text-white" />
                <button onClick={addNote} className="bg-orange-600 text-white px-5 py-2 rounded-xl text-sm font-bold hover:bg-orange-700">Save Note</button>
              </div>

              {notes.length === 0 ? (
                <p className="text-gray-400 text-center py-8">No notes yet. Create your first note!</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {notes.map(n => (
                    <div key={n.id} className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl p-5 rounded-2xl border border-white/40 dark:border-slate-700/50 shadow-lg">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-bold text-sm text-gray-800 dark:text-white">{n.title}</h4>
                        <button onClick={() => deleteNote(n.id)} className="text-red-400 hover:text-red-600 text-xs">🗑️</button>
                      </div>
                      <p className="text-xs text-gray-600 dark:text-gray-300 whitespace-pre-wrap">{n.content}</p>
                      <p className="text-[10px] text-gray-400 mt-3">{new Date(n.time).toLocaleDateString()}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TODO PLANNER */}
          {activeSection === 'todo' && (
            <div className="max-w-xl mx-auto">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Daily Planner</h2>
              <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-lg">
                <div className="flex gap-3 mb-4">
                  <input type="text" value={todoInput} onChange={(e) => setTodoInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') addTodo(); }} placeholder="Add a new task..." className="flex-1 px-4 py-3 border border-gray-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-700 rounded-xl text-sm focus:outline-none focus:border-orange-500 dark:text-white" />
                  <button onClick={addTodo} className="bg-orange-600 text-white px-5 rounded-xl hover:bg-orange-700">+</button>
                </div>
                <div className="space-y-2">
                  {todos.length === 0 ? (
                    <p className="text-center text-gray-400 py-4">No tasks yet. Add one!</p>
                  ) : (
                    todos.map(t => (
                      <div key={t.id} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-slate-700 border border-gray-100 dark:border-slate-600">
                        <input type="checkbox" checked={t.done} onChange={() => toggleTodo(t.id, t.done)} className="w-4 h-4 accent-orange-600" />
                        <span className={`flex-1 text-sm ${t.done ? 'line-through text-gray-400' : 'text-gray-700 dark:text-gray-200'}`}>{t.text}</span>
                        <button onClick={() => deleteTodo(t.id)} className="text-gray-300 hover:text-red-500">🗑️</button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* BOOKMARKS */}
          {activeSection === 'bookmarks' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">⭐ Bookmarks</h2>
              {bookmarks.length === 0 ? (
                <div className="bg-white dark:bg-slate-800 p-12 rounded-2xl text-center border border-gray-200 dark:border-slate-700 shadow-md">
                  <div className="text-5xl mb-4">⭐</div>
                  <p className="text-gray-500 dark:text-gray-400">No bookmarks yet. Click the ⭐ icon while viewing a PDF to save it here.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {bookmarks.map((b, i) => (
                    <div key={i} className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-gray-200 dark:border-slate-700 shadow-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center text-orange-600">⭐</div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-800 dark:text-white truncate">{b.title}</p>
                          <p className="text-[10px] text-gray-400">Bookmarked</p>
                        </div>
                      </div>
                      <div className="flex gap-2 mt-3">
                        <button onClick={() => openPDF(b.file, b.title)} className="flex-1 bg-orange-600 text-white text-xs font-bold py-2 rounded-lg hover:bg-orange-700">Open</button>
                        <button onClick={() => toggleBookmark(b.file, b.title)} className="bg-red-100 dark:bg-red-900/30 text-red-600 text-xs font-bold px-3 py-2 rounded-lg hover:bg-red-200">🗑️</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PROFILE SECTION */}
          {activeSection === 'profile' && (
            <div className="max-w-2xl mx-auto">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">👤 My Profile</h2>

              {/* Profile Card */}
              <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-lg mb-6">
                <div className="flex flex-col items-center text-center mb-6">
                  <div className="w-24 h-24 bg-gradient-to-br from-orange-500 to-rose-500 rounded-full flex items-center justify-center text-white font-bold text-4xl mb-4">
                    {userName ? userName.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <h3 className="text-2xl font-bold text-gray-800 dark:text-white">{userName || 'Student'}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{user.email}</p>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-6 py-4 border-y border-gray-100 dark:border-slate-700">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-orange-600">{userPoints}</p>
                    <p className="text-[10px] text-gray-400 uppercase">Points</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-blue-600">#{myRank || '--'}</p>
                    <p className="text-[10px] text-gray-400 uppercase">Rank</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">{testResults.length}</p>
                    <p className="text-[10px] text-gray-400 uppercase">Tests</p>
                  </div>
                </div>

                {/* Name Change Section */}
                <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-xl">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 className="font-bold text-sm text-gray-800 dark:text-white">✏️ Change Name</h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Allowed once every 2 months</p>
                    </div>
                    {!editingName && (
                      <button
                        onClick={() => {
                          // Check cooldown
                          const TWO_MONTHS_MS = 60 * 24 * 60 * 60 * 1000;
                          if (lastNameChange) {
                            const elapsed = Date.now() - lastNameChange;
                            if (elapsed < TWO_MONTHS_MS) {
                              const remainingDays = Math.ceil((TWO_MONTHS_MS - elapsed) / (24 * 60 * 60 * 1000));
                              alert(`Name can only be changed once every 2 months. Please try again in ${remainingDays} days.`);
                              return;
                            }
                          }
                          setEditName(userName);
                          setEditingName(true);
                        }}
                        className="bg-orange-600 text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors"
                      >Edit Name</button>
                    )}
                  </div>

                  {editingName && (
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="Enter new name"
                        className="w-full px-4 py-3 border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-700 rounded-xl text-sm focus:outline-none focus:border-orange-500 dark:text-white"
                      />
                      <div className="flex gap-2">
                        <button onClick={handleChangeName} className="flex-1 bg-green-600 text-white text-sm font-bold py-2 rounded-lg hover:bg-green-700">Save Changes</button>
                        <button onClick={() => { setEditingName(false); setEditName(''); }} className="bg-gray-200 dark:bg-slate-600 text-gray-700 dark:text-gray-300 text-sm font-bold px-4 py-2 rounded-lg hover:bg-gray-300">Cancel</button>
                      </div>
                    </div>
                  )}

                  {!editingName && (
                    <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-2">
                      {!lastNameChange 
                        ? '✅ You can change your name once (first time free), then every 2 months.'
                        : `Last changed: ${new Date(lastNameChange).toLocaleDateString()}`
                      }
                    </p>
                  )}
                </div>
              </div>

              {/* Account Info */}
              <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-lg mb-6">
                <h4 className="font-bold text-gray-800 dark:text-white mb-4">📋 Account Details</h4>
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-gray-100 dark:border-slate-700">
                    <span className="text-sm text-gray-500">Email</span>
                    <span className="text-sm font-semibold text-gray-800 dark:text-white">{user.email}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-100 dark:border-slate-700">
                    <span className="text-sm text-gray-500">User ID</span>
                    <span className="text-xs font-mono text-gray-800 dark:text-white truncate ml-4">{user.uid.substring(0, 16)}...</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-100 dark:border-slate-700">
                    <span className="text-sm text-gray-500">Email Verified</span>
                    <span className={`text-sm font-semibold ${user.emailVerified ? 'text-green-600' : 'text-yellow-600'}`}>{user.emailVerified ? '✅ Yes' : '⏳ Pending'}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-sm text-gray-500">Member Since</span>
                    <span className="text-sm font-semibold text-gray-800 dark:text-white">
                      {user.metadata?.creationTime ? new Date(user.metadata.creationTime).toLocaleDateString() : 'N/A'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Logout Button */}
              <button
                onClick={() => signOut(auth)}
                className="w-full bg-red-500 hover:bg-red-600 text-white py-3 rounded-xl font-bold transition-colors"
              >🚪 Logout from Account</button>
            </div>
          )}

          {/* APPS & RESOURCES SECTION */}
          {activeSection === 'apps' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">🔗 Apps & Resources</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Quick access to top educational platforms — all free</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { name: 'Physics Wallah', desc: 'Free PW lectures & notes', icon: '🎓', url: 'https://pw.live', color: 'from-orange-500 to-rose-500' },
                  { name: 'Unacademy', desc: 'Free JEE/NEET content', icon: '📚', url: 'https://unacademy.com', color: 'from-rose-500 to-orange-600' },
                  { name: 'Next Toppers', desc: 'Class 9-12 prep', icon: '🎯', url: 'https://nexttoppers.com', color: 'from-blue-500 to-amber-600' },
                  { name: 'Vibrant Academy', desc: 'Kota coaching', icon: '✨', url: 'https://vibrantacademy.com', color: 'from-rose-500 to-orange-600' },
                  { name: 'NCERT Official', desc: 'NCERT books & resources', icon: '📖', url: 'https://ncert.nic.in', color: 'from-green-500 to-rose-600' },
                  { name: 'Wolfram Alpha', desc: 'Math solver & calculator', icon: '🧮', url: 'https://wolframalpha.com', color: 'from-rose-500 to-orange-600' },
                  { name: 'JEE Main NTA', desc: 'Official JEE Main portal', icon: '🏛️', url: 'https://jeemain.nta.nic.in', color: 'from-orange-500 to-blue-600' },
                  { name: 'JEE Advanced', desc: 'Past papers & info', icon: '📄', url: 'https://jeeadv.ac.in', color: 'from-slate-600 to-gray-700' },
                  { name: 'Khan Academy', desc: 'Free video lessons', icon: '🎥', url: 'https://khanacademy.org', color: 'from-orange-500 to-amber-600' },
                ].map((app, i) => (
                  <a
                    key={i}
                    href={app.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl p-5 rounded-2xl border border-white/40 dark:border-slate-700/50 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all block"
                  >
                    <div className={`w-12 h-12 bg-gradient-to-br ${app.color} rounded-xl flex items-center justify-center text-2xl mb-3 group-hover:scale-110 transition-transform`}>
                      {app.icon}
                    </div>
                    <h3 className="font-bold text-gray-800 dark:text-white mb-1">{app.name}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">{app.desc}</p>
                    <div className="flex items-center text-orange-600 dark:text-orange-400 text-xs font-bold">
                      Open App <span className="ml-1 group-hover:translate-x-1 transition-transform">→</span>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* ABOUT */}
          {activeSection === 'about' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">About JEE PRO</h2>
              <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-lg">
                <div className="text-center mb-6">
                  <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-rose-500 rounded-3xl flex items-center justify-center mx-auto mb-4 text-4xl">🎓</div>
                  <h3 className="text-3xl font-extrabold text-orange-600 mb-2">JEE PRO</h3>
                  <p className="text-gray-500 dark:text-gray-400">Your Ultimate Preparation Partner for JEE Main & Advanced</p>
                </div>
                <div className="grid grid-cols-3 gap-4 my-6">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-orange-600">2000+</p>
                    <p className="text-xs text-gray-400">PDFs</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">500+</p>
                    <p className="text-xs text-gray-400">Tests</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-rose-600">50+</p>
                    <p className="text-xs text-gray-400">Chapters</p>
                  </div>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 text-center">Free JEE preparation platform with NCERT, DPP, PYQ, Practice Sheets, Test Series, and much more. Real-time leaderboard and analytics.</p>
              </div>
            </div>
          )}
          </PageWrapper>
        </main>
      </div>

      {/* CHAPTER MODAL */}
      {chapterModal.isOpen && chapterModal.chapter && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={() => setChapterModal({ isOpen: false, subject: '', chapter: null })}>
          <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col border border-gray-200 dark:border-slate-700 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="p-4 border-b dark:border-slate-700 flex justify-between items-center">
              <div>
                <p className="text-xs text-orange-600 font-bold uppercase">{chapterModal.subject}</p>
                <h3 className="font-bold text-lg text-gray-800 dark:text-white">{chapterModal.chapter.name}</h3>
              </div>
              <button onClick={() => setChapterModal({ isOpen: false, subject: '', chapter: null })} className="text-gray-400 hover:text-gray-600 dark:hover:text-white text-xl">×</button>
            </div>
            <div className="p-6 overflow-y-auto">
              <h4 className="font-bold text-gray-700 dark:text-gray-200 mb-3">📚 Available Materials</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {materialTypes.map(m => {
                  const file = chapterModal.chapter[m.key];
                  if (!file || file === '#') return null;
                  return (
                    <button key={m.key} onClick={() => openPDF(file, `${chapterModal.chapter.name} - ${m.label}`)} className={`p-4 rounded-xl flex items-center gap-3 transition-colors ${colorMap[m.color]}`}>
                      <span className="text-2xl">{m.icon}</span>
                      <div className="text-left">
                        <p className="font-bold text-sm">{m.label}</p>
                        <p className="text-xs opacity-70">Click to open</p>
                      </div>
                    </button>
                  );
                })}
                {materialTypes.every(m => !chapterModal.chapter[m.key] || chapterModal.chapter[m.key] === '#') && (
                  <p className="text-gray-400 text-center py-8 col-span-2">No materials available for this chapter.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DOWNLOADS MODAL - View all downloaded PDFs */}
      {showDownloadsModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={() => setShowDownloadsModal(false)}>
          <div
            className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col border border-gray-200 dark:border-slate-700 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-gray-200 dark:border-slate-700 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-lg text-gray-800 dark:text-white flex items-center gap-2">
                  <span className="text-green-600">📥</span> My Downloads
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">{downloadedFiles.length} PDFs accessed</p>
              </div>
              <button
                onClick={() => setShowDownloadsModal(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-white text-xl hover:bg-gray-100 dark:hover:bg-slate-700 w-8 h-8 rounded-lg transition-colors"
              >×</button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {downloadedFiles.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-5xl mb-4">📥</div>
                  <p className="text-gray-500 dark:text-gray-400 mb-2">No downloads yet</p>
                  <p className="text-xs text-gray-400">Open any PDF from Study Material to see it here</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {downloadedFiles.map((d, i) => (
                    <div
                      key={i}
                      onClick={() => {
                        setShowDownloadsModal(false);
                        openPDF(d.file, d.title);
                      }}
                      className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-slate-700 rounded-xl hover:bg-green-50 dark:hover:bg-slate-600 cursor-pointer transition-colors group"
                    >
                      <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center text-green-600 group-hover:scale-110 transition-transform flex-shrink-0">
                        📄
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-800 dark:text-white truncate">{d.title}</p>
                        <p className="text-[10px] text-gray-400">
                          Downloaded {Math.floor((Date.now() - d.time) / 60000)} min ago
                          {Math.floor((Date.now() - d.time) / 60000) === 0 && ' just now'}
                        </p>
                      </div>
                      <button className="text-xs font-bold text-orange-600 dark:text-orange-400 group-hover:translate-x-1 transition-transform">
                        Open →
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {downloadedFiles.length > 0 && (
              <div className="p-3 border-t border-gray-200 dark:border-slate-700 flex justify-between items-center">
                <button
                  onClick={() => {
                    if (confirm('Clear all download history? This will not delete your PDFs, just the list.')) {
                      setDownloadedFiles([]);
                      setDownloads(0);
                      localStorage.removeItem('jee_downloaded_list');
                      localStorage.removeItem('jee_downloads');
                    }
                  }}
                  className="text-xs text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 px-3 py-1.5 rounded-lg transition-colors"
                >
                  🗑️ Clear History
                </button>
                <button
                  onClick={() => setShowDownloadsModal(false)}
                  className="text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 px-4 py-1.5 rounded-lg transition-colors"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PDF MODAL */}
      {pdfModal.isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={() => setPdfModal({ ...pdfModal, isOpen: false })}>
          <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-4xl h-[90vh] flex flex-col border border-gray-200 dark:border-slate-700 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="p-3 border-b dark:border-slate-700 flex justify-between items-center">
              <h3 className="font-bold text-sm text-gray-800 dark:text-white">{pdfModal.title}</h3>
              <div className="flex items-center gap-2">
                <button onClick={() => toggleBookmark(decodeURIComponent(pdfModal.file), pdfModal.title)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700" title="Bookmark this PDF">
                  {bookmarks.find(b => b.file === decodeURIComponent(pdfModal.file)) ? '⭐' : '☆'}
                </button>
                <button onClick={() => setPdfModal({ ...pdfModal, isOpen: false })} className="text-xl text-gray-400 hover:text-gray-600 dark:hover:text-white">×</button>
              </div>
            </div>
            <div className="flex-1 overflow-hidden bg-gray-50 dark:bg-slate-900">
              <iframe src={`/pdfs/${pdfModal.file}`} className="w-full h-full border-0" />
            </div>
          </div>
        </div>
      )}

      {/* TEST MODAL */}
      {testState.active && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-2xl h-[90vh] flex flex-col border border-gray-200 dark:border-slate-700 shadow-2xl">
            <div className="p-4 border-b dark:border-slate-700 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-sm text-gray-800 dark:text-white">{testState.test.name}</h3>
                <p className="text-xs text-gray-400">{testState.test.subject}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5 text-sm font-bold text-orange-600">⏱️ {Math.floor(testState.timeLeft / 60)}:{String(testState.timeLeft % 60).padStart(2, '0')}</span>
                <button onClick={closeTest} className="text-gray-400 hover:text-gray-600 dark:hover:text-white text-xl">×</button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              {testState.questions.map((q, i) => (
                <div key={i} className="mb-6 pb-4 border-b border-gray-100 dark:border-slate-700 last:border-0">
                  <p className="font-semibold text-gray-800 dark:text-white text-sm mb-3">
                    <span className="text-orange-600">Q{i + 1}.</span> {q.q}
                  </p>
                  <div className="space-y-2">
                    {q.options.map((opt, j) => (
                      <label key={j} className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${testState.answers[i] === j ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/30' : 'border-gray-200 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700'}`}>
                        <input
                          type="radio"
                          name={`q${i}`}
                          checked={testState.answers[i] === j}
                          onChange={() => setTestState({ ...testState, answers: { ...testState.answers, [i]: j } })}
                          className="w-4 h-4 accent-orange-600"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300"><b className="text-orange-600">{String.fromCharCode(65 + j)}.</b> {opt}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 border-t dark:border-slate-700 flex justify-between items-center">
              <span className="text-sm text-gray-500">Answered: {Object.keys(testState.answers).length}/{testState.questions.length}</span>
              <button onClick={submitTest} className="bg-green-600 text-white px-6 py-2 rounded-xl text-sm font-bold hover:bg-green-700">Submit Test</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============ VERIFY EMAIL SCREEN ============
// Shown when a user signs in but hasn't verified their email yet.
// Blocks access to the app until verification is complete.
function VerifyEmailScreen({ user, onResend, onRefresh }) {
  const [resending, setResending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const handleResend = async () => {
    setResending(true);
    await onResend();
    setResending(false);
  };
  const handleRefresh = async () => {
    setRefreshing(true);
    await onRefresh();
    setRefreshing(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-orange-500 via-red-500 to-orange-900 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-96 h-96 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/10 rounded-full translate-x-1/2 translate-y-1/2"></div>

      <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-10 max-w-md w-full text-center relative z-10">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-orange-100 rounded-3xl mb-5">
          <span className="text-4xl">📬</span>
        </div>
        <h1 className="text-2xl font-extrabold text-gray-800 mb-2">Verify your email</h1>
        <p className="text-gray-500 text-sm mb-1">We sent a verification link to</p>
        <p className="font-bold text-orange-600 mb-5 break-all">{user?.email}</p>
        <p className="text-gray-600 text-sm mb-6 leading-relaxed">
          Click the link in that email to activate your account, then come back and tap
          <span className="font-semibold"> "I've verified — refresh"</span> below.
        </p>

        <button onClick={handleRefresh} disabled={refreshing}
          className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white py-3.5 rounded-xl font-bold shadow-lg shadow-orange-500/30 transition-all hover:scale-[1.02] disabled:opacity-50 mb-3">
          {refreshing ? 'Checking...' : "I've verified — refresh ✓"}
        </button>

        <button onClick={handleResend} disabled={resending}
          className="w-full border-2 border-gray-100 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-colors disabled:opacity-50">
          {resending ? 'Sending...' : 'Resend verification email'}
        </button>

        <p className="mt-5 text-xs text-gray-400">Tip: check your spam/junk folder if you don't see the email.</p>
        <button onClick={() => signOut(auth)}
          className="mt-4 text-xs text-gray-400 hover:text-red-500 font-semibold">← Sign out & use a different account</button>
      </div>
    </div>
  );
}
