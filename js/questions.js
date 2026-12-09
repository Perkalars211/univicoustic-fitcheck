/* UniVicoustic distributor fit check: question bank and scoring rules.
   No prices, discounts, margins or certification claims belong in this file. */
(function () {
  var SECTIONS = ["Scale and channels", "Market fit", "Buying power and intent", "Stock and logistics", "Brand building", "Credit and compliance", "Territory"];
  var AXES = ["Scale", "Fit", "Intent", "Logistics", "Brand", "Credit", "Territory"];
  var VERTICALS = ["Audio", "Architecture & Interior", "VicBooth booths", "DIY"];
  var PRIORITY = ["compliance", "credit", "logistics"];

  var QUESTIONS = [
    { key: "size", sec: 0, short: "Company size", title: "Company size",
      say: "To start, roughly how many people work in your company today?",
      opts: [
        { label: "Fewer than 5 people", pts: 0 },
        { label: "5 to 19 people", pts: 1 },
        { label: "20 to 49 people", pts: 2 },
        { label: "50 to 99 people", pts: 3 },
        { label: "100 people or more", pts: 4 }
      ] },
    { key: "channels", sec: 0, short: "Activities and channels", title: "Activities and channels",
      say: "How do you mainly reach your customers today: projects and specifiers, dealers, or retail and online?",
      opts: [
        { label: "Projects, specifiers or installers, plus dealers", pts: 4 },
        { label: "A dealer or trade network in our fields", pts: 3 },
        { label: "Mainly retail or online sales", pts: 2 },
        { label: "Mainly other trades, with little contact with acoustics", pts: 1 }
      ] },
    { key: "verticals", sec: 1, short: "Fit with our verticals", title: "Fit with our verticals",
      say: "We work in four areas: Audio, Architecture and Interior, VicBooth acoustic booths, and DIY. Where do you see real demand in your market?",
      hint: "Optional: tick the verticals they name. They go in the summary but do not change the score.",
      verticals: true,
      opts: [
        { label: "No clear demand yet", pts: 0 },
        { label: "One vertical", pts: 2 },
        { label: "Two verticals", pts: 3 },
        { label: "Three or four verticals", pts: 4 }
      ] },
    { key: "brands", sec: 1, short: "Competing brands", title: "Competing brands carried",
      say: "Which acoustic or booth brands do you carry today, and does any of them have exclusivity or non-compete terms with you?",
      opts: [
        { label: "One or two complementary brands, no conflict", pts: 4 },
        { label: "No acoustic brand yet; we would be their first", pts: 2 },
        { label: "Three or more competing brands; we would be one of many", pts: 1 },
        { label: "Exclusive or non-compete terms with a competitor", pts: 0 }
      ] },
    { key: "spend", sec: 2, short: "Annual acoustics spend", title: "Current annual spend in acoustics",
      say: "Roughly how much did you buy in acoustic products, across all brands, in your last financial year? A range is fine.",
      hint: "This is their own buying. Do not discuss our prices.",
      opts: [
        { label: "Under €25k, or not shared", pts: 0 },
        { label: "€25k to €100k", pts: 1 },
        { label: "€100k to €250k", pts: 2 },
        { label: "€250k to €500k", pts: 3 },
        { label: "Over €500k", pts: 4 }
      ] },
    { key: "launch", sec: 2, short: "First-year launch investment", title: "First-year launch investment",
      say: "In the first year with UniVicoustic, roughly how much would you invest in the launch itself: marketing, displays, samples, training and events?",
      opts: [
        { label: "Nothing planned yet", pts: 0 },
        { label: "Under €10k", pts: 1 },
        { label: "€10k to €25k", pts: 2 },
        { label: "€25k to €50k", pts: 3 },
        { label: "Over €50k", pts: 4 }
      ] },
    { key: "opening", sec: 2, short: "Opening order", title: "Opening order",
      say: "And what size of opening order do you have in mind?",
      hint: "Record their range. Do not react to it or agree anything.",
      opts: [
        { label: "Not decided yet", pts: 0 },
        { label: "Under €25k", pts: 1 },
        { label: "€25k to €75k", pts: 2 },
        { label: "€75k to €150k", pts: 3 },
        { label: "Over €150k", pts: 4 }
      ] },
    { key: "stock", sec: 3, short: "Stock holding", title: "Stock holding",
      say: "Would you hold UniVicoustic stock, or order only against customer orders?",
      opts: [
        { label: "Order only against customer orders", pts: 0 },
        { label: "Samples and display units only", pts: 1 },
        { label: "Core lines, up to 4 weeks of cover", pts: 2 },
        { label: "Core lines, 4 to 12 weeks of cover", pts: 3 },
        { label: "Broad range, over 12 weeks of cover", pts: 4 }
      ] },
    { key: "logistics", sec: 3, short: "Logistics", title: "Logistics: in-house or 3PL",
      say: "Is your logistics in-house or outsourced to a third-party logistics provider, and can it handle bulky goods such as panels and booth crates?",
      opts: [
        { label: "Own warehouse and own delivery", pts: 4 },
        { label: "Own warehouse, carriers for delivery", pts: 3 },
        { label: "3PL partner already handling bulky goods", pts: 3 },
        { label: "3PL not yet chosen, or no bulky-goods experience", pts: 1 },
        { label: "No warehouse or logistics set-up", pts: 0, ko: "hold" }
      ] },
    { key: "import", sec: 3, short: "Import capability", title: "Import capability",
      say: "How experienced are you with importing goods, from Portugal and, for some ranges, from outside the EU?",
      opts: [
        { label: "Regular importer, or in the same customs area as Portugal", pts: 4 },
        { label: "Regular importer, but only within their own region", pts: 3 },
        { label: "Occasional imports through a forwarder", pts: 2 },
        { label: "Never imported; would need our help", pts: 1 }
      ] },
    { key: "marketing", sec: 4, short: "Marketing and showroom", title: "Marketing and showroom",
      say: "What marketing would you put behind the brand, and would you show it in a showroom or with display units?",
      opts: [
        { label: "Marketing team, plus showroom or display space committed", pts: 4 },
        { label: "Marketing team; showroom space still to be agreed", pts: 3 },
        { label: "Website and social channels only, no showroom", pts: 2 },
        { label: "Little or no marketing; relies on sales calls", pts: 1 }
      ] },
    { key: "aftersales", sec: 4, short: "After-sales and installation", title: "After-sales and installation",
      say: "Who would give acoustic advice and install the products for your customers?",
      opts: [
        { label: "Own acoustic advice and own installers", pts: 4 },
        { label: "Own advice; installers through partners", pts: 3 },
        { label: "Partner installers; expects advice from us", pts: 2 },
        { label: "Expects UniVicoustic to handle both", pts: 1 }
      ] },
    { key: "credit", sec: 5, short: "Credit and payment", title: "Credit and payment expectations",
      say: "To set up an account we run a standard credit check, and Finance sets any limit afterwards. How do you expect to pay on the first orders?",
      hint: "Credit limits are set by Finance after the call, never on it.",
      opts: [
        { label: "Prepayment or secured terms are fine; accounts can be shared", pts: 4 },
        { label: "Open to a credit check and sharing accounts; terms after approval", pts: 3 },
        { label: "Credit check yes, but cannot share accounts", pts: 2 },
        { label: "Expects open credit from the first order", pts: 1 },
        { label: "Will not allow a credit check or share financial information", pts: 0, ko: "hold" }
      ] },
    { key: "territory", sec: 6, short: "Territory and exclusivity", title: "Territory and exclusivity",
      say: "Which territory would you like, and what do you expect on exclusivity?",
      hint: "Record what they ask for. Do not agree to anything on the call.",
      opts: [
        { label: "Non-exclusive start, open to exclusivity later on performance", pts: 4 },
        { label: "Exclusive for a clear territory, in return for commitments", pts: 3 },
        { label: "Not discussed yet", pts: 2 },
        { label: "Exclusive, but offers no commitments", pts: 1 },
        { label: "Wide exclusivity across countries or verticals, with no targets", pts: 0 }
      ] },
    { key: "compliance", sec: 5, short: "Compliance", title: "Compliance checks",
      say: "Last, a standard step for every partner: we need your company registration, VAT number, owners and a signed code of conduct. Is there anything we should know about?",
      hint: "Check the VAT number in VIES and screen owners and directors. Any red flag ends the check as No-go.",
      opts: [
        { label: "Registration, VAT and owners confirmed; will sign the code of conduct", pts: 4 },
        { label: "Documents to follow; no concerns so far", pts: 3 },
        { label: "Not yet checked, or details unclear (for example, conflicting addresses)", pts: 1, ko: "hold" },
        { label: "Red flag: sanctions link, unexplained owners, or refuses the code of conduct", pts: 0, ko: "nogo" }
      ] }
  ];

  window.FITCHECK = {
    version: "1.0",
    SECTIONS: SECTIONS,
    AXES: AXES,
    VERTICALS: VERTICALS,
    PRIORITY: PRIORITY,
    QUESTIONS: QUESTIONS,
    GO_AT: 42,
    HOLD_AT: 30
  };
})();
