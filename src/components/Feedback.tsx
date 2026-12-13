import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { MessageSquarePlus, X, CheckCircle2, Copy } from "lucide-react";
import { feedbackSupabase, type FeedbackRow } from "@/integrations/supabase/feedbackClient";
import { useLanguage } from "@/i18n/LanguageContext";
import type { TranslationKey } from "@/i18n/translations";

import { FEEDBACK_EVENT as EVENT, openFeedback, type FeedbackOpenDetail, type FeedbackType } from "@/lib/feedbackBus";
export type { FeedbackOpenDetail, FeedbackType };

const RATE_KEY = "toolsflow:feedback-sent";
const MAX_PER_HOUR = 3;

const recentSends = (): number[] => {
  try {
    const raw = JSON.parse(window.localStorage.getItem(RATE_KEY) ?? "[]") as number[];
    return raw.filter((ts) => Date.now() - ts < 3_600_000);
  } catch { return []; }
};

type Status = "idle" | "sending" | "success" | "error" | "rate" | "required";

export const FeedbackWidget = () => {
  const { t, lang } = useLanguage();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<FeedbackType>("idea");
  const [country, setCountry] = useState("");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [copied, setCopied] = useState(false);
  const openedAt = useRef(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const onOpen = (e: Event) => {
      const d = (e as CustomEvent<FeedbackOpenDetail>).detail ?? {};
      setType(d.type ?? "idea");
      if (d.country) setCountry(d.country);
      setStatus("idle"); setCopied(false);
      openedAt.current = Date.now();
      (window as unknown as { __tfPendingFeedback?: FeedbackOpenDetail }).__tfPendingFeedback = undefined;
      setOpen(true);
    };
    window.addEventListener(EVENT, onOpen);
    const pending = (window as unknown as { __tfPendingFeedback?: FeedbackOpenDetail }).__tfPendingFeedback;
    if (pending) {
      (window as unknown as { __tfPendingFeedback?: FeedbackOpenDetail }).__tfPendingFeedback = undefined;
      onOpen(new CustomEvent(EVENT, { detail: pending }));
    }
    return () => window.removeEventListener(EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => textareaRef.current?.focus(), 60);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      window.clearTimeout(timer);
    };
  }, [open]);

  const types: { id: FeedbackType; labelKey: TranslationKey }[] = [
    { id: "country", labelKey: "feedback.typeCountry" },
    { id: "bug", labelKey: "feedback.typeBug" },
    { id: "idea", labelKey: "feedback.typeIdea" },
    { id: "other", labelKey: "feedback.typeOther" },
  ];

  const submit = async () => {
    if (honeypot) { setStatus("error"); return; } // bot trap — never fake success
    if (type !== "country" && message.trim().length < 3) { setStatus("required"); return; }
    if (type === "country" && !country.trim() && message.trim().length < 3) { setStatus("required"); return; }
    if (recentSends().length >= MAX_PER_HOUR) { setStatus("rate"); return; }
    setStatus("sending");
    const row: FeedbackRow = {
      type,
      country: type === "country" ? country.trim().slice(0, 120) || null : null,
      message: (message.trim() || `Request: ${country.trim()}`).slice(0, 2000),
      email: email.trim().slice(0, 200) || null,
      page: location.pathname.slice(0, 300),
      lang,
      user_agent: navigator.userAgent.slice(0, 300),
    };
    try {
      // Dedicated feedback project (see feedbackClient.ts) — `feedback`
      // table has anon INSERT-only RLS. Success UI shows only when this
      // insert really succeeds; any error falls through to the honest
      // copy-your-message fallback below.
      const { error } = await feedbackSupabase.from("feedback").insert(row);
      if (error) throw error;
      try {
        window.localStorage.setItem(RATE_KEY, JSON.stringify([...recentSends(), Date.now()]));
      } catch { /* private mode */ }
      setStatus("success");
      setMessage(""); setCountry(""); setEmail("");
    } catch {
      setStatus("error");
    }
  };

  const copyText = async () => {
    const text = `[${type}]${country ? ` ${country}` : ""} ${message} (${location.pathname})`;
    try { await navigator.clipboard.writeText(text); setCopied(true); } catch { /* clipboard blocked */ }
  };

  const inputCls = "w-full rounded-[12px] border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-secondary";

  return (
    <>
      {!open && (
        <button type="button" onClick={() => openFeedback()} aria-label={t("feedback.button")}
          className={`fixed right-4 z-40 inline-flex h-11 items-center gap-2 rounded-full border border-border/50 bg-card/70 px-4 text-sm font-semibold shadow-[0_12px_32px_-10px_rgba(0,0,0,0.35)] ring-1 ring-white/10 backdrop-blur-xl backdrop-saturate-150 transition-all hover:border-secondary/60 supports-[backdrop-filter]:bg-card/55 ${
            // Mobile: sit 8px above the floating tab bar (bottom 0.75rem + ~4.25rem tall),
            // right edge aligned with it. On passport country pages the sticky
            // download bar occupies that row, so step above it instead.
            location.pathname.startsWith("/passport-photo/")
              ? "bottom-[calc(var(--tf-tabbar-h)+6rem+env(safe-area-inset-bottom))] md:bottom-[calc(var(--tf-tabbar-h)+1.25rem+env(safe-area-inset-bottom))]"
              : "bottom-[calc(var(--tf-tabbar-h)+1.25rem+env(safe-area-inset-bottom))]"
          } lg:bottom-4`}>
          <MessageSquarePlus className="h-4 w-4 shrink-0 text-secondary" />
          {t("feedback.button")}
        </button>
      )}

      {open && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4"
          role="dialog" aria-modal="true" aria-label={t("feedback.title")}
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-[22px] border border-border bg-card p-5 sm:rounded-[22px] sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold">{t("feedback.title")}</h2>
                <p className="tf-small mt-1 text-muted-foreground">{t("feedback.sub")}</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label={t("feedback.close")}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-accent">
                <X className="h-5 w-5" />
              </button>
            </div>

            {status === "success" ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
                <p className="mt-3 font-display text-lg font-bold">{t("feedback.success")}</p>
                <p className="tf-small mt-1 text-muted-foreground">{t("feedback.successSub")}</p>
                <button type="button" onClick={() => setOpen(false)} className="tf-btn-primary mt-5 px-6">
                  {t("feedback.close")}
                </button>
              </div>
            ) : (
              <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t("feedback.title")}>
                  {types.map((tp) => (
                    <button key={tp.id} type="button" role="radio" aria-checked={type === tp.id}
                      onClick={() => setType(tp.id)}
                      className={`rounded-full border px-3.5 py-2 text-sm font-semibold transition-colors ${
                        type === tp.id
                          ? "border-secondary bg-secondary text-secondary-foreground"
                          : "border-border bg-background hover:border-secondary/60"}`}>
                      {t(tp.labelKey)}
                    </button>
                  ))}
                </div>

                {type === "country" && (
                  <label className="block">
                    <span className="tf-small mb-1 block font-semibold">{t("feedback.country")}</span>
                    <input value={country} onChange={(e) => setCountry(e.target.value)}
                      placeholder={t("feedback.countryPh")} maxLength={120} className={inputCls} />
                  </label>
                )}

                <label className="block">
                  <span className="tf-small mb-1 block font-semibold">{t("feedback.message")}</span>
                  <textarea ref={textareaRef} value={message} onChange={(e) => setMessage(e.target.value)}
                    placeholder={t("feedback.messagePh")} maxLength={2000} rows={4} className={inputCls} />
                </label>

                <label className="block">
                  <span className="tf-small mb-1 block font-semibold">{t("feedback.email")}</span>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                    placeholder={t("feedback.emailPh")} maxLength={200} className={inputCls} />
                </label>

                {/* Honeypot — humans never see or fill this */}
                <input type="text" value={honeypot} onChange={(e) => setHoneypot(e.target.value)}
                  name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"
                  className="absolute -left-[9999px] h-0 w-0 opacity-0" />

                {status === "required" && <p className="text-sm text-destructive">{t("feedback.required")}</p>}
                {status === "rate" && <p className="text-sm text-destructive">{t("feedback.rate")}</p>}
                {status === "error" && (
                  <div className="rounded-[12px] border border-destructive/40 bg-destructive/10 p-3 text-sm">
                    <p>{t("feedback.error")}</p>
                    <button type="button" onClick={() => void copyText()}
                      className="mt-2 inline-flex items-center gap-1.5 font-semibold text-secondary hover:underline">
                      <Copy className="h-4 w-4" /> {copied ? t("feedback.copyDone") : t("feedback.copy")}
                    </button>
                  </div>
                )}

                <button type="submit" disabled={status === "sending"} className="tf-btn-primary h-12 w-full text-base disabled:opacity-60">
                  {status === "sending" ? t("feedback.sending") : t("feedback.send")}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default FeedbackWidget;
