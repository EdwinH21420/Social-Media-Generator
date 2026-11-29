// Starting data for Apex Studio Codes. Everything here can be edited in the app.

export const GROUPS = {
  grow: { name: 'Grow', desc: 'Useful tips that get saved and shared', color: '#7FD1B9' },
  engage: { name: 'Engage', desc: 'Polls and questions that get comments', color: '#F2C14E' },
  trust: { name: 'Trust', desc: 'Proof, people and work', color: '#9DB7FF' },
  sell: { name: 'Sell', desc: 'Offers, sales and services', color: '#F2A69A' },
  announce: { name: 'Announce', desc: 'News, hours and seasonal', color: '#C9A7F5' },
  blank: { name: 'Blank', desc: 'Branded backgrounds, no text', color: '#8FB0BF' },
};

export const BRAND_GRADIENTS = [
  { name: 'Apex sky', fill: { type: 'linear', angle: 135, stops: [[0, '#7895B7'], [0.55, '#B3CBE0'], [1, '#DEF9FE']] } },
  { name: 'Ice', fill: { type: 'linear', angle: 135, stops: [[0, '#7895B7'], [1, '#DEF9FE']] } },
  { name: 'Mist', fill: { type: 'linear', angle: 135, stops: [[0, '#B3CBE0'], [1, '#DEF9FE']] } },
  { name: 'Night glow', fill: { type: 'radial', cx: 0.5, cy: 0.3, r: 0.75, stops: [[0, '#1C4253'], [1, '#0B2530']] } },
  { name: 'Deep', fill: { type: 'linear', angle: 160, stops: [[0, '#14323F'], [1, '#071820']] } },
  { name: 'Coral dusk', fill: { type: 'linear', angle: 135, stops: [[0, '#0B2530'], [0.7, '#3A4A5A'], [1, '#F2A69A']] } },
];

export const BUILTIN_LOGOS = [
  { id: 'brand:mark-navy', name: 'Mark – navy', w: 264, h: 323 },
  { id: 'brand:mark-light', name: 'Mark – ice', w: 264, h: 323 },
  { id: 'brand:mark-white', name: 'Mark – white', w: 264, h: 323 },
  { id: 'brand:banner-navy', name: 'Logo + name – navy', w: 1292, h: 166 },
  { id: 'brand:banner-light', name: 'Logo + name – ice', w: 1292, h: 166 },
  { id: 'brand:banner-white', name: 'Logo + name – white', w: 1292, h: 166 },
  { id: 'brand:wordmark-navy', name: 'Name only – navy', w: 1085, h: 53 },
  { id: 'brand:wordmark-light', name: 'Name only – ice', w: 1085, h: 53 },
];

export const FONTS = ['Archivo', 'Inter', 'Montserrat', 'Poppins', 'Space Grotesk', 'Bebas Neue', 'Playfair Display'];

