import { useState } from "react";
import { Helmet } from "react-helmet";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Copy, Sparkles, Hash, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import { ToolPageSections } from "@/components/ToolPageSections";
import { toolsContent } from "@/data/toolsData";
import { ProcessingOverlay } from "@/components/ProcessingOverlay";

const content = toolsContent["caption-generator"];

const CAPTION_TEMPLATES: Record<string, Record<string, string[]>> = {
  professional: {
    captions: [
      "Elevating standards in {topic}. Excellence isn't optional — it's the foundation. 💼",
      "In the world of {topic}, consistency breeds success. Here's what we've learned along the way. 📈",
      "Mastering {topic} requires dedication, strategy, and the courage to innovate. Let's grow together. 🚀",
    ],
    hashtags: ["#{topic}", "#Professional", "#Growth", "#Success", "#Innovation", "#Business", "#Mindset", "#Leadership", "#Motivation", "#Goals"],
  },
  funny: {
    captions: [
      "If {topic} was easy, everyone would be doing it. Oh wait, everyone IS doing it 😂",
      "Me pretending I know everything about {topic} while Googling furiously 🤣",
      "Plot twist: {topic} is actually just controlled chaos with a filter on it 😅",
    ],
    hashtags: ["#{topic}", "#Funny", "#Relatable", "#Memes", "#LOL", "#Humor", "#Comedy", "#Viral", "#TooReal", "#Mood"],
  },
  motivational: {
    captions: [
      "Every expert in {topic} was once a beginner. Your journey starts with a single step. 🔥",
      "Don't wait for the perfect moment in {topic}. Take the moment and make it perfect. ✨",
      "Success in {topic} doesn't come from what you do occasionally. It comes from what you do consistently. 💪",
    ],
    hashtags: ["#{topic}", "#Motivation", "#Hustle", "#DreamBig", "#NeverGiveUp", "#Inspire", "#Grind", "#BelieveInYourself", "#Success", "#Mindset"],
  },
};

const CaptionGenerator = () => {
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState("professional");
  const [caption, setCaption] = useState("");
  const [hashtags, setHashtags] = useState("");
  const [loading, setLoading] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const generate = () => {
    if (!topic.trim()) { toast.error("Please enter a topic or keyword"); return; }
    setLoading(true); setShowComplete(false);
    
    setTimeout(() => {
      const template = CAPTION_TEMPLATES[tone];
      const randomCaption = template.captions[Math.floor(Math.random() * template.captions.length)];
      const topicClean = topic.trim().replace(/\s+/g, "");
      const generatedCaption = randomCaption.replace(/\{topic\}/g, topic.trim());
      const generatedHashtags = template.hashtags
        .map(h => h.replace(/\{topic\}/g, topicClean))
        .join(" ");
      setCaption(generatedCaption);
      setHashtags(generatedHashtags);
      setLoading(false);
      setShowComplete(true);
      setTimeout(() => setShowComplete(false), 1500);
      toast.success("Caption & hashtags generated!");
    }, 800);
  };

  const copyText = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1500);
    toast.success("Copied to clipboard!");
  };

  return (
    <>
      <Helmet>
        <title>{content.title}</title>
        <meta name="description" content={content.metaDescription} />
      </Helmet>
      <ProcessingOverlay isProcessing={loading} message="Generating caption..." isComplete={showComplete} />
      <div className="max-w-3xl mx-auto space-y-6 animate-in">
        <div>
          <h1 className="text-3xl font-bold mb-2">{content.name}</h1>
          <p className="text-muted-foreground">{content.shortDescription}</p>
        </div>
        <AdPlaceholder slot="header" />

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-primary" />Generate Caption</CardTitle>
            <CardDescription>Enter a topic and choose a tone</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Topic / Keyword</Label>
              <Input placeholder="e.g. fitness, photography, startup" value={topic} onChange={(e) => setTopic(e.target.value)} onKeyPress={(e) => e.key === "Enter" && generate()} />
            </div>
            <div className="space-y-2">
              <Label>Tone</Label>
              <Select value={tone} onValueChange={setTone}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="professional">Professional 💼</SelectItem>
                  <SelectItem value="funny">Funny 😂</SelectItem>
                  <SelectItem value="motivational">Motivational 🔥</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={generate} className="w-full" size="lg" disabled={loading}>
              <Sparkles className="h-4 w-4 mr-2" />Generate Caption & Hashtags
            </Button>
          </CardContent>
        </Card>

        {caption && !loading && (
          <>
            <Card className="animate-fade-in">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-primary" />Caption</CardTitle>
                  <Button variant="ghost" size="sm" onClick={() => copyText(caption, "caption")}>
                    {copiedField === "caption" ? <CheckCircle className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea value={caption} readOnly className="min-h-[100px] resize-none text-base" />
              </CardContent>
            </Card>

            <Card className="animate-fade-in">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2"><Hash className="h-5 w-5 text-primary" />Hashtags</CardTitle>
                  <Button variant="ghost" size="sm" onClick={() => copyText(hashtags, "hashtags")}>
                    {copiedField === "hashtags" ? <CheckCircle className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea value={hashtags} readOnly className="min-h-[80px] resize-none text-sm" />
              </CardContent>
            </Card>

            <Card className="animate-fade-in">
              <CardContent className="pt-6">
                <Button onClick={() => copyText(`${caption}\n\n${hashtags}`, "all")} className="w-full" size="lg">
                  {copiedField === "all" ? <CheckCircle className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
                  Copy Caption + Hashtags
                </Button>
              </CardContent>
            </Card>
          </>
        )}

        <ToolPageSections content={content} />
      </div>
    </>
  );
};

export default CaptionGenerator;
