import { useState } from "react";
import { Helmet } from "react-helmet";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Copy, RefreshCw } from "lucide-react";
import { toast } from "sonner";

const PasswordGenerator = () => {
  const [password, setPassword] = useState("");
  const [length, setLength] = useState([16]);
  const [options, setOptions] = useState({
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
  });

  const generatePassword = () => {
    let chars = "";
    if (options.uppercase) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    if (options.lowercase) chars += "abcdefghijklmnopqrstuvwxyz";
    if (options.numbers) chars += "0123456789";
    if (options.symbols) chars += "!@#$%^&*()_+-=[]{}|;:,.<>?";

    if (chars === "") {
      toast.error("Please select at least one character type");
      return;
    }

    // Use crypto.getRandomValues for cryptographically secure random numbers
    const randomValues = new Uint32Array(length[0]);
    crypto.getRandomValues(randomValues);
    
    let newPassword = "";
    for (let i = 0; i < length[0]; i++) {
      newPassword += chars.charAt(randomValues[i] % chars.length);
    }
    setPassword(newPassword);
    toast.success("Password generated!");
  };

  const copyToClipboard = () => {
    if (password) {
      navigator.clipboard.writeText(password);
      toast.success("Password copied to clipboard!");
    }
  };

  return (
    <>
      <Helmet>
        <title>Password Generator - Create Strong Secure Passwords | All-in-One Tools Website</title>
        <meta name="description" content="Generate secure, random passwords with customizable options. Include uppercase, lowercase, numbers, and symbols. Free password generator tool." />
      </Helmet>

      <div className="max-w-2xl mx-auto space-y-6 animate-in">
        <div>
          <h1 className="text-3xl font-bold mb-2">Password Generator</h1>
          <p className="text-muted-foreground">Create strong, secure, random passwords</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Generated Password</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={password}
                readOnly
                placeholder="Click generate to create a password"
                className="font-mono text-lg"
              />
              <Button variant="outline" size="icon" onClick={copyToClipboard} disabled={!password}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <Button onClick={generatePassword} className="w-full" size="lg">
              <RefreshCw className="h-4 w-4 mr-2" />
              Generate Password
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Options</CardTitle>
            <CardDescription>Customize your password</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>Password Length: {length[0]}</Label>
              </div>
              <Slider
                value={length}
                onValueChange={setLength}
                min={8}
                max={64}
                step={1}
                className="w-full"
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="uppercase"
                  checked={options.uppercase}
                  onCheckedChange={(checked) =>
                    setOptions({ ...options, uppercase: checked as boolean })
                  }
                />
                <Label htmlFor="uppercase" className="cursor-pointer">
                  Uppercase Letters (A-Z)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="lowercase"
                  checked={options.lowercase}
                  onCheckedChange={(checked) =>
                    setOptions({ ...options, lowercase: checked as boolean })
                  }
                />
                <Label htmlFor="lowercase" className="cursor-pointer">
                  Lowercase Letters (a-z)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="numbers"
                  checked={options.numbers}
                  onCheckedChange={(checked) =>
                    setOptions({ ...options, numbers: checked as boolean })
                  }
                />
                <Label htmlFor="numbers" className="cursor-pointer">
                  Numbers (0-9)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="symbols"
                  checked={options.symbols}
                  onCheckedChange={(checked) =>
                    setOptions({ ...options, symbols: checked as boolean })
                  }
                />
                <Label htmlFor="symbols" className="cursor-pointer">
                  Symbols (!@#$%^&*)
                </Label>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default PasswordGenerator;
