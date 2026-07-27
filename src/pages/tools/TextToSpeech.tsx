import { useState, useEffect } from "react";
import { Helmet } from "react-helmet";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Play, Pause, Square, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import { ToolPageSections } from "@/components/ToolPageSections";
import { toolsContent } from "@/data/toolsData";
import { ProcessingOverlay } from "@/components/ProcessingOverlay";

const content = toolsContent["text-to-speech"];
const textInputSchema = z.string().min(1, 'Text cannot be empty').max(5000, 'Text must be less than 5000 characters').trim();

const cleanText = (text: string, ignoreSymbols: boolean): string => {
  if (!ignoreSymbols) return text;
  return text.replace(/[^\w\s.,!?'"()]/g, ' ').replace(/\s+/g, ' ').trim();
};

const TextToSpeech = () => {
  const [text, setText] = useState("");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<string>("");
  const [rate, setRate] = useState([1]);
  const [pitch, setPitch] = useState([1]);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [ignoreSymbols, setIgnoreSymbols] = useState(false);
  const [selectedLang, setSelectedLang] = useState("all");

  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);
      if (availableVoices.length > 0 && !selectedVoice) setSelectedVoice(availableVoices[0].name);
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }, []);

  const languages = Array.from(new Set(voices.map(v => v.lang.split("-")[0]))).sort();
  const filteredVoices = selectedLang === "all" ? voices : voices.filter(v => v.lang.startsWith(selectedLang));

  const speak = () => {
    const validation = textInputSchema.safeParse(text);
    if (!validation.success) { toast.error(validation.error.errors[0].message); return; }
    if (paused) { window.speechSynthesis.resume(); setPaused(false); setSpeaking(true); return; }
    setPreparing(true);
    window.speechSynthesis.cancel();
    const processedText = cleanText(text, ignoreSymbols);
    const utterance = new SpeechSynthesisUtterance(processedText);
    const voice = voices.find((v) => v.name === selectedVoice);
    if (voice) utterance.voice = voice;
    utterance.rate = rate[0]; utterance.pitch = pitch[0];
    utterance.onstart = () => { setSpeaking(true); setPaused(false); setPreparing(false); };
    utterance.onend = () => { setSpeaking(false); setPaused(false); setPreparing(false); };
    utterance.onerror = () => { toast.error("Speech synthesis failed"); setSpeaking(false); setPaused(false); setPreparing(false); };
    window.speechSynthesis.speak(utterance);
    toast.success("Generating audio...");
  };

  const pause = () => { window.speechSynthesis.pause(); setPaused(true); setSpeaking(false); };
  const stop = () => { window.speechSynthesis.cancel(); setSpeaking(false); setPaused(false); setPreparing(false); };

  return (
    <>
      <Helmet>
        <title>{content.title}</title>
        <meta name="description" content={content.metaDescription} />
      </Helmet>

      <ProcessingOverlay isProcessing={preparing} message="Generating audio" subMessage="Preparing your speech output" />


      <div className="max-w-3xl mx-auto space-y-6 animate-in">
        <div>
          <h1 className="text-3xl font-bold mb-2">{content.name}</h1>
          <p className="text-muted-foreground">{content.shortDescription}</p>
        </div>
        <AdPlaceholder slot="header" />

        <Card>
          <CardHeader><CardTitle>Enter Text</CardTitle><CardDescription>Type or paste the text you want to hear</CardDescription></CardHeader>
          <CardContent className="space-y-3">
            <Textarea placeholder="Enter text here..." className="min-h-[200px] resize-y" value={text} onChange={(e) => setText(e.target.value)} />
            <div className="flex items-center space-x-2">
              <Checkbox id="ignoreSymbols" checked={ignoreSymbols} onCheckedChange={(c) => setIgnoreSymbols(c as boolean)} />
              <Label htmlFor="ignoreSymbols" className="cursor-pointer text-sm">Ignore special symbols (-, /, @, etc.)</Label>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Voice Settings</CardTitle></CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Language Filter</Label>
                <Select value={selectedLang} onValueChange={setSelectedLang}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Languages</SelectItem>
                    {languages.map(l => <SelectItem key={l} value={l}>{l.toUpperCase()}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Voice</Label>
                <Select value={selectedVoice} onValueChange={setSelectedVoice}>
                  <SelectTrigger><SelectValue placeholder="Select a voice" /></SelectTrigger>
                  <SelectContent>{filteredVoices.map((voice) => (<SelectItem key={voice.name} value={voice.name}>{voice.name} ({voice.lang})</SelectItem>))}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2"><div className="flex justify-between"><Label>Speed: {rate[0].toFixed(1)}x</Label></div><Slider value={rate} onValueChange={setRate} min={0.5} max={2} step={0.1} className="w-full" /></div>
            <div className="space-y-2"><div className="flex justify-between"><Label>Pitch: {pitch[0].toFixed(1)}</Label></div><Slider value={pitch} onValueChange={setPitch} min={0.5} max={2} step={0.1} className="w-full" /></div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex gap-2 justify-center">
              {!speaking && !paused && (
                <Button onClick={speak} size="lg" className="flex-1" disabled={preparing}>
                  {preparing ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Play className="h-4 w-4 mr-2" />}
                  {preparing ? "Generating audio..." : "Speak"}
                </Button>
              )}
              {speaking && (<Button onClick={pause} size="lg" variant="secondary" className="flex-1"><Pause className="h-4 w-4 mr-2" />Pause</Button>)}
              {paused && (<Button onClick={speak} size="lg" className="flex-1"><Play className="h-4 w-4 mr-2" />Resume</Button>)}
              {(speaking || paused) && (<Button onClick={stop} size="lg" variant="destructive" className="flex-1"><Square className="h-4 w-4 mr-2" />Stop</Button>)}
            </div>
            {speaking && (
              <div className="mt-4 flex items-center justify-center gap-2 text-sm text-primary animate-fade-in">
                <span className="flex gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: "300ms" }} />
                </span>
                <span>Playing audio...</span>
              </div>
            )}
          </CardContent>
        </Card>

        <ToolPageSections content={content} />
      </div>
    </>
  );
};

export default TextToSpeech;
