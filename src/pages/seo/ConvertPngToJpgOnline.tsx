import { Link } from "react-router-dom";
import { SeoLandingPage } from "@/components/SeoLandingPage";
import { seoPages } from "@/data/seoPages";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const page = seoPages["convert-png-to-jpg-online"];

const ConvertPngToJpgOnline = () => (
  <SeoLandingPage page={page}>
    <div className="text-center space-y-4 py-6">
      <p className="text-muted-foreground">Convert your PNG images to JPG format to reduce file size by up to 80%. Fast and free.</p>
      <Button asChild size="lg">
        <Link to="/image-compressor">
          Open Image Compressor <ArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </Button>
    </div>
  </SeoLandingPage>
);

export default ConvertPngToJpgOnline;
