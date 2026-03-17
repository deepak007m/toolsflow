import { Link } from "react-router-dom";
import { SeoLandingPage } from "@/components/SeoLandingPage";
import { seoPages } from "@/data/seoPages";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const page = seoPages["convert-jpg-to-pdf-under-100kb"];

const ConvertJpgToPdfUnder100KB = () => (
  <SeoLandingPage page={page}>
    <div className="text-center space-y-4 py-6">
      <p className="text-muted-foreground">Use our JPG to PDF converter to create compact PDF files. Compress your image first for PDFs under 100KB.</p>
      <Button asChild size="lg">
        <Link to="/jpg-to-pdf">
          Open JPG to PDF Converter <ArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </Button>
    </div>
  </SeoLandingPage>
);

export default ConvertJpgToPdfUnder100KB;
