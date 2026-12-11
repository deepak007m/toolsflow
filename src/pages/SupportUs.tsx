import { useState } from "react";
import { Helmet } from "react-helmet";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Heart, ArrowLeft, Shield, Zap, Server, Code2, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

const tiers = [
  {
    title: "Supporter 💙",
    amount: "₹100",
    description: "Help us keep tools free for everyone.",
    button: "Become a Supporter",
    link: "https://rzp.io/rzp/ahbTWxtJ",
    style: "supporter" as const,
  },
  {
    title: "Pro Supporter 🚀",
    amount: "₹200",
    description: "Support development of new powerful tools.",
    button: "Upgrade Support",
    link: "https://rzp.io/rzp/imQuUsIj",
    badge: "Most Popular",
    style: "pro" as const,
  },
  {
    title: "Elite Supporter 👑",
    amount: "₹500",
    description: "You are helping us build the future of this platform.",
    button: "Become Elite",
    link: "https://rzp.io/rzp/0GHYGfxR",
    style: "elite" as const,
  },
];

const cardStyles = {
  supporter:
    "border-primary/30 bg-gradient-to-br from-card to-primary/5 hover:shadow-[0_0_30px_hsl(217_91%_60%/0.15)] hover:border-primary/50",
  pro: "border-secondary/50 bg-gradient-to-br from-card via-secondary/10 to-primary/10 hover:shadow-[0_0_40px_hsl(199_89%_48%/0.25)] hover:border-secondary/70 scale-[1.03] ring-1 ring-secondary/30",
  elite:
    "border-amber-500/40 bg-gradient-to-br from-card via-amber-900/10 to-purple-900/15 hover:shadow-[0_0_50px_hsl(45_90%_50%/0.2)] hover:border-amber-500/60",
};

const buttonStyles = {
  supporter: "bg-primary hover:bg-primary/90 text-primary-foreground",
  pro: "bg-gradient-to-r from-secondary to-primary hover:opacity-90 text-primary-foreground",
  elite:
    "bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500 hover:opacity-90 text-primary-foreground",
};

const reasons = [
  { icon: Server, text: "We pay for APIs to run AI-powered tools" },
  { icon: Zap, text: "We maintain servers to keep everything fast" },
  { icon: Code2, text: "We continuously improve and add new features" },
  { icon: Shield, text: "We keep everything free with no ads or paywalls" },
];

const SupportUs = () => {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedLink, setSelectedLink] = useState("");

  const handleSupport = (link: string) => {
    setSelectedLink(link);
    setConfirmOpen(true);
  };

  const handleContinue = () => {
    setConfirmOpen(false);
    window.open(selectedLink, "_blank");
  };

  return (
    <>
      <Helmet>
        <title>Support ToolsFlow 👑 – Help Keep Free Tools Running</title>
        <meta
          name="description"
          content="Support ToolsFlow to keep powerful online tools free for everyone. One-time contribution via secure payment. No subscription required."
        />
      </Helmet>

      <div className="max-w-4xl mx-auto space-y-16 animate-in py-8 px-4">
        {/* ── Hero ── */}
        <section className="text-center space-y-4">
          <div className="inline-flex items-center justify-center rounded-full bg-primary/10 p-5 animate-fade-in">
            <Sparkles className="h-12 w-12 text-primary" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
            Support ToolsFlow 👑
          </h1>
          <p className="text-muted-foreground max-w-lg mx-auto text-lg leading-relaxed">
            We keep powerful tools free for everyone. Your support helps us run
            servers, APIs, and build future features.
          </p>
          <p className="text-xs text-muted-foreground/70 flex items-center justify-center gap-2 flex-wrap">
            <Shield className="h-3.5 w-3.5" /> 100% secure payments
            <span>•</span> No subscription <span>•</span> One-time support
          </p>
        </section>

        {/* ── Payment Cards ── */}
        <section className="grid gap-6 sm:grid-cols-3">
          {tiers.map((tier) => (
            <Card
              key={tier.style}
              className={`relative transition-all duration-300 hover:scale-[1.04] cursor-default ${cardStyles[tier.style]}`}
            >
              {tier.badge && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-secondary text-secondary-foreground shadow-lg">
                  {tier.badge}
                </Badge>
              )}
              <CardContent className="pt-8 pb-6 flex flex-col items-center text-center gap-4">
                <h2 className="text-xl font-semibold">{tier.title}</h2>
                <p className="text-4xl font-bold tracking-tight">{tier.amount}</p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {tier.description}
                </p>
                <Button
                  className={`w-full mt-2 transition-all duration-200 ${buttonStyles[tier.style]}`}
                  size="lg"
                  onClick={() => handleSupport(tier.link)}
                >
                  <Heart className="h-4 w-4 mr-2" />
                  {tier.button}
                </Button>
              </CardContent>
            </Card>
          ))}
        </section>

        {/* ── Why It Matters ── */}
        <section className="text-center space-y-6">
          <h2 className="text-2xl font-bold">Why your support matters</h2>
          <div className="grid gap-4 sm:grid-cols-2 max-w-2xl mx-auto text-left">
            {reasons.map(({ icon: Icon, text }) => (
              <div
                key={text}
                className="flex items-start gap-3 p-4 rounded-lg bg-card border border-border/50"
              >
                <Icon className="h-5 w-5 mt-0.5 shrink-0 text-primary" />
                <span className="text-sm text-muted-foreground">{text}</span>
              </div>
            ))}
          </div>
          <p className="text-muted-foreground">
            Even a small support makes a big difference 💙
          </p>
        </section>

        {/* ── Contact ── */}
        <section className="text-center space-y-2">
          <p className="text-sm text-muted-foreground">
            Questions or want to get in touch? Email us at{" "}
            <a href="mailto:deepakmahto1038@gmail.com" className="text-primary hover:underline font-medium">
              deepakmahto1038@gmail.com
            </a>
          </p>
        </section>

        {/* ── Back ── */}
        <div className="text-center pb-4">
          <Button variant="outline" asChild size="lg">
            <Link to="/">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Tools
            </Link>
          </Button>
        </div>
      </div>

      {/* ── Confirmation Dialog ── */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-md text-center">
          <DialogHeader>
            <DialogTitle className="text-xl">
              You're about to support something meaningful 👑
            </DialogTitle>
            <DialogDescription className="pt-2 leading-relaxed">
              Your support helps thousands of users access free tools. Thank you
              for being awesome.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
            <Button onClick={handleContinue}>
              <Heart className="h-4 w-4 mr-2" />
              Continue
            </Button>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default SupportUs;
