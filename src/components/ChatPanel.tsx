"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import {
  Send,
  RefreshCw,
  ShieldCheck,
  GraduationCap,
  MessageSquare,
  Paperclip,
  ImagePlus,
  FileText,
  Download,
  X,
  Loader2,
} from "lucide-react";
import { formatTime, formatShortDate } from "@/lib/format";
import type { MessageDTO, UserDTO } from "@/lib/types";

interface ChatPanelProps {
  projectRequestId: string;
  currentUser: UserDTO;
  initialMessages: MessageDTO[];
  counterpartLabel: string;
}

interface PendingAttachment {
  url: string;
  fileName: string;
  fileType: string;
}

function isImageAttachment(type?: string | null, name?: string | null): boolean {
  if (type?.startsWith("image/")) return true;
  if (!name) return false;
  return /\.(png|jpe?g|webp|gif)$/i.test(name);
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
  const [uploading, setUploading] = useState(false);
  const [pendingAttachment, setPendingAttachment] =
    useState<PendingAttachment | null>(null);
  const [lightbox, setLightbox] = useState<{ url: string; name: string } | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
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

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(`/api/requests/${projectRequestId}/upload`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to upload attachment.");
        return;
      }
      setPendingAttachment({
        url: data.url,
        fileName: data.fileName,
        fileType: data.fileType,
      });
    } catch {
      setError("Network error while uploading file.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
      if (imageInputRef.current) imageInputRef.current.value = "";
    }
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const content = draft.trim();
    const attachment = pendingAttachment;
    if ((!content && !attachment) || sending || uploading) return;

    setError(null);
    setSending(true);
    setDraft("");
    setPendingAttachment(null);

    const tempId = `temp-${Date.now()}`;
    const optimistic: MessageDTO = {
      id: tempId,
      projectRequestId,
      senderId: currentUser.id,
      content,
      attachmentUrl: attachment?.url ?? null,
      attachmentName: attachment?.fileName ?? null,
      attachmentType: attachment?.fileType ?? null,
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
        body: JSON.stringify({
          content,
          attachmentUrl: attachment?.url ?? null,
          attachmentName: attachment?.fileName ?? null,
          attachmentType: attachment?.fileType ?? null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessages((prev) => prev.filter((m) => m.id !== tempId));
        setDraft(content);
        setPendingAttachment(attachment);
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
      setPendingAttachment(attachment);
      setError("Network error — message not sent.");
    } finally {
      setSending(false);
    }
  }

  let lastDateLabel = "";

  return (
    <>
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
                Ask questions, share images or reference files, and confirm final pricing right here.
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMine = msg.senderId === currentUser.id;
              const dateLabel = formatShortDate(msg.createdAt);
              const showDate = dateLabel !== lastDateLabel;
              lastDateLabel = dateLabel;
              const hasImage =
                Boolean(msg.attachmentUrl) &&
                isImageAttachment(msg.attachmentType, msg.attachmentName);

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
                      className={`max-w-[82%] space-y-2 whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm sm:max-w-[72%] ${
                        isMine
                          ? "rounded-br-md bg-gradient-to-br from-brand-500 to-blue-600 text-white"
                          : "rounded-bl-md border border-slate-200 bg-white text-slate-800"
                      }`}
                    >
                      {hasImage && msg.attachmentUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setLightbox({
                              url: msg.attachmentUrl!,
                              name: msg.attachmentName || "image",
                            })
                          }
                          className="block overflow-hidden rounded-xl border border-white/20 transition hover:opacity-95 focus:outline-none"
                        >
                          <img
                            src={msg.attachmentUrl}
                            alt={msg.attachmentName || "Chat attachment"}
                            className="max-h-60 w-auto rounded-xl object-cover"
                          />
                        </button>
                      )}

                      {!hasImage && msg.attachmentUrl && (
                        <a
                          href={msg.attachmentUrl}
                          download={msg.attachmentName || "attachment"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                            isMine
                              ? "bg-white/15 text-white hover:bg-white/25"
                              : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          <FileText className="h-4 w-4 shrink-0" />
                          <span className="truncate max-w-[180px]">
                            {msg.attachmentName || "Download file"}
                          </span>
                          <Download className="ml-auto h-3.5 w-3.5 shrink-0 opacity-80" />
                        </a>
                      )}

                      {msg.content && <p>{msg.content}</p>}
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

          {pendingAttachment && (
            <div className="mb-2.5 flex items-center gap-2.5 rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-xs">
              {isImageAttachment(
                pendingAttachment.fileType,
                pendingAttachment.fileName
              ) ? (
                <img
                  src={pendingAttachment.url}
                  alt={pendingAttachment.fileName}
                  className="h-9 w-9 rounded-lg object-cover"
                />
              ) : (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-brand-600 shadow-sm">
                  <FileText className="h-4 w-4" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-slate-800">
                  {pendingAttachment.fileName}
                </p>
                <p className="text-[10px] text-slate-500">Ready to send</p>
              </div>
              <button
                type="button"
                onClick={() => setPendingAttachment(null)}
                className="rounded-lg p-1 text-slate-400 transition hover:bg-white hover:text-rose-600"
                aria-label="Remove attachment"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.zip,.rar,.txt,.csv"
              onChange={handleFileSelect}
              className="hidden"
              id="chat-attachment-input"
            />
            <label
              htmlFor="chat-attachment-input"
              title="Attach file"
              aria-label="Attach file"
              className={`flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 ${
                uploading ? "pointer-events-none opacity-60" : ""
              }`}
            >
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Paperclip className="h-4 w-4" />
              )}
            </label>

            <input
              ref={imageInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleFileSelect}
              className="hidden"
              id="chat-image-input"
            />
            <label
              htmlFor="chat-image-input"
              title="Send a picture"
              aria-label="Send a picture"
              className={`flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 ${
                uploading ? "pointer-events-none opacity-60" : ""
              }`}
            >
              <ImagePlus className="h-4 w-4" />
            </label>

            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={
                uploading
                  ? "Uploading attachment..."
                  : pendingAttachment
                  ? "Add a caption (optional)..."
                  : "Type your message..."
              }
              className="input-field flex-1 rounded-full py-2.5 pl-4 pr-4"
            />

            <button
              type="submit"
              disabled={sending || uploading || (!draft.trim() && !pendingAttachment)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-brand-500 to-blue-600 text-white shadow-glow transition hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>

      {/* Full-size Image Preview Modal */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-4xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={lightbox.url}
              alt={lightbox.name}
              className="max-h-[82vh] max-w-full rounded-2xl object-contain shadow-2xl"
            />
            <div className="mt-3 flex items-center justify-between gap-4 px-1 text-xs text-white">
              <span className="truncate font-semibold">{lightbox.name}</span>
              <div className="flex items-center gap-2">
                <a
                  href={lightbox.url}
                  download={lightbox.name}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 font-semibold transition hover:bg-white/25"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </a>
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-3 py-1.5 font-semibold transition hover:bg-white/25"
                >
                  <X className="h-3.5 w-3.5" />
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
