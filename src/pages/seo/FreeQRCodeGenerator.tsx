import { Link } from "react-router-dom";
import { SeoLandingPage } from "@/components/SeoLandingPage";
import { seoPages } from "@/data/seoPages";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const page = seoPages["free-qr-code-generator"];

const FreeQRCodeGenerator = () => (
  <SeoLandingPage page={page}>
    <div className="text-center space-y-4 py-6">
      <p className="text-muted-foreground">Create QR codes for URLs, text, and more. Download as high-quality PNG — completely free.</p>
      <Button asChild size="lg">
        <Link to="/qr-generator">
          Open QR Code Generator <ArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </Button>
    </div>
  </SeoLandingPage>
);

export default FreeQRCodeGenerator;
