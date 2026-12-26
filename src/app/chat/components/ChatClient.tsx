'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import AppLogo from '@/components/ui/AppLogo';
import Icon from '@/components/ui/AppIcon';

interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
}

const TOPICS = [
  { icon: '🕉️', label: 'पंच महाव्रत', question: 'पंच महाव्रत क्या हैं?' },
  { icon: '☸️', label: 'अनेकांतवाद', question: 'अनेकांतवाद का सिद्धांत क्या है?' },
  { icon: '📿', label: 'Karma Theory', question: 'What is the concept of Karma in Jainism?' },
  { icon: '🙏', label: 'तीर्थंकर', question: 'चौबीस तीर्थंकर कौन हैं?' },
  { icon: '🕊️', label: 'Ahimsa', question: 'What is Ahimsa according to Jain philosophy?' },
];

export default function ChatClient() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showTelegramPopup, setShowTelegramPopup] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      const dismissed = localStorage.getItem('jaingpt_telegram_popup_dismissed');
      if (!dismissed) {
        setShowTelegramPopup(true);
      }
    } catch {
      setShowTelegramPopup(true);
    }
  }, []);

  const dismissTelegramPopup = () => {
    setShowTelegramPopup(false);
    try {
      localStorage.setItem('jaingpt_telegram_popup_dismissed', 'true');
    } catch {
      // ignore storage errors
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (textOverride?: string) => {
    const question = (textOverride || input).trim();
    if (!question || loading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: question,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textOverride) setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: question }),
      });

      const data = await res.json();

      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: data.answer || 'Apologies, no response was generated. Please try again.',
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      console.error('Chat error:', err);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'bot',
          text: '❌ Unable to connect to the server.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleNewChat = async () => {
    try {
      await fetch('/api/chat/clear', { method: 'POST' });
    } catch (e) {
      console.warn('Memory clear error:', e);
    }
    setMessages([]);
    setInput('');
  };

  const copyToClipboard = (text: string, id: string) => {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => {
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
      }).catch(() => fallbackCopy(text, id));
    } else {
      fallbackCopy(text, id);
    }
  };

  const fallbackCopy = (text: string, id: string) => {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    try {
      document.execCommand('copy');
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Fallback copy error:', err);
    }
    document.body.removeChild(textarea);
  };

  const formatAnswer = (text: string) => {
    let formatted = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong style="color:#e0c087">$1</strong>');
    formatted = formatted.replace(/^### (.*)$/gm, '<h4 style="color:#e0c087; margin: 12px 0 4px 0;">$1</h4>');
    formatted = formatted.replace(/^## (.*)$/gm, '<h3 style="color:#e0c087; margin: 14px 0 6px 0;">$1</h3>');
    formatted = formatted.replace(/^# (.*)$/gm, '<h2 style="color:#e0c087; margin: 16px 0 8px 0;">$1</h2>');
    formatted = formatted.replace(/^\s*(\d+)\.\s+(.*)$/gm, '<div style="margin: 4px 0; padding-left: 4px;"><b>$1.</b> $2</div>');
    formatted = formatted.replace(/^\s*[-*]\s+(.*)$/gm, '<div style="margin: 4px 0; padding-left: 4px;">• $1</div>');
    formatted = formatted.replace(/^---$/gm, '<hr style="border: none; border-top: 1px solid rgba(202, 160, 87, 0.18); margin: 14px 0;" />');
    formatted = formatted.replace(/\n/g, '<br />');

    return { __html: formatted };
  };

  return (
    <div className="jain-gpt-wrapper">
      {/* Aesthetic Blue Telegram Announcement Popup */}
      {showTelegramPopup && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
          aria-labelledby="jaingpt-telegram-title"
        >
          <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-sky-400/30 bg-gradient-to-br from-[#0b1b34] via-[#0f2547] to-[#081529] p-6 sm:p-7 text-white shadow-[0_24px_70px_-15px_rgba(14,165,233,0.45)] animate-in zoom-in-95 duration-200">
            {/* Subtle blue ambient glow */}
            <div className="pointer-events-none absolute -top-16 left-1/2 h-40 w-64 -translate-x-1/2 rounded-full bg-sky-400/20 blur-3xl" />

            {/* Close button */}
            <button
              type="button"
              onClick={dismissTelegramPopup}
              aria-label="Close popup"
              className="absolute right-4 top-4 rounded-full p-1.5 text-sky-200/70 transition-colors hover:bg-sky-400/15 hover:text-white"
            >
              <Icon name="XMarkIcon" size={18} />
            </button>

            <div className="relative z-10 flex flex-col items-center text-center">
              {/* Telegram Paper Plane Icon */}
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 shadow-lg shadow-sky-500/30 ring-1 ring-white/20">
                <svg
                  viewBox="0 0 24 24"
                  className="h-7 w-7 text-white -ml-0.5"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M21.944 4.104a1.125 1.125 0 0 0-1.158-.165L2.697 11.46a1.125 1.125 0 0 0 .06 2.099l4.53 1.51 1.77 5.312a1.125 1.125 0 0 0 1.922.41l2.548-2.755 4.492 3.314a1.125 1.125 0 0 0 1.773-.672l2.63-15.493a1.125 1.125 0 0 0-.478-1.081ZM9.45 14.57l-.95 3.166-1.08-3.24 9.218-6.485-7.188 6.559Z" />
                </svg>
              </div>

              <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-400/15 px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-sky-300">
                Now Available
              </span>

              <h2 id="jaingpt-telegram-title" className="text-xl sm:text-2xl font-black tracking-tight text-white">
                JainGPT is now on{' '}
                <span className="bg-gradient-to-r from-sky-300 to-blue-400 bg-clip-text text-transparent">
                  Telegram
                </span>{' '}
                too!!
              </h2>

              <p className="mt-2.5 text-sm leading-relaxed text-sky-100/80">
                Chat with JainGPT directly inside Telegram anytime — ask questions on Jain scriptures, Agams, and philosophy on the go.
              </p>

              <div className="mt-6 flex w-full flex-col sm:flex-row gap-2.5">
                <a
                  href="https://t.me/real_jainism_bot"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={dismissTelegramPopup}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-3 text-xs font-black uppercase tracking-wider text-white shadow-lg shadow-sky-500/25 transition-all hover:from-sky-400 hover:to-blue-500 hover:shadow-sky-400/35"
                >
                  <span>Open on Telegram</span>
                  <Icon name="ArrowTopRightOnSquareIcon" size={14} />
                </a>

                <button
                  type="button"
                  onClick={dismissTelegramPopup}
                  className="inline-flex items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/10 px-5 py-3 text-xs font-bold uppercase tracking-wider text-sky-200 transition-colors hover:bg-sky-500/20 hover:text-white"
                >
                  Ignore
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SCOPED CSS MATCHING JAIN-RAG EXACTLY */}
      <style jsx global>{`
        .jain-gpt-wrapper {
          --bg: #0d0a08;
          --bg-panel: #17120c;
          --bg-panel-2: #1c150e;
          --gold: #caa057;
          --gold-light: #e0c087;
          --gold-dim: rgba(202, 160, 87, 0.25);
          --cream: #f5f0e6;
          --text-muted: #b8ab98;
          --border: rgba(202, 160, 87, 0.18);

          background: radial-gradient(120% 90% at 85% 0%, #2a1d0e 0%, #0d0a08 45%, #0d0a08 100%);
          color: var(--cream);
          font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          min-height: 100vh;
        }

        .jg-topnav {
          position: sticky;
          top: 0;
          z-index: 20;
          background: rgba(13, 10, 8, 0.85);
          backdrop-filter: blur(10px);
          border-bottom: 1px solid var(--border);
        }

        .jg-topnav-inner {
          max-width: 1200px;
          margin: 0 auto;
          padding: 14px 24px;
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .jg-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          text-decoration: none;
          color: var(--cream);
        }

        .jg-brand-text {
          font-weight: 800;
          font-size: 18px;
          letter-spacing: 0.02em;
        }

        .jg-accent {
          color: var(--gold);
        }

        .jg-brand-tag {
          font-size: 11px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--text-muted);
          border-left: 1px solid var(--border);
          padding-left: 16px;
          margin-left: 2px;
        }

        .jg-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 10px 20px;
          border-radius: 999px;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.03em;
          text-transform: uppercase;
          text-decoration: none;
          cursor: pointer;
          border: 1px solid transparent;
          transition: transform 0.15s ease, opacity 0.15s ease;
          white-space: nowrap;
        }

        .jg-btn-outline {
          background: transparent;
          border-color: var(--gold-dim);
          color: var(--gold-light);
        }

        .jg-btn-outline:hover {
          border-color: var(--gold);
          background: rgba(202, 160, 87, 0.08);
          transform: translateY(-1px);
        }

        .jg-app {
          display: grid;
          grid-template-columns: 280px 1fr;
          max-width: 1200px;
          margin: 0 auto;
          min-height: calc(100vh - 68px);
        }

        @media (max-width: 860px) {
          .jg-app {
            grid-template-columns: 1fr;
          }
          .jg-sidebar {
            border-right: none;
            border-bottom: 1px solid var(--border);
          }
        }

        .jg-sidebar {
          padding: 28px 20px;
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
        }

        .jg-eyebrow {
          font-size: 11px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--gold);
          font-weight: 700;
          margin: 0 0 12px 0;
        }

        .jg-new-chat {
          width: 100%;
          padding: 12px 16px;
          border-radius: 999px;
          background: linear-gradient(145deg, var(--gold-light), var(--gold));
          color: #16110a;
          border: none;
          font-weight: 700;
          font-size: 13px;
          letter-spacing: 0.02em;
          cursor: pointer;
          margin-bottom: 28px;
          transition: transform 0.15s ease;
        }

        .jg-new-chat:hover {
          transform: translateY(-1px);
        }

        .jg-topics {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .jg-topic {
          display: flex;
          align-items: center;
          gap: 10px;
          text-align: left;
          padding: 12px 14px;
          background: var(--bg-panel);
          border: 1px solid var(--border);
          border-radius: 12px;
          color: var(--cream);
          font-size: 13.5px;
          font-weight: 500;
          cursor: pointer;
          transition: border-color 0.15s ease, background 0.15s ease;
        }

        .jg-topic:hover {
          border-color: var(--gold-dim);
          background: var(--bg-panel-2);
        }

        .jg-sidebar-footer {
          margin-top: auto;
          padding-top: 24px;
          font-size: 12px;
          line-height: 1.6;
          color: var(--text-muted);
        }

        .jg-main {
          display: flex;
          flex-direction: column;
          padding: 28px 32px;
          min-height: calc(100vh - 68px);
        }

        .jg-welcome {
          padding: 40px 0 24px 0;
        }

        .jg-welcome h1 {
          font-size: 44px;
          font-weight: 900;
          line-height: 1.08;
          letter-spacing: -0.01em;
          margin: 6px 0 16px 0;
          text-transform: uppercase;
        }

        .jg-welcome-sub {
          font-size: 15px;
          line-height: 1.6;
          color: var(--text-muted);
          max-width: 520px;
        }

        .jg-messages {
          flex: 1;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 16px;
          padding: 8px 0 24px 0;
        }

        .jg-message {
          display: flex;
        }

        .jg-message.user {
          justify-content: flex-end;
        }

        .jg-message.bot {
          justify-content: flex-start;
        }

        .jg-user-bubble {
          background: linear-gradient(145deg, var(--gold-light), var(--gold));
          color: #16110a;
          padding: 12px 18px;
          border-radius: 16px 16px 4px 16px;
          max-width: 72%;
          font-size: 14.5px;
          font-weight: 500;
          line-height: 1.5;
        }

        .jg-bot-bubble {
          background: var(--bg-panel);
          border: 1px solid var(--border);
          padding: 16px 20px;
          border-radius: 4px 16px 16px 16px;
          max-width: 78%;
          font-size: 14.5px;
          line-height: 1.65;
          position: relative;
        }

        .jg-bot-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 8px;
        }

        .jg-bot-title {
          font-size: 11px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--gold);
          font-weight: 700;
        }

        .jg-copy-btn {
          background: transparent;
          border: none;
          color: var(--gold-light);
          cursor: pointer;
          font-size: 11px;
          display: flex;
          align-items: center;
          gap: 4px;
          opacity: 0.8;
          transition: opacity 0.15s;
        }

        .jg-copy-btn:hover {
          opacity: 1;
          text-decoration: underline;
        }

        .jg-input-area {
          display: flex;
          align-items: flex-end;
          gap: 10px;
          background: var(--bg-panel);
          border: 1px solid var(--border);
          border-radius: 18px;
          padding: 10px 10px 10px 18px;
        }

        .jg-input-area textarea {
          flex: 1;
          background: transparent;
          border: none;
          outline: none;
          resize: none;
          color: var(--cream);
          font-family: inherit;
          font-size: 14.5px;
          line-height: 1.5;
          max-height: 140px;
          padding: 8px 0;
        }

        .jg-input-area textarea::placeholder {
          color: var(--text-muted);
        }

        .jg-send {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 42px;
          height: 42px;
          border-radius: 50%;
          background: linear-gradient(145deg, var(--gold-light), var(--gold));
          color: #16110a;
          border: none;
          font-size: 16px;
          cursor: pointer;
          flex-shrink: 0;
          transition: transform 0.15s ease;
        }

        .jg-send:hover {
          transform: translateY(-1px) scale(1.03);
        }

        .jg-send:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        .jg-footer-text {
          text-align: center;
          font-size: 11.5px;
          color: var(--text-muted);
          margin: 14px 0 0 0;
        }
      `}</style>

      {/* TOP NAV */}
      <header className="jg-topnav">
        <div className="jg-topnav-inner">
          <Link href="/" className="jg-brand">
            {/* Website Logo replacing Swastik in Top Bar */}
            <AppLogo src="/assets/images/logo-1784737155365.png" size={34} />
            <span className="jg-brand-text">
              Jain<span className="jg-accent">GPT</span>
            </span>
          </Link>

          <span className="jg-brand-tag hidden sm:inline-block">A Real Jainism Product</span>

          {/* Development Phase Notice Tag */}
          <div className="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] font-medium ml-2">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            <span>Development Phase · <Link href="/#contact" className="underline hover:text-amber-200">Report Errors</Link></span>
          </div>

          <Link href="/" className="jg-btn jg-btn-outline ml-auto">
            Visit Real Jainism →
          </Link>
        </div>
      </header>

      <div className="jg-app">
        {/* SIDEBAR */}
        <aside className="jg-sidebar">
          <p className="jg-eyebrow">Explore</p>

          <button onClick={handleNewChat} className="jg-new-chat">
            + New Chat
          </button>

          <div className="jg-topics">
            {TOPICS.map((t) => (
              <button
                key={t.label}
                onClick={() => handleSend(t.question)}
                className="jg-topic"
              >
                <span className="text-base">{t.icon}</span>
                <span>{t.label}</span>
              </button>
            ))}
          </div>

          <div className="jg-sidebar-footer">
            Answers are grounded only in the scripture knowledge base — Hindi or English, matched to your question.
          </div>
        </aside>

        {/* MAIN */}
        <main className="jg-main">
          {messages.length === 0 && (
            <div className="jg-welcome">
              <p className="jg-eyebrow">जय जिनेन्द्र</p>

              <h1>
                Everything <span className="jg-accent">Jain</span>,<br />
                answered.
              </h1>

              <p className="jg-welcome-sub">
                Ask JainGPT about scriptures, philosophy, and practice — in Hindi or English. Grounded in the Agams and Sutras, not guesswork.
              </p>
            </div>
          )}

          {/* MESSAGES STREAM */}
          <div className="jg-messages">
            {messages.map((msg) => (
              <div key={msg.id} className={`jg-message ${msg.sender}`}>
                {msg.sender === 'user' ? (
                  <div className="jg-user-bubble">{msg.text}</div>
                ) : (
                  <div className="jg-bot-bubble">
                    <div className="jg-bot-header">
                      <div className="jg-bot-title">JainGPT</div>
                      <button
                        onClick={() => copyToClipboard(msg.text, msg.id)}
                        className="jg-copy-btn"
                        title="Copy Answer"
                      >
                        <Icon name={copiedId === msg.id ? 'CheckIcon' : 'DocumentDuplicateIcon'} size={13} />
                        <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                    <div
                      dangerouslySetInnerHTML={formatAnswer(msg.text)}
                    />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="jg-message bot">
                <div className="jg-bot-bubble">
                  <div className="jg-bot-title">JainGPT</div>
                  <div className="text-sm text-amber-200/80 animate-pulse">Thinking...</div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* INPUT */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="jg-input-area"
          >
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="पंच महाव्रत के बारे में पूछें... / Ask about Jain philosophy..."
              rows={1}
              disabled={loading}
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="jg-send"
              aria-label="Send message"
            >
              ➤
            </button>
          </form>

          <p className="jg-footer-text">
            JainGPT — A Real Jainism Product · Answers drawn from scripture knowledge base. <span className="opacity-80">⚠️ JainGPT is in development phase and may occasionally show errors. You can report errors in the <Link href="/#contact" className="underline hover:text-amber-300">Contact Section</Link>.</span>
          </p>
        </main>
      </div>
    </div>
  );
}
