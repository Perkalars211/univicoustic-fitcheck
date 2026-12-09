/* UniVicoustic distributor fit check, version 2: conversation script, question set and scoring rules.
   No prices, discounts, margins, certification or fire claims belong in this file. */
(function () {
  var PHASES = [
    { name: "Opening and rapport", mins: 2 },
    { name: "Their business", mins: 2 },
    { name: "Market and customers", mins: 2 },
    { name: "Brands and spend", mins: 3 },
    { name: "Launch plans and stock", mins: 4 },
    { name: "Logistics and service", mins: 3 },
    { name: "Coverage", mins: 1 },
    { name: "Close and next steps", mins: 2 }
  ];
  var SECTIONS = ["Scale and channels", "Market fit", "Buying power and intent", "Stock and logistics", "Brand building", "Compliance", "Coverage"];
  var AXES = ["Scale", "Fit", "Intent", "Logistics", "Brand", "Compliance", "Coverage"];
  var VERTICALS = ["Audio", "Architecture & Interior", "VicBooth booths", "DIY"];
  var PRIORITY = ["compliance", "logistics"];

  var QUESTIONS = [
    { key: "size", phase: 1, sec: 0, short: "Company size",
      say: "I'd love to understand your business a little better. Please tell me if any of this is awkward to answer.",
      ask: "Roughly how many people work in your company today?",
      bridge: "Thank you, that gives me a good picture. Now I'd like to hear how you reach your customers.",
      opts: [
        { label: "Fewer than 5 people", pts: 0, follow: "Ask who handles sales today, and who would look after the brand day to day." },
        { label: "5 to 19 people", pts: 1, follow: "Ask how many of them sell, and who would own the brand." },
        { label: "20 to 49 people", pts: 2, follow: "Ask how the team splits between sales, technical and administration." },
        { label: "50 to 99 people", pts: 3, follow: "Ask how many sell to projects or dealers, and whether there is a dedicated brand manager." },
        { label: "100 people or more", pts: 4, follow: "Ask which divisions or countries would be involved, and who decides on new brands." }
      ] },
    { key: "channels", phase: 1, sec: 0, short: "Activities and channels",
      say: "Every partner works a little differently, so I'd like to hear how you do it.",
      ask: "How do you mainly reach your customers today: projects and specifiers, dealers, or retail and online?",
      bridge: "That's really helpful. Let's talk about where you see the best opportunities.",
      opts: [
        { label: "Projects, specifiers or installers, plus dealers", pts: 4, follow: "Ask for a recent project example, and how early they get involved with architects or contractors." },
        { label: "A dealer or trade network in our fields", pts: 3, follow: "Ask how many active dealers they supply and how they support them, for example with training, samples or catalogues." },
        { label: "Mainly retail or online sales", pts: 2, follow: "Ask which platforms and countries, and whether they also serve professionals such as installers or designers." },
        { label: "Mainly other trades, with little contact with acoustics", pts: 1, follow: "Ask what they sell today and what draws them to acoustics. Listen for genuine customer overlap." }
      ] },
    { key: "verticals", phase: 2, sec: 1, short: "Fit with our verticals",
      say: "We work in four areas: Audio, Architecture and Interior, VicBooth acoustic booths, and DIY retail. I'd like to know which make sense in your market.",
      ask: "Where do you see real demand?",
      hint: "Optional: tick the verticals they name. They go in the summary but do not change the score.",
      verticals: true,
      bridge: "Good, thank you. Now let's look at what you carry today and how we would fit alongside it.",
      opts: [
        { label: "No clear demand yet", pts: 0, follow: "Ask what customers say about noise or room acoustics. If demand is unclear, treat this as an early conversation." },
        { label: "One vertical", pts: 2, follow: "Ask why that one and who the typical customer is. Keep the others for a later conversation." },
        { label: "Two verticals", pts: 3, follow: "Ask which would come first, and what would make the second follow." },
        { label: "Three or four verticals", pts: 4, follow: "Ask them to rank the areas. If the answer is \u201Ceverything\u201D, ask for a first priority." }
      ] },
    { key: "brands", phase: 3, sec: 1, short: "Competing brands",
      say: "I'd like to understand how we would sit alongside what you already do.",
      ask: "Which acoustic or booth brands do you carry today, and does any agreement restrict you from carrying other brands?",
      bridge: "Thanks, that's useful context. Now the size of the business on your side.",
      opts: [
        { label: "One or two complementary brands, no conflict", pts: 4, follow: "Ask how they position those brands and where they see a gap we could fill." },
        { label: "No acoustic brand yet; we would be their first", pts: 2, follow: "Ask why now, and what led them to look at acoustics." },
        { label: "Three or more competing brands; we would be one of many", pts: 1, follow: "Ask which brand gets the most attention, and how they would make room for us." },
        { label: "Restricted by a non-compete or supply agreement with a competitor", pts: 0, follow: "Ask what the restriction covers and when it ends. Do not push. Note it and flag it to Dealer & Distributor." }
      ] },
    { key: "spend", phase: 3, sec: 2, short: "Annual acoustics spend",
      say: "Ranges are perfectly fine here. I'm simply trying to understand the scale of your acoustics business.",
      ask: "Roughly how much did you buy in acoustic products, across all brands, in your last full year?",
      hint: "This is their own buying. Do not discuss our prices.",
      bridge: "Thank you. Now let's talk about what a launch with us might look like.",
      opts: [
        { label: "Under €25k, or not shared", pts: 0, follow: "Ask how they see it growing, or whether acoustics is new for them. A rough range is enough." },
        { label: "€25k to €100k", pts: 1, follow: "Ask which product types make up most of it, and what share is project work." },
        { label: "€100k to €250k", pts: 2, follow: "Ask which brands account for most of it, and whether orders come mainly from projects or regular stock." },
        { label: "€250k to €500k", pts: 3, follow: "Ask how they plan purchases through the year and whether they share forecasts with suppliers." },
        { label: "Over €500k", pts: 4, follow: "Ask how many suppliers share it, and what would make them add another." }
      ] },
    { key: "launch", phase: 4, sec: 2, short: "First-year launch investment",
      say: "Launching a brand well takes some investment, from marketing to samples and training.",
      ask: "In the first year, roughly how much would you invest in launching UniVicoustic: marketing, displays, samples, training and events?",
      bridge: "That's good to know. Let's talk about a first order.",
      opts: [
        { label: "Nothing planned yet", pts: 0, follow: "Ask what support they would expect from us and who would own the brand. Note it without judgement." },
        { label: "Under €10k", pts: 1, follow: "Ask what that would cover first: samples, displays or training." },
        { label: "€10k to €25k", pts: 2, follow: "Ask how they would split it between marketing, displays and events." },
        { label: "€25k to €50k", pts: 3, follow: "Ask who would own the plan and which trade shows or events they would use." },
        { label: "Over €50k", pts: 4, follow: "Ask for the timeline and whether a launch plan already exists on paper." }
      ] },
    { key: "opening", phase: 4, sec: 2, short: "Opening order",
      say: "I'm not asking for a commitment, just your first thinking.",
      ask: "What size of opening order do you have in mind?",
      hint: "Record their range. Do not react to it or agree anything.",
      bridge: "Thank you. A couple of questions on marketing and stock.",
      opts: [
        { label: "Not decided yet", pts: 0, follow: "Ask what they would need to see before deciding, such as samples, a visit or training." },
        { label: "Under €25k", pts: 1, follow: "Ask whether that is for stock, samples or a first project." },
        { label: "€25k to €75k", pts: 2, follow: "Ask what the mix of product areas would be." },
        { label: "€75k to €150k", pts: 3, follow: "Ask what timing they have in mind and what it depends on." },
        { label: "Over €150k", pts: 4, follow: "Ask how they built that figure and what would need to be true for them to place it." }
      ] },
    { key: "marketing", phase: 4, sec: 4, short: "Marketing and showroom",
      say: "A brand does best when the partner really shows it off.",
      ask: "What marketing would you put behind the brand, and would you show it in a showroom or with display units?",
      bridge: "Great. Now, on stock.",
      opts: [
        { label: "Marketing team, plus showroom or display space committed", pts: 4, follow: "Ask what space, what timing, and who would own it." },
        { label: "Marketing team; showroom space still to be agreed", pts: 3, follow: "Ask what would help them decide, such as display units, layouts or training." },
        { label: "Website and social channels only, no showroom", pts: 2, follow: "Ask how they find project leads today, and whether they would use our content." },
        { label: "Little or no marketing; relies on sales calls", pts: 1, follow: "Ask how new customers find them today. Keep it practical, not critical." }
      ] },
    { key: "stock", phase: 4, sec: 3, short: "Stock holding",
      say: "Availability matters a great deal to customers, so I'd like to talk about stock.",
      ask: "Would you hold UniVicoustic stock, or order only against customer orders?",
      bridge: "Thank you. Now let's talk about how goods would be handled day to day.",
      opts: [
        { label: "Order only against customer orders", pts: 0, follow: "Ask what would make stock worth holding, such as a project pipeline. It may simply be too early." },
        { label: "Samples and display units only", pts: 1, follow: "Ask how many sample sets their team and dealers would need." },
        { label: "Core lines, up to 4 weeks of cover", pts: 2, follow: "Ask which lines they expect to move fastest." },
        { label: "Core lines, 4 to 12 weeks of cover", pts: 3, follow: "Ask which lines, and how they would plan replenishment." },
        { label: "Broad range, over 12 weeks of cover", pts: 4, follow: "Ask about space, and how they handle bulky goods." }
      ] },
    { key: "logistics", phase: 5, sec: 3, short: "Logistics",
      say: "Panels and booths are bulky, so I'd like to understand how goods would be handled on your side.",
      ask: "Is your logistics in-house or outsourced to a third-party logistics provider, and can it handle bulky goods such as panels and booth crates?",
      bridge: "Good, thank you. And on bringing the goods in.",
      opts: [
        { label: "Own warehouse and own delivery", pts: 4, follow: "Ask about space, unloading and how far their delivery reaches." },
        { label: "Own warehouse, carriers for delivery", pts: 3, follow: "Ask which carriers they use for bulky goods." },
        { label: "3PL partner already handling bulky goods", pts: 3, follow: "Ask who the provider is and which services it handles for them." },
        { label: "3PL not yet chosen, or no bulky-goods experience", pts: 1, follow: "Ask what they have considered, and offer to share what works for other partners." },
        { label: "No warehouse or logistics set-up", pts: 0, ko: "hold", follow: "Ask how they would handle a first delivery. Note it as a gap and do not judge." }
      ] },
    { key: "import", phase: 5, sec: 3, short: "Import capability",
      say: "Goods would come from Portugal and, for some ranges, from outside the EU.",
      ask: "How experienced are you with importing goods?",
      bridge: "Thanks. Now, installation and advice.",
      opts: [
        { label: "Regular importer, or in the same customs area as Portugal", pts: 4, follow: "Ask whether they use a customs broker and have a preferred way of shipping." },
        { label: "Regular importer, but only within their own region", pts: 3, follow: "Ask about any experience with goods from outside the EU." },
        { label: "Occasional imports through a forwarder", pts: 2, follow: "Ask which forwarder they use, and say we can help with documents." },
        { label: "Never imported; would need our help", pts: 1, follow: "Ask who would handle customs. This may need support, so note it." }
      ] },
    { key: "aftersales", phase: 5, sec: 4, short: "After-sales and installation",
      say: "Acoustic products sell on good advice and good installation.",
      ask: "Who would give acoustic advice and install the products for your customers?",
      bridge: "Perfect. Now, a quick word on where you work today.",
      opts: [
        { label: "Own acoustic advice and own installers", pts: 4, follow: "Ask how many people, and what experience they have with wall and ceiling panels or booths." },
        { label: "Own advice; installers through partners", pts: 3, follow: "Ask how they choose and manage their installers." },
        { label: "Partner installers; expects advice from us", pts: 2, follow: "Say we can talk about how project support would work, and ask how requests would reach us." },
        { label: "Expects UniVicoustic to handle both", pts: 1, follow: "Explain that the local customer relationship stays with the partner, and ask who customers would call." }
      ] },
    { key: "coverage", phase: 6, sec: 6, short: "Coverage today",
      say: "I'd also like to know where you work today, so I understand your reach.",
      ask: "Which regions or countries do you cover today?",
      hint: "Record what they tell you. Do not discuss or promise any future areas on the call.",
      bridge: "Thank you, that's clear. Before we wrap up, there is one standard step.",
      opts: [
        { label: "Not shared, or not clear yet", pts: 0, follow: "Ask where most of their customers are, and which cities or regions matter most." },
        { label: "One city or region", pts: 1, follow: "Ask how far their deliveries and projects reach, and whether they work with partners elsewhere." },
        { label: "One country", pts: 2, follow: "Ask which parts of the country they know best and whether they have several locations." },
        { label: "Several countries", pts: 3, follow: "Ask how they organise it: own offices, agents or sub-dealers, or online." },
        { label: "Many countries, with their own network", pts: 4, follow: "Ask which markets are strongest and who looks after each one." }
      ] },
    { key: "compliance", phase: 7, sec: 5, short: "Compliance",
      say: "Before we wrap up, there's one standard step we ask of every partner.",
      ask: "We'll need your company registration, VAT number, owners and a signed code of conduct. Is there anything we should know about?",
      hint: "Check the VAT number in VIES and screen owners and directors. Any red flag ends the check as No-go.",
      bridge: "Thank you, that covers everything I wanted to ask.",
      opts: [
        { label: "Registration, VAT and owners confirmed; will sign the code of conduct", pts: 4, follow: "Thank them, and say the documents list will follow after the call." },
        { label: "Documents to follow; no concerns so far", pts: 3, follow: "Ask when they can send them and who the contact is." },
        { label: "Not yet checked, or details unclear (for example, conflicting addresses)", pts: 1, ko: "hold", follow: "Do not push. Say the details will be confirmed in writing, and note what is unclear." },
        { label: "Red flag: sanctions link, unexplained owners, or refuses the code of conduct", pts: 0, ko: "nogo", follow: "Stay neutral and polite and do not discuss it further. Record it and tell Dealer & Distributor." }
      ] }
  ];

  var OBJECTIONS = [
    { q: "\u201CWe already carry brand X.\u201D",
      a: "That's good to hear, it tells me you know the category. We're not asking you to replace anyone. Which needs does that brand not cover for your customers? Partners often add a second brand for one particular area." },
    { q: "\u201CWill you help with samples and displays?\u201D",
      a: "We can certainly talk about that once we know your plans. Could you tell me which product areas and which customers you'd show them to? I'll note what you need and make sure the right person follows up." },
    { q: "\u201CIt's too early to commit to stock.\u201D",
      a: "That's fine. Many partners begin with samples and display units and order against projects. What would you need to see to feel ready for stock? I'll note it for later." },
    { q: "\u201CCan you send me prices first?\u201D",
      a: "Of course we'll come to that. Our commercial team handles pricing once we've agreed there is a fit, so I don't want to quote on this call. I can send an overview of the ranges. Which product areas matter most to you?" },
    { q: "\u201CWhat makes you different?\u201D",
      a: "We have our own production in Portugal, PET acoustic panels made in India, and four areas: Audio, Architecture and Interior, VicBooth booths and DIY. I'd rather hear what your customers need, then show you where we fit." },
    { q: "\u201CWe're too small for a brand like yours.\u201D",
      a: "Partners come in all sizes. Let's start with what feels realistic, perhaps one product area, and see how it goes." },
    { q: "\u201CI need to talk to my colleagues.\u201D",
      a: "Of course. Who else should be involved? I can send a short summary of today's call for you to share, and we can agree a time to speak again." },
    { q: "\u201CWhat about technical documents or test reports?\u201D",
      a: "Our technical team looks after those, and I'd rather they send you exactly what you need than answer from memory. Which products or projects do you have in mind?" }
  ];

  window.FITCHECK = {
    version: "2.0",
    PHASES: PHASES,
    SECTIONS: SECTIONS,
    AXES: AXES,
    VERTICALS: VERTICALS,
    PRIORITY: PRIORITY,
    QUESTIONS: QUESTIONS,
    OBJECTIONS: OBJECTIONS,
    GO_PCT: 70,
    HOLD_PCT: 50,
    MIN_ANSWERS: 10
  };
})();
