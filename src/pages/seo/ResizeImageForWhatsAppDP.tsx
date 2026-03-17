import { Link } from "react-router-dom";
import { SeoLandingPage } from "@/components/SeoLandingPage";
import { seoPages } from "@/data/seoPages";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const page = seoPages["resize-image-for-whatsapp-dp"];

const ResizeImageForWhatsAppDP = () => (
  <SeoLandingPage page={page}>
    <div className="text-center space-y-4 py-6">
      <p className="text-muted-foreground">Resize any photo to 500×500 pixels — the perfect size for a crisp WhatsApp profile picture.</p>
      <Button asChild size="lg">
        <Link to="/image-resizer">
          Open Image Resizer <ArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </Button>
    </div>
  </SeoLandingPage>
);

export default ResizeImageForWhatsAppDP;
