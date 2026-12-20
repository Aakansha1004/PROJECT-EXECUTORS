"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Send, RefreshCw, ShieldCheck, GraduationCap, MessageSquare } from "lucide-react";
import { formatTime, formatShortDate } from "@/lib/format";
import type { MessageDTO, UserDTO } from "@/lib/types";

interface ChatPanelProps {
  projectRequestId: string;
  currentUser: UserDTO;
  initialMessages: MessageDTO[];
  counterpartLabel: string;
}

export function ChatPanel({
  projectRequestId,
  currentUser,
  initialMessages,
  counterpartLabel,
}: ChatPanelProps) {
  const [messages, setMessages] = useState<MessageDTO[]>(initialMessages);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const lastCountRef = useRef<number>(initialMessages.length);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    bottomRef.current?.scrollIntoView({ behavior, block: "end" });
  }, []);

  useEffect(() => {
    scrollToBottom("auto");
  }, [scrollToBottom]);

  const fetchMessages = useCallback(
    async (manual = false) => {
      if (manual) setRefreshing(true);
      try {
        const res = await fetch(`/api/requests/${projectRequestId}/messages`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data.messages)) {
          setMessages(data.messages);
          if (data.messages.length > lastCountRef.current) {
            lastCountRef.current = data.messages.length;
            setTimeout(() => scrollToBottom("smooth"), 60);
          }
        }
      } catch {
        // Silent retry on next poll tick
      } finally {
        if (manual) setRefreshing(false);
      }
    },
    [projectRequestId, scrollToBottom]
  );

  // Poll every 3 seconds for new messages
  useEffect(() => {
    const interval = setInterval(() => {
      fetchMessages(false);
    }, 3000);
    return () => clearInterval(interval);
  }, [fetchMessages]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const content = draft.trim();
    if (!content || sending) return;

    setError(null);
    setSending(true);
    setDraft("");

    const tempId = `temp-${Date.now()}`;
    const optimistic: MessageDTO = {
      id: tempId,
      projectRequestId,
      senderId: currentUser.id,
      content,
      createdAt: new Date().toISOString(),
      sender: {
        id: currentUser.id,
        name: currentUser.name,
        role: currentUser.role,
      },
    };

    setMessages((prev) => [...prev, optimistic]);
    setTimeout(() => scrollToBottom("smooth"), 40);

    try {
      const res = await fetch(`/api/requests/${projectRequestId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessages((prev) => prev.filter((m) => m.id !== tempId));
        setDraft(content);
        setError(data.error ?? "Failed to send message.");
        return;
      }

      setMessages((prev) =>
        prev.map((m) => (m.id === tempId ? data.message : m))
      );
      lastCountRef.current = messages.length + 1;
    } catch {
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setDraft(content);
      setError("Network error — message not sent.");
    } finally {
      setSending(false);
    }
  }

  let lastDateLabel = "";

  return (
    <div className="card flex h-[560px] flex-col overflow-hidden sm:h-[620px]">
      {/* Chat Header */}
      <div className="flex items-center justify-between border-b border-slate-100 bg-white px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-blue-600 text-white shadow-sm">
            {currentUser.role === "ADMIN" ? (
              <GraduationCap className="h-5 w-5" />
            ) : (
              <ShieldCheck className="h-5 w-5" />
            )}
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">{counterpartLabel}</p>
            <p className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-600">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Project Discussion · Auto-syncing
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => fetchMessages(true)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-brand-600"
          title="Refresh messages"
          aria-label="Refresh messages"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
        </button>
      </div>

      {/* Messages Area */}
      <div className="thin-scroll flex-1 space-y-3 overflow-y-auto bg-slate-50/70 px-4 py-4 sm:px-5">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-brand-400 shadow-sm">
              <MessageSquare className="h-6 w-6" />
            </div>
            <p className="mt-3 text-sm font-bold text-slate-700">
              Start the conversation
            </p>
            <p className="mt-1 max-w-xs text-xs text-slate-500">
              Ask questions, share extra instructions, or confirm final pricing right here.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.senderId === currentUser.id;
            const dateLabel = formatShortDate(msg.createdAt);
            const showDate = dateLabel !== lastDateLabel;
            lastDateLabel = dateLabel;

            return (
              <div key={msg.id}>
                {showDate && (
                  <div className="my-3 flex justify-center">
                    <span className="rounded-full border border-slate-200 bg-white px-3 py-0.5 text-[10px] font-semibold text-slate-500">
                      {dateLabel}
                    </span>
                  </div>
                )}

                <div
                  className={`flex flex-col ${
                    isMine ? "items-end" : "items-start"
                  }`}
                >
                  <div className="mb-1 flex items-center gap-1.5 px-1 text-[10px] font-semibold text-slate-500">
                    <span>
                      {isMine
                        ? "You"
                        : msg.sender.role === "ADMIN"
                        ? "YOUR PE's Admin"
                        : msg.sender.name}
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className="font-normal text-slate-400">
                      {formatTime(msg.createdAt)}
                    </span>
                  </div>

                  <div
                    className={`max-w-[82%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm sm:max-w-[72%] ${
                      isMine
                        ? "rounded-br-md bg-gradient-to-br from-brand-500 to-blue-600 text-white"
                        : "rounded-bl-md border border-slate-200 bg-white text-slate-800"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input Bar */}
      <form
        onSubmit={handleSend}
        className="border-t border-slate-200/80 bg-white p-3 sm:p-4"
      >
        {error && (
          <p className="mb-2 text-xs font-medium text-rose-600">{error}</p>
        )}
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Type your message..."
            className="input-field flex-1 rounded-full py-2.5 pl-4 pr-4"
          />
          <button
            type="submit"
            disabled={sending || !draft.trim()}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-brand-500 to-blue-600 text-white shadow-glow transition hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Send message"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
