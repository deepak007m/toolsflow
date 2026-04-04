import { Helmet } from "react-helmet";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, ArrowLeft, Smartphone } from "lucide-react";
import { Link } from "react-router-dom";

const SupportUs = () => {
  return (
    <>
      <Helmet>
        <title>Support ToolsFlow ❤️ – Help Keep Free Tools Running</title>
        <meta
          name="description"
          content="ToolsFlow provides free online tools for everyone. Some tools use AI APIs which cost money to run. Support us to keep tools free and improve features."
        />
      </Helmet>

      <div className="max-w-xl mx-auto space-y-8 animate-in py-4 text-center">
        <div className="space-y-3">
          <div className="inline-flex items-center justify-center rounded-full bg-primary/10 p-4">
            <Heart className="h-10 w-10 text-primary" fill="currentColor" />
          </div>
          <h1 className="text-3xl font-bold">Support ToolsFlow ❤️</h1>
          <p className="text-muted-foreground max-w-md mx-auto leading-relaxed">
            ToolsFlow provides free online tools for everyone. Some tools use AI
            APIs which cost money to run. If you find our tools helpful, consider
            supporting us ❤️
          </p>
        </div>

        <Card className="text-left">
          <CardContent className="pt-6 space-y-5">
            {/* QR placeholder */}
            <div className="flex flex-col items-center gap-3">
              <div className="w-48 h-48 rounded-xl border-2 border-dashed border-muted-foreground/30 flex items-center justify-center bg-muted/30">
                <span className="text-sm text-muted-foreground text-center px-4">
                  UPI QR Code
                  <br />
                  (Coming Soon)
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="font-semibold text-lg flex items-center gap-2">
                <Smartphone className="h-5 w-5 text-primary" />
                Pay via UPI
              </h2>
              <p className="text-sm text-muted-foreground">
                You can support us using any UPI app:
              </p>
              <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
                <li>Google Pay</li>
                <li>PhonePe</li>
                <li>Paytm</li>
                <li>Any other UPI app</li>
              </ul>
            </div>

            <p className="text-sm text-muted-foreground italic border-t pt-4">
              Every contribution helps us keep tools free and improve features.
              Thank you for your generosity! 🙏
            </p>
          </CardContent>
        </Card>

        <Button variant="outline" asChild size="lg">
          <Link to="/">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Tools
          </Link>
        </Button>
      </div>
    </>
  );
};

export default SupportUs;
