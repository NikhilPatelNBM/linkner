import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Link2,
  LogOut,
  Copy,
  Check,
  ExternalLink,
  BarChart3,
  MousePointerClick,
  Users,
  RefreshCw,
  Plus,
  Globe,
  Monitor,
  Shield,
  Trash2
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { apiRequest, API_URL } from '../api';

export default function DashboardPage() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [urls, setUrls] = useState([]);
  const [selectedCode, setSelectedCode] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [days, setDays] = useState(7);

  const [originalUrl, setOriginalUrl] = useState('');
  const [customAlias, setCustomAlias] = useState('');
  const [expiresInDays, setExpiresInDays] = useState('');
  const [formError, setFormError] = useState('');
  const [creating, setCreating] = useState(false);

  const [copiedCode, setCopiedCode] = useState(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('linkner_token');
    localStorage.removeItem('linkner_user');
    navigate('/');
  }, [navigate]);

  const fetchAccountAndLinks = useCallback(async () => {
    try {
      const [meData, urlsData] = await Promise.all([
        apiRequest('/api/auth/me'),
        apiRequest('/api/urls'),
      ]);
      setUser(meData.user);
      setUrls(urlsData.urls);
      if (urlsData.urls.length > 0 && !selectedCode) {
        setSelectedCode(urlsData.urls[0].short_code);
      }
    } catch {
      handleLogout();
    }
  }, [handleLogout, selectedCode]);

  const fetchAnalytics = useCallback(async (code, rangeDays) => {
    if (!code) return;
    setLoadingAnalytics(true);
    try {
      const data = await apiRequest(`/api/analytics/${code}?days=${rangeDays}`);
      setAnalytics(data);
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setLoadingAnalytics(false);
    }
  }, []);

  useEffect(() => {
    fetchAccountAndLinks();
  }, [fetchAccountAndLinks]);

  useEffect(() => {
    if (selectedCode) {
      fetchAnalytics(selectedCode, days);
    }
  }, [selectedCode, days, fetchAnalytics]);

  const handleCreateLink = async (e) => {
    e.preventDefault();
    setFormError('');
    setCreating(true);
    try {
      const payload = {
        originalUrl: originalUrl.trim(),
        ...(customAlias.trim() ? { customAlias: customAlias.trim() } : {}),
        ...(expiresInDays ? { expiresInDays: Number(expiresInDays) } : {}),
      };
      const created = await apiRequest('/api/shorten', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setOriginalUrl('');
      setCustomAlias('');
      setExpiresInDays('');
      await fetchAccountAndLinks();
      setSelectedCode(created.shortCode);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const handleCopy = (shortCode) => {
    navigator.clipboard.writeText(`${API_URL}/${shortCode}`);
    setCopiedCode(shortCode);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleDelete = async (shortCode) => {
    const confirmed = window.confirm(`Delete /${shortCode}? This will also remove its analytics.`);
    if (!confirmed) return;

    try {
      await apiRequest(`/api/urls/${shortCode}`, { method: 'DELETE' });
      const remaining = urls.filter((u) => u.short_code !== shortCode);
      setUrls(remaining);

      if (selectedCode === shortCode) {
        setSelectedCode(remaining.length > 0 ? remaining[0].short_code : null);
        if (remaining.length === 0) setAnalytics(null);
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const totalAccountClicks = urls.reduce((sum, u) => sum + (u.total_clicks || 0), 0);

  return (
    <div className="min-h-screen bg-[#060913] text-slate-100 bg-grid-pattern selection:bg-cyan-500/30">
      {/* Top Navbar */}
      <nav className="sticky top-0 z-30 border-b border-white/10 bg-[#060913]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-emerald-400 text-slate-950">
              <Link2 className="h-4 w-4 stroke-[2.5]" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-white">
              Link<span className="text-cyan-400">Ner</span>
            </span>
          </div>

          <div className="flex items-center gap-4">
            {user && (
              <div className="hidden text-right sm:block">
                <div className="flex items-center justify-end gap-2 text-sm font-medium text-slate-200">
                  {user.email}
                  {user.is_demo && (
                    <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[11px] font-semibold text-amber-300">
                      Demo
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500">
                  Member since {new Date(user.created_at).toLocaleDateString()}
                </p>
              </div>
            )}
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              Log out
            </button>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl space-y-6 px-6 py-8">
        {/* Account Overview KPI Cards */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid gap-4 sm:grid-cols-3"
        >
          <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 backdrop-blur-md">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total Links
            </p>
            <p className="font-mono-code mt-2 text-3xl font-bold text-white">{urls.length}</p>
          </div>
          <div className="rounded-2xl border border-cyan-400/20 bg-gradient-to-br from-cyan-500/10 to-slate-900/60 p-5 backdrop-blur-md">
            <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
              All-Time Clicks
            </p>
            <p className="font-mono-code mt-2 text-3xl font-bold text-cyan-400">
              {totalAccountClicks}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 backdrop-blur-md">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Account Tier
            </p>
            <div className="mt-2 flex items-center gap-2 text-lg font-bold text-emerald-400">
              <Shield className="h-5 w-5" />
              {user?.is_demo ? 'Demo Sandbox' : 'Active Free Tier'}
            </div>
            <p className="mt-0.5 text-xs text-slate-500">Rate limit: 20 links / min</p>
          </div>
        </motion.div>

        {/* Shorten New Link Command Bar */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-2xl border border-white/10 bg-slate-900/60 p-6 backdrop-blur-md"
        >
          <h2 className="flex items-center gap-2 text-lg font-bold text-white">
            <Plus className="h-5 w-5 text-cyan-400" />
            Create Short Link
          </h2>

          <form onSubmit={handleCreateLink} className="mt-4 grid gap-4 md:grid-cols-12">
            <div className="md:col-span-6">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Destination URL *
              </label>
              <input
                type="url"
                required
                value={originalUrl}
                onChange={(e) => setOriginalUrl(e.target.value)}
                placeholder="https://example.com/your-long-url"
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Custom Alias (Optional)
              </label>
              <input
                type="text"
                value={customAlias}
                onChange={(e) => setCustomAlias(e.target.value)}
                placeholder="my-portfolio"
                className="font-mono-code mt-1.5 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Expires (Days)
              </label>
              <input
                type="number"
                min="1"
                max="365"
                value={expiresInDays}
                onChange={(e) => setExpiresInDays(e.target.value)}
                placeholder="Never"
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div className="flex items-end md:col-span-1">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                type="submit"
                disabled={creating}
                className="w-full rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20 disabled:opacity-50 cursor-pointer"
              >
                {creating ? '...' : 'Go'}
              </motion.button>
            </div>
          </form>

          {formError && <p className="mt-3 text-sm font-medium text-rose-400">{formError}</p>}
        </motion.section>

        {/* Main Split: Links List (Left) + Analytics Panel (Right) */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: My Links */}
          <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 backdrop-blur-md lg:col-span-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">My Links</h2>
              <button
                onClick={() => {
                  fetchAccountAndLinks();
                  if (selectedCode) fetchAnalytics(selectedCode, days);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Refresh
              </button>
            </div>

            {urls.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] p-8 text-center text-sm text-slate-400">
                No links yet. Paste a URL above to create your first LinkNer short link.
              </div>
            ) : (
              <div className="max-h-[540px] space-y-2.5 overflow-y-auto pr-1">
                {urls.map((u) => {
                  const isSelected = u.short_code === selectedCode;
                  const shortUrl = `${API_URL}/${u.short_code}`;
                  return (
                    <motion.div
                      key={u.short_code}
                      whileHover={{ x: 3 }}
                      onClick={() => setSelectedCode(u.short_code)}
                      className={`cursor-pointer rounded-xl border p-4 transition ${
                        isSelected
                          ? 'border-cyan-400/60 bg-cyan-400/10 shadow-lg shadow-cyan-950/40'
                          : 'border-white/5 bg-white/[0.03] hover:border-white/15 hover:bg-white/[0.06]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono-code font-semibold text-cyan-400">
                              /{u.short_code}
                            </span>
                            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-slate-200">
                              {u.total_clicks} clicks
                            </span>
                          </div>
                          <p className="mt-1 truncate text-xs text-slate-400">{u.original_url}</p>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopy(u.short_code);
                            }}
                            title="Copy short link"
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-cyan-400 cursor-pointer"
                          >
                            {copiedCode === u.short_code ? (
                              <Check className="h-4 w-4 text-emerald-400" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </button>
                          <a
                            href={shortUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            title="Open short link"
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-cyan-400"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleDelete(u.short_code);
                                }}
                                title="Delete short link"
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 cursor-pointer"
                                >
                                <Trash2 className="h-4 w-4" />
                            </button>

                        </div>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500">
                        <span>{new Date(u.created_at).toLocaleDateString()}</span>
                        <span>
                          {u.expires_at
                            ? `Expires ${new Date(u.expires_at).toLocaleDateString()}`
                            : 'Permanent'}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Right: Analytics Panel */}
          <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-6 backdrop-blur-md lg:col-span-7">
            {!selectedCode || !analytics ? (
              <div className="flex h-full min-h-[300px] flex-col items-center justify-center text-center text-slate-500">
                <BarChart3 className="mb-3 h-10 w-10 text-slate-700" />
                <p className="font-medium">Select a link to inspect its telemetry</p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Header & Date Range */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      Telemetry for{' '}
                      <span className="font-mono-code text-cyan-400">
                        /{analytics.link.short_code}
                      </span>
                    </h2>
                    <p className="max-w-md truncate text-xs text-slate-400">
                      {analytics.link.original_url}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 p-1">
                    {[7, 30, 90].map((d) => (
                      <button
                        key={d}
                        onClick={() => setDays(d)}
                        className={`rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                          days === d
                            ? 'bg-cyan-400 text-slate-950'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {d}d
                      </button>
                    ))}
                  </div>
                </div>

                {/* Summary Metrics */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-xl border border-white/5 bg-white/[0.03] p-4">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                      <MousePointerClick className="h-4 w-4 text-cyan-400" />
                      Total Clicks ({days}d)
                    </div>
                    <p className="font-mono-code mt-1.5 text-2xl font-bold text-white">
                      {loadingAnalytics ? '...' : analytics.summary.total_clicks}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/5 bg-white/[0.03] p-4">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                      <Users className="h-4 w-4 text-emerald-400" />
                      Unique Visitors ({days}d)
                    </div>
                    <p className="font-mono-code mt-1.5 text-2xl font-bold text-emerald-400">
                      {loadingAnalytics ? '...' : analytics.summary.unique_clicks}
                    </p>
                  </div>
                </div>

                {/* Clicks Over Time Chart */}
                <div>
                  <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Clicks Over Time
                  </h3>
                  {analytics.timeline.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] py-10 text-center text-sm text-slate-400">
                      No clicks yet. Open your short link, wait 5 seconds, and hit Refresh.
                    </div>
                  ) : (
                    <div className="h-56 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={analytics.timeline}>
                          <defs>
                            <linearGradient id="cyanFill" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.35} />
                              <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                          <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} stroke="#334155" />
                          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} stroke="#334155" />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#0f172a',
                              borderColor: 'rgba(255,255,255,0.1)',
                              borderRadius: '12px',
                              color: '#f8fafc',
                              fontSize: '12px',
                            }}
                          />
                          <Area
                            type="monotone"
                            dataKey="clicks"
                            name="Total Clicks"
                            stroke="#22d3ee"
                            strokeWidth={2.5}
                            fill="url(#cyanFill)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>

                {/* Breakdowns */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <BreakdownCard title="Devices" icon={Monitor} items={analytics.devices} />
                  <BreakdownCard title="Browsers" icon={Globe} items={analytics.browsers} />
                  <BreakdownCard title="Top Countries" icon={Globe} items={analytics.countries} />
                  <BreakdownCard title="Top Referrers" icon={ExternalLink} items={analytics.referrers} />
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

function BreakdownCard({ title, icon: Icon, items }) {
  return (
    <div className="rounded-xl border border-white/5 bg-white/[0.03] p-4">
      <h4 className="mb-3 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
        <Icon className="h-3.5 w-3.5 text-cyan-400" />
        {title}
      </h4>
      {!items || items.length === 0 ? (
        <p className="text-xs text-slate-500">No data yet</p>
      ) : (
        <ul className="space-y-2">
          {items.slice(0, 5).map((item) => (
            <li key={item.name} className="flex items-center justify-between text-sm">
              <span className="truncate pr-2 text-slate-300">{item.name}</span>
              <span className="font-mono-code rounded-md bg-white/10 px-2 py-0.5 text-xs font-semibold text-cyan-300">
                {item.count}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}