export function defaultDB() {
  return {
    version: 1,
    updatedAt: 0,
    brand: {
      name: 'Apex Studio Codes',
      tagline: 'Web & Cyber Solutions',
      website: 'apexstudiocodes.co.uk',
      location: 'Somerset',
      email: '',
      phone: '',
      handle: '@apexstudiocodes',
      colours: [
        { name: 'Navy', hex: '#0B2530' }, { name: 'Deep', hex: '#14323F' }, { name: 'Panel', hex: '#1C3A47' },
        { name: 'Steel', hex: '#7895B7' }, { name: 'Mist', hex: '#B3CBE0' }, { name: 'Ice', hex: '#DEF9FE' },
        { name: 'Coral', hex: '#F2A69A' }, { name: 'White', hex: '#FFFFFF' },
      ],
      headingFont: 'Archivo',
      bodyFont: 'Archivo',
      voice: 'Friendly, plain English, no jargon. Helpful first, salesy second.',
    },
    postTypes: [
      { id: 'tip', name: 'Quick tip', group: 'grow' },
      { id: 'explain', name: 'Tech in plain English', group: 'grow' },
      { id: 'myth', name: 'Myth-busting', group: 'grow' },
      { id: 'list', name: 'Save-this checklist', group: 'grow' },
      { id: 'security', name: 'Scam & security alert', group: 'grow' },
      { id: 'guide', name: 'How-to carousel', group: 'grow' },
      { id: 'poll', name: 'Poll / question', group: 'engage' },
      { id: 'thisorthat', name: 'This or that', group: 'engage' },
      { id: 'testimonial', name: 'Testimonial', group: 'trust' },
      { id: 'spotlight', name: 'Project spotlight', group: 'trust' },
      { id: 'bts', name: 'Behind the scenes', group: 'trust' },
      { id: 'about', name: 'About us / meet the team', group: 'trust' },
      { id: 'offer', name: 'Offer / sale', group: 'sell' },
      { id: 'service', name: 'Service feature', group: 'sell' },
      { id: 'freebie', name: 'Free check / freebie', group: 'sell' },
      { id: 'news', name: 'News / announcement', group: 'announce' },
      { id: 'seasonal', name: 'Seasonal / holiday', group: 'announce' },
    ],
    hashtagSets: [
      { id: 'hs-brand', name: 'Brand (every post)', tags: ['#ApexStudioCodes', '#WebDesignUK', '#SmallBusinessUK', '#SomersetBusiness', '#CustomWebsite'] },
      { id: 'hs-web', name: 'Website tips', tags: ['#WebsiteTips', '#WebDesign', '#SmallBusinessUK', '#CustomWebsite', '#ApexStudioCodes'] },
      { id: 'hs-host', name: 'Hosting', tags: ['#WebHosting', '#ManagedHosting', '#UKHosting', '#SmallBusinessUK', '#ApexStudioCodes'] },
      { id: 'hs-cyber', name: 'Cyber & scams', tags: ['#CyberSecurity', '#ScamAlert', '#OnlineSafety', '#SmallBusinessUK', '#ApexStudioCodes'] },
      { id: 'hs-local', name: 'Somerset local', tags: ['#Somerset', '#SomersetBusiness', '#SupportLocal', '#SomersetSmallBusiness', '#ApexStudioCodes'] },
      { id: 'hs-li', name: 'LinkedIn professional', tags: ['#SmallBusiness', '#WebDevelopment', '#Cybersecurity', '#DigitalMarketing', '#Entrepreneurship'] },
      { id: 'hs-offer', name: 'Offers', tags: ['#NewWebsite', '#WebDesignUK', '#SmallBusinessUK', '#SomersetBusiness', '#ApexStudioCodes'] },
      { id: 'hs-xmas', name: 'Christmas', tags: ['#SmallBizSaturdayUK', '#ShopSmall', '#ChristmasOpeningHours', '#SomersetBusiness', '#ApexStudioCodes'] },
    ],
    captions: defaultCaptions(),
    snippets: defaultSnippets(),
    plan: {
      // weekday 0 = Monday … 6 = Sunday
      0: [{ typeId: 'tip', platforms: ['fb', 'ig', 'li'], time: '09:00' }],
      2: [{ typeId: 'poll', platforms: ['fb', 'ig'], time: '12:30' }],
      4: [{ typeId: 'spotlight', platforms: ['fb', 'ig', 'li'], time: '10:00' }],
    },
    posts: [],
    templates: [],
    assets: [],
  };
}

function cap(typeId, title, text) { return { id: 'c-' + typeId + '-' + title.toLowerCase().replace(/\W+/g, '-'), typeId, title, text }; }

