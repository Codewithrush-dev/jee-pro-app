import { useState } from 'react';
import { auth } from './firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth';

// Password must be 8+ chars with at least one letter and one number.
const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthScreen() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState(''); // success / info messages (e.g. "verification email sent")
  const [resetMode, setResetMode] = useState(false); // forgot-password flow

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);

    // ----- Validations -----
    if (!EMAIL_REGEX.test(email)) {
      setError('Please enter a valid email address.');
      setLoading(false);
      return;
    }
    if (isLogin) {
      if (password.length < 1) {
        setError('Please enter your password.');
        setLoading(false);
        return;
      }
    } else {
      // Signup validations
      if (name.trim().length < 2) {
        setError('Please enter your full name (at least 2 characters).');
        setLoading(false);
        return;
      }
      if (!PASSWORD_REGEX.test(password)) {
        setError('Password must be at least 8 characters and contain both letters and numbers.');
        setLoading(false);
        return;
      }
    }

      try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
        // App.jsx checks emailVerified after login — unverified users see the verify screen.
      } else {
        // Create user, then immediately send verification email.
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        // Save the display name on the profile so it shows up in the app later.
        if (name.trim()) {
          try { await updateProfile(cred.user, { displayName: name.trim() }); } catch (_) {}
        }
        try {
          await sendEmailVerification(cred.user, { url: window.location.origin });
        } catch (verifyErr) {
          // Verification email send failure is not fatal; user can resend from the verify screen.
          console.warn('Verification email failed:', verifyErr);
        }
        // Do NOT sign out and do NOT switch to login view.
        // The new user stays signed in (unverified), so App.jsx renders the
        // VerifyEmailScreen — user verifies email, hits "refresh", and continues.
      }
    } catch (err) {
      setError(humanizeError(err.code || err.message));
    }
    setLoading(false);
  };

  const googleLogin = async () => {
    setError('');
    setInfo('');
    setLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      // Google accounts are pre-verified, so no extra step needed.
    } catch (err) {
      setError(humanizeError(err.code || err.message));
    }
    setLoading(false);
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (!EMAIL_REGEX.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email, { url: window.location.origin });
      setInfo(`Password reset link sent to ${email}. Check your inbox.`);
    } catch (err) {
      setError(humanizeError(err.code || err.message));
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-orange-500 via-red-500 to-orange-900 relative overflow-hidden">

      {/* Background circles */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/10 rounded-full translate-x-1/2 translate-y-1/2"></div>
      <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2"></div>

      <div className="w-full max-w-5xl grid md:grid-cols-2 gap-8 items-center relative z-10">

        {/* Left Side - Branding */}
        <div className="text-center md:text-left text-white hidden md:block">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-white/20 backdrop-blur-sm rounded-3xl mb-6 border border-white/30">
            <span className="text-5xl">🎓</span>
          </div>
          <h1 className="text-7xl font-extrabold tracking-tight mb-4">JEE PRO</h1>
          <p className="text-2xl text-orange-100 font-medium mb-8">Your Ultimate Preparation Partner</p>

          <div className="grid grid-cols-3 gap-4 max-w-md">
            <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/20">
              <div className="text-3xl mb-1">📹</div>
              <p className="text-2xl font-bold">5000+</p>
              <p className="text-xs text-orange-100">Lectures</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/20">
              <div className="text-3xl mb-1">📄</div>
              <p className="text-2xl font-bold">2000+</p>
              <p className="text-xs text-orange-100">PDFs</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/20">
              <div className="text-3xl mb-1">✍️</div>
              <p className="text-2xl font-bold">500+</p>
              <p className="text-xs text-orange-100">Tests</p>
            </div>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="bg-white p-8 md:p-10 rounded-3xl shadow-2xl">
          <div className="text-center mb-8 md:hidden">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-100 rounded-2xl mb-3">
              <span className="text-3xl">🎓</span>
            </div>
            <h1 className="text-3xl font-extrabold text-orange-600">JEE PRO</h1>
          </div>

          {/* Reset password mode */}
          {resetMode ? (
            <>
              <h2 className="text-3xl font-bold text-gray-800 mb-2">Reset Password</h2>
              <p className="text-gray-500 text-sm mb-6">Enter your email to receive a reset link.</p>
              <form onSubmit={handleReset} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">EMAIL ADDRESS</label>
                  <input
                    type="email" value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com" required
                    className="w-full px-4 py-3 border border-gray-200 bg-slate-50 rounded-xl focus:outline-none focus:border-orange-500 focus:bg-white transition-colors"
                  />
                </div>
                {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-xl">{error}</div>}
                {info && <div className="bg-green-50 border border-green-200 text-green-700 text-sm p-3 rounded-xl">{info}</div>}
                <button type="submit" disabled={loading}
                  className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white py-3.5 rounded-xl font-bold shadow-lg shadow-orange-500/30 transition-all hover:scale-[1.02] disabled:opacity-50">
                  {loading ? 'Sending...' : 'Send Reset Link →'}
                </button>
                <p className="mt-4 text-center text-gray-500 text-sm">
                  <span onClick={() => { setResetMode(false); setError(''); setInfo(''); }}
                    className="text-orange-600 cursor-pointer font-bold hover:underline">← Back to login</span>
                </p>
              </form>
            </>
          ) : (
            <>
              <h2 className="text-3xl font-bold text-gray-800 mb-2">
                {isLogin ? 'Welcome Back!' : 'Join JEE PRO'}
              </h2>
              <p className="text-gray-500 text-sm mb-6">
                {isLogin ? 'Sign in to continue your preparation' : 'Create account to start learning'}
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                {!isLogin && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">FULL NAME</label>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                      placeholder="John Doe" required
                      className="w-full px-4 py-3 border border-gray-200 bg-slate-50 rounded-xl focus:outline-none focus:border-orange-500 focus:bg-white transition-colors" />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">EMAIL ADDRESS</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com" required
                    className="w-full px-4 py-3 border border-gray-200 bg-slate-50 rounded-xl focus:outline-none focus:border-orange-500 focus:bg-white transition-colors" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">PASSWORD</label>
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••" required
                    className="w-full px-4 py-3 border border-gray-200 bg-slate-50 rounded-xl focus:outline-none focus:border-orange-500 focus:bg-white transition-colors" />
                  {!isLogin && (
                    <p className="text-[11px] text-gray-400 mt-1.5">Min 8 characters, with letters and numbers.</p>
                  )}
                </div>

                {isLogin && (
                  <div className="text-right">
                    <span onClick={() => { setResetMode(true); setError(''); setInfo(''); }}
                      className="text-xs text-orange-600 cursor-pointer font-semibold hover:underline">Forgot password?</span>
                  </div>
                )}

                {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-xl">{error}</div>}
                {info && <div className="bg-green-50 border border-green-200 text-green-700 text-sm p-3 rounded-xl whitespace-pre-line">{info}</div>}

                <button type="submit" disabled={loading}
                  className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white py-3.5 rounded-xl font-bold shadow-lg shadow-orange-500/30 transition-all hover:scale-[1.02] disabled:opacity-50">
                  {loading ? 'Please wait...' : (isLogin ? 'Sign In →' : 'Create Account →')}
                </button>
              </form>

              <div className="flex items-center my-5">
                <div className="flex-1 h-px bg-gray-200"></div>
                <span className="px-3 text-xs text-gray-400 font-semibold">OR</span>
                <div className="flex-1 h-px bg-gray-200"></div>
              </div>

              <button onClick={googleLogin}
                className="w-full border-2 border-gray-100 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-50 hover:border-gray-200 transition-colors flex items-center justify-center gap-3">
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Continue with Google
              </button>

              <p className="mt-6 text-center text-gray-500 text-sm">
                {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
                <span onClick={() => { setIsLogin(!isLogin); setError(''); setInfo(''); setPassword(''); }}
                  className="text-orange-600 cursor-pointer font-bold hover:underline">
                  {isLogin ? 'Sign Up' : 'Sign In'}
                </span>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// Translate common Firebase auth error codes into friendly messages.
function humanizeError(codeOrMsg) {
  const text = String(codeOrMsg).replace('Firebase: ', '');
  if (text.includes('email-already-in-use')) return 'This email is already registered. Try signing in instead.';
  if (text.includes('invalid-email')) return 'That email address looks invalid.';
  if (text.includes('weak-password')) return 'Password is too weak. Use at least 8 characters with letters and numbers.';
  if (text.includes('wrong-password') || text.includes('invalid-credential')) return 'Incorrect email or password.';
  if (text.includes('user-not-found')) return 'No account found with this email. Please sign up first.';
  if (text.includes('too-many-requests')) return 'Too many attempts. Please wait a moment and try again.';
  if (text.includes('popup-closed-by-user')) return 'Google sign-in was cancelled.';
  if (text.includes('operation-not-allowed')) return 'This sign-in method is not enabled. Contact support.';
  if (text.includes('network-request-failed')) return 'Network error. Check your internet connection.';
  return text;
}
