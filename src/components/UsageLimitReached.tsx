import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, Clock } from "lucide-react";
import { Link } from "react-router-dom";

interface UsageLimitReachedProps {
  toolName?: string;
}

export const UsageLimitReached = ({ toolName = "this tool" }: UsageLimitReachedProps) => (
  <Card className="border-destructive/30 bg-destructive/5 animate-in">
    <CardContent className="pt-6 text-center space-y-4">
      <p className="text-2xl">🚫</p>
      <div>
        <h3 className="font-semibold text-lg">Daily Limit Reached</h3>
        <p className="text-sm text-muted-foreground mt-1">
          You've used all 3 free attempts for {toolName} today.
        </p>
      </div>

      <div className="space-y-2 text-sm text-muted-foreground">
        <p className="flex items-center justify-center gap-2">
          <Clock className="h-4 w-4" />
          Come back tomorrow for more free usage
        </p>
        <p>OR</p>
        <p className="flex items-center justify-center gap-2">
          <Heart className="h-4 w-4 text-primary" />
          Support us to keep tools running
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
        <Button variant="outline" onClick={() => window.location.reload()}>
          Try Again Tomorrow
        </Button>
        <Button asChild>
          <Link to="/support-us">
            <Heart className="h-4 w-4 mr-2" />
            Support Us
          </Link>
        </Button>
      </div>
    </CardContent>
  </Card>
);
