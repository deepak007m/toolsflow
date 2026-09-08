import {
  Type,
  CaseUpper,
  CaseLower,
  CaseSensitive,
  FlipHorizontal,
  ListOrdered,
  Shuffle,
  Repeat,
  Binary,
  Hash,
  Languages,
  BookOpenText,
  Dices,
  CreditCard,
  Network,
} from "lucide-react";
import type { UtilityToolDef } from "@/data/utilityToolTypes";
import {
  asciiToText,
  bionicReading,
  capitalizeWords,
  fakeCards,
  ipToBinary,
  krutidevToUnicode,
  numberToWords,
  randomObjects,
  randomizeList,
  repeatText,
  reverseList,
  reverseText,
  sentenceCase,
  sortList,
  dedupeList,
  textToAscii,
  textToBinary,
  binaryToText,
  titleCaseSmart,
  toLower,
  toUpper,
  unicodeToKrutidev,
} from "@/lib/utilityTransforms";

const characterStats = (s: string) => {
  const chars = Array.from(s);
  const words = s.trim() ? s.trim().split(/\s+/).length : 0;
  const sentences = (s.match(/[^.!?]+[.!?]+/g) || []).length;
  const lines = s ? s.split(/\r?\n/).length : 0;
  const letters = chars.filter((c) => /\p{L}/u.test(c)).length;
  const digits = chars.filter((c) => /\d/.test(c)).length;
  const spaces = chars.filter((c) => /\s/.test(c)).length;
  const punctuation = chars.length - letters - digits - spaces;
  const tweets = Math.ceil(chars.length / 280) || 0;
  const sms = Math.ceil(chars.length / 160) || 0;
  return [
    `Characters (with spaces): ${chars.length}`,
    `Characters (no spaces): ${chars.length - spaces}`,
    `Letters: ${letters}`,
    `Digits: ${digits}`,
    `Punctuation & symbols: ${punctuation}`,
    `Words: ${words}`,
    `Sentences: ${sentences}`,
    `Lines: ${lines}`,
    `Tweets needed (280 chars): ${tweets}`,
    `SMS parts (160 chars): ${sms}`,
  ].join("\n");
};

