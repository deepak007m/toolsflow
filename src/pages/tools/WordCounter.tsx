import { useState } from "react";
import { Helmet } from "react-helmet";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const WordCounter = () => {
  const [text, setText] = useState("");

  const wordCount = text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
  const charCount = text.length;
  const charNoSpaces = text.replace(/\s/g, "").length;
  const sentenceCount = text.split(/[.!?]+/).filter(s => s.trim().length > 0).length;
  const paragraphCount = text.split(/\n\n+/).filter(p => p.trim().length > 0).length;

  return (
    <>
      <Helmet>
        <title>Word Counter - Free Online Text Analysis Tool | All-in-One Tools Website</title>
        <meta name="description" content="Free online word counter tool. Count words, characters, sentences, and paragraphs instantly. Perfect for writers, students, and content creators." />
      </Helmet>

      <div className="max-w-4xl mx-auto space-y-6 animate-in">
        <div>
          <h1 className="text-3xl font-bold mb-2">Word Counter</h1>
          <p className="text-muted-foreground">Count words, characters, sentences, and paragraphs in real-time</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-2xl font-bold text-primary">{wordCount}</CardTitle>
              <CardDescription>Words</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-2xl font-bold text-primary">{charCount}</CardTitle>
              <CardDescription>Characters</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-2xl font-bold text-primary">{charNoSpaces}</CardTitle>
              <CardDescription>No Spaces</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-2xl font-bold text-primary">{sentenceCount}</CardTitle>
              <CardDescription>Sentences</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-2xl font-bold text-primary">{paragraphCount}</CardTitle>
              <CardDescription>Paragraphs</CardDescription>
            </CardHeader>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Enter Your Text</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder="Type or paste your text here..."
              className="min-h-[300px] resize-y"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </CardContent>
        </Card>

        {/* Ad Placement */}
        <AdPlaceholder slot="content" />

        {/* SEO Content Section */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle>About Word Counter</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>
              Our free word counter tool helps writers, students, and content creators track word count, character 
              count, sentences, and paragraphs in real-time. Perfect for essays, articles, social media posts, and 
              meeting word count requirements.
            </p>
            <p>
              Simply type or paste your text into the box above, and watch as the counts update instantly. 
              No login required, completely free, and works entirely in your browser.
            </p>
          </CardContent>
        </Card>

        {/* FAQ Section */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Frequently Asked Questions</CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1">
                <AccordionTrigger>How accurate is the word count?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Our word counter is highly accurate and follows standard word counting rules. It counts words 
                  separated by spaces and ignores extra whitespace. The counts update instantly as you type.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2">
                <AccordionTrigger>What's the difference between characters and characters without spaces?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  "Characters" counts every character including spaces, punctuation, and line breaks. "No Spaces" 
                  counts only letters, numbers, and punctuation without counting spaces. Different platforms have 
                  different requirements, so we show both.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-3">
                <AccordionTrigger>How are sentences counted?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Sentences are counted by detecting periods, exclamation marks, and question marks followed by a 
                  space or end of text. Empty sentences are not counted.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-4">
                <AccordionTrigger>Is my text saved or stored?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  No, your text is never saved or stored anywhere. All counting happens entirely in your browser, 
                  and your content remains completely private and secure.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </CardContent>
        </Card>

        {/* Ad Placement */}
        <AdPlaceholder slot="footer" />
      </div>
    </>
  );
};

export default WordCounter;
