import { Link } from "react-router-dom";
import { SeoLandingPage } from "@/components/SeoLandingPage";
import { seoPages } from "@/data/seoPages";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const page = seoPages["compress-image-to-20kb"];

const CompressImageTo20KB = () => (
  <SeoLandingPage page={page}>
    <div className="text-center space-y-4 py-6">
      <p className="text-muted-foreground">Use our Image Compressor to reduce your image to 20KB or less. Set the quality slider to 10–30% for best results.</p>
      <Button asChild size="lg">
        <Link to="/image-compressor">
          Open Image Compressor <ArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </Button>
    </div>
  </SeoLandingPage>
);

export default CompressImageTo20KB;
