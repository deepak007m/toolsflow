import { Link } from "react-router-dom";
import { SeoLandingPage } from "@/components/SeoLandingPage";
import { seoPages } from "@/data/seoPages";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const page = seoPages["reduce-image-size-without-losing-quality"];

const ReduceImageSizeWithoutLosingQuality = () => (
  <SeoLandingPage page={page}>
    <div className="text-center space-y-4 py-6">
      <p className="text-muted-foreground">Smart compression that reduces file size by 30–70% while keeping images looking sharp. Set quality to 75–85% for best results.</p>
      <Button asChild size="lg">
        <Link to="/image-compressor">
          Open Image Compressor <ArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </Button>
    </div>
  </SeoLandingPage>
);

export default ReduceImageSizeWithoutLosingQuality;
