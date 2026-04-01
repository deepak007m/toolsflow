import { Helmet } from "react-helmet";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wrench, Zap, Shield, Heart } from "lucide-react";

const AboutUs = () => {
  return (
    <>
      <Helmet>
        <title>About Us | ToolsFlow</title>
        <meta name="description" content="Learn about ToolsFlow — a privacy-first suite of free browser-based tools for image processing, PDF conversion, and more." />
      </Helmet>

      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">About ToolsFlow</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Privacy-first, browser-based tools — free for everyone.
          </p>
        </div>

        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Our Story</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>
              ToolsFlow was born out of a simple frustration: every time we needed to compress an image, convert a file, or generate a QR code, we were forced to upload sensitive files to unknown servers, sit through intrusive ads, or pay for basic features that should be free. We knew there had to be a better way — tools that respect your privacy and just work, right in your browser.
            </p>
            <p>
              That's why we built ToolsFlow as a completely browser-based platform. Every tool processes your files locally on your device. Nothing is uploaded to our servers, nothing is stored, and nothing is shared. Whether you're resizing a passport photo, compressing an image for a government form, or converting a PDF, your data never leaves your machine.
            </p>
            <p>
              Today, ToolsFlow serves thousands of users who trust us for fast, private, and reliable tools. We're committed to keeping every tool 100% free with no hidden fees, no signups, and no compromises on privacy. Our mission is simple: give people the digital tools they need without asking for anything in return.
            </p>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="card-hover">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Shield className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Privacy First</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="text-muted-foreground">
              <p>All files are processed locally in your browser. ToolsFlow never uploads, stores, or accesses your data.</p>
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Zap className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Lightning Fast</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="text-muted-foreground">
              <p>No server uploads means instant results. Process files in seconds, not minutes.</p>
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Wrench className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Comprehensive Toolkit</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="text-muted-foreground">
              <p>Image compression, PDF conversion, QR codes, background removal, and more — all in one place.</p>
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Heart className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>100% Free</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="text-muted-foreground">
              <p>No signups, no subscriptions, no hidden charges. Every ToolsFlow feature is completely free.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default AboutUs;
