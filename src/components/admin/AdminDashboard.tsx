"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChatText,
  EnvelopeSimple,
  FileText,
  LockKey,
  Question,
  SignOut,
  Wrench,
} from "@phosphor-icons/react";
import { ContentTab, type AdminContentRow } from "@/components/admin/ContentTab";
import { ServicesTab, type AdminServiceRow } from "@/components/admin/ServicesTab";
import { QaTab, type AdminQaRow } from "@/components/admin/QaTab";
import { MessagesTab, type AdminMessageRow } from "@/components/admin/MessagesTab";
import { FeedbackTab, type AdminFeedbackRow } from "@/components/admin/FeedbackTab";

type TabId = "content" | "services" | "qa" | "messages" | "feedback";

export function AdminDashboard() {
  const [authChecked, setAuthChecked] = useState(false);
  const [username, setUsername] = useState<string | null>(null);
  const [loginUser, setLoginUser] = useState("admin");
  const [loginPass, setLoginPass] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<TabId>("qa");
  const [contentItems, setContentItems] = useState<AdminContentRow[]>([]);
  const [serviceItems, setServiceItems] = useState<AdminServiceRow[]>([]);
  const [qaItems, setQaItems] = useState<AdminQaRow[]>([]);
  const [messageItems, setMessageItems] = useState<AdminMessageRow[]>([]);
  const [feedbackItems, setFeedbackItems] = useState<AdminFeedbackRow[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  const loadAllData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [cRes, sRes, qRes, mRes, fRes] = await Promise.all([
        fetch("/api/admin/content"),
        fetch("/api/admin/services"),
        fetch("/api/admin/qa"),
        fetch("/api/admin/messages"),
        fetch("/api/admin/feedback"),
      ]);
      const [cData, sData, qData, mData, fData] = await Promise.all([
        cRes.ok ? cRes.json() : { items: [] },
        sRes.ok ? sRes.json() : { items: [] },
        qRes.ok ? qRes.json() : { items: [] },
        mRes.ok ? mRes.json() : { items: [] },
        fRes.ok ? fRes.json() : { items: [] },
      ]);
      setContentItems(cData.items ?? []);
      setServiceItems(sData.items ?? []);
      setQaItems(qData.items ?? []);
      setMessageItems(mData.items ?? []);
      setFeedbackItems(fData.items ?? []);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/auth/me")
      .then((res) => (res.ok ? res.json() : { authenticated: false }))
      .then((data) => {
        if (!active) return;
        if (data.authenticated) {
          setUsername(data.username ?? "admin");
          void loadAllData();
        }
        setAuthChecked(true);
      })
      .catch(() => {
        if (active) setAuthChecked(true);
      });
    return () => {
      active = false;
    };
  }, [loadAllData]);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: loginUser, password: loginPass }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error ?? "Ошибка входа");
        return;
      }
      setUsername(data.username);
      setLoginPass("");
      await loadAllData();
    } catch {
      setLoginError("Ошибка соединения");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    setUsername(null);
  }

  if (!authChecked) {
    return (
      <main className="flex min-h-[100dvh] items-center justify-center bg-[#111315] text-[#9AA4B2]">
        <p className="font-mono text-xs uppercase tracking-[0.16em]">
          Проверка сессии администратора...
        </p>
      </main>
    );
  }

  if (!username) {
    return (
      <main className="flex min-h-[100dvh] items-center justify-center bg-[#111315] px-4 text-[#F7F5F0]">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md border border-[#A89060]/40 bg-[#181B1F] p-8"
        >
          <div className="flex h-11 w-11 items-center justify-center bg-[#A89060] text-[#111315]">
            <LockKey size={22} weight="bold" aria-hidden="true" />
          </div>
          <h1 className="mt-5 font-display text-3xl font-medium uppercase tracking-[0.04em]">
            Vektor Auto Admin
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#9AA4B2]">
            Скрытая панель управления контентом, услугами в сумах, базой Q&amp;A
            и заявками.
          </p>

          <div className="mt-6 space-y-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="admin-login"
                className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C5AE7E]"
              >
                Логин
              </label>
              <input
                id="admin-login"
                type="text"
                required
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
                className="h-11 border border-white/15 bg-[#111315] px-3 text-sm text-[#F7F5F0] focus:border-[#C5AE7E] focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="admin-pass"
                className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C5AE7E]"
              >
                Пароль
              </label>
              <input
                id="admin-pass"
                type="password"
                required
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                className="h-11 border border-white/15 bg-[#111315] px-3 text-sm text-[#F7F5F0] focus:border-[#C5AE7E] focus:outline-none"
              />
            </div>
          </div>

          {loginError && (
            <p role="alert" className="mt-4 text-sm text-rose-400">
              {loginError}
            </p>
          )}

          <button
            type="submit"
            disabled={loggingIn}
            className="mt-6 flex h-11 w-full items-center justify-center bg-[#A89060] font-display text-sm font-medium uppercase tracking-[0.14em] text-[#111315] transition-colors hover:bg-[#C5AE7E] disabled:opacity-50"
          >
            {loggingIn ? "Вход..." : "Войти в панель"}
          </button>

          <Link
            href="/"
            className="mt-5 inline-flex items-center gap-2 text-xs text-[#9AA4B2] hover:text-[#F7F5F0]"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>На главную страницу</span>
          </Link>
        </form>
      </main>
    );
  }

  const tabs: {
    id: TabId;
    label: string;
    count: number;
    icon: React.ReactNode;
  }[] = [
    {
      id: "qa",
      label: "База Q&A",
      count: qaItems.length,
      icon: <Question size={16} aria-hidden="true" />,
    },
    {
      id: "services",
      label: "Услуги (UZS)",
      count: serviceItems.length,
      icon: <Wrench size={16} aria-hidden="true" />,
    },
    {
      id: "content",
      label: "Контент",
      count: contentItems.length,
      icon: <FileText size={16} aria-hidden="true" />,
    },
    {
      id: "feedback",
      label: "Заявки",
      count: feedbackItems.length,
      icon: <EnvelopeSimple size={16} aria-hidden="true" />,
    },
    {
      id: "messages",
      label: "Сообщения",
      count: messageItems.length,
      icon: <ChatText size={16} aria-hidden="true" />,
    },
  ];

  return (
    <div className="min-h-[100dvh] bg-[#111315] text-[#F7F5F0]">
      <header className="border-b border-[#A89060]/30 bg-[#181B1F]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-[#9AA4B2] hover:text-[#F7F5F0]"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              <span>На сайт</span>
            </Link>
            <span className="font-display text-lg uppercase tracking-[0.08em] text-[#C5AE7E]">
              Vektor Auto Admin
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden font-mono text-xs text-[#9AA4B2] sm:inline">
              {username}
            </span>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 border border-white/15 px-3 py-1.5 text-xs text-[#F7F5F0] transition-colors hover:border-[#C5AE7E]"
            >
              <SignOut size={14} aria-hidden="true" />
              <span>Выйти</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <nav
          aria-label="Разделы админ-панели"
          className="mb-8 flex flex-wrap gap-2 border-b border-white/10 pb-4"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 border px-4 py-2.5 font-display text-xs uppercase tracking-[0.12em] transition-colors ${
                  active
                    ? "border-[#A89060] bg-[#A89060] text-[#111315]"
                    : "border-white/15 bg-[#181B1F] text-[#9AA4B2] hover:text-[#F7F5F0]"
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                <span className="font-mono text-[11px] opacity-80">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </nav>

        {loadingData && qaItems.length === 0 ? (
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#9AA4B2]">
            Загрузка данных из Neon...
          </p>
        ) : (
          <>
            {activeTab === "content" && (
              <ContentTab
                initialItems={contentItems}
                onSaved={(items) => setContentItems(items)}
              />
            )}
            {activeTab === "services" && (
              <ServicesTab
                initialItems={serviceItems}
                onRefresh={loadAllData}
              />
            )}
            {activeTab === "qa" && (
              <QaTab initialItems={qaItems} onRefresh={loadAllData} />
            )}
            {activeTab === "messages" && (
              <MessagesTab
                initialItems={messageItems}
                onRefresh={loadAllData}
              />
            )}
            {activeTab === "feedback" && (
              <FeedbackTab
                initialItems={feedbackItems}
                onRefresh={loadAllData}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
