import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Link2,
  Zap,
  ShieldCheck,
  BarChart3,
  Clock,
  Sparkles,
  ArrowRight,
  X,
  Terminal,
  Activity,
} from 'lucide-react';
import { apiRequest } from '../api';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  }),
};

export default function HomePage() {
  const navigate = useNavigate();
  const [authModal, setAuthModal] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuthSuccess = (data) => {
    localStorage.setItem('linkner_token', data.token);
    localStorage.setItem('linkner_user', JSON.stringify(data.user));
    navigate('/dashboard');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = authModal === 'login' ? '/api/auth/login' : '/api/auth/register';
      const data = await apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      handleAuthSuccess(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const data = await apiRequest('/api/auth/demo', { method: 'POST' });
      handleAuthSuccess(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      icon: Zap,
      accent: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
      title: 'Instant Redirects',
      desc: 'Your links open immediately with zero lag, giving your audience a smooth experience every time.',
    },
    {
      icon: ShieldCheck,
      accent: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
      title: 'Privacy-Friendly Analytics',
      desc: 'See how your links perform without using tracking cookies or saving personal visitor data.',
    },
    {
      icon: BarChart3,
      accent: 'text-violet-400 bg-violet-400/10 border-violet-400/20',
      title: 'Real-Time Insights',
      desc: 'Track total clicks, unique visitors, top countries, devices, and where your traffic comes from.',
    },
    {
      icon: Clock,
      accent: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
      title: 'Custom Links & Expiry',
      desc: 'Track total clicks, unique visitors, top countries, devices, and where your traffic comes from.',
    },
  ];

  return (
    <div className="relative min-h-screen bg-[#060913] text-slate-100 bg-grid-pattern selection:bg-cyan-500/30">
      {/* Ambient Glowing Orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <motion.div
          animate={{ x: [0, 40, 0], y: [0, -30, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-cyan-500/15 blur-[120px]"
        />
        <motion.div
          animate={{ x: [0, -40, 0], y: [0, 30, 0] }}
          transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-1/3 right-1/4 h-96 w-96 rounded-full bg-emerald-500/10 blur-[130px]"
        />
      </div>

      {/* Navbar */}
      <nav className="sticky top-0 z-30 border-b border-white/10 bg-[#060913]/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-400 text-slate-950 shadow-lg shadow-cyan-500/20">
              <Link2 className="h-5 w-5 stroke-[2.5]" />
            </div>
            <span className="font-display text-xl font-bold tracking-tight text-white">
              Link<span className="text-cyan-400">Ner</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setError('');
                setAuthModal('login');
              }}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white cursor-pointer"
            >
              Log in
            </button>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                setError('');
                setAuthModal('register');
              }}
              className="rounded-lg bg-gradient-to-r from-cyan-400 to-emerald-400 px-4 py-2 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110 cursor-pointer"
            >
              Get Started
            </motion.button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative z-10 mx-auto max-w-5xl px-6 pt-20 pb-16 text-center">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={0}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-4 py-1.5 text-xs font-semibold text-cyan-300"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Fast, Free & Privacy-Friendly Link Shortener
        </motion.div>

        <motion.h1
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={1}
          className="mx-auto max-w-4xl text-5xl font-bold tracking-tight text-white sm:text-7xl"
        >
          Shorten at{' '}
          <span className="bg-gradient-to-r from-cyan-400 via-emerald-300 to-cyan-400 bg-clip-text text-transparent">
            light speed.
          </span>
          <br />
          Track without spying.
        </motion.h1>

        <motion.p
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={2}
          className="mx-auto mt-6 max-w-2xl text-lg text-slate-400"
        >
          LinkNer turns long, messy URLs into clean, memorable links. Share them anywhere
          and see how they perform with simple, privacy-friendly analytics.
        </motion.p>

        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={3}
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
        >
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              setError('');
              setAuthModal('register');
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-7 py-3.5 text-base font-bold text-slate-950 shadow-xl shadow-cyan-500/20 cursor-pointer"
          >
            Start Free Account
            <ArrowRight className="h-4 w-4 stroke-[2.5]" />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleDemoLogin}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-7 py-3.5 text-base font-semibold text-white backdrop-blur-md transition hover:border-cyan-400/40 hover:bg-white/10 disabled:opacity-50 cursor-pointer"
          >
            <Terminal className="h-4 w-4 text-cyan-400" />
            {loading ? 'Booting Demo...' : 'Click for Demo'}
          </motion.button>
        </motion.div>

        {error && !authModal && (
          <p className="mt-4 text-sm font-medium text-rose-400">{error}</p>
        )}

        {/* Animated Live Architecture Preview Card */}
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-16 max-w-3xl rounded-2xl border border-white/10 bg-slate-900/60 p-5 text-left shadow-2xl shadow-cyan-950/50 backdrop-blur-xl"
        >
          <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-rose-500/80" />
              <span className="h-3 w-3 rounded-full bg-amber-500/80" />
              <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
              <span className="font-mono-code ml-2 text-xs text-slate-400">
                linkner.app
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
              <Activity className="h-3 w-3 animate-pulse" />
              Instant Redirect
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-white/5 bg-white/[0.03] p-4">
              <p className="text-xs text-slate-400">Your Short Link</p>
              <p className="font-mono-code mt-1 text-sm font-semibold text-cyan-400">
                linkner.app/my-link
              </p>
            </div>
            <div className="rounded-xl border border-white/5 bg-white/[0.03] p-4">
              <p className="text-xs text-slate-400">Analytics</p>
              <p className="font-mono-code mt-1 text-sm font-semibold text-emerald-400">
                Live Click Counter
              </p>
            </div>
            <div className="rounded-xl border border-white/5 bg-white/[0.03] p-4">
              <p className="text-xs text-slate-400">Privacy</p>
              <p className="font-mono-code mt-1 text-sm font-semibold text-violet-400">
               No Cookies • No Tracking
              </p>
            </div>
          </div>
        </motion.div>
      </header>

      {/* Features Bento Grid */}
      <section className="relative z-10 mx-auto max-w-6xl px-6 py-20">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={fadeUp}
          className="text-center"
        >
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
           Everything you need in one place
          </h2>
          <p className="mt-3 text-slate-400">
            Simple to use, fast to share, and built to respect your visitors' privacy.
          </p>
        </motion.div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, idx) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                variants={fadeUp}
                custom={idx}
                whileHover={{ y: -6 }}
                className="group rounded-2xl border border-white/10 bg-slate-900/50 p-6 backdrop-blur-md transition hover:border-cyan-400/30 hover:bg-slate-900/80"
              >
                <div className={`mb-4 inline-flex rounded-xl border p-3 ${f.accent}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-white">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{f.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 py-8 text-center text-sm text-slate-500">
        <p>
          © {new Date().getFullYear()} LinkNer • Simple, fast, and privacy-friendly
          link management.
        </p>
      </footer>

      {/* Animated Glassmorphic Auth Modal */}
      <AnimatePresence>
        {authModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 16 }}
              transition={{ duration: 0.2 }}
              className="relative w-full max-w-md rounded-2xl border border-white/15 bg-[#0b1120] p-8 shadow-2xl"
            >
              <button
                onClick={() => setAuthModal(null)}
                className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <h2 className="text-2xl font-bold text-white">
                {authModal === 'login' ? 'Welcome back' : 'Create your LinkNer account'}
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                {authModal === 'login'
                  ? 'Access your links and live click analytics.'
                  : 'Start shortening and tracking links in seconds.'}
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 6 characters"
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                {error && (
                  <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-300">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110 disabled:opacity-50 cursor-pointer"
                >
                  {loading
                    ? 'Please wait...'
                    : authModal === 'login'
                    ? 'Log in'
                    : 'Create Account'}
                </button>
              </form>

              <div className="mt-5 text-center text-sm text-slate-400">
                {authModal === 'login' ? (
                  <>
                    New to LinkNer?{' '}
                    <button
                      onClick={() => {
                        setError('');
                        setAuthModal('register');
                      }}
                      className="font-semibold text-cyan-400 hover:underline cursor-pointer"
                    >
                      Sign up
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{' '}
                    <button
                      onClick={() => {
                        setError('');
                        setAuthModal('login');
                      }}
                      className="font-semibold text-cyan-400 hover:underline cursor-pointer"
                    >
                      Log in
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}