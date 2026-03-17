import { Link } from "react-router-dom";
import { SeoLandingPage } from "@/components/SeoLandingPage";
import { seoPages } from "@/data/seoPages";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const page = seoPages["passport-size-photo-maker-india"];

const PassportSizePhotoMakerIndia = () => (
  <SeoLandingPage page={page}>
    <div className="text-center space-y-4 py-6">
      <p className="text-muted-foreground">Use our Image Resizer to create passport-size photos. Set dimensions to 413×531 pixels for standard Indian passport size.</p>
      <Button asChild size="lg">
        <Link to="/image-resizer">
          Open Image Resizer <ArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </Button>
    </div>
  </SeoLandingPage>
);

export default PassportSizePhotoMakerIndia;
