"use client";

import { useEffect, useRef, useState } from "react";

type Role = "user" | "assistant";

type Message = {
  id: string;
  role: Role;
  content: string;
};

const MODELS = [
  { id: "gemini-2.5-flash", label: "Gemini 2.5 Flash (fast)" },
  { id: "gemini-2.5-flash-lite", label: "Gemini 2.5 Flash Lite (fastest)" },
  { id: "gemini-2.5-pro", label: "Gemini 2.5 Pro (most capable)" },
];

const SUGGESTIONS = [
  "Explain quantum computing in simple terms",
  "Write a short poem about Karachi at night",
  "Give me 5 healthy breakfast ideas",
  "Translate 'How are you?' into Urdu and Arabic",
];

function makeId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [model, setModel] = useState(MODELS[0].id);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 200)}px`;
  }, [input]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isStreaming) return;

    setError(null);
    const userMsg: Message = { id: makeId(), role: "user", content: trimmed };
    const assistantMsg: Message = { id: makeId(), role: "assistant", content: "" };

    const nextMessages = [...messages, userMsg];
    setMessages([...nextMessages, assistantMsg]);
    setInput("");
    setIsStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          messages: nextMessages.map(({ role, content }) => ({ role, content })),
        }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        const errText = await res.text().catch(() => "");
        let parsed = "";
        try {
          parsed = JSON.parse(errText)?.error ?? "";
        } catch {
          parsed = errText;
        }
        throw new Error(parsed || `Request failed with status ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsg.id ? { ...m, content: m.content + chunk } : m,
          ),
        );
      }
    } catch (err) {
      if ((err as { name?: string })?.name === "AbortError") {
        // user stopped - keep what we have
      } else {
        const msg = err instanceof Error ? err.message : "Something went wrong.";
        setError(msg);
        setMessages((prev) => prev.filter((m) => m.id !== assistantMsg.id));
      }
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
    }
  }

  function stop() {
    abortRef.current?.abort();
  }

  function clearChat() {
    if (isStreaming) return;
    setMessages([]);
    setError(null);
  }

  function copyMessage(content: string) {
    navigator.clipboard?.writeText(content).catch(() => {});
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    sendMessage(input);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }

  const showWelcome = messages.length === 0;

  return (
    <div className="flex flex-col flex-1 h-dvh">
      <header className="flex items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 px-3 sm:px-4 py-2.5 bg-white/70 dark:bg-zinc-900/70 backdrop-blur sticky top-0 z-10">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-white font-bold shrink-0">
            C
          </div>
          <h1 className="text-lg font-semibold hidden sm:block">Chatbot</h1>
        </div>
        <div className="flex items-center gap-2 min-w-0">
          <select
            aria-label="Model"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            disabled={isStreaming}
            className="text-sm rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2 py-2 max-w-[55vw] sm:max-w-none truncate focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-50"
          >
            {MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={clearChat}
            disabled={isStreaming || messages.length === 0}
            aria-label="New chat"
            className="text-sm rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
          >
            <span className="hidden sm:inline">New chat</span>
            <span aria-hidden className="sm:hidden">+</span>
          </button>
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto max-w-3xl px-3 sm:px-4 py-4 sm:py-6">
          {showWelcome ? (
            <div className="flex flex-col items-center text-center mt-6 sm:mt-24">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-white text-xl sm:text-2xl font-bold mb-4">
                C
              </div>
              <h2 className="text-xl sm:text-3xl font-semibold tracking-tight">
                How can I help you today?
              </h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2 px-2">
                Ask anything — in English, Urdu, Roman Urdu, ya kisi bhi zubaan mein.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-6 sm:mt-8 w-full max-w-xl">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => sendMessage(s)}
                    className="text-left rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-3 text-sm hover:border-emerald-400 active:bg-zinc-50 dark:active:bg-zinc-800 hover:shadow-sm transition"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <ul className="space-y-6">
              {messages.map((m) => (
                <li key={m.id} className="flex gap-3">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0 ${
                      m.role === "user"
                        ? "bg-zinc-700 dark:bg-zinc-600"
                        : "bg-gradient-to-br from-emerald-400 to-cyan-500"
                    }`}
                    aria-hidden
                  >
                    {m.role === "user" ? "U" : "C"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                      {m.role === "user" ? "You" : "Chatbot"}
                    </div>
                    <div
                      className={`whitespace-pre-wrap break-words text-[15px] leading-relaxed ${
                        m.role === "assistant" && isStreaming && m.content === ""
                          ? "cursor-blink text-zinc-400"
                          : ""
                      }`}
                    >
                      {m.content}
                      {m.role === "assistant" &&
                        isStreaming &&
                        m.content !== "" &&
                        m.id === messages[messages.length - 1]?.id && (
                          <span className="cursor-blink" />
                        )}
                    </div>
                    {m.role === "assistant" && m.content && !isStreaming && (
                      <button
                        type="button"
                        onClick={() => copyMessage(m.content)}
                        className="mt-2 text-xs text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                      >
                        Copy
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}

          {error && (
            <div className="mt-4 rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200">
              <strong>Error:</strong> {error}
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 backdrop-blur pb-[env(safe-area-inset-bottom)]">
        <form onSubmit={onSubmit} className="mx-auto max-w-3xl px-3 sm:px-4 py-2.5 sm:py-3">
          <div className="flex items-end gap-2 rounded-2xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 shadow-sm focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-500/30 transition">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Send a message..."
              rows={1}
              disabled={isStreaming}
              enterKeyHint="send"
              className="flex-1 resize-none bg-transparent outline-none text-base leading-6 max-h-[160px] sm:max-h-[200px] disabled:opacity-60"
            />
            {isStreaming ? (
              <button
                type="button"
                onClick={stop}
                className="rounded-lg bg-red-500 hover:bg-red-600 active:bg-red-700 text-white px-4 py-2 text-sm font-medium min-h-[40px] shrink-0"
              >
                Stop
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="rounded-lg bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 disabled:bg-zinc-300 dark:disabled:bg-zinc-700 disabled:cursor-not-allowed text-white px-4 py-2 text-sm font-medium min-h-[40px] shrink-0"
              >
                Send
              </button>
            )}
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-500 mt-2 text-center px-2">
            <span className="hidden sm:inline">Press Enter to send, Shift+Enter for a new line. </span>
            Powered by Google Gemini.
          </p>
        </form>
      </div>
    </div>
  );
}
