import { Link } from "react-router-dom";
import { SeoLandingPage } from "@/components/SeoLandingPage";
import { seoPages } from "@/data/seoPages";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const page = seoPages["image-compressor-for-online-forms"];

const ImageCompressorForOnlineForms = () => (
  <SeoLandingPage page={page}>
    <div className="text-center space-y-4 py-6">
      <p className="text-muted-foreground">Compress your photos and signatures to meet exact file size requirements for online forms and government portals.</p>
      <Button asChild size="lg">
        <Link to="/image-compressor">
          Open Image Compressor <ArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </Button>
    </div>
  </SeoLandingPage>
);

export default ImageCompressorForOnlineForms;
