'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { CalendarClock, Camera, Eye, EyeOff, FolderPlus, Gift, LogOut, Send, Shield, Sparkles, Trash2, Wand2 } from 'lucide-react';
import type { UserRole } from '@/lib/rbac';
import { FALLBACK_CATEGORIES, type CategoryItem } from '@/lib/fallback-data';

interface SessionUser {
  userId: number;
  email: string;
  role: UserRole;
}

interface AdminShayari {
  id: number;
  slug: string;
  textHinglish: string;
  mood: string;
  isAdult: boolean;
  status: string;
  viewsCount: number;
  sharesCount: number;
}

interface AdminAffiliateProduct {
  id: number;
  slug: string;
  title: string;
  category: string;
  platform: string;
  affiliateUrl: string;
  imageUrl: string;
  ctaText: string;
  priceLabel: string | null;
  isActive: boolean;
  clicks: number;
}

interface AdminIgQueueItem {
  id: number;
  shayariId: number;
  isAdult: boolean;
  caption: string;
  imageUrl: string;
  scheduledFor: string;
  status: string;
  igMediaId: string | null;
  errorMsg: string | null;
}

export default function AdminDashboardPage() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [authMode, setAuthMode] = useState<'login' | 'forgot' | 'reset'>('login');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [authMsg, setAuthMsg] = useState('');
  const [shayaris, setShayaris] = useState<AdminShayari[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>(FALLBACK_CATEGORIES);
  const [statusMsg, setStatusMsg] = useState('');
  const [showSpicyLink, setShowSpicyLink] = useState(true);
  const [selectedCatSlug, setSelectedCatSlug] = useState(
    FALLBACK_CATEGORIES[0].slug
  );
  const [generateCount, setGenerateCount] = useState(10);
  const [filterType, setFilterType] = useState<'all' | 'clean' | 'spicy'>('all');
  const [showCatForm, setShowCatForm] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatHindi, setNewCatHindi] = useState('');
  const [newCatIntro, setNewCatIntro] = useState('');
  const [newCatAdult, setNewCatAdult] = useState(false);
  const [showGiftManager, setShowGiftManager] = useState(false);
  const [gifts, setGifts] = useState<AdminAffiliateProduct[]>([]);
  const [giftUrl, setGiftUrl] = useState('');
  const [giftTitle, setGiftTitle] = useState('');
  const [giftCategory, setGiftCategory] = useState('love');
  const [giftPlatform, setGiftPlatform] = useState('amazon');
  const [giftPriceLabel, setGiftPriceLabel] = useState('Under ₹499');
  const [giftImageUrl, setGiftImageUrl] = useState('');
  const [giftCtaText, setGiftCtaText] = useState('Check Price on Amazon');
  const [inspectingUrl, setInspectingUrl] = useState(false);
  const [showIgManager, setShowIgManager] = useState(false);
  const [igConfigured, setIgConfigured] = useState(false);
  const [igQueue, setIgQueue] = useState<AdminIgQueueItem[]>([]);
  const [igDays, setIgDays] = useState(7);
  const [igPerDay, setIgPerDay] = useState(1);
  const [igAdult, setIgAdult] = useState(false);

  const loadData = useCallback(async () => {
    const meRes = await fetch('/api/auth/me');
    if (!meRes.ok) {
      setUser(null);
      setLoading(false);
      return;
    }
    const meData = (await meRes.json()) as { user: SessionUser };
    setUser(meData.user);

    const [listRes, settingsRes, catRes, giftRes, igRes] = await Promise.all([
      fetch('/api/admin/shayaris'),
      fetch('/api/settings'),
      fetch('/api/admin/categories'),
      fetch('/api/admin/affiliates'),
      fetch('/api/admin/instagram'),
    ]);
    if (listRes.ok) {
      const listData = (await listRes.json()) as { shayaris: AdminShayari[] };
      setShayaris(listData.shayaris);
    }
    if (settingsRes.ok) {
      const sData = (await settingsRes.json()) as { showSpicyLink?: boolean };
      if (typeof sData.showSpicyLink === 'boolean') {
        setShowSpicyLink(sData.showSpicyLink);
      }
    }
    if (catRes.ok) {
      const cData = (await catRes.json()) as { categories?: CategoryItem[] };
      if (cData.categories && cData.categories.length > 0) {
        setCategories(cData.categories);
      }
    }
    if (giftRes.ok) {
      const gData = (await giftRes.json()) as { products?: AdminAffiliateProduct[] };
      if (gData.products) setGifts(gData.products);
    }
    if (igRes.ok) {
      const iData = (await igRes.json()) as {
        configured?: boolean;
        queue?: AdminIgQueueItem[];
      };
      setIgConfigured(Boolean(iData.configured));
      if (iData.queue) setIgQueue(iData.queue);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('reset_token');
    if (token) {
      setResetToken(token);
      setAuthMode('reset');
    }
    void loadData();
  }, [loadData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setAuthMsg('');
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      setError('Invalid credentials');
      return;
    }
    await loadData();
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setAuthMsg('');
    const res = await fetch('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok) {
      setError(data.error || 'Could not send reset email');
      return;
    }
    setAuthMsg(
      'If that email is registered, a password reset link has been sent.'
    );
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setAuthMsg('');
    const res = await fetch('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: resetToken, newPassword }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok) {
      setError(data.error || 'Reset failed');
      return;
    }
    setAuthMsg('Password updated! You can sign in now.');
    setAuthMode('login');
    setNewPassword('');
    window.history.replaceState({}, '', '/admin');
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setShayaris([]);
  };

  const handleToggleStatus = async (item: AdminShayari) => {
    const nextStatus = item.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    const res = await fetch('/api/admin/shayaris', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: item.id, status: nextStatus }),
    });
    if (res.ok) {
      setShayaris((prev) =>
        prev.map((s) => (s.id === item.id ? { ...s, status: nextStatus } : s))
      );
    }
  };

  const handleDelete = async (id: number) => {
    const res = await fetch('/api/admin/shayaris', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      setShayaris((prev) => prev.filter((s) => s.id !== id));
    }
  };

  const handleRunCron = async () => {
    const cat = categories.find((c) => c.slug === selectedCatSlug);
    setStatusMsg(
      `Generating ${generateCount} items for ${cat?.name || selectedCatSlug}...`
    );
    const res = await fetch('/api/cron/daily', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        categorySlug: selectedCatSlug,
        mood: cat?.name.split('&')[0].trim() || 'Heart Touching',
        isAdult: Boolean(cat?.isAdult),
        count: generateCount,
      }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    setStatusMsg(res.ok ? 'Generated & indexed new shayaris!' : data.error || 'Failed');
    if (res.ok) await loadData();
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg('Creating category...');
    const res = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: newCatName,
        nameHindi: newCatHindi,
        introText: newCatIntro,
        isAdult: newCatAdult,
      }),
    });
    const data = (await res.json()) as {
      category?: CategoryItem;
      error?: string;
    };
    if (!res.ok || !data.category) {
      setStatusMsg(data.error || 'Could not create category');
      return;
    }
    setCategories((prev) => [...prev, data.category!]);
    setSelectedCatSlug(data.category.slug);
    setNewCatName('');
    setNewCatHindi('');
    setNewCatIntro('');
    setNewCatAdult(false);
    setShowCatForm(false);
    setStatusMsg(
      `Category "${data.category.name}" created! Select count and click Generate.`
    );
  };

  const handleInspectGiftUrl = async () => {
    if (!giftUrl.trim()) return;
    setInspectingUrl(true);
    setStatusMsg('Inspecting affiliate URL...');
    try {
      const res = await fetch('/api/admin/affiliates/inspect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: giftUrl.trim() }),
      });
      const data = (await res.json()) as {
        title?: string;
        imageUrl?: string;
        platform?: string;
        category?: string;
        error?: string;
      };
      if (res.ok) {
        if (data.title) setGiftTitle(data.title);
        if (data.category) setGiftCategory(data.category);
        if (data.platform) {
          setGiftPlatform(data.platform);
          setGiftCtaText(
            data.platform === 'flipkart'
              ? 'Check Price on Flipkart'
              : data.platform === 'meesho'
                ? 'Check Price on Meesho'
                : 'Check Price on Amazon'
          );
        }
        if (data.imageUrl) setGiftImageUrl(data.imageUrl);
        setStatusMsg(
          data.title
            ? 'Auto-filled details from link! Review and click Save Gift.'
            : 'Platform & category detected. Please type the product title and save.'
        );
      } else {
        setStatusMsg(data.error || 'Could not inspect URL.');
      }
    } finally {
      setInspectingUrl(false);
    }
  };

  const handleCreateGift = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/affiliates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: giftTitle,
        affiliateUrl: giftUrl,
        category: giftCategory,
        platform: giftPlatform,
        priceLabel: giftPriceLabel,
        imageUrl: giftImageUrl,
        ctaText: giftCtaText,
      }),
    });
    const data = (await res.json()) as {
      product?: AdminAffiliateProduct;
      error?: string;
    };
    if (!res.ok || !data.product) {
      setStatusMsg(data.error || 'Failed to save gift');
      return;
    }
    setGifts((prev) => [data.product!, ...prev]);
    setGiftUrl('');
    setGiftTitle('');
    setGiftImageUrl('');
    setStatusMsg(`Gift "${data.product.title}" saved and live on website!`);
  };

  const handleToggleGift = async (item: AdminAffiliateProduct) => {
    const res = await fetch('/api/admin/affiliates', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: item.id, isActive: !item.isActive }),
    });
    if (res.ok) {
      setGifts((prev) =>
        prev.map((g) => (g.id === item.id ? { ...g, isActive: !g.isActive } : g))
      );
    }
  };

  const handleDeleteGift = async (id: number) => {
    const res = await fetch('/api/admin/affiliates', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      setGifts((prev) => prev.filter((g) => g.id !== id));
    }
  };

  const handleScheduleInstagram = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg('Scheduling Instagram posts...');
    const res = await fetch('/api/admin/instagram', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'schedule',
        days: igDays,
        postsPerDay: igPerDay,
        isAdult: igAdult,
      }),
    });
    const data = (await res.json()) as {
      createdCount?: number;
      items?: AdminIgQueueItem[];
      error?: string;
    };
    if (!res.ok) {
      setStatusMsg(data.error || 'Failed to schedule Instagram posts');
      return;
    }
    if (data.items) {
      setIgQueue((prev) => [...prev, ...data.items!]);
    }
    setStatusMsg(`Scheduled ${data.createdCount || 0} Instagram posts!`);
  };

  const handlePublishIgNow = async (queueId: number) => {
    setStatusMsg('Publishing to Instagram Graph API...');
    const res = await fetch('/api/admin/instagram', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'publish_now', queueId }),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      item?: AdminIgQueueItem;
      error?: string;
    };
    if (data.item) {
      setIgQueue((prev) => prev.map((q) => (q.id === queueId ? data.item! : q)));
    }
    setStatusMsg(
      data.ok
        ? 'Published to Instagram successfully!'
        : `Publish failed: ${data.error || 'Check IG_USER_ID & IG_ACCESS_TOKEN'}`
    );
  };

  const handleDeleteIg = async (id: number) => {
    const res = await fetch('/api/admin/instagram', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      setIgQueue((prev) => prev.filter((q) => q.id !== id));
    }
  };

  const handleToggleSpicyLink = async () => {
    const next = !showSpicyLink;
    const res = await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ showSpicyLink: next }),
    });
    if (res.ok) {
      setShowSpicyLink(next);
      setStatusMsg(
        next
          ? '18+ Spicy link is now VISIBLE in website footer.'
          : '18+ Spicy link is now HIDDEN from website footer (AdSense-safe).'
      );
    }
  };

  if (loading) {
    return <div className="py-16 text-center text-sm text-zinc-400">Checking session...</div>;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2 text-white">
          <Shield className="w-5 h-5 text-rose-400" />
          <h1 className="text-xl font-bold">
            {authMode === 'forgot'
              ? 'Reset Admin Password'
              : authMode === 'reset'
                ? 'Set New Password'
                : 'Vibears RBAC Admin Login'}
          </h1>
        </div>
        {error && (
          <p className="rounded-xl bg-rose-500/15 px-3 py-2 text-xs text-rose-300">
            {error}
          </p>
        )}
        {authMsg && (
          <p className="rounded-xl bg-emerald-500/15 px-3 py-2 text-xs text-emerald-300">
            {authMsg}
          </p>
        )}

        {authMode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@vibears.in"
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white"
            />
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 pr-11 text-sm text-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-gradient-to-r from-rose-500 to-fuchsia-600 py-2.5 text-sm font-bold text-white cursor-pointer"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setError('');
                setAuthMsg('');
                setAuthMode('forgot');
              }}
              className="w-full text-center text-xs text-zinc-400 hover:text-rose-300 cursor-pointer"
            >
              Forgot Password?
            </button>
          </form>
        )}

        {authMode === 'forgot' && (
          <form onSubmit={handleForgotPassword} className="space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter admin email (e.g. support@sushilkumar.tech)"
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-gradient-to-r from-rose-500 to-fuchsia-600 py-2.5 text-sm font-bold text-white cursor-pointer"
            >
              Send Reset Link via Resend
            </button>
            <button
              type="button"
              onClick={() => {
                setError('');
                setAuthMsg('');
                setAuthMode('login');
              }}
              className="w-full text-center text-xs text-zinc-400 hover:text-white cursor-pointer"
            >
              Back to Sign In
            </button>
          </form>
        )}

        {authMode === 'reset' && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="relative">
              <input
                type={showNewPassword ? 'text' : 'password'}
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password (min 8 characters)"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 pr-11 text-sm text-white"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((v) => !v)}
                aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
              >
                {showNewPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-gradient-to-r from-rose-500 to-fuchsia-600 py-2.5 text-sm font-bold text-white cursor-pointer"
            >
              Update Password
            </button>
          </form>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <div>
          <h1 className="text-xl font-bold text-white">Moderation &amp; RBAC Console</h1>
          <p className="text-xs text-zinc-400">
            Signed in as <span className="text-zinc-200">{user.email}</span> • Role:{' '}
            <span className="rounded-full bg-rose-500/20 px-2 py-0.5 text-rose-300 font-semibold">
              {user.role}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleToggleSpicyLink}
            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold cursor-pointer transition ${
              showSpicyLink
                ? 'border-rose-500/40 bg-rose-500/20 text-rose-200'
                : 'border-white/10 bg-white/5 text-zinc-300'
            }`}
          >
            {showSpicyLink ? '🔥 18+ Footer Link: ON' : '18+ Footer Link: OFF'}
          </button>

          {user.role === 'ADMIN' && (
            <>
              <select
                value={selectedCatSlug}
                onChange={(e) => setSelectedCatSlug(e.target.value)}
                className="rounded-xl border border-white/15 bg-[#0d0d14] px-3 py-2 text-xs text-zinc-200"
              >
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.isAdult ? `[18+] ${c.name}` : c.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setShowCatForm((v) => !v)}
                className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/10 cursor-pointer"
              >
                <FolderPlus className="w-3.5 h-3.5 text-rose-400" />
                New Category
              </button>
              <button
                type="button"
                onClick={() => setShowGiftManager((v) => !v)}
                className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 cursor-pointer"
              >
                <Gift className="w-3.5 h-3.5 text-emerald-400" />
                Affiliate Gifts ({gifts.length})
              </button>
              <button
                type="button"
                onClick={() => setShowIgManager((v) => !v)}
                className="inline-flex items-center gap-1 rounded-xl border border-fuchsia-500/35 bg-fuchsia-500/15 px-3 py-2 text-xs font-semibold text-fuchsia-200 hover:bg-fuchsia-500/25 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5 text-fuchsia-400" />
                IG Auto-Post ({igQueue.length})
              </button>
              <select
                value={generateCount}
                onChange={(e) => setGenerateCount(Number(e.target.value))}
                aria-label="Number of shayaris to generate"
                className="rounded-xl border border-white/15 bg-[#0d0d14] px-2.5 py-2 text-xs text-zinc-200"
              >
                {[5, 10, 20, 30, 50].map((n) => (
                  <option key={n} value={n}>
                    {n} items
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleRunCron}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-3.5 py-2 text-xs font-bold text-white cursor-pointer hover:opacity-90"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Generate {generateCount}
              </button>
            </>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-semibold text-zinc-300 cursor-pointer hover:bg-white/10"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {(['all', 'clean', 'spicy'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setFilterType(t)}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold border cursor-pointer capitalize ${
              filterType === t
                ? 'border-rose-500 bg-rose-500/20 text-white'
                : 'border-white/10 bg-white/5 text-zinc-400'
            }`}
          >
            {t === 'spicy' ? '🔥 18+ Spicy' : t}
          </button>
        ))}
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs text-zinc-200">
          {statusMsg}
        </div>
      )}

      {showIgManager && user.role === 'ADMIN' && (
        <div className="rounded-2xl border border-fuchsia-500/25 bg-white/[0.03] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-fuchsia-400" />
                Instagram Auto-Scheduler (Meta Graph API)
              </h2>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Status:{' '}
                {igConfigured ? (
                  <span className="text-emerald-400 font-semibold">
                    Connected (IG_USER_ID &amp; IG_ACCESS_TOKEN set)
                  </span>
                ) : (
                  <span className="text-amber-300 font-semibold">
                    Pending Meta Token — Set IG_USER_ID &amp; IG_ACCESS_TOKEN in server .env to auto-publish
                  </span>
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowIgManager(false)}
              className="text-xs text-zinc-400 hover:text-white cursor-pointer"
            >
              Close
            </button>
          </div>

          <form onSubmit={handleScheduleInstagram} className="flex flex-wrap items-center gap-3">
            <select
              value={igDays}
              onChange={(e) => setIgDays(Number(e.target.value))}
              className="rounded-xl border border-white/10 bg-[#0d0d14] px-3 py-2 text-xs text-white"
            >
              {[3, 7, 15, 30].map((d) => (
                <option key={d} value={d}>
                  Next {d} Days
                </option>
              ))}
            </select>
            <select
              value={igPerDay}
              onChange={(e) => setIgPerDay(Number(e.target.value))}
              className="rounded-xl border border-white/10 bg-[#0d0d14] px-3 py-2 text-xs text-white"
            >
              <option value={1}>1 Post / Day (7 PM)</option>
              <option value={2}>2 Posts / Day (10 AM &amp; 7 PM)</option>
              <option value={3}>3 Posts / Day</option>
            </select>
            <label className="inline-flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={igAdult}
                onChange={(e) => setIgAdult(e.target.checked)}
                className="accent-fuchsia-500"
              />
              18+ Spicy Shayari
            </label>
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-fuchsia-500 to-rose-500 px-4 py-2 text-xs font-bold text-white cursor-pointer hover:opacity-95"
            >
              Auto-Generate &amp; Schedule
            </button>
          </form>

          {igQueue.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-white/10 max-h-72 overflow-y-auto">
              {igQueue.map((q) => (
                <div
                  key={q.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={q.imageUrl}
                      alt="IG Card"
                      className="h-12 w-10 rounded-lg object-cover shrink-0 border border-white/10"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                            q.status === 'PUBLISHED'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : q.status === 'FAILED'
                                ? 'bg-red-500/20 text-red-300'
                                : 'bg-amber-500/20 text-amber-200'
                          }`}
                        >
                          {q.status}
                        </span>
                        <span className="text-[11px] text-zinc-400">
                          {new Date(q.scheduledFor).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-300 truncate mt-0.5">
                        {q.caption.split('\n')[0]}
                      </p>
                      {q.errorMsg && (
                        <p className="text-[10px] text-red-400 truncate">{q.errorMsg}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {q.status !== 'PUBLISHED' && (
                      <button
                        type="button"
                        onClick={() => handlePublishIgNow(q.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-fuchsia-500/20 px-2.5 py-1 text-[11px] font-semibold text-fuchsia-200 hover:bg-fuchsia-500/30 cursor-pointer"
                      >
                        <Send className="w-3 h-3" />
                        Post Now
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteIg(q.id)}
                      className="rounded-lg bg-red-500/10 p-1.5 text-red-400 hover:bg-red-500/20 cursor-pointer"
                      aria-label="Delete queued post"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {showGiftManager && user.role === 'ADMIN' && (
        <div className="rounded-2xl border border-emerald-500/25 bg-white/[0.03] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">
              🎁 Affiliate Gifts Manager (Live on Category &amp; /gifts Pages)
            </h2>
            <button
              type="button"
              onClick={() => setShowGiftManager(false)}
              className="text-xs text-zinc-400 hover:text-white cursor-pointer"
            >
              Close
            </button>
          </div>

          <form onSubmit={handleCreateGift} className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="url"
                required
                value={giftUrl}
                onChange={(e) => setGiftUrl(e.target.value)}
                placeholder="Paste EarnKaro (https://bitli.in/...) or Amazon/Flipkart URL"
                className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-white"
              />
              <button
                type="button"
                disabled={inspectingUrl}
                onClick={handleInspectGiftUrl}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/20 px-4 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-500/30 cursor-pointer disabled:opacity-50"
              >
                <Wand2 className="w-3.5 h-3.5" />
                {inspectingUrl ? 'Checking...' : 'Auto-Fill from Link'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={giftTitle}
                onChange={(e) => setGiftTitle(e.target.value)}
                placeholder="Product Title (e.g. LED Couple Lamp)"
                className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-white"
              />
              <select
                value={giftCategory}
                onChange={(e) => setGiftCategory(e.target.value)}
                className="rounded-xl border border-white/10 bg-[#0d0d14] px-3 py-2 text-xs text-white"
              >
                <option value="love">Love / Romantic</option>
                <option value="birthday">Birthday / Festive</option>
                <option value="bhakti">Bhakti / Pooja</option>
                <option value="deals">Credit Cards / Deals</option>
                <option value="sad">Sad / Poetry Books</option>
                <option value="sorry">Sorry / Care</option>
                <option value="friendship">Friendship / Fashion</option>
              </select>
              <select
                value={giftPlatform}
                onChange={(e) => setGiftPlatform(e.target.value)}
                className="rounded-xl border border-white/10 bg-[#0d0d14] px-3 py-2 text-xs text-white"
              >
                <option value="amazon">Amazon</option>
                <option value="flipkart">Flipkart (EarnKaro)</option>
                <option value="myntra">Myntra</option>
                <option value="meesho">Meesho</option>
                <option value="bank">Bank / Credit Card</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={giftPriceLabel}
                onChange={(e) => setGiftPriceLabel(e.target.value)}
                placeholder="Price Range (e.g. Under ₹499)"
                className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-white"
              />
              <input
                type="text"
                value={giftCtaText}
                onChange={(e) => setGiftCtaText(e.target.value)}
                placeholder="CTA Text (e.g. Check Price on Flipkart)"
                className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-white"
              />
              <input
                type="text"
                value={giftImageUrl}
                onChange={(e) => setGiftImageUrl(e.target.value)}
                placeholder="Image URL (Optional — auto SVG if blank)"
                className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-white"
              />
            </div>

            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-2 text-xs font-bold text-white cursor-pointer hover:opacity-95"
            >
              Save Gift to Live Site
            </button>
          </form>

          {gifts.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-white/10 max-h-72 overflow-y-auto">
              {gifts.map((g) => (
                <div
                  key={g.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5 text-xs"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-white truncate">
                        {g.title}
                      </span>
                      <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] uppercase text-zinc-300">
                        {g.category}
                      </span>
                      <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-300">
                        Clicks: {g.clicks}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400 truncate">
                      /go/{g.slug} → {g.affiliateUrl}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleGift(g)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                        g.isActive
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-white/5 text-zinc-400'
                      }`}
                    >
                      {g.isActive ? 'Active' : 'Hidden'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteGift(g.id)}
                      className="rounded-lg bg-red-500/10 p-1.5 text-red-400 hover:bg-red-500/20 cursor-pointer"
                      aria-label="Delete gift"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {showCatForm && user.role === 'ADMIN' && (
        <form
          onSubmit={handleCreateCategory}
          className="rounded-2xl border border-white/15 bg-white/[0.03] p-5 space-y-3"
        >
          <h2 className="text-sm font-bold text-white">Create New Category</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="Category Name (e.g. Broken Trust)"
              className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-white"
            />
            <input
              type="text"
              value={newCatHindi}
              onChange={(e) => setNewCatHindi(e.target.value)}
              placeholder="Hindi Name (Optional)"
              className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-white"
            />
          </div>
          <input
            type="text"
            value={newCatIntro}
            onChange={(e) => setNewCatIntro(e.target.value)}
            placeholder="Short SEO Intro (Optional)"
            className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-white"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={newCatAdult}
                onChange={(e) => setNewCatAdult(e.target.checked)}
                className="accent-rose-500"
              />
              18+ Spicy Category (shows only on spicyshayari.vibears.in)
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowCatForm(false)}
                className="rounded-xl bg-white/5 px-3.5 py-2 text-xs text-zinc-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-gradient-to-r from-rose-500 to-fuchsia-600 px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                Save Category
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {shayaris
          .filter((item) => {
            if (filterType === 'clean') return !item.isAdult;
            if (filterType === 'spicy') return item.isAdult;
            return true;
          })
          .map((item) => (
          <div
            key={item.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.02] p-4"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs">
                <span className="text-rose-300 font-semibold">{item.mood}</span>
                {item.isAdult && (
                  <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] text-rose-300">
                    18+
                  </span>
                )}
                <span className="text-zinc-500">
                  Views: {item.viewsCount} • Shares: {item.sharesCount}
                </span>
              </div>
              <p className="text-sm text-zinc-200 line-clamp-2">{item.textHinglish}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleToggleStatus(item)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  item.status === 'PUBLISHED'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-amber-500/20 text-amber-300'
                }`}
              >
                {item.status}
              </button>

              {user.role === 'ADMIN' && (
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="rounded-xl bg-white/5 p-2 text-zinc-400 hover:bg-rose-500/20 hover:text-rose-300 cursor-pointer"
                  title="Delete Shayari (Admin only)"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