export const textUtilityTools: UtilityToolDef[] = [
  {
    slug: "character-counter",
    name: "Character Counter",
    path: "/character-counter",
    category: "text",
    icon: Type,
    blurb: "Count characters, letters, digits and message parts",
    keywords: ["characters", "limit", "sms", "twitter", "bio"],
    inputMode: "text",
    inputLabel: "Your text",
    placeholder: "Paste the text you want to measure…",
    outputLabel: "Character breakdown",
    actions: [{ label: "Count characters", run: (input) => characterStats(input) }],
    seo: {
      title: "Character Counter – Count Characters Online Free | ToolsFlow",
      metaDescription:
        "Free character counter with letters, digits, punctuation, word and line counts plus SMS and tweet part estimates. Runs entirely in your browser.",
      shortDescription:
        "Count characters with and without spaces, plus letters, digits, punctuation, words, lines, tweet and SMS parts.",
      description: `Character limits appear everywhere: meta descriptions cap out around 160 characters, an Instagram bio allows 150, a tweet allows 280, and an SMS segment breaks at 160. The Character Counter measures your text against all of those at once so you can trim confidently instead of guessing and re-editing after a platform truncates your copy.

Beyond the raw total, the breakdown separates letters, digits, punctuation and whitespace, which is useful when you are checking a password policy, an exam answer limit, or a database field length. Everything is calculated in your browser as soon as you press the button, so even confidential drafts stay on your own device.`,
      features: [
        "Counts characters both with and without spaces",
        "Separate letter, digit and punctuation totals",
        "Tweet (280) and SMS (160) part estimates",
        "Handles emoji and non-Latin scripts correctly",
      ],
      howToUse: [
        { step: "Paste your text", detail: "Drop in a caption, bio, meta description or full document." },
        { step: "Run the count", detail: "Press Count characters — the full breakdown appears in seconds." },
        { step: "Trim and reuse", detail: "Copy the report or edit your text and count again until it fits." },
      ],
      useCases: [
        "Writing meta titles and descriptions that do not get truncated",
        "Fitting social media bios and captions inside platform limits",
        "Checking SMS campaign length before sending",
        "Meeting strict form or exam answer character caps",
      ],
      faqs: [
        {
          question: "Does the counter include spaces and line breaks?",
          answer:
            "Both totals are shown. The first figure includes every space, tab and line break; the second excludes all whitespace, which is the number most application forms ask for.",
        },
        {
          question: "How are emoji counted?",
          answer:
            "Emoji are counted as single visible characters using Unicode-aware splitting, so a flag or skin-tone emoji is not double counted the way naive counters report it.",
        },
        {
          question: "Why does the SMS estimate matter?",
          answer:
            "Carriers split messages longer than 160 characters into billable parts. Seeing the part count before you send helps keep campaign costs predictable.",
        },
      ],
      tips: [
        "Aim for 50–60 characters in a page title and 150–160 in a meta description.",
        "Count after you paste from Word — smart quotes and non-breaking spaces change the total.",
      ],
    },
  },
  {
    slug: "uppercase-text",
    name: "Uppercase Text Converter",
    path: "/uppercase-text",
    category: "text",
    icon: CaseUpper,
    blurb: "Convert any text to capital letters instantly",
    keywords: ["caps", "capital", "all caps", "upper"],
    inputMode: "text",
    inputLabel: "Your text",
    placeholder: "type or paste text to convert to uppercase…",
    outputLabel: "UPPERCASE result",
    actions: [
      { label: "Convert to UPPERCASE", run: (input) => toUpper(input) },
      { label: "Convert to lowercase", variant: "secondary", run: (input) => toLower(input) },
    ],
    seo: {
      title: "Uppercase Text Converter – Text to Capital Letters | ToolsFlow",
      metaDescription:
        "Convert text to UPPERCASE online for free. Paste any paragraph and switch it to capital letters instantly, entirely inside your browser.",
      shortDescription: "Turn any sentence, paragraph or list into clean uppercase letters in one click.",
      description: `Retyping a heading in capitals is tedious and error-prone, especially when the text contains names, abbreviations or non-English accents. This converter rewrites the whole block for you using proper Unicode casing rules, so accented characters such as é and ü become É and Ü rather than being dropped or mangled.

It is handy for headlines, spreadsheet columns, product codes, certificate names and any form that demands block capitals. Because the conversion happens locally, you can safely paste customer names or internal copy without it ever touching a server, and you can flip straight back to lowercase if you change your mind.`,
      features: [
        "Correct Unicode casing for accented and non-Latin letters",
        "One-click switch back to lowercase",
        "Keeps line breaks and spacing intact",
        "No character limit on the text you paste",
      ],
      howToUse: [
        { step: "Paste your text", detail: "Any length — a phrase, a list or a whole article." },
        { step: "Choose a case", detail: "Press Convert to UPPERCASE, or use the lowercase button instead." },
        { step: "Copy the result", detail: "Use the copy button and paste it wherever you need it." },
      ],
      useCases: [
        "Formatting headlines and banner text",
        "Filling in block-capital application forms",
        "Standardising spreadsheet or CSV columns",
        "Preparing product codes and SKUs",
      ],
      faqs: [
        {
          question: "Will it break accented characters?",
          answer:
            "No. The converter uses the browser's Unicode casing tables, so é becomes É, ß is handled per locale rules, and non-Latin scripts without case are left untouched.",
        },
        {
          question: "Is there a length limit?",
          answer: "There is no imposed limit. Very large documents are only bounded by your device's available memory.",
        },
        {
          question: "Does it keep my formatting?",
          answer:
            "Line breaks, tabs and spacing are preserved exactly. Only letter case changes, so lists and paragraphs stay structured.",
        },
      ],
      tips: [
        "All-caps body text is harder to read — reserve it for short headings and labels.",
        "Screen readers may spell out long capitalised words, so avoid full-caps paragraphs for accessibility.",
      ],
    },
  },
  {
    slug: "lowercase-text",
    name: "Lowercase Text Converter",
    path: "/lowercase-text",
    category: "text",
    icon: CaseLower,
    blurb: "Convert shouting capitals into clean lowercase",
    keywords: ["lower", "small letters", "uncapitalize"],
    inputMode: "text",
    inputLabel: "Your text",
    placeholder: "PASTE TEXT THAT IS ALL IN CAPS…",
    outputLabel: "lowercase result",
    actions: [
      { label: "Convert to lowercase", run: (input) => toLower(input) },
      { label: "Sentence case", variant: "secondary", run: (input) => sentenceCase(input) },
    ],
    seo: {
      title: "Lowercase Text Converter – Remove Caps Online | ToolsFlow",
      metaDescription:
        "Convert ALL CAPS text to lowercase free online, or rebuild proper sentence case. Fast, private and browser-based with no signup.",
      shortDescription: "Turn shouty capitals into readable lowercase, or restore proper sentence case in one step.",
      description: `Text pasted from PDFs, scanned documents, legacy databases or caps-lock emails often arrives entirely in capitals. Reading it is tiring and republishing it looks unprofessional, but retyping a long block by hand wastes time. This converter flattens everything to lowercase instantly.

If you need the text to read naturally rather than sit in flat lowercase, the sentence-case option capitalises the first letter of each sentence after a full stop, question mark or exclamation mark. Both operations run locally in the browser, which means confidential contract text or customer records never leave your machine.`,
      features: [
        "Instant all-lowercase conversion of any length of text",
        "Sentence case option that respects . ! and ? boundaries",
        "Unicode aware, so accents and non-Latin scripts survive",
        "Preserves paragraphs, line breaks and indentation",
      ],
      howToUse: [
        { step: "Paste the capitalised text", detail: "Bring in the block of text you want to soften." },
        { step: "Pick lowercase or sentence case", detail: "Flat lowercase for data cleanup, sentence case for publishing." },
        { step: "Copy or download", detail: "Take the cleaned text straight into your document or spreadsheet." },
      ],
      useCases: [
        "Cleaning up text copied from scanned PDFs",
        "Normalising email addresses and usernames",
        "Rewriting caps-lock emails before forwarding them",
        "Preparing data for case-sensitive imports",
      ],
      faqs: [
        {
          question: "Can it restore proper names?",
          answer:
            "Automatic conversion cannot know which words are proper nouns, so sentence case only capitalises sentence starts. Names may need a quick manual pass.",
        },
        {
          question: "Does it handle non-English text?",
          answer:
            "Yes. Casing follows Unicode rules, so accented Latin, Greek and Cyrillic convert correctly, while caseless scripts remain unchanged.",
        },
        {
          question: "Is my text uploaded anywhere?",
          answer: "No. Conversion happens in JavaScript inside your browser tab; nothing is sent to a server or stored.",
        },
      ],
      tips: [
        "Lowercase email addresses before importing them to avoid duplicate records.",
        "Run sentence case last, after you have fixed spelling, so capitals land in the right places.",
      ],
    },
  },
  {
    slug: "capitalize-words",
    name: "Capitalize Words Tool",
    path: "/capitalize-words",
    category: "text",
    icon: CaseSensitive,
    blurb: "Capitalise each word or apply smart title case",
    keywords: ["title case", "capitalise", "headline"],
    inputMode: "text",
    inputLabel: "Your text",
    placeholder: "paste a heading or a list of names…",
    outputLabel: "Capitalised result",
    actions: [
      { label: "Capitalize Every Word", run: (input) => capitalizeWords(input) },
      { label: "Smart title case", variant: "secondary", run: (input) => titleCaseSmart(input) },
    ],
    seo: {
      title: "Capitalize Words – Title Case Converter Online | ToolsFlow",
      metaDescription:
        "Capitalise the first letter of every word, or apply editorial title case that keeps small words lowercase. Free, instant and browser-based.",
      shortDescription: "Capitalise each word, or apply proper title case that leaves articles and prepositions lowercase.",
      description: `There are two ways to capitalise a heading, and mixing them up is one of the fastest ways to make a page look unedited. Straight word capitalisation puts a capital on every word, which suits names, menu labels and spreadsheet columns. Editorial title case keeps short joining words such as "a", "of", "the" and "in" lowercase unless they start or end the line.

This tool gives you both, applied consistently across an entire block of text. It also normalises stray capitals in the middle of words, so text pasted from a caps-lock source or an OCR scan comes out clean rather than half-shouted.`,
      features: [
        "Word-by-word capitalisation for names and labels",
        "Editorial title case with a proper minor-word list",
        "Fixes stray mid-word capitals from OCR or caps lock",
        "Processes whole lists line by line",
      ],
      howToUse: [
        { step: "Paste your heading or list", detail: "One line or hundreds of lines — both work." },
        { step: "Choose the style", detail: "Capitalize Every Word for labels, smart title case for headlines." },
        { step: "Copy the output", detail: "Paste the formatted text into your CMS, sheet or document." },
      ],
      useCases: [
        "Formatting blog post and article headlines",
        "Standardising product or category names",
        "Cleaning up imported contact lists",
        "Preparing slide titles and menu labels",
      ],
      faqs: [
        {
          question: "What counts as a minor word in title case?",
          answer:
            "Common articles, conjunctions and short prepositions such as a, an, and, at, by, for, in, of, on, or, the, to and up stay lowercase unless they open or close the title.",
        },
        {
          question: "Will acronyms stay in capitals?",
          answer:
            "Word capitalisation lowercases the rest of each word, so acronyms such as NASA become Nasa. Fix those few by hand after converting.",
        },
        {
          question: "Can I process a whole list at once?",
          answer: "Yes. Each line is treated independently, so a list of a thousand names is formatted in a single pass.",
        },
      ],
      tips: [
        "Pick one heading style and apply it site-wide — consistency reads as quality.",
        "Check acronyms and brand names after conversion; automated casing cannot recognise them.",
      ],
    },
  },
  {
    slug: "reverse-text",
    name: "Reverse Text Generator",
    path: "/reverse-text",
    category: "text",
    icon: FlipHorizontal,
    blurb: "Flip text backwards character by character",
    keywords: ["backwards", "mirror", "flip"],
    inputMode: "text",
    inputLabel: "Your text",
    placeholder: "Type something to reverse…",
    outputLabel: "Reversed text",
    actions: [{ label: "Reverse text", run: (input) => reverseText(input) }],
    seo: {
      title: "Reverse Text Generator – Write Text Backwards | ToolsFlow",
      metaDescription:
        "Reverse any text character by character online for free. Emoji-safe backwards text generator that runs entirely in your browser.",
      shortDescription: "Flip any sentence so it reads backwards, with correct handling of emoji and accented characters.",
      description: `Reversed text is used for puzzles, playful social posts, riddle games, and by developers testing how an interface copes with unusual strings. Doing it manually is painful past a few words, and naive reversal tools break emoji and accented letters into meaningless fragments.

This generator splits your text by visible character rather than by raw code unit, so a family emoji or an accented ñ survives the flip intact. Paste a word, a sentence or a paragraph, press the button, and copy the mirrored result.`,
      features: [
        "Emoji-safe reversal using Unicode-aware splitting",
        "Works on single words or full paragraphs",
        "Instant result with one click",
        "Nothing is uploaded or stored",
      ],
      howToUse: [
        { step: "Enter your text", detail: "Type directly or paste from anywhere." },
        { step: "Press Reverse text", detail: "The mirrored string appears immediately below." },
        { step: "Copy it", detail: "Share it in a post, puzzle or test case." },
      ],
      useCases: [
        "Creating word puzzles and party games",
        "Making playful social media captions",
        "Testing how an app handles unusual strings",
        "Teaching character order in classroom exercises",
      ],
      faqs: [
        {
          question: "Does it reverse the letters or the words?",
          answer: "It reverses individual characters. To reverse the order of lines instead, use the Reverse List tool.",
        },
        {
          question: "Why do some tools break emoji when reversing?",
          answer:
            "Emoji are often made of several code units. Splitting by code unit scrambles them; this tool splits by full character so they stay whole.",
        },
        {
          question: "Can I reverse right-to-left languages?",
          answer:
            "The characters will be reversed, but Arabic and Hebrew already display right to left, so the visual result may not look the way you expect.",
        },
      ],
      tips: [
        "Reverse a reversed string to confirm you get the original back — a quick sanity check.",
        "For readable mirror puzzles, keep the phrase short; long reversed text becomes unreadable.",
      ],
    },
  },
  {
    slug: "reverse-list",
    name: "Reverse List Tool",
    path: "/reverse-list",
    category: "text",
    icon: ListOrdered,
    blurb: "Flip the order of lines in any list",
    keywords: ["list", "lines", "order", "flip"],
    inputMode: "text",
    inputLabel: "Your list (one item per line)",
    placeholder: "first item\nsecond item\nthird item",
    outputLabel: "Reversed list",
    actions: [
      { label: "Reverse order", run: (input) => reverseList(input) },
      { label: "Sort A → Z", variant: "secondary", run: (input) => sortList(input) },
      { label: "Remove duplicates", variant: "secondary", run: (input) => dedupeList(input) },
    ],
    seo: {
      title: "Reverse List Online – Flip Line Order Free | ToolsFlow",
      metaDescription:
        "Reverse the order of any list of lines online. Also sort alphabetically and remove duplicate lines — free, instant and fully browser-based.",
      shortDescription: "Flip a list upside down, sort it alphabetically, or strip duplicate lines in one click.",
      description: `Lists arrive in the wrong order all the time: a changelog written newest-first when you need oldest-first, a leaderboard exported ascending, or a set of URLs pasted in reverse. Doing the flip by hand in a spreadsheet means adding an index column and sorting on it; here it is one button.

The same panel also sorts lines alphabetically and removes duplicates, which covers most everyday list cleanup. Blank lines are ignored so you never end up with gaps in the output, and the entire operation runs locally, making it safe for internal lists of names, emails or file paths.`,
      features: [
        "Reverses line order without touching the content",
        "Alphabetical sort with locale-aware comparison",
        "Duplicate line removal that keeps the first occurrence",
        "Blank lines are skipped automatically",
      ],
      howToUse: [
        { step: "Paste your list", detail: "One item per line, straight from a spreadsheet or text file." },
        { step: "Pick an operation", detail: "Reverse, sort A → Z, or remove duplicate lines." },
        { step: "Copy the clean list", detail: "Paste it back into your document, sheet or script." },
      ],
      useCases: [
        "Reordering changelogs and release notes",
        "Flipping exported rankings or leaderboards",
        "De-duplicating email or URL lists before an import",
        "Preparing ordered data for scripts and imports",
      ],
      faqs: [
        {
          question: "Does it change the text of each line?",
          answer: "No. Only the order of lines changes; each line's content, spacing and punctuation is preserved exactly.",
        },
        {
          question: "How are duplicates detected?",
          answer:
            "Lines are compared exactly, including case and spacing. Trim your list first if you want case-insensitive matching.",
        },
        {
          question: "Is there a maximum list size?",
          answer: "No fixed cap. Tens of thousands of lines process in well under a second on a typical device.",
        },
      ],
      tips: [
        "Remove duplicates before sorting so the sorted list is shorter and easier to scan.",
        "Paste a spreadsheet column directly — each cell becomes its own line automatically.",
      ],
    },
  },
  {
    slug: "randomize-list",
    name: "Randomize List Tool",
    path: "/randomize-list",
    category: "text",
    icon: Shuffle,
    blurb: "Shuffle list items into a fair random order",
    keywords: ["shuffle", "random", "draw", "picker"],
    inputMode: "text",
    inputLabel: "Your list (one item per line)",
    placeholder: "Alice\nBob\nCharlie\nDiana",
    outputLabel: "Shuffled list",
    actions: [{ label: "Shuffle list", run: (input) => randomizeList(input) }],
    seo: {
      title: "Randomize List – Free Online List Shuffler | ToolsFlow",
      metaDescription:
        "Shuffle any list of names or items into a random order using a proper Fisher–Yates shuffle. Free, unbiased and runs in your browser.",
      shortDescription: "Shuffle names, teams or tasks into a genuinely random order with an unbiased algorithm.",
      description: `Whenever an order needs to be fair — presentation slots, giveaway entries, team drafts, interview sequences — picking by eye introduces bias. This shuffler applies the Fisher–Yates algorithm, the standard method that gives every possible arrangement an equal chance, rather than the naive "sort by random" trick that quietly skews results.

Paste one item per line and press shuffle. Run it again for a fresh draw. Because everything happens in your browser, you can shuffle a list of real customer or student names without sending them anywhere, and you can screenshot the result as a simple record of the draw.`,
      features: [
        "Unbiased Fisher–Yates shuffle, not a random sort",
        "Reshuffle instantly for a new draw",
        "Works with names, tasks, numbers or URLs",
        "Blank lines removed automatically",
      ],
      howToUse: [
        { step: "Paste your entries", detail: "One name or item per line." },
        { step: "Press Shuffle list", detail: "A randomly ordered version appears below." },
        { step: "Use or repeat", detail: "Copy the order, or shuffle again for a different result." },
      ],
      useCases: [
        "Drawing giveaway or raffle winners",
        "Randomising presentation or interview order",
        "Splitting a class or workshop into teams",
        "Rotating on-call or chore schedules fairly",
      ],
      faqs: [
        {
          question: "How random is the shuffle?",
          answer:
            "It uses the Fisher–Yates algorithm with the browser's random source, so each of the possible orderings is equally likely.",
        },
        {
          question: "Can I pick just one winner?",
          answer: "Shuffle the list and take the first line — that is a fair single draw from the whole list.",
        },
        {
          question: "Will the same list give the same result twice?",
          answer: "No. Each run produces an independent random order, so repeat draws are genuinely different.",
        },
      ],
      tips: [
        "Screenshot or save the shuffled output if you need a record of a public draw.",
        "Remove duplicate entries first unless duplicates are meant to have extra chances.",
      ],
    },
  },
  {
    slug: "repeat-text",
    name: "Repeat Text Generator",
    path: "/repeat-text",
    category: "text",
    icon: Repeat,
    blurb: "Duplicate a word or phrase any number of times",
    keywords: ["duplicate", "repeat", "bulk", "filler"],
    inputMode: "text",
    inputLabel: "Text to repeat",
    placeholder: "Type the phrase you want repeated…",
    outputLabel: "Repeated output",
    fields: [
      { name: "times", label: "Number of repeats", type: "number", defaultValue: "10" },
      {
        name: "separator",
        label: "Separator",
        type: "select",
        defaultValue: "newline",
        options: [
          { value: "newline", label: "New line" },
          { value: "space", label: "Space" },
          { value: "comma", label: "Comma" },
          { value: "none", label: "No separator" },
        ],
      },
    ],
    actions: [
      {
        label: "Generate repeats",
        run: (input, opts) => {
          if (!input.trim()) throw new Error("Enter the text you want to repeat.");
          const sepMap: Record<string, string> = { newline: "\n", space: " ", comma: ", ", none: "" };
          return repeatText(input, Number(opts.times || 10), sepMap[opts.separator] ?? "\n");
        },
      },
    ],
    seo: {
      title: "Repeat Text Generator – Duplicate a Phrase Online | ToolsFlow",
      metaDescription:
        "Repeat any word or sentence up to 1000 times with your chosen separator. Free online text repeater that works instantly in the browser.",
      shortDescription: "Duplicate a word, line or sentence as many times as you need, separated however you like.",
      description: `Developers need repeated strings to test layout overflow, QA teams need bulk rows to fill a table, and teachers sometimes need a phrase printed many times on a worksheet. Holding down copy and paste is slow and easy to miscount.

Set the number of repeats, choose whether copies are separated by a new line, a space, a comma or nothing at all, and the tool builds the block for you. The comma option is particularly useful for generating quick test data for a spreadsheet or a SQL IN clause.`,
      features: [
        "Up to 1000 repetitions in a single pass",
        "New line, space, comma or no separator",
        "Repeats multi-line blocks, not just single words",
        "Copy or download the generated text",
      ],
      howToUse: [
        { step: "Enter the text", detail: "A word, a sentence, or a multi-line block." },
        { step: "Set repeats and separator", detail: "Choose how many copies and how they should be joined." },
        { step: "Generate and copy", detail: "Copy the block or download it as a text file." },
      ],
      useCases: [
        "Generating filler content for layout testing",
        "Creating bulk test rows for spreadsheets",
        "Building comma-separated test values for queries",
        "Producing repeated lines for worksheets",
      ],
      faqs: [
        {
          question: "What is the maximum number of repeats?",
          answer: "1000 per run, which keeps the browser responsive. Run it again and combine results if you need more.",
        },
        {
          question: "Can I repeat several lines at once?",
          answer: "Yes. The entire input block, including its line breaks, is treated as one unit and repeated together.",
        },
        {
          question: "Does the separator appear at the end?",
          answer: "No. Separators are placed only between copies, so there is no trailing comma or blank line to clean up.",
        },
      ],
      tips: [
        "Use the comma separator to build a quick list of test values for a database query.",
        "Repeat a long paragraph a few times instead of a word to test realistic layout wrapping.",
      ],
    },
  },
  {
    slug: "text-to-binary",
    name: "Text to Binary Converter",
    path: "/text-to-binary",
    category: "text",
    icon: Binary,
    blurb: "Convert text to binary and binary back to text",
    keywords: ["binary", "bits", "utf-8", "decode"],
    inputMode: "text",
    inputLabel: "Text or binary",
    placeholder: "Hello  (or paste 01001000 01100101 …)",
    outputLabel: "Result",
    monospace: true,
    actions: [
      { label: "Text → Binary", run: (input) => textToBinary(input) },
      { label: "Binary → Text", variant: "secondary", run: (input) => binaryToText(input) },
    ],
    seo: {
      title: "Text to Binary Converter – Binary Translator Free | ToolsFlow",
      metaDescription:
        "Convert text to 8-bit binary and decode binary back to readable text. UTF-8 accurate, free, and processed entirely in your browser.",
      shortDescription: "Translate text into 8-bit binary, or turn a string of ones and zeros back into readable text.",
      description: `Binary is how every character on your screen is actually stored. This converter shows that layer directly: each character is encoded to UTF-8 bytes and printed as spaced groups of eight bits, so "Hi" becomes 01001000 01101001. Decoding works in the other direction, rebuilding the original characters from any run of ones and zeros.

Because it uses real UTF-8 encoding rather than a simple ASCII lookup, accented letters, emoji and non-Latin scripts convert correctly — they simply take more than one byte. That accuracy matters for computer science coursework, protocol debugging and puzzle solving alike.`,
      features: [
        "Proper UTF-8 encoding, not ASCII-only",
        "Two-way conversion between text and binary",
        "Readable output grouped in 8-bit bytes",
        "Clear error message when bit count is invalid",
      ],
      howToUse: [
        { step: "Paste text or binary", detail: "Plain text to encode, or spaced ones and zeros to decode." },
        { step: "Choose a direction", detail: "Text → Binary or Binary → Text." },
        { step: "Copy the result", detail: "Grab the output for your assignment, script or puzzle." },
      ],
      useCases: [
        "Computer science homework on character encoding",
        "Debugging byte-level data in protocols",
        "Building and solving binary puzzles",
        "Explaining how text is stored to students",
      ],
      faqs: [
        {
          question: "Why does one emoji produce four bytes?",
          answer:
            "UTF-8 is variable width. Basic Latin letters take one byte, while emoji and many non-Latin characters take two to four.",
        },
        {
          question: "What separators can I use when decoding?",
          answer: "Any. Spaces, commas or line breaks are ignored — only the ones and zeros are read.",
        },
        {
          question: "Why do I get a multiple-of-8 error?",
          answer:
            "Binary text must contain complete bytes. If a digit was lost while copying, the total bit count no longer divides by eight.",
        },
      ],
      tips: [
        "Keep spaces between bytes when sharing binary so it stays readable and easy to verify.",
        "Convert a short word first to confirm your binary format before decoding a long string.",
      ],
    },
  },
  {
    slug: "text-to-ascii",
    name: "Text to ASCII Converter",
    path: "/text-to-ascii",
    category: "text",
    icon: Hash,
    blurb: "Show the character code for every character",
    keywords: ["ascii", "char code", "unicode", "codepoint"],
    inputMode: "text",
    inputLabel: "Your text",
    placeholder: "Type text to convert to character codes…",
    outputLabel: "Character codes",
    monospace: true,
    actions: [{ label: "Convert to ASCII codes", run: (input) => textToAscii(input) }],
    seo: {
      title: "Text to ASCII Converter – Character Code Generator | ToolsFlow",
      metaDescription:
        "Convert text to ASCII and Unicode character codes online. See the numeric code point for every character instantly, free and browser-based.",
      shortDescription: "Turn any text into a list of numeric character codes, covering both ASCII and full Unicode.",
      description: `Every character has a number behind it: capital A is 65, a space is 32, and an emoji sits far above the original 128-slot ASCII table. This converter prints those code points for whatever you paste, which is exactly what you need when debugging an encoding problem or writing low-level code.

It reports true Unicode code points rather than truncating at 127, so characters outside the ASCII range are shown accurately instead of appearing as question marks. Pair it with the ASCII to Text tool to move back in the other direction.`,
      features: [
        "Full Unicode code points, not just 7-bit ASCII",
        "Space-separated output that is easy to reuse in code",
        "Handles emoji and combined characters correctly",
        "Instant conversion with no upload",
      ],
      howToUse: [
        { step: "Paste your text", detail: "A word, a sentence or a suspicious string from a log." },
        { step: "Convert", detail: "Press the button to list every character's numeric code." },
        { step: "Inspect or reuse", detail: "Copy the codes into your code, test or bug report." },
      ],
      useCases: [
        "Debugging invisible or mis-encoded characters",
        "Writing embedded or low-level code by code point",
        "Teaching how character encoding works",
        "Comparing lookalike characters in security reviews",
      ],
      faqs: [
        {
          question: "What is the difference between ASCII and Unicode here?",
          answer:
            "ASCII covers codes 0–127. Anything above that is Unicode. This tool prints the real code point, so both ranges are handled correctly.",
        },
        {
          question: "Can I spot invisible characters with this?",
          answer:
            "Yes — that is one of its best uses. A zero-width space shows up as code 8203, revealing why a string comparison keeps failing.",
        },
        {
          question: "How do I convert the codes back?",
          answer: "Use the ASCII to Text tool and paste the same space-separated numbers.",
        },
      ],
      tips: [
        "Codes 9, 10 and 13 are tab, line feed and carriage return — useful when hunting stray whitespace.",
        "If a code exceeds 127, the character is not plain ASCII and may need UTF-8 handling in your system.",
      ],
    },
  },
  {
    slug: "ascii-to-text",
    name: "ASCII to Text Converter",
    path: "/ascii-to-text",
    category: "text",
    icon: Hash,
    blurb: "Rebuild readable text from character codes",
    keywords: ["ascii", "decode", "char code", "numbers"],
    inputMode: "text",
    inputLabel: "Character codes",
    placeholder: "72 101 108 108 111",
    outputLabel: "Decoded text",
    actions: [{ label: "Decode to text", run: (input) => asciiToText(input) }],
    seo: {
      title: "ASCII to Text Converter – Decode Character Codes | ToolsFlow",
      metaDescription:
        "Convert ASCII or Unicode character codes back into readable text. Accepts space, comma or line separated numbers. Free and browser-based.",
      shortDescription: "Paste a list of character codes and get the original readable text back instantly.",
      description: `Character codes turn up in log files, embedded firmware output, database dumps and puzzle challenges — a run of numbers where a sentence should be. Decoding them by hand against an ASCII chart is slow and easy to get wrong past a few characters.

Paste the numbers in any common format: separated by spaces, commas, semicolons or line breaks. The tool ignores the separators, converts each value to its character, and prints the reconstructed string. Values above 127 are treated as Unicode code points, so decoded text is not limited to plain English.`,
      features: [
        "Accepts space, comma, semicolon or newline separated codes",
        "Supports Unicode code points beyond the ASCII range",
        "Clear error if no valid numbers are found",
        "Runs locally — safe for codes taken from private logs",
      ],
      howToUse: [
        { step: "Paste the numbers", detail: "Any separator works — the tool reads only the digits." },
        { step: "Press Decode to text", detail: "Each code becomes its character in order." },
        { step: "Copy the message", detail: "Use the readable text in your report, ticket or answer." },
      ],
      useCases: [
        "Reading character codes captured in log files",
        "Solving CTF and puzzle challenges",
        "Verifying firmware or serial output",
        "Checking encoding fixes during development",
      ],
      faqs: [
        {
          question: "Does the separator matter?",
          answer: "No. Every non-digit character is treated as a separator, so mixed formats decode without cleanup.",
        },
        {
          question: "What if a code is above 127?",
          answer:
            "It is decoded as a Unicode code point, so values such as 8364 correctly become the euro sign rather than an error.",
        },
        {
          question: "Can it decode hexadecimal codes?",
          answer:
            "Not directly — this tool reads decimal values. Convert hex to decimal first, or use a hex-to-text converter instead.",
        },
      ],
      tips: [
        "If the decoded text looks like nonsense, the source may be hexadecimal rather than decimal.",
        "Codes 32 to 126 are the printable ASCII range; anything lower is a control character.",
      ],
    },
  },
  {
    slug: "numbers-to-words",
    name: "Numbers to Words Converter",
    path: "/numbers-to-words",
    category: "text",
    icon: Type,
    blurb: "Spell out numbers in English words",
    keywords: ["spell", "cheque", "amount", "lakh", "crore"],
    inputMode: "text",
    inputLabel: "Numbers (one per line)",
    placeholder: "125000\n99.75",
    outputLabel: "Numbers in words",
    fields: [
      {
        name: "system",
        label: "Numbering system",
        type: "select",
        defaultValue: "international",
        options: [
          { value: "international", label: "International (million, billion)" },
          { value: "indian", label: "Indian (lakh, crore)" },
        ],
      },
    ],
    actions: [
      {
        label: "Convert to words",
        run: (input, opts) => numberToWords(input, opts.system === "indian" ? "indian" : "international"),
      },
    ],
    seo: {
      title: "Numbers to Words Converter – Lakh, Crore & Million | ToolsFlow",
      metaDescription:
        "Convert numbers into English words with Indian (lakh, crore) or international (million, billion) numbering. Free online spelling tool for cheques and invoices.",
      shortDescription: "Spell any number in English words using either Indian lakh/crore or international million/billion grouping.",
      description: `Writing an amount in words is still required on cheques, invoices, contracts, tender documents and legal declarations, and a mistake there can invalidate the paperwork. This converter spells out whole numbers and decimals accurately, one number per line, so a whole batch can be done at once.

It supports both numbering systems that matter in practice. Indian grouping produces "one lakh twenty-five thousand", while international grouping gives "one hundred twenty-five thousand" and moves up through million, billion and trillion. Decimals are read digit by digit after the word "point", which matches the convention used on most financial documents.`,
      features: [
        "Indian lakh/crore and international million/billion systems",
        "Handles negatives and decimal fractions",
        "Converts a whole list of numbers in one pass",
        "Validates input and explains what went wrong",
      ],
      howToUse: [
        { step: "Enter your numbers", detail: "One per line; commas inside numbers are ignored." },
        { step: "Pick the numbering system", detail: "Indian for lakh and crore, international for million and billion." },
        { step: "Convert and copy", detail: "Each line shows the number followed by its spelled-out form." },
      ],
      useCases: [
        "Filling in cheque amounts in words",
        "Preparing invoices and tender documents",
        "Drafting contracts that require written figures",
        "Teaching place value and number names",
      ],
      faqs: [
        {
          question: "How are decimals read out?",
          answer:
            "Digits after the decimal point are read individually — 99.75 becomes ninety-nine point seven five, the standard convention on financial documents.",
        },
        {
          question: "What is the largest number supported?",
          answer:
            "Any safe integer, which covers values well beyond a quadrillion. Larger inputs return a clear error instead of a wrong answer.",
        },
        {
          question: "Which system should I use in India?",
          answer:
            "Domestic banking and government paperwork use the Indian system (lakh, crore); export documents and international contracts normally use million and billion.",
        },
      ],
      tips: [
        "On cheques, follow the words with \"only\" to stop anyone appending extra digits.",
        "Paste a spreadsheet column straight in — each row is converted on its own line.",
      ],
    },
  },
  {
    slug: "bionic-reading-converter",
    name: "Bionic Reading Converter",
    path: "/bionic-reading-converter",
    category: "text",
    icon: BookOpenText,
    blurb: "Bold word beginnings to guide faster reading",
    keywords: ["speed reading", "adhd", "focus", "bionic"],
    inputMode: "text",
    inputLabel: "Text to convert",
    placeholder: "Paste an article or study notes here…",
    outputLabel: "Bionic reading preview",
    htmlOutput: true,
    downloadExtension: "html",
    fields: [
      {
        name: "fixation",
        label: "Fixation strength",
        type: "select",
        defaultValue: "0.45",
        options: [
          { value: "0.3", label: "Light (30%)" },
          { value: "0.45", label: "Balanced (45%)" },
          { value: "0.6", label: "Strong (60%)" },
        ],
      },
    ],
    actions: [
      {
        label: "Convert to bionic reading",
        run: (input, opts) => {
          if (!input.trim()) throw new Error("Paste some text to convert.");
          return bionicReading(input, Number(opts.fixation || 0.45));
        },
      },
    ],
    seo: {
      title: "Bionic Reading Converter – Speed Reading Text Tool | ToolsFlow",
      metaDescription:
        "Convert any text into bionic reading format with bolded word openings to guide your eyes. Free, adjustable fixation, runs in your browser.",
      shortDescription: "Bold the opening letters of every word so your eyes can skim faster with less effort.",
      description: `Bionic reading emphasises the first few letters of each word. The idea is that your brain recognises a word from its opening characters and fills in the rest, so highlighted beginnings act as anchors that pull your eyes forward through a paragraph instead of letting them drift.

Many readers, particularly people who find long unbroken text tiring, report that the format helps them stay on the line. This converter lets you set how much of each word is emphasised — light, balanced or strong — and shows a live preview plus the underlying HTML, so you can paste formatted text into a document or a page of your own.`,
      features: [
        "Three fixation strengths to suit different readers",
        "Live rendered preview, not just raw markup",
        "Copy as HTML for use in documents and pages",
        "Preserves paragraphs and punctuation",
      ],
      howToUse: [
        { step: "Paste your text", detail: "Study notes, an article, or any block you need to get through." },
        { step: "Choose the fixation", detail: "Start with balanced and adjust if it feels too heavy or too light." },
        { step: "Read or export", detail: "Read in the preview, or download the HTML to keep the formatting." },
      ],
      useCases: [
        "Getting through long study material faster",
        "Making dense reports easier to skim",
        "Supporting readers who lose their place in plain text",
        "Preparing formatted reading handouts",
      ],
      faqs: [
        {
          question: "Does bionic reading actually make you read faster?",
          answer:
            "Evidence is mixed and largely anecdotal. Many people find it more comfortable and easier to stay focused, but it is a reading aid rather than a proven speed technique.",
        },
        {
          question: "Can I paste the result into Word or Google Docs?",
          answer:
            "Yes. Copying from the preview keeps the bold formatting in most editors; the HTML download preserves it exactly.",
        },
        {
          question: "Which fixation setting should I choose?",
          answer:
            "Balanced (45%) suits most text. Use light for short familiar words and strong for technical material you are reading slowly.",
        },
      ],
      tips: [
        "Convert in sections rather than a whole book — heavy bolding across very long text loses its effect.",
        "Combine with a comfortable line length; bionic formatting cannot fix cramped layout.",
      ],
    },
  },
  {
    slug: "ip-to-binary",
    name: "IP to Binary Converter",
    path: "/ip-to-binary",
    category: "web",
    icon: Network,
    blurb: "Convert IPv4 addresses into binary octets",
    keywords: ["ipv4", "subnet", "octet", "networking"],
    inputMode: "text",
    inputLabel: "IPv4 addresses (one per line)",
    placeholder: "192.168.1.1\n10.0.0.254",
    outputLabel: "Binary representation",
    monospace: true,
    actions: [{ label: "Convert to binary", run: (input) => ipToBinary(input) }],
    seo: {
      title: "IP to Binary Converter – IPv4 Octet Calculator | ToolsFlow",
      metaDescription:
        "Convert IPv4 addresses to binary octets online. Validates each address and shows all four 8-bit groups. Free networking tool, no signup.",
      shortDescription: "Turn IPv4 addresses into their four 8-bit binary octets, with validation on every address.",
      description: `Subnetting only makes sense once you can see an address in binary. A mask of /26 means the first 26 bits are network bits, and that boundary is invisible in dotted decimal but obvious once each octet is written as eight digits.

This converter takes one or many IPv4 addresses and prints each as four 8-bit groups alongside the original. Every address is validated first, so a typo such as 192.168.1.300 is reported rather than silently producing a wrong answer — useful when you are checking a config file or working through CCNA-style practice questions.`,
      features: [
        "Batch conversion of many addresses at once",
        "Strict validation of each octet range",
        "Output pairs the original address with its binary form",
        "Zero-padded 8-bit groups for easy mask comparison",
      ],
      howToUse: [
        { step: "Paste your addresses", detail: "One IPv4 address per line, straight from a config or subnet plan." },
        { step: "Convert", detail: "Each address is validated and expanded into binary octets." },
        { step: "Compare against your mask", detail: "Count the leading bits to see where the network boundary falls." },
      ],
      useCases: [
        "Learning and teaching subnetting",
        "Verifying network and broadcast address calculations",
        "Checking ACL and firewall rule boundaries",
        "Preparing for networking certification exams",
      ],
      faqs: [
        {
          question: "Why is each octet padded to eight digits?",
          answer:
            "Fixed-width octets let you count bit positions directly, which is how prefix lengths such as /24 or /26 are read.",
        },
        {
          question: "Does it support IPv6?",
          answer:
            "Not currently. IPv6 uses 128-bit hexadecimal notation; this tool focuses on the 32-bit IPv4 format used in most subnetting work.",
        },
        {
          question: "What happens with an invalid address?",
          answer:
            "Conversion stops and names the offending line, so you can fix the typo instead of trusting an incorrect result.",
        },
      ],
      tips: [
        "A /24 mask means the first three octets are all network bits — easy to confirm visually here.",
        "Convert both the address and the mask to binary to see the boundary line up.",
      ],
    },
  },
  {
    slug: "random-object-generator",
    name: "Random Object Generator",
    path: "/random-object-generator",
    category: "text",
    icon: Dices,
    blurb: "Pick random everyday objects for games and prompts",
    keywords: ["random", "prompt", "game", "idea"],
    inputMode: "none",
    outputLabel: "Random objects",
    fields: [{ name: "count", label: "How many objects", type: "number", defaultValue: "5" }],
    actions: [{ label: "Generate objects", run: (_input, opts) => randomObjects(Number(opts.count || 5)) }],
    seo: {
      title: "Random Object Generator – Free Random Item Picker | ToolsFlow",
      metaDescription:
        "Generate random everyday objects for drawing prompts, improv games, writing exercises and classroom activities. Free and instant.",
      shortDescription: "Pull random everyday objects from a curated list for prompts, games and creative exercises.",
      description: `Creative work often stalls at the blank page, and an arbitrary constraint is one of the fastest ways past it. Being handed "lantern, postcard, skateboard" gives an improv scene, a sketch, or a short story somewhere concrete to start.

This generator draws from a curated list of familiar physical objects — things people can picture immediately — rather than abstract nouns that make a prompt harder rather than more interesting. Choose how many you want, generate, and reroll as often as you like. It also works well as a simple memory game: generate a list, hide it, and try to recall every item.`,
      features: [
        "Curated list of concrete, easily pictured objects",
        "Generate between one and one hundred items",
        "Cryptographically random selection",
        "Instant reroll for a fresh set",
      ],
      howToUse: [
        { step: "Choose how many", detail: "One object for a single prompt, or a batch for a group activity." },
        { step: "Generate", detail: "A fresh random selection appears immediately." },
        { step: "Use or reroll", detail: "Copy the list, or generate again if the set does not spark anything." },
      ],
      useCases: [
        "Drawing and sketching prompts",
        "Improv and drama warm-up exercises",
        "Creative writing constraints",
        "Classroom memory and vocabulary games",
      ],
      faqs: [
        {
          question: "Can the same object appear twice?",
          answer: "Yes. Each pick is independent, so duplicates can occur in larger batches — generate again if you would rather avoid them.",
        },
        {
          question: "Where do the objects come from?",
          answer: "From a hand-picked list of everyday physical items chosen because they are easy to visualise and draw.",
        },
        {
          question: "Is the randomness reliable?",
          answer: "Selection uses the browser's cryptographic random source rather than a predictable pseudo-random sequence.",
        },
      ],
      tips: [
        "Three objects is the sweet spot for a story prompt — enough constraint without being restrictive.",
        "Pair with a timer for quick-fire sketching or improv rounds.",
      ],
    },
  },
  {
    slug: "unicode-to-krutidev",
    name: "Unicode to Krutidev Converter",
    path: "/unicode-to-krutidev",
    category: "text",
    icon: Languages,
    blurb: "Convert Unicode Hindi into legacy Kruti Dev text",
    keywords: ["hindi", "kruti dev", "devanagari", "legacy font"],
    inputMode: "text",
    inputLabel: "Unicode Hindi text",
    placeholder: "यहाँ हिंदी टेक्स्ट पेस्ट करें…",
    outputLabel: "Kruti Dev text",
    actions: [{ label: "Convert to Kruti Dev", run: (input) => unicodeToKrutidev(input) }],
    seo: {
      title: "Unicode to Kruti Dev Converter – Hindi Font Tool | ToolsFlow",
      metaDescription:
        "Convert Unicode Hindi (Devanagari) text into legacy Kruti Dev font characters online. Free, instant and processed inside your browser.",
      shortDescription: "Convert modern Unicode Hindi into legacy Kruti Dev characters for older typing systems and print layouts.",
      description: `Plenty of Indian offices, print shops and government workflows still run on the Kruti Dev keyboard layout, where Hindi is stored as Latin characters that only look like Devanagari when the Kruti Dev font is applied. Text copied from a modern website is Unicode and will not display correctly in those documents.

This converter maps Unicode Devanagari characters to their Kruti Dev equivalents, including the short-i matra, which appears after its consonant in Unicode but before it in Kruti Dev. Remember that the output only looks like Hindi once the Kruti Dev font is selected in your document. Legacy font mapping is inherently approximate, so proofread conjuncts and rare ligatures before sending anything to print.`,
      features: [
        "Handles the short-i matra reordering rule",
        "Covers consonants, vowels, matras and Devanagari digits",
        "Converts long documents in a single pass",
        "Runs offline in the browser — no upload of official text",
      ],
      howToUse: [
        { step: "Paste Unicode Hindi", detail: "Copy from a website, WhatsApp, or any modern editor." },
        { step: "Convert", detail: "Press the button to produce Kruti Dev characters." },
        { step: "Apply the font", detail: "Paste into your document and set the font to Kruti Dev 010 to see Hindi." },
      ],
      useCases: [
        "Preparing copy for print shops that use Kruti Dev",
        "Filling legacy government forms and templates",
        "Updating older documents without retyping",
        "Working with typists trained on the Kruti Dev layout",
      ],
      faqs: [
        {
          question: "Why does the output look like random English letters?",
          answer:
            "That is expected. Kruti Dev stores Hindi as Latin characters; select the Kruti Dev font in your document and it will render as Devanagari.",
        },
        {
          question: "Is the conversion perfect?",
          answer:
            "It covers everyday text well, but legacy font mapping cannot express every conjunct. Proofread complex ligatures before printing.",
        },
        {
          question: "Can I convert back?",
          answer: "Yes — use the companion Kruti Dev to Unicode tool.",
        },
      ],
      tips: [
        "Install Kruti Dev 010 before pasting, otherwise the text will look wrong even when the conversion is correct.",
        "Convert in sections and check each one if the document is going to print.",
      ],
    },
  },
  {
    slug: "krutidev-to-unicode",
    name: "Krutidev to Unicode Converter",
    path: "/krutidev-to-unicode",
    category: "text",
    icon: Languages,
    blurb: "Turn legacy Kruti Dev text into modern Unicode Hindi",
    keywords: ["hindi", "kruti dev", "unicode", "mangal"],
    inputMode: "text",
    inputLabel: "Kruti Dev text",
    placeholder: "Paste Kruti Dev encoded text here…",
    outputLabel: "Unicode Hindi text",
    actions: [{ label: "Convert to Unicode", run: (input) => krutidevToUnicode(input) }],
    seo: {
      title: "Kruti Dev to Unicode Converter – Hindi Text Tool | ToolsFlow",
      metaDescription:
        "Convert legacy Kruti Dev Hindi text into Unicode Devanagari so it displays everywhere. Free online converter that runs in your browser.",
      shortDescription: "Modernise legacy Kruti Dev Hindi into Unicode Devanagari that works on any device or website.",
      description: `Documents typed years ago in Kruti Dev break the moment they leave the machine that has the font installed: the web shows gibberish, phones show gibberish, and search engines cannot index a word of it. Converting to Unicode fixes all of that in one step.

Paste the Kruti Dev text and this tool maps it back to proper Devanagari, restoring the short-i matra to its correct Unicode position before the consonant it belongs to. The result can be published on a website, sent by email, searched, and read on any modern device without installing anything. Given how many glyph variants legacy fonts use, always proofread the converted text before official use.`,
      features: [
        "Reverses the Kruti Dev matra ordering to Unicode rules",
        "Longest-match mapping so multi-character glyphs convert correctly",
        "Output works on the web, mobile and in search",
        "Entirely offline processing for confidential documents",
      ],
      howToUse: [
        { step: "Paste Kruti Dev text", detail: "Copy it out of the old document exactly as it appears." },
        { step: "Convert to Unicode", detail: "The tool rebuilds proper Devanagari characters." },
        { step: "Check and publish", detail: "Proofread, then use the text anywhere — no special font needed." },
      ],
      useCases: [
        "Publishing archived Hindi documents online",
        "Making old records searchable",
        "Migrating legacy content into a modern CMS",
        "Sharing Hindi text that reads correctly on phones",
      ],
      faqs: [
        {
          question: "Do I need a special font for the output?",
          answer: "No. Unicode Devanagari renders with the default fonts on virtually every modern device and browser.",
        },
        {
          question: "Why do a few characters still look wrong?",
          answer:
            "Legacy fonts include glyph variants with no exact Unicode counterpart. Those rare cases need a quick manual correction.",
        },
        {
          question: "Will converted text be searchable on Google?",
          answer: "Yes. That is a major advantage of Unicode — search engines index Devanagari, but not Kruti Dev's Latin substitutes.",
        },
      ],
      tips: [
        "Convert a short paragraph first to confirm the source really is Kruti Dev and not another legacy font.",
        "Proofread numbers and punctuation, which differ most between the two encodings.",
      ],
    },
  },
  {
    slug: "fake-credit-card-generator",
    name: "Fake Credit Card Generator",
    path: "/fake-credit-card-generator",
    category: "web",
    icon: CreditCard,
    blurb: "Luhn-valid test card numbers for development",
    keywords: ["test data", "luhn", "sandbox", "qa", "developer"],
    inputMode: "none",
    outputLabel: "Test card numbers",
    monospace: true,
    fields: [
      {
        name: "brand",
        label: "Card brand",
        type: "select",
        defaultValue: "visa",
        options: [
          { value: "visa", label: "Visa (16 digits)" },
          { value: "mastercard", label: "Mastercard (16 digits)" },
          { value: "amex", label: "American Express (15 digits)" },
          { value: "discover", label: "Discover (16 digits)" },
        ],
      },
      { name: "count", label: "How many", type: "number", defaultValue: "5" },
    ],
    actions: [
      { label: "Generate test cards", run: (_input, opts) => fakeCards(Number(opts.count || 5), opts.brand || "visa") },
    ],
    seo: {
      title: "Fake Credit Card Generator – Luhn Valid Test Numbers | ToolsFlow",
      metaDescription:
        "Generate Luhn-valid fake credit card numbers for testing checkout forms and validation logic. Test data only — these cards hold no funds.",
      shortDescription: "Generate structurally valid dummy card numbers for testing form validation and checkout flows.",
      description: `Every checkout form needs testing, and typing a real card number into a development build is a bad idea. Card numbers follow a published format — an issuer prefix, an account body, and a final Luhn checksum digit — which means valid-looking test numbers can be generated without any connection to a real account.

The numbers produced here pass the Luhn check and match the length and prefix pattern of the selected brand, so your validation logic, input masks and error states can all be exercised properly. They are not linked to any bank, hold no funds and cannot be charged. Use them only in test environments; attempting to use fabricated card details for a real purchase is fraud, and payment providers publish their own dedicated sandbox card numbers for end-to-end payment testing.`,
      features: [
        "Luhn-checksum valid numbers for realistic validation testing",
        "Visa, Mastercard, American Express and Discover formats",
        "Includes dummy expiry dates and CVV values",
        "Generate up to 100 numbers per run",
      ],
      howToUse: [
        { step: "Choose brand and quantity", detail: "Pick the card format your form needs to accept." },
        { step: "Generate", detail: "The list of Luhn-valid test numbers appears instantly." },
        { step: "Use in test only", detail: "Paste into your development or QA environment — never a live transaction." },
      ],
      useCases: [
        "Testing checkout form validation and error states",
        "Verifying card input masks and brand detection",
        "Populating QA and demo databases with dummy data",
        "Teaching how the Luhn algorithm works",
      ],
      faqs: [
        {
          question: "Can these numbers actually be used to buy something?",
          answer:
            "No. They are structurally valid but belong to no account, hold no funds and will be declined. Using fabricated card details for a real purchase is fraud.",
        },
        {
          question: "What does Luhn valid mean?",
          answer:
            "The Luhn algorithm is a checksum that catches typos in card numbers. These numbers satisfy it, so they pass the first validation step in most forms.",
        },
        {
          question: "Should I use these with Stripe or PayPal sandboxes?",
          answer:
            "No — payment providers publish their own specific test card numbers that trigger particular outcomes. Use theirs for end-to-end payment testing.",
        },
      ],
      tips: [
        "Test with each brand: Amex uses 15 digits and a 4-digit CVV, which often breaks form validation.",
        "Also test deliberately invalid numbers to confirm your error messages appear correctly.",
      ],
    },
  },
  {
    slug: "random-ip-generator",
    name: "Random IP Generator",
    path: "/random-ip-generator",
    category: "web",
    icon: Network,
    blurb: "Generate random IPv4 or IPv6 addresses for testing",
    keywords: ["ip", "ipv4", "ipv6", "test data", "network"],
    inputMode: "none",
    outputLabel: "Generated addresses",
    monospace: true,
    fields: [
      {
        name: "version",
        label: "IP version",
        type: "select",
        defaultValue: "ipv4",
        options: [
          { value: "ipv4", label: "IPv4 (dotted decimal)" },
          { value: "ipv6", label: "IPv6 (hexadecimal)" },
        ],
      },
      { name: "count", label: "How many", type: "number", defaultValue: "10" },
    ],
    actions: [
      {
        label: "Generate IP addresses",
        run: (_input, opts) => randomIpsWrapper(Number(opts.count || 10), opts.version === "ipv6" ? "ipv6" : "ipv4"),
      },
    ],
    seo: {
      title: "Random IP Generator – IPv4 & IPv6 Test Addresses | ToolsFlow",
      metaDescription:
        "Generate random IPv4 and IPv6 addresses for testing logs, firewall rules and sample datasets. Free, instant and browser-based.",
      shortDescription: "Create batches of random IPv4 or IPv6 addresses for test data, log samples and demos.",
      description: `Realistic-looking network data is surprisingly useful. Log parsers need varied source addresses to test against, dashboards need sample traffic to look right in a demo, and geo-lookup or rate-limiting logic needs a spread of inputs rather than the same address repeated.

Choose IPv4 for classic dotted-decimal addresses or IPv6 for full hexadecimal ones, set how many you need, and generate the batch. Values come from the browser's cryptographic random source. These are randomly assembled addresses, not a scan of live hosts — some may coincide with real allocations, so treat them purely as test data and never as targets.`,
      features: [
        "IPv4 dotted-decimal and full-length IPv6 output",
        "Up to 500 addresses per batch",
        "Cryptographically random generation",
        "One address per line, ready for scripts and imports",
      ],
      howToUse: [
        { step: "Pick the IP version", detail: "IPv4 for most testing, IPv6 for modern stack coverage." },
        { step: "Set the quantity", detail: "Anything from one address to a batch of five hundred." },
        { step: "Generate and export", detail: "Copy the list or download it as a text file for your fixtures." },
      ],
      useCases: [
        "Seeding log files for parser testing",
        "Populating demo dashboards with varied traffic",
        "Testing firewall and rate-limit rules",
        "Creating sample datasets for training exercises",
      ],
      faqs: [
        {
          question: "Are these real, reachable addresses?",
          answer:
            "They are randomly assembled, so some may coincide with allocated ranges. Use them as test data only — never scan or send traffic to them.",
        },
        {
          question: "Can I restrict output to private ranges?",
          answer:
            "Not yet. For private-range fixtures, generate a batch and filter for the 10.x, 172.16–31.x and 192.168.x prefixes.",
        },
        {
          question: "Is the IPv6 output in shortened form?",
          answer:
            "No — addresses are printed in full eight-group form, which is unambiguous and easier to parse in test fixtures.",
        },
      ],
      tips: [
        "Generate one large batch and reuse it so your test results stay reproducible.",
        "Mix in a few IPv6 addresses; parsers that assume IPv4 often fail on them.",
      ],
    },
  },
];

function randomIpsWrapper(count: number, version: "ipv4" | "ipv6") {
  // Imported lazily through the shared transform module to keep this file declarative.
  return randomIpsImpl(count, version);
}

import { randomIps as randomIpsImpl } from "@/lib/utilityTransforms";
