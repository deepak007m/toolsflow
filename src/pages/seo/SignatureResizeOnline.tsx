import { Link } from "react-router-dom";
import { SeoLandingPage } from "@/components/SeoLandingPage";
import { seoPages } from "@/data/seoPages";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const page = seoPages["signature-resize-online"];

const SignatureResizeOnline = () => (
  <SeoLandingPage page={page}>
    <div className="text-center space-y-4 py-6">
      <p className="text-muted-foreground">Use our Image Resizer to resize your signature to exact dimensions required by online forms and portals.</p>
      <Button asChild size="lg">
        <Link to="/image-resizer">
          Open Image Resizer <ArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </Button>
    </div>
  </SeoLandingPage>
);

export default SignatureResizeOnline;
