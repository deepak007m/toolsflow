import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Heart } from "lucide-react";
import { Link } from "react-router-dom";

const POPUP_KEY = "tf_support_popup_last";
const POPUP_INTERVAL_MS = 24 * 60 * 60 * 1000; // show at most once per day

export const useSupportPopup = () => {
  const [open, setOpen] = useState(false);

  const triggerPopup = () => {
    const last = localStorage.getItem(POPUP_KEY);
    if (last && Date.now() - parseInt(last, 10) < POPUP_INTERVAL_MS) return;
    localStorage.setItem(POPUP_KEY, Date.now().toString());
    setOpen(true);
  };

  return { open, setOpen, triggerPopup };
};

interface SupportPopupProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const SupportPopup = ({ open, onOpenChange }: SupportPopupProps) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="sm:max-w-md text-center">
      <DialogHeader>
        <DialogTitle className="flex items-center justify-center gap-2 text-xl">
          <Heart className="h-5 w-5 text-primary" fill="currentColor" />
          Support ToolsFlow
        </DialogTitle>
        <DialogDescription className="text-sm leading-relaxed pt-2">
          We provide these tools for free, but we pay for AI APIs and hosting.
          If you find them useful, please consider supporting us so we can keep everything free.
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
        <Button asChild>
          <Link to="/support-us" onClick={() => onOpenChange(false)}>
            <Heart className="h-4 w-4 mr-2" />
            Support Us
          </Link>
        </Button>
        <Button variant="outline" onClick={() => onOpenChange(false)}>
          Maybe Later
        </Button>
      </div>
    </DialogContent>
  </Dialog>
);