function defaultCaptions() {
  return [
    cap('tip', 'Mobile check', `Grab your phone and open your own website. Be honest 👇\n\n✅ Can you find your phone number in 3 seconds?\n✅ Can you read it without zooming?\n✅ Can you tap the buttons with your thumb?\n\nMore than half of visitors will see your site on a phone first. If any answer was "no", you could be losing enquiries without knowing it.\n\nComment CHECK and we'll take a look for free.`),
    cap('tip', 'One quick win', `One 5-minute fix that makes your website feel more trustworthy: [THE TIP].\n\nWhy it matters: [ONE SENTENCE].\n\nSave this for later and tag a business owner who needs it 🔖`),
    cap('explain', 'Plain English', `"[TECH WORD]" sounds complicated. It isn't.\n\nThink of it like this: [SIMPLE COMPARISON].\n\nThat's it. No jargon needed.\n\nGot a tech word you've always wondered about? Drop it in the comments and we'll explain it in a future post.`),
    cap('explain', 'Hosting explained', `Domain, hosting, website… what's the difference? 🏠\n\n🔹 Domain = your address (yourbusiness.co.uk)\n🔹 Hosting = the building your site lives in\n🔹 Website = the shop your customers walk into\n\nYou need all three. We can look after all three for you, from UK-based servers.\n\nQuestions? Just ask 👇`),
    cap('myth', 'Myth vs fact', `MYTH: "[THE MYTH]" ❌\n\nFACT: [THE TRUTH] ✅\n\n[ONE OR TWO SENTENCES EXPLAINING WHY.]\n\nHave you heard this one before? Tell us below.`),
    cap('list', 'Save this', `Save this one 🔖\n\n[NUMBER] things to check on your website this month:\n\n1. [ITEM]\n2. [ITEM]\n3. [ITEM]\n4. [ITEM]\n5. [ITEM]\n\nNo time? We'll sort it for you. Message us or visit {website}`),
    cap('security', 'Scam alert', `⚠️ SCAM ALERT\n\nWe're seeing a lot of [TYPE OF SCAM] doing the rounds right now.\n\nHow to spot it:\n• [SIGN 1]\n• [SIGN 2]\n• [SIGN 3]\n\nThe golden rule: don't click the link. Go to the company's website or app yourself.\n\nShare this to help protect someone you know 🔁`),
    cap('guide', 'Swipe guide', `Swipe through ➡️ [HOW TO DO THE THING] in [NUMBER] simple steps.\n\nSave it so you've got it when you need it 🔖\n\nStuck on a step? Ask in the comments, we read every one.`),
    cap('poll', 'Vote below', `Quick poll! 🗳️\n\n[THE QUESTION]\n\nA) [OPTION]\nB) [OPTION]\nC) [OPTION]\nD) [OPTION]\n\nVote in the comments. We'll share tips on the top answer next week.`),
    cap('thisorthat', 'This or that', `This or that? 🤔\n\n👈 [OPTION A]\n👉 [OPTION B]\n\nTell us which one and why 👇`),
    cap('testimonial', 'Client words', `We love hearing this 💙\n\n"[CLIENT QUOTE]"\n\n— [CLIENT NAME], [BUSINESS NAME]\n\nThank you for trusting us with your website. Want results like this? Get in touch: {website}`),
    cap('spotlight', 'New site live', `🚀 NEW WEBSITE LIVE\n\nMeet [CLIENT NAME], [WHAT THEY DO] in [TOWN].\n\nThey needed [THE PROBLEM]. We built them a custom-coded site that [THE RESULT].\n\n✔ Fast-loading\n✔ Works on every device\n✔ Easy to find on Google\n\nTake a look: [CLIENT WEBSITE]`),
    cap('bts', 'Behind the scenes', `Behind the scenes 👀\n\nHere's what [WHAT YOU'RE DOING] actually looks like.\n\nEvery site we build is coded by hand, here in {location}. No templates, no bloat.\n\nWhat would you like to see next?`),
    cap('about', 'Who we are', `Hello 👋 We're {business}.\n\nWe build custom-coded websites and managed hosting for small businesses across the UK, from {location}.\n\nNo jargon. No hidden fees. Just websites that work.\n\nSay hi in the comments and tell us what your business does!`),
    cap('offer', 'Limited offer', `🔥 [OFFER HEADLINE]\n\n[WHAT THEY GET] for [PRICE / DISCOUNT].\n\n⏰ Ends [DATE]\n\nSpaces are limited. Message us or book at {website}`),
    cap('offer', 'Black Friday style', `It's here 🖤 [SALE NAME]\n\n[DISCOUNT] off [SERVICE] until [DATE].\n\nPerfect if you've been putting off [THE PROBLEM].\n\nClaim it at {website} or send us a message.`),
    cap('service', 'Service spotlight', `Did you know we also do [SERVICE]? 💡\n\nIt means [BENEFIT 1] and [BENEFIT 2], so you can get on with running your business.\n\nFrom [PRICE]. Find out more at {website}`),
    cap('freebie', 'Free health check', `FREE website health check 🩺\n\nWe'll look at your site's speed, how it works on phones and its security, then send you a plain-English list of what to fix first.\n\nNo cost. No obligation.\n\nComment CHECK or send us a message to claim yours.`),
    cap('news', 'Big news', `📣 Big news!\n\n[THE NEWS]\n\n[WHAT IT MEANS FOR CUSTOMERS]\n\nThank you for your support. Here's to what's next!`),
    cap('seasonal', 'Christmas hours', `🎄 Merry Christmas from all of us at {business}!\n\nThank you to every client and supporter this year.\n\n🗓️ Closed: [DATES]\n🗓️ Back: [DATE]\n\nEmergency website problem while we're away? [WHAT TO DO].`),
    cap('seasonal', 'Small Business Saturday', `It's Small Business Saturday 🛍️\n\nShout out a small business you love in the comments, and we'll share our favourites in our stories!\n\n#SmallBizSaturdayUK`),
  ];
}

function defaultSnippets() {
  const s = (group, text) => ({ id: 's-' + Math.random().toString(36).slice(2, 8), group, text });
  return [
    s('Headline', 'Websites. Hosting. No jargon.'),
    s('Headline', 'The 3-second mobile check'),
    s('Headline', 'Is your website losing you customers?'),
    s('Headline', 'Fast. Secure. Built for you.'),
    s('Headline', 'Spot the scam'),
    s('Headline', 'Free website health check'),
    s('Headline', 'Template or custom-coded?'),
    s('Headline', 'What actually is web hosting?'),
    s('Call to action', 'Comment CHECK and we\'ll take a look, free.'),
    s('Call to action', 'Save this for later.'),
    s('Call to action', 'Send us a message to get started.'),
    s('Call to action', 'Visit {website}'),
    s('Call to action', 'Tell us in the comments.'),
    s('Call to action', 'Share this to help someone you know.'),
    s('Label', 'Quick tip'),
    s('Label', 'Tech in plain English'),
    s('Label', 'Myth-busting'),
    s('Label', 'Save this for later'),
    s('Label', 'Scam alert'),
    s('Label', 'Project spotlight'),
    s('Label', 'What our clients say'),
    s('Label', 'Limited offer'),
    s('Selling point', 'Custom-coded, never templated'),
    s('Selling point', 'UK-based managed hosting'),
    s('Selling point', 'SSL, backups and uptime monitoring included'),
    s('Selling point', 'Fast-loading pages that work on every device'),
    s('Selling point', 'Security built in from day one'),
    s('Selling point', 'Hosting from £4/mo'),
  ];
}
