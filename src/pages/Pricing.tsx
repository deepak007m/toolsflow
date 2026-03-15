import { useState } from "react";
import { Check, Minus, Star, Shield, Zap, Users, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet";

const plans = {
  monthly: [
    {
      name: "Hobby",
      price: 0,
      description: "Perfect for trying out core tools",
      cta: "Start for Free",
      ctaVariant: "outline" as const,
      features: [
        "5 tool uses per day",
        "Basic file processing",
        "Community support",
        "Standard quality output",
      ],
      highlighted: false,
    },
    {
      name: "Pro",
      price: 499,
      description: "Unlock all tools with high usage limits",
      cta: "Choose Pro",
      ctaVariant: "default" as const,
      features: [
        "100 tool uses per day",
        "Priority file processing",
        "Email support",
        "HD quality output",
        "No watermarks",
        "Batch processing",
      ],
      highlighted: true,
      badge: "Most Popular",
    },
    {
      name: "Business",
      price: 1499,
      description: "Unlimited usage, priority support & team features",
      cta: "Go Unlimited",
      ctaVariant: "secondary" as const,
      features: [
        "Unlimited tool uses",
        "Instant processing",
        "Priority chat support",
        "Ultra HD output",
        "API access",
        "Team collaboration",
        "Custom branding",
        "Dedicated account manager",
      ],
      highlighted: false,
    },
  ],
  annual: [
    {
      name: "Hobby",
      price: 0,
      description: "Perfect for trying out core tools",
      cta: "Start for Free",
      ctaVariant: "outline" as const,
      features: [
        "5 tool uses per day",
        "Basic file processing",
        "Community support",
        "Standard quality output",
      ],
      highlighted: false,
    },
    {
      name: "Pro",
      price: 399,
      description: "Unlock all tools with high usage limits",
      cta: "Choose Pro",
      ctaVariant: "default" as const,
      features: [
        "100 tool uses per day",
        "Priority file processing",
        "Email support",
        "HD quality output",
        "No watermarks",
        "Batch processing",
      ],
      highlighted: true,
      badge: "Most Popular",
    },
    {
      name: "Business",
      price: 1199,
      description: "Unlimited usage, priority support & team features",
      cta: "Go Unlimited",
      ctaVariant: "secondary" as const,
      features: [
        "Unlimited tool uses",
        "Instant processing",
        "Priority chat support",
        "Ultra HD output",
        "API access",
        "Team collaboration",
        "Custom branding",
        "Dedicated account manager",
      ],
      highlighted: false,
    },
  ],
};

const comparisonFeatures = [
  { feature: "Daily tool uses", hobby: "5", pro: "100", business: "Unlimited" },
  { feature: "File size limit", hobby: "5 MB", pro: "50 MB", business: "500 MB" },
  { feature: "Output quality", hobby: "Standard", pro: "HD", business: "Ultra HD" },
  { feature: "Batch processing", hobby: false, pro: true, business: true },
  { feature: "Watermark-free", hobby: false, pro: true, business: true },
  { feature: "Email support", hobby: false, pro: true, business: true },
  { feature: "Priority chat support", hobby: false, pro: false, business: true },
  { feature: "API access", hobby: false, pro: false, business: true },
  { feature: "Team collaboration", hobby: false, pro: false, business: true },
  { feature: "Custom branding", hobby: false, pro: false, business: true },
  { feature: "Dedicated account manager", hobby: false, pro: false, business: true },
];

const testimonials = [
  { name: "Arjun M.", role: "Freelance Designer", quote: "The Pro plan paid for itself in the first week. Amazing tools!" },
  { name: "Priya S.", role: "Marketing Lead", quote: "We switched our whole team to Business. The batch processing is a game-changer." },
  { name: "Rahul K.", role: "Content Creator", quote: "Best free tier I've found. Upgraded to Pro and never looked back." },
];

const faqs = [
  { q: "Can I switch plans later?", a: "Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately and billing is prorated." },
  { q: "Is there a contract?", a: "No contracts. All plans are month-to-month or annual. Cancel anytime with no penalties." },
  { q: "What is your refund policy?", a: "We offer a 30-day money-back guarantee on all paid plans. If you're not satisfied, contact us for a full refund." },
  { q: "Do you support Razorpay?", a: "Yes! All payments are processed securely through Razorpay. We support UPI, cards, net banking, and wallets." },
  { q: "What happens when I hit my daily limit?", a: "You'll be notified and can upgrade your plan instantly to continue using tools without interruption." },
];

const Pricing = () => {
  const [isAnnual, setIsAnnual] = useState(true);
  const navigate = useNavigate();
  const currentPlans = isAnnual ? plans.annual : plans.monthly;

  const handleCTA = (planName: string) => {
    if (planName === "Hobby") {
      navigate("/auth");
    } else {
      // Placeholder for Razorpay integration
      navigate("/auth");
    }
  };

  return (
    <>
      <Helmet>
        <title>Pricing - Affordable Plans for All Tools | All-in-One Tool</title>
        <meta name="description" content="Choose the perfect plan for your needs. Start free, upgrade anytime. Unlock unlimited access to all tools with our Pro and Business plans." />
      </Helmet>

      <div className="min-h-screen animate-fade-in">
        {/* Hero */}
        <section className="text-center py-16 px-4 max-w-4xl mx-auto">
          <Badge variant="secondary" className="mb-4 text-sm px-4 py-1">Simple Pricing</Badge>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 tracking-tight">
            Choose the Plan That Powers Your Growth
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            Start free, upgrade anytime. Unlock unlimited access to all tools with a paid plan.
          </p>

          {/* Toggle */}
          <div className="flex items-center justify-center gap-3">
            <span className={`text-sm font-medium ${!isAnnual ? "text-foreground" : "text-muted-foreground"}`}>Monthly</span>
            <Switch checked={isAnnual} onCheckedChange={setIsAnnual} />
            <span className={`text-sm font-medium ${isAnnual ? "text-foreground" : "text-muted-foreground"}`}>
              Annual
            </span>
            {isAnnual && (
              <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-xs">Save 20%</Badge>
            )}
          </div>
        </section>

        {/* Pricing Cards */}
        <section className="max-w-6xl mx-auto px-4 pb-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {currentPlans.map((plan) => (
              <Card
                key={plan.name}
                className={`relative flex flex-col transition-all duration-300 hover:scale-[1.02] ${
                  plan.highlighted
                    ? "border-primary shadow-[0_0_30px_-5px_hsl(var(--primary)/0.3)] scale-[1.02]"
                    : "border-border"
                }`}
              >
                {plan.highlighted && plan.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-primary text-primary-foreground px-4 py-1 text-xs font-semibold shadow-lg">
                      {plan.badge}
                    </Badge>
                  </div>
                )}
                <CardHeader className="text-center pb-2">
                  <CardTitle className="text-xl font-semibold text-foreground">{plan.name}</CardTitle>
                  <CardDescription className="text-muted-foreground text-sm">{plan.description}</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col flex-1 pt-2">
                  <div className="text-center mb-6">
                    <span className="text-5xl font-bold text-foreground">
                      {plan.price === 0 ? "Free" : `₹${plan.price}`}
                    </span>
                    {plan.price > 0 && (
                      <span className="text-muted-foreground text-sm">/{isAnnual ? "mo (billed yearly)" : "month"}</span>
                    )}
                  </div>

                  <ul className="space-y-3 mb-8 flex-1">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                        <Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    variant={plan.ctaVariant}
                    className={`w-full font-semibold ${
                      plan.highlighted ? "shadow-[0_0_20px_-5px_hsl(var(--primary)/0.4)]" : ""
                    }`}
                    onClick={() => handleCTA(plan.name)}
                  >
                    {plan.cta}
                    <ArrowRight className="h-4 w-4 ml-1" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Feature Comparison */}
        <section className="max-w-5xl mx-auto px-4 pb-16">
          <h2 className="text-2xl font-bold text-foreground text-center mb-8">Compare All Features</h2>
          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="border-border">
                  <TableHead className="text-muted-foreground font-semibold">Feature</TableHead>
                  <TableHead className="text-center text-muted-foreground font-semibold">Hobby</TableHead>
                  <TableHead className="text-center text-primary font-semibold">Pro</TableHead>
                  <TableHead className="text-center text-muted-foreground font-semibold">Business</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {comparisonFeatures.map((row) => (
                  <TableRow key={row.feature} className="border-border">
                    <TableCell className="text-foreground text-sm font-medium">{row.feature}</TableCell>
                    {(["hobby", "pro", "business"] as const).map((tier) => (
                      <TableCell key={tier} className="text-center">
                        {typeof row[tier] === "boolean" ? (
                          row[tier] ? (
                            <Check className="h-4 w-4 text-primary mx-auto" />
                          ) : (
                            <Minus className="h-4 w-4 text-muted-foreground/40 mx-auto" />
                          )
                        ) : (
                          <span className="text-sm text-muted-foreground">{row[tier]}</span>
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </section>

        {/* Trust / Social Proof */}
        <section className="max-w-5xl mx-auto px-4 pb-16">
          <h2 className="text-2xl font-bold text-foreground text-center mb-2">Loved by Creators & Teams</h2>
          <p className="text-muted-foreground text-center mb-8">See what our users have to say</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <Card key={t.name} className="transition-all duration-300 hover:border-primary/30">
                <CardContent className="pt-6">
                  <div className="flex gap-1 mb-3">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground mb-4 italic">"{t.quote}"</p>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Trust Icons */}
        <section className="max-w-4xl mx-auto px-4 pb-16">
          <div className="flex flex-wrap justify-center gap-8 text-muted-foreground">
            <div className="flex items-center gap-2 text-sm"><Shield className="h-5 w-5 text-primary" /> 256-bit SSL Encryption</div>
            <div className="flex items-center gap-2 text-sm"><Zap className="h-5 w-5 text-primary" /> 99.9% Uptime</div>
            <div className="flex items-center gap-2 text-sm"><Users className="h-5 w-5 text-primary" /> 10,000+ Users</div>
          </div>
        </section>

        {/* FAQ */}
        <section className="max-w-3xl mx-auto px-4 pb-16">
          <h2 className="text-2xl font-bold text-foreground text-center mb-8">Frequently Asked Questions</h2>
          <Accordion type="single" collapsible className="space-y-2">
            {faqs.map((faq, i) => (
              <AccordionItem key={i} value={`faq-${i}`} className="border border-border rounded-lg px-4">
                <AccordionTrigger className="text-foreground text-sm font-medium hover:no-underline">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-sm">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        {/* Final CTA */}
        <section className="max-w-4xl mx-auto px-4 pb-20">
          <Card className="text-center py-12 px-6 bg-gradient-to-br from-primary/10 to-secondary/10 border-primary/20">
            <h2 className="text-3xl font-bold text-foreground mb-3">Ready to Get Started?</h2>
            <p className="text-muted-foreground mb-6 max-w-lg mx-auto">
              Join thousands of users who trust our tools every day. Start free — no credit card required.
            </p>
            <Button size="lg" onClick={() => navigate("/auth")} className="font-semibold px-8 shadow-[0_0_20px_-5px_hsl(var(--primary)/0.4)]">
              Start for Free <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </Card>
        </section>
      </div>
    </>
  );
};

export default Pricing;
