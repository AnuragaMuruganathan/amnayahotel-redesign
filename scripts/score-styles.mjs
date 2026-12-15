// Scores all 120 catalogue styles against Amnaya Resort Kuta.
// Seven 0–10 judgement scores per style, in the order of WEIGHTS. Run: node scripts/score-styles.mjs
import fs from "node:fs";

const WEIGHTS = [
  ["Brand", 25], ["Audience", 20], ["Industry", 15], ["Content", 15],
  ["Assets", 10], ["Distinct", 10], ["A11y/perf", 5],
];

// id | name | brand audience industry content assets distinct a11y | note
const DATA = `
1|Glassmorphism|2 4 3 4 2 2 4|Blur panels hide the photography and weaken contrast
2|Claymorphism|2 3 2 3 1 4 6|Playful and toy-like; wrong price point
3|Neumorphism|2 3 2 2 1 3 2|Low contrast; booking controls become unclear
4|Swiss / International Typographic Style|4 6 5 8 4 5 9|Clear, but too neutral for a craft-led Balinese house
5|Brutalism|1 2 1 3 1 6 6|Opposite of caring hospitality
6|Neo-Brutalism|1 2 1 3 1 5 6|Loud outlines fight the logo
7|Flat Design|4 5 4 6 3 2 8|Serviceable, forgettable
8|Material Design|3 5 3 7 2 1 9|Reads as an app, not a resort
9|Editorial / Luxury Minimalism|7 8 8 7 6 4 8|Strong fit, but the default for hotels and already used twice in the registry
10|Ultra-Minimalism|4 6 6 4 3 4 9|Strips out the pattern and warmth the brand relies on
11|Dark Luxury|6 7 8 6 7 4 6|Suits the coffee brown, but too nocturnal for a family resort
12|Organic Modernism|10 9 9 8 9 7 8|Near-literal match to the brand's own words: modern-ethnic with natural elements
13|Contemporary Editorial|7 8 7 8 6 5 8|Good content handling; carries no Balinese cue
14|Futuristic / Sci-Fi UI|0 1 1 3 0 5 4|No link to the brand
15|Surrealism|2 3 3 3 3 8 5|Would undermine trust before booking
16|3D / Spatial UI|2 4 4 4 2 7 3|Heavy, and real photos already do the job
17|Aurora / Mesh Gradient UI|1 3 2 3 1 2 6|Generic tech look
18|Cinematic Scrollytelling|6 7 7 5 7 6 4|Emotional, but slows guests who came to check dates
19|Generative / Procedural Design|6 5 5 5 8 9 5|Useful as a technique for the lattice, not as a surface style
20|Y2K / Retro-Futurism|0 2 1 3 0 6 5|Wrong era and mood
21|Vintage / Retro|4 4 5 5 4 5 7|The resort is contemporary, not nostalgic
22|Memphis Design|2 3 2 4 2 7 6|Shape play without cultural grounding
23|Hand-Drawn / Doodle UI|4 5 4 5 3 6 7|Too casual for a four-star resort
24|Pixel Art / 8-Bit UI|0 1 0 2 0 7 5|No link to the brand
25|Skeuomorphism|3 4 3 4 4 5 4|Literal wood and stone would look like a theme park
26|Neubrutalism|1 2 1 3 1 5 6|As #6
27|Bento Grid|3 5 4 7 4 2 8|Product-marketing grid; overused
28|Bento Editorial|5 6 6 7 5 3 8|Used four times in the registry
29|Monochromatic UI|6 6 6 6 7 4 7|Brown-only would flatten the crimson and teal photography
30|Duotone|4 4 4 4 4 5 7|Recolours food and rooms guests need to see truthfully
31|Maximalism|4 4 4 4 6 7 4|Interiors are rich; the interface should not compete
32|Swiss Punk|1 2 1 4 1 7 5|Too abrasive
33|Organic / Biomorphic UI|6 6 6 6 5 5 7|Natural, but loses the precise geometry of the lattice
34|Liquid UI|3 4 3 3 2 5 4|Effect without meaning here
35|Holographic UI|0 2 1 2 0 5 4|No link to the brand
36|Data-Dense Dashboard UI|0 2 1 4 0 2 7|Wrong product type
37|Editorial Brutalism|2 3 3 5 3 6 7|Too severe
38|Motion-First UI|4 5 5 4 4 5 3|Motion should support booking, not lead
39|Parallax Layering|4 5 5 4 5 3 3|Dated, and layers cause overlap
40|Glass + 3D Hybrid|1 3 2 3 1 4 2|As #1 and #16
41|Soft Minimalism|6 8 7 6 5 3 8|Calm and safe, little identity
42|Art Deco|6 6 7 6 6 7 7|Geometry and gold fit, but the reference is Gatsby rather than Bali
43|Bauhaus|4 4 4 6 4 6 8|Geometry without craft or warmth
44|Swiss Neo-Minimalism|4 6 5 7 4 4 9|Better for software
45|Collage UI|5 5 5 5 6 6 6|Works for a gallery, not for rooms
46|Tactile / Textural UI|8 7 7 6 8 6 6|Carved wood and stone suit it; image-heavy textures cost speed
47|Isometric UI|2 3 2 4 1 5 6|Illustration would replace real photos
48|Retro Terminal UI|0 1 0 2 0 6 6|No link to the brand
49|High-Contrast Accessibility-First UI|5 7 6 8 4 3 10|Adopted as a quality bar, not a look
50|Adaptive / Contextual UI|4 6 5 6 3 4 7|A behaviour, not a visual language
51|Material You / Dynamic Color|3 5 3 6 2 3 8|Brand palette must stay fixed
52|Fluent Design|2 4 3 6 1 2 8|Desktop software look
53|Atomic Design System|4 5 5 7 4 1 8|Used as component method only
54|Card-Based UI|4 6 5 7 4 1 8|This is the problem on the current site
55|Neumorphic Glass UI|1 3 2 2 1 3 2|Low contrast
56|Frosted Glass UI|3 4 4 4 3 2 4|As #1
57|Gradient Mesh Design|1 3 2 3 1 2 6|As #17
58|Liquid Glass UI|2 4 3 4 2 4 3|Suggested by the generic tool search; tied to Apple platforms
59|Kinetic Typography|4 5 5 4 4 6 6|Used seven times in the registry
60|Typography-First Design|5 6 5 7 4 5 8|Undersells excellent photography
61|Magazine Grid Layout|6 7 6 8 6 4 8|Useful for long reading pages such as About Bali
62|Asymmetric Grid Design|7 7 7 8 7 5 8|Chosen as a layout method
63|Split-Screen Layout|6 7 7 6 7 3 8|Used five times in the registry
64|Full-Bleed Image Design|7 8 9 6 9 4 6|Chosen as a layout method; the photos can carry it
65|Immersive Full-Screen UI|6 7 7 4 7 4 5|Hides practical information
66|One-Page Scrolling Design|4 5 5 3 4 2 7|Too much content: rooms, dining, spa, services, safety
67|Horizontal Scrolling UI|4 4 5 4 5 5 4|Awkward for booking; fine for one photo strip
68|Modular Design|5 6 5 7 5 3 8|Structure only
69|Layered UI|5 5 5 5 5 4 5|Overlap risk
70|Floating UI|3 4 4 4 3 3 5|Weak grounding
71|Micro-interaction-Driven UI|6 7 6 6 5 5 7|Adopted quietly for controls
72|Scroll-Triggered Animation Design|6 6 6 6 5 3 5|Used seven times in the registry
73|Morphing UI|7 6 6 6 8 8 6|Chosen as the interaction method: the lattice opens
74|Magnetic Interaction Design|2 4 3 3 2 4 4|Cursor effects distract and fail on touch
75|Cursor-Interactive Design|2 4 3 3 2 4 3|As #74
76|WebGL / Shader-Based Design|3 4 4 3 4 7 2|SVG gives the same effect at a fraction of the cost
77|Particle-Based UI|1 2 2 2 1 4 2|Decoration
78|Liquid Distortion Effects|3 4 4 3 3 5 2|Distorts rooms guests need to judge
79|Kinetic Grid Design|5 5 4 5 5 7 4|Interesting, but unsettles reading
80|Parallax Storytelling|5 6 6 4 6 4 3|As #39
81|Organic Shapes Design|6 6 6 6 6 4 7|Blob shapes are generic; the lattice is owned
82|Geometric Minimalism|9 8 7 8 10 8 8|Turns the brand's six-petal lattice into a working system
83|Abstract Expressionism|2 2 2 2 2 7 5|Too arbitrary
84|Avant-Garde Design|2 2 2 3 2 8 5|Alienates family travellers
85|Experimental Typography|2 3 2 3 2 7 4|Harms readability
86|Neo-Retro Design|3 4 4 5 3 5 7|Wrong era
87|Cyberpunk UI|0 1 0 2 0 5 4|No link to the brand
88|Vaporwave|0 1 1 2 0 5 4|No link to the brand
89|Synthwave|0 1 1 2 0 5 4|No link to the brand
90|Gothic / Dark Editorial|2 3 3 4 3 6 5|Too sombre
91|Art Nouveau|6 5 6 5 6 7 6|The tree emblem suits it, the architecture does not
92|Mid-Century Modern|7 7 7 7 6 6 8|Furniture and pendants fit; no Balinese reference
93|Scandinavian Minimalism|4 7 5 7 3 3 9|Wrong climate and culture
94|Japanese Minimalism|4 7 6 6 3 4 9|Wrong culture
95|Wabi-Sabi Design|6 6 7 5 5 6 7|Amnaya is polished rather than weathered
96|Japandi Design|5 8 7 6 4 4 8|Generic wellness look; wrong culture
97|Biophilic Design|8 8 8 6 8 5 7|Strong second layer; the photographs already supply the planting
98|Earthy Minimalism|8 8 8 7 8 5 8|Very close; loses to #12 on architecture and geometry
99|Mediterranean Design|3 5 6 6 3 4 8|Wrong region
100|Coastal Minimalism|4 7 7 6 3 3 8|Kuta is beachside, but this resort is a garden courtyard
101|Luxury Editorial|7 8 9 7 7 4 7|Strong, but the expected hotel answer
102|High-Fashion Art Direction|3 4 4 4 4 7 6|Cold
103|Monastic Minimalism|3 5 6 5 3 5 9|Too austere for families
104|Soft UI|3 5 4 4 2 2 4|Weak affordances
105|High-Contrast Brutalism|1 2 1 4 1 6 7|Opposite of the brand
106|Swiss Modernism|4 6 5 8 4 4 9|As #4
107|International Style|4 5 5 7 4 4 9|As #4
108|Corporate Minimalism|3 6 5 7 3 1 9|Anonymous
109|Enterprise UI|1 3 2 6 1 1 8|Wrong product type
110|Government / Civic UI|1 4 2 7 1 1 10|Useful model for the safety page only
111|Dashboard-Centric Design|0 2 1 4 0 1 7|Wrong product type
112|Command-Center UI|0 1 1 3 0 4 5|Wrong product type
113|Terminal / CLI-Inspired UI|0 1 0 2 0 5 6|No link to the brand
114|Retro Computing UI|0 1 0 2 0 6 5|No link to the brand
115|Industrial UI|2 3 3 5 3 5 7|Concrete columns aside, wrong mood
116|Technical Blueprint Design|3 4 3 6 4 6 8|One idea kept: rooms drawn to scale
117|Wireframe Aesthetic|1 2 1 4 1 5 7|Looks unfinished
118|Blueprint / Schematic UI|3 4 3 6 4 6 8|As #116
119|Data Visualization-First Design|1 3 2 5 1 4 7|Little data to show
120|AI-Native Interface Design|0 3 2 4 0 2 6|Wrong product type
`.trim().split("\n").map((line) => {
  const [id, name, s, note] = line.split("|");
  const scores = s.split(" ").map(Number);
  if (scores.length !== 7) throw new Error(`Bad row: ${line}`);
  const total = scores.reduce((sum, v, i) => sum + v * WEIGHTS[i][1], 0) / 10;
  return { id: Number(id), name, scores, note, total };
});

if (DATA.length !== 120 || new Set(DATA.map((d) => d.id)).size !== 120) throw new Error("Expected 120 styles");

const ranked = [...DATA].sort((a, b) => b.total - a.total);
const rank = new Map(ranked.map((d, i) => [d.id, i + 1]));
const head = `| # | Style | ${WEIGHTS.map(([n, w]) => `${n} ${w}%`).join(" | ")} | Score | Rank | Note |\n|--:|---|${"--:|".repeat(9)}---|\n`;
const row = (d) => `| ${d.id} | ${d.name} | ${d.scores.join(" | ")} | **${d.total.toFixed(1)}** | ${rank.get(d.id)} | ${d.note} |`;
fs.writeFileSync("docs/style-evaluation.md",
`# Style evaluation: all 120 styles

Generated by \`scripts/score-styles.mjs\`. Scores run from 0 to 10 and are design judgements, not measurements.
The total is the weighted sum out of 100.

## Top 12

${head}${ranked.slice(0, 12).map(row).join("\n")}

## Full catalogue

${head}${DATA.map(row).join("\n")}
`);
console.log(ranked.slice(0, 14).map((d) => `${d.total.toFixed(1)} #${d.id} ${d.name}`).join("\n"));
