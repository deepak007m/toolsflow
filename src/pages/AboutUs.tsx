import { Helmet } from "react-helmet";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wrench, Zap, Shield, Heart } from "lucide-react";

const AboutUs = () => {
  return (
    <>
      <Helmet>
        <title>About Us | All-in-One Tools Website</title>
        <meta name="description" content="Learn about All-in-One Tools Website - your free online toolkit for image processing, text tools, QR codes, and more. Discover our mission and features." />
      </Helmet>

      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">About All-in-One Tools</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Your comprehensive collection of free online tools designed to make your digital tasks easier and faster.
          </p>
        </div>

        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Our Mission</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>
              All-in-One Tools Website was created with a simple mission: to provide everyone with access to powerful, easy-to-use tools without any cost or complexity. We believe that essential digital tools should be accessible to everyone, whether you're a student, professional, or just someone looking to get things done quickly.
            </p>
            <p>
              Our platform offers a comprehensive suite of tools ranging from image processing to text manipulation, all designed with user experience and privacy in mind.
            </p>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 gap-6">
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
              <p>
                From image compression and resizing to PDF conversion and QR code generation, we provide all the essential tools you need in one convenient location.
              </p>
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
              <p>
                Most of our tools process files directly in your browser, ensuring fast performance and instant results without waiting for server uploads.
              </p>
            </CardContent>
          </Card>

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
              <p>
                Your privacy matters. We process most files locally in your browser, and we never store your personal files on our servers.
              </p>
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
              <p>
                All our tools are completely free to use with no hidden charges, subscriptions, or premium features. We believe in keeping things simple and accessible.
              </p>
            </CardContent>
          </Card>
        </div>

        <Card className="card-hover">
          <CardHeader>
            <CardTitle>What We Offer</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>Our platform includes a wide range of tools categorized into different areas:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li><strong>Image Tools:</strong> Compress, resize, convert (JPG to PDF, PDF to JPG), and remove backgrounds from images</li>
              <li><strong>Text Tools:</strong> Word counter and text-to-speech converter</li>
              <li><strong>Utility Tools:</strong> QR code generator, URL shortener, password generator, and color picker</li>
            </ul>
            <p>
              We continuously work on improving existing tools and adding new ones based on user feedback and demand.
            </p>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Our Commitment</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>
              We are committed to maintaining a high-quality, user-friendly platform that respects your privacy and provides real value. We regularly update our tools to ensure they remain fast, reliable, and secure.
            </p>
            <p>
              Thank you for choosing All-in-One Tools Website. We hope our tools make your digital life easier!
            </p>
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default AboutUs;
