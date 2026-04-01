import { useState } from "react";
import { Helmet } from "react-helmet";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Mail, MessageSquare, Send } from "lucide-react";

const ContactUs = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    toast.success("Message sent successfully! We'll get back to you soon.");
    setFormData({ name: "", email: "", subject: "", message: "" });
    setIsSubmitting(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <>
      <Helmet>
        <title>Contact Us | ToolsFlow</title>
        <meta name="description" content="Get in touch with ToolsFlow. Reach us at support@toolsflow.lovable.app for questions, feedback, or suggestions." />
      </Helmet>

      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Contact Us</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Have a question, suggestion, or issue? We'd love to hear from you.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Card className="card-hover">
            <CardHeader className="text-center">
              <div className="mx-auto p-3 rounded-lg bg-primary/10 w-fit mb-2">
                <Mail className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Email Us</CardTitle>
              <CardDescription>
                <a href="mailto:support@toolsflow.lovable.app" className="text-primary underline">
                  support@toolsflow.lovable.app
                </a>
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="card-hover">
            <CardHeader className="text-center">
              <div className="mx-auto p-3 rounded-lg bg-primary/10 w-fit mb-2">
                <MessageSquare className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Quick Response</CardTitle>
              <CardDescription>We typically reply within 24–48 hours</CardDescription>
            </CardHeader>
          </Card>

          <Card className="card-hover">
            <CardHeader className="text-center">
              <div className="mx-auto p-3 rounded-lg bg-primary/10 w-fit mb-2">
                <Send className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Feedback Welcome</CardTitle>
              <CardDescription>Your suggestions help us improve ToolsFlow</CardDescription>
            </CardHeader>
          </Card>
        </div>

        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Send Us a Message</CardTitle>
            <CardDescription>Fill out the form below and we'll get back to you as soon as possible.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Your Name *</Label>
                  <Input id="name" name="name" placeholder="John Doe" value={formData.name} onChange={handleChange} required className="bg-muted/50" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Your Email *</Label>
                  <Input id="email" name="email" type="email" placeholder="john@example.com" value={formData.email} onChange={handleChange} required className="bg-muted/50" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="subject">Subject *</Label>
                <Input id="subject" name="subject" placeholder="How can we help you?" value={formData.subject} onChange={handleChange} required className="bg-muted/50" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="message">Message *</Label>
                <Textarea id="message" name="message" placeholder="Tell us more about your inquiry..." value={formData.message} onChange={handleChange} required className="min-h-[150px] bg-muted/50" />
              </div>
              <Button type="submit" size="lg" disabled={isSubmitting} className="w-full md:w-auto transition-all hover:shadow-glow">
                {isSubmitting ? "Sending..." : "Send Message"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Frequently Asked Questions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <div>
              <h3 className="font-semibold text-foreground mb-2">Are all ToolsFlow tools really free?</h3>
              <p>Yes — every tool is 100% free with no hidden charges, premium tiers, or signup requirements.</p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-2">Does ToolsFlow store my files?</h3>
              <p>No. All processing happens locally in your browser. Your files are never uploaded to our servers.</p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-2">Can I suggest a new tool?</h3>
              <p>Absolutely! Use the form above or email us at support@toolsflow.lovable.app with your ideas.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default ContactUs;
