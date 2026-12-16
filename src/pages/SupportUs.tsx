import { useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet";
import QRCode from "qrcode";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  Coffee,
  Copy,
  HeartHandshake,
  Mail,
  Megaphone,
  QrCode,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/analytics";

const UPI_ID = "deepakmahtoo@fam";
const PAYEE_NAME = "Deepak Loknath Mahto";
const EMAIL = "deepakmahto1038@gmail.com";
const PRESETS = [
  { amount: 49, name: "No Cap" },
  { amount: 99, name: "Certified Real" },
  { amount: 199, name: "GOAT" },
] as const;

const sponsorTiers = [
  {
    name: "Starter",
    summary: "A simple first step for a relevant product.",
    points: ["Sponsor listing in an agreed spot", "Link to your website", "Fixed period, agreed in writing"],
  },
  {
    name: "Growth",
    summary: "More visibility across agreed ToolsFlow pages.",
    points: ["Larger sponsor placement", "Link to your website", "Placement and period agreed in writing"],
    featured: true,
  },
  {
    name: "Title Sponsor",
    summary: "The headline sponsor for an agreed period.",
    points: ["Top sponsor placement", "Link to your website", "Subject to availability, agreed in writing"],
  },
];

const sponsorHref =
  `mailto:${EMAIL}?subject=${encodeURIComponent("ToolsFlow sponsorship enquiry")}` +
  `&body=${encodeURIComponent(
    "Hi Deepak,\n\nCompany / product:\nWebsite:\nWhat sponsorship are you interested in?\nBudget and timeline:\n\nThanks,",
  )}`;

const formatAmount = (amount: number) =>
  amount.toLocaleString("en-IN", {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  });

const SupportUs = () => {
  const [preset, setPreset] = useState<number | "custom">(99);
  const [customAmount, setCustomAmount] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [copied, setCopied] = useState<"upi" | "link" | null>(null);

  const amount = useMemo(() => {
    if (preset !== "custom") return preset;
    const parsed = Number(customAmount);
    return Number.isFinite(parsed) && parsed >= 1 && parsed <= 100000
      ? Math.round(parsed * 100) / 100
      : null;
  }, [preset, customAmount]);

  const upiUri = useMemo(() => {
    // Keep the @ in the UPI ID literal — that is the form UPI apps expect
    // in QR payloads and upi:// intents.
    const parts = [
      `pa=${UPI_ID}`,
      `pn=${encodeURIComponent(PAYEE_NAME)}`,
      ...(amount !== null ? [`am=${amount.toFixed(2)}`] : []),
      "cu=INR",
      `tn=${encodeURIComponent("ToolsFlow support")}`,
    ];
    return `upi://pay?${parts.join("&")}`;
  }, [amount]);

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(upiUri, {
      width: 720,
      margin: 2,
      errorCorrectionLevel: "M",
      color: { dark: "#1C1826", light: "#FFFFFF" },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl("");
      });
    return () => {
      cancelled = true;
    };
  }, [upiUri]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(null), 2200);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copyText = async (value: string, kind: "upi" | "link") => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(kind);
    } catch {
      setCopied(null);
    }
  };

  return (
    <>
      <Helmet>
        <title>Support ToolsFlow – UPI & Sponsorship</title>
        <meta
          name="description"
          content="Support ToolsFlow voluntarily by UPI, or enquire about sponsorship. ToolsFlow's passport and visa photos and browser tools stay free, with no watermark and no subscription."
        />
      </Helmet>

      <div className="mx-auto w-full max-w-5xl space-y-10 px-4 py-8 md:py-12">
        <section className="mx-auto max-w-2xl text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-highlight/25 text-highlight-foreground dark:text-highlight">
            <Coffee className="h-7 w-7" aria-hidden="true" />
          </div>
          <p className="tf-eyebrow">Optional support</p>
          <h1 className="mt-2">Keep ToolsFlow free</h1>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            Passport and visa photos to official spec, no watermark, processed
            in your browser — plus 37 everyday tools. If ToolsFlow saved you
            time or a rejected photo, you can chip in by UPI.
          </p>
          <p className="mt-3 text-sm text-muted-foreground">
            One-time and voluntary. No subscription, and support does not
            unlock extra features — the tools stay free either way.
          </p>
        </section>

        <section
          aria-labelledby="upi-support-heading"
          className="overflow-hidden rounded-[22px] border border-border bg-card"
        >
          <div className="grid md:grid-cols-[1.08fr_0.92fr]">
            <div className="p-5 sm:p-7 md:p-8">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
                  <HeartHandshake className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 id="upi-support-heading" className="text-2xl">
                    Support by UPI
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    Pick an amount, then scan the QR or open your UPI app.
                    Check the payee name in your app before you confirm.
                  </p>
                </div>
              </div>

              <fieldset className="mt-7">
                <legend className="text-sm font-semibold">Choose an amount</legend>
                <div className="mt-3 grid grid-cols-3 gap-2.5">
                  {PRESETS.map(({ amount: value, name }) => {
                    const selected = preset === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={selected}
                        aria-label={`${name}, ₹${value}`}
                        onClick={() => setPreset(value)}
                        className={`relative min-h-16 rounded-2xl border px-2 py-3 text-center transition-colors ${
                          selected
                            ? "border-secondary bg-secondary/10 text-foreground"
                            : "border-border bg-background hover:border-secondary/60"
                        }`}
                      >
                        {value === 99 && (
                          <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-highlight px-2 py-0.5 text-[11px] font-bold text-highlight-foreground">
                            Popular
                          </span>
                        )}
                        <span className="block text-xl font-bold">₹{value}</span>
                        <span className="mt-0.5 block text-xs font-semibold text-muted-foreground">
                          {name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div
                  className={`mt-3 rounded-2xl border p-3 transition-colors ${
                    preset === "custom"
                      ? "border-secondary bg-secondary/10"
                      : "border-border bg-background"
                  }`}
                >
                  <label htmlFor="custom-amount" className="text-sm font-semibold">
                    Pay as you wish
                  </label>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-lg font-bold" aria-hidden="true">₹</span>
                    <input
                      id="custom-amount"
                      type="number"
                      inputMode="decimal"
                      min="1"
                      max="100000"
                      step="1"
                      placeholder="Enter amount"
                      value={customAmount}
                      onFocus={() => setPreset("custom")}
                      onChange={(event) => {
                        setPreset("custom");
                        setCustomAmount(event.target.value);
                      }}
                      aria-describedby="custom-amount-help"
                      aria-invalid={preset === "custom" && amount === null}
                      className={`h-11 min-w-0 flex-1 rounded-xl border bg-card px-3 font-semibold outline-none focus:ring-2 ${
                        preset === "custom" && amount === null && customAmount !== ""
                          ? "border-destructive focus:border-destructive focus:ring-destructive/25"
                          : "border-input focus:border-secondary focus:ring-secondary/25"
                      }`}
                    />
                  </div>
                  <p
                    id="custom-amount-help"
                    role={preset === "custom" && amount === null && customAmount !== "" ? "alert" : undefined}
                    className={`mt-2 text-xs ${
                      preset === "custom" && amount === null && customAmount !== ""
                        ? "font-semibold text-destructive"
                        : "text-muted-foreground"
                    }`}
                  >
                    {preset === "custom" && amount === null
                      ? customAmount === ""
                        ? "Minimum ₹1. Enter an amount and the QR updates instantly."
                        : "Enter at least ₹1 (maximum ₹1,00,000) to update the QR."
                      : "Minimum ₹1. The QR and payment button update with your amount."}
                  </p>
                </div>
              </fieldset>

              <dl className="mt-6 space-y-3 rounded-2xl bg-muted/70 p-4 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <dt className="text-muted-foreground">Payee</dt>
                  <dd className="inline-flex items-center gap-1.5 font-semibold">
                    <BadgeCheck className="h-4 w-4 text-secondary" aria-hidden="true" />
                    {PAYEE_NAME}
                  </dd>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <dt className="text-muted-foreground">UPI ID</dt>
                  <dd className="break-all font-mono text-[13px] font-semibold">{UPI_ID}</dd>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <dt className="text-muted-foreground">Amount</dt>
                  <dd className="font-bold">
                    {amount === null ? "Enter an amount" : `₹${formatAmount(amount)}`}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {amount === null ? (
                  <span
                    aria-disabled="true"
                    className="inline-flex h-12 cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-muted px-5 font-semibold text-muted-foreground"
                  >
                    <Smartphone className="h-4 w-4" aria-hidden="true" />
                    Pay with UPI app
                  </span>
                ) : (
                  <a
                    href={upiUri}
                    onClick={() => track("coffee_click")}
                    className="tf-btn-primary !h-12"
                  >
                    <Smartphone className="h-4 w-4" aria-hidden="true" />
                    Pay ₹{formatAmount(amount)} with UPI
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => void copyText(UPI_ID, "upi")}
                  className="tf-btn-outline !h-12"
                >
                  {copied === "upi" ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Copy className="h-4 w-4" aria-hidden="true" />
                  )}
                  {copied === "upi" ? "UPI ID copied" : "Copy UPI ID"}
                </button>
              </div>

              <button
                type="button"
                disabled={amount === null}
                onClick={() => void copyText(upiUri, "link")}
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-secondary hover:underline disabled:cursor-not-allowed disabled:text-muted-foreground disabled:no-underline"
              >
                {copied === "link" ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
                {copied === "link" ? "Payment link copied" : "Copy payment link"}
              </button>

              <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                ToolsFlow never sees your UPI PIN or bank details. Your UPI app
                handles the payment — only confirm if it shows {PAYEE_NAME}.
              </p>
              <span className="sr-only" role="status" aria-live="polite">
                {copied ? "Copied to clipboard" : ""}
              </span>
            </div>

            <div className="flex flex-col items-center justify-center border-t border-border bg-muted/50 p-5 text-center sm:p-7 md:border-l md:border-t-0 md:p-8">
              <div className="w-full max-w-[320px] rounded-[22px] bg-white p-4 shadow-sm ring-1 ring-black/5">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt={`UPI QR code to pay ${PAYEE_NAME}${amount === null ? "" : ` ₹${formatAmount(amount)}`}`}
                    className="aspect-square w-full"
                    width={288}
                    height={288}
                  />
                ) : (
                  <div className="flex aspect-square w-full items-center justify-center text-sm text-neutral-500">
                    <QrCode className="mr-2 h-5 w-5" aria-hidden="true" />
                    QR unavailable — use the UPI ID
                  </div>
                )}
                <p className="mt-2 break-all font-mono text-[13px] font-semibold text-neutral-800">
                  {UPI_ID}
                </p>
                <p className="text-xs text-neutral-500">{PAYEE_NAME}</p>
              </div>
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
                Scan with any UPI app.
                {amount === null
                  ? " Enter a custom amount and this QR will include it."
                  : ` This QR is set to ₹${formatAmount(amount)}.`}
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <article className="rounded-[22px] border border-border bg-card p-6 sm:p-7">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-highlight/25 text-highlight-foreground dark:text-highlight">
              <Megaphone className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-2xl">Sponsors: open call</h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
              Sponsorship enquiries are open. If your product genuinely helps
              travellers, students, creators, or people who use browser tools,
              send a short message with your company, website, the tier you are
              interested in, budget, and timeline.
            </p>

            <div className="mt-6 grid gap-3 md:grid-cols-3">
              {sponsorTiers.map((tier) => (
                <article
                  key={tier.name}
                  className={`relative rounded-2xl border p-5 ${
                    tier.featured
                      ? "border-secondary bg-secondary/10"
                      : "border-border bg-background"
                  }`}
                >
                  {tier.featured && (
                    <span className="absolute -top-2.5 right-4 rounded-full bg-highlight px-2 py-0.5 text-[11px] font-bold text-highlight-foreground">
                      Balanced
                    </span>
                  )}
                  <h3 className="text-lg">{tier.name}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {tier.summary}
                  </p>
                  <ul className="mt-4 space-y-2 text-sm">
                    {tier.points.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                  <a
                    href={`mailto:${EMAIL}?subject=${encodeURIComponent(`ToolsFlow sponsorship enquiry — ${tier.name}`)}&body=${encodeURIComponent(`Hi Deepak,\n\nCompany / product:\nWebsite:\nTier: ${tier.name}\nBudget and timeline:\n\nThanks,`)}`}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-secondary hover:underline"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    Enquire about {tier.name}
                  </a>
                </article>
              ))}
            </div>

            <div className="mt-6 rounded-2xl border border-border bg-background p-5">
              <h3 className="text-lg">Sponsor media kit</h3>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li><strong className="text-foreground">Audience:</strong> people making passport &amp; visa photos for 19 countries, plus 37 free browser tools — high-intent, task-focused visitors.</li>
                <li><strong className="text-foreground">Placements:</strong> sponsor listing on agreed pages (home, passport hub, country pages, support page) with a link to your site.</li>
                <li><strong className="text-foreground">Honest numbers:</strong> ToolsFlow is early — we share real analytics with sponsors by email before any deal, no invented traffic.</li>
                <li><strong className="text-foreground">Terms:</strong> fixed period, placement and price agreed in writing before anything goes live.</li>
              </ul>
              <a href={`mailto:${EMAIL}?subject=${encodeURIComponent("ToolsFlow sponsor media kit request")}&body=${encodeURIComponent("Hi Deepak,\n\nPlease send the ToolsFlow sponsor media kit with current analytics.\n\nCompany / product:\nWebsite:\nBudget and timeline:\n\nThanks,")}`} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-secondary hover:underline">
                <Mail className="h-4 w-4" aria-hidden="true" /> Request the media kit by email
              </a>
            </div>
            <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
              Prices are quoted by email — no fake logos, invented traffic
              numbers, or paid placement is promised here. Anything agreed
              will be confirmed clearly before it goes live.
            </p>
            <a href={sponsorHref} className="tf-btn-coffee mt-5">
              <Mail className="h-4 w-4" aria-hidden="true" />
              Email a sponsorship enquiry
            </a>
          </article>

          <article className="rounded-[22px] border border-border bg-card p-6 sm:p-7">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
              <Mail className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-2xl">Questions or a message?</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              For support, sponsorship, a country request, or a bug you found,
              email is the best way to reach ToolsFlow.
            </p>
            <a
              href={`mailto:${EMAIL}`}
              className="mt-4 inline-block break-all font-semibold text-secondary hover:underline"
            >
              {EMAIL}
            </a>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Already supported? Thank you. A share with someone applying for a
              visa helps just as much.
            </p>
          </article>
        </section>

        <div className="pb-4 text-center">
          <Button variant="outline" asChild size="lg">
            <Link to="/">
              <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
              Back to Tools
            </Link>
          </Button>
        </div>
      </div>
    </>
  );
};

export default SupportUs;
