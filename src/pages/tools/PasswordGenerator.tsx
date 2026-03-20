import { useState } from "react";
import { Helmet } from "react-helmet";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Copy, RefreshCw, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import { ToolPageSections } from "@/components/ToolPageSections";
import { toolsContent } from "@/data/toolsData";

const content = toolsContent["password-generator"];

const PasswordGenerator = () => {
  const [password, setPassword] = useState("");
  const [length, setLength] = useState([16]);
  const [justGenerated, setJustGenerated] = useState(false);
  const [justCopied, setJustCopied] = useState(false);
  const [options, setOptions] = useState({
    uppercase: true, lowercase: true, numbers: true, symbols: true,
  });

  const generatePassword = () => {
    let chars = "";
    if (options.uppercase) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    if (options.lowercase) chars += "abcdefghijklmnopqrstuvwxyz";
    if (options.numbers) chars += "0123456789";
    if (options.symbols) chars += "!@#$%^&*()_+-=[]{}|;:,.<>?";
    if (chars === "") { toast.error("Please select at least one character type"); return; }
    const randomValues = new Uint32Array(length[0]);
    crypto.getRandomValues(randomValues);
    let newPassword = "";
    for (let i = 0; i < length[0]; i++) newPassword += chars.charAt(randomValues[i] % chars.length);
    setPassword(newPassword);
    setJustGenerated(true);
    setTimeout(() => setJustGenerated(false), 600);
    toast.success("Password generated!");
  };

  const copyToClipboard = () => {
    if (password) {
      navigator.clipboard.writeText(password);
      setJustCopied(true);
      setTimeout(() => setJustCopied(false), 1500);
      toast.success("Password copied to clipboard!");
    }
  };

  return (
    <>
      <Helmet>
        <title>{content.title}</title>
        <meta name="description" content={content.metaDescription} />
      </Helmet>

      <div className="max-w-2xl mx-auto space-y-6 animate-in">
        <div>
          <h1 className="text-3xl font-bold mb-2">{content.name}</h1>
          <p className="text-muted-foreground">{content.shortDescription}</p>
        </div>

        <AdPlaceholder slot="header" />

        <Card>
          <CardHeader><CardTitle>Generated Password</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input value={password} readOnly placeholder="Click generate to create a password" className={`font-mono text-lg transition-all ${justGenerated ? "ring-2 ring-primary" : ""}`} />
              <Button variant="outline" size="icon" onClick={copyToClipboard} disabled={!password}>
                {justCopied ? <CheckCircle className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
            <Button onClick={generatePassword} className="w-full" size="lg">
              <RefreshCw className={`h-4 w-4 mr-2 ${justGenerated ? "animate-spin" : ""}`} />
              Generate Password
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Options</CardTitle><CardDescription>Customize your password</CardDescription></CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between"><Label>Password Length: {length[0]}</Label></div>
              <Slider value={length} onValueChange={setLength} min={8} max={64} step={1} className="w-full" />
            </div>
            <div className="space-y-3">
              {[
                { id: "uppercase", label: "Uppercase Letters (A-Z)", key: "uppercase" as const },
                { id: "lowercase", label: "Lowercase Letters (a-z)", key: "lowercase" as const },
                { id: "numbers", label: "Numbers (0-9)", key: "numbers" as const },
                { id: "symbols", label: "Symbols (!@#$%^&*)", key: "symbols" as const },
              ].map((opt) => (
                <div key={opt.id} className="flex items-center space-x-2">
                  <Checkbox id={opt.id} checked={options[opt.key]} onCheckedChange={(checked) => setOptions({ ...options, [opt.key]: checked as boolean })} />
                  <Label htmlFor={opt.id} className="cursor-pointer">{opt.label}</Label>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <ToolPageSections content={content} />
      </div>
    </>
  );
};

export default PasswordGenerator;
