#!/usr/bin/env node
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mcp_js_1 = require("@modelcontextprotocol/sdk/server/mcp.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const streamableHttp_js_1 = require("@modelcontextprotocol/sdk/server/streamableHttp.js");
const zod_1 = require("zod");
const express_1 = __importDefault(require("express"));
// ============================================================
//  DATA
// ============================================================
// 12 niches curated from XTapDown's full 40-niche library, focused on the
// communities with the highest engagement on X (Twitter) specifically.
const NICHES = {
    tech: {
        label: "Tech & Startups",
        hashtags: ["BuildInPublic", "SaaS", "Startup", "TechTwitter", "AI", "WebDev", "CodeNewbie", "100DaysOfCode", "DevCommunity", "Developer", "Engineering", "ProductHunt", "IndieHackers", "NoCode", "ML"],
        tips: [
            "X tech audience saves bookmark-worthy threads at 2-3x the rate of any other niche — write reference-grade content.",
            "Pair #BuildInPublic with weekly progress numbers; raw metrics outperform vague updates 4-to-1 on replies.",
            "Drop generic #AI when possible — niche subtags (#PromptEngineering, #LLMOps) cluster you with the engaged crowd, not the casual.",
        ],
    },
    finance: {
        label: "Finance & Crypto",
        hashtags: ["FinTwit", "Crypto", "Stocks", "Investing", "Bitcoin", "Trading", "Wealth", "PassiveIncome", "FinancialFreedom", "Ethereum", "DeFi", "RealEstate", "Markets", "Macro", "WealthBuilding"],
        tips: [
            "FinTwit converts at the highest rate of any X niche — but only with receipts. Charts, dates, and prior-prediction screenshots are non-negotiable.",
            "#FinTwit is a tribe tag; pair it with one topic tag (#Macro, #DeFi). Three tags MAX during market hours.",
            "Crypto cycles drive 5-10x engagement swings; calendar your biggest posts to market-event windows.",
        ],
    },
    marketing: {
        label: "Marketing & Creator",
        hashtags: ["MarketingTwitter", "ContentMarketing", "SEO", "SocialMedia", "DigitalMarketing", "CopyWriting", "BrandBuilding", "CreatorEconomy", "GrowthHacking", "EmailMarketing", "Marketing", "AdAgency", "SmallBiz", "SoloPreneur", "Newsletter"],
        tips: [
            "Marketing X is the most-meta niche — treat your own thread as a case study and reference your numbers explicitly.",
            "Listicle posts (5/7/10 frameworks) outperform essays in this niche by ~3x bookmarks.",
            "Replies on top-creator posts in your space route discovery traffic back to your profile during your own peak window.",
        ],
    },
    politics: {
        label: "Politics & News",
        hashtags: ["BreakingNews", "Politics", "News", "CurrentEvents", "Election", "Democracy", "Senate", "Congress", "Policy", "Election2026", "WorldNews", "PoliticalNews", "Government", "Geopolitics", "ForeignPolicy"],
        tips: [
            "Politics is the highest-reply-velocity niche on X, but also the highest-burnout. Stake claims, don't moderate.",
            "Quote-tweet faster than you originate — politics on X rewards reaction speed over original framing.",
            "Engagement spikes lag actual news by 8-15 minutes — be in drafts mode the second a headline breaks.",
        ],
    },
    sports: {
        label: "Sports",
        hashtags: ["Sports", "NFL", "NBA", "MLB", "NHL", "Soccer", "Football", "Premier League", "UCL", "FIFAWorldCup", "WorldCup2026", "Olympics", "SportsTwitter", "GameDay", "Tennis"],
        tips: [
            "Live-match windows are the highest-leverage X surface for impression-based monetization — reply velocity peaks during live events.",
            "Tribe hashtags (#ARG, #BRA, country flags) outperform tournament tags during the World Cup by a wide margin.",
            "Post the verdict at full-time, not just a reaction — bookmark-worthy summaries are reread for days.",
        ],
    },
    business: {
        label: "Business & Entrepreneurship",
        hashtags: ["Entrepreneur", "SmallBusiness", "Leadership", "Startup", "Business", "SidehHustle", "ECommerce", "BusinessGrowth", "Founder", "CEO", "Strategy", "Productivity", "RemoteWork", "Hiring", "Management"],
        tips: [
            "Business X over-indexes on Premium subscribers — your follower count matters less than which 50 accounts repost you.",
            "Frameworks (\"The 4 Rs of...\") get saved at 3-4x the rate of opinion takes.",
            "Founder-story threads anchored in failure outperform success-story threads by a factor of 2.",
        ],
    },
    ai: {
        label: "AI & Machine Learning",
        hashtags: ["AI", "ArtificialIntelligence", "MachineLearning", "GenAI", "LLM", "ChatGPT", "Claude", "Gemini", "DeepLearning", "PromptEngineering", "AIAgents", "RAG", "AIArt", "OpenAI", "Anthropic"],
        tips: [
            "AI is the fastest-growing niche on X in 2026 — moving from broad to specific subtags now compounds for the next 12 months.",
            "Specific model names (#Claude, #ChatGPT) drive 2x more replies than generic #AI on the same post.",
            "Demos beat essays. Always pair a claim with a 3-second screen recording or screenshot.",
        ],
    },
    gaming: {
        label: "Gaming",
        hashtags: ["Gaming", "Esports", "PCGaming", "Xbox", "PlayStation", "Nintendo", "Twitch", "Streamer", "IndieGame", "GameDev", "Speedrun", "Minecraft", "Fortnite", "ApexLegends", "CallOfDuty"],
        tips: [
            "Gaming X breaks news fastest — reaction windows are 10-30 min after a patch or release.",
            "Title-specific hashtags drive far more engagement than generic #Gaming — pick your tribe.",
            "#GameDev sub-community is small but highly engaged; conversion-to-follow is exceptional.",
        ],
    },
    writing: {
        label: "Writing & Publishing",
        hashtags: ["WritingCommunity", "AmWriting", "Author", "Writer", "Novelist", "ShortStory", "Poetry", "WritingTips", "BookTwitter", "Editing", "Publishing", "SelfPublishing", "Memoir", "WritingLife", "WriterTwitter"],
        tips: [
            "Writing X has a tight reply graph — a small follow group of 100 active accounts can be enough to launch a book.",
            "#WritingCommunity is the largest active hashtag; pair it with a craft-specific tag (#Poetry, #ShortStory).",
            "Beta-reader call posts get bookmarked aggressively. Format as a clean offer + 3-line description.",
        ],
    },
    fitness: {
        label: "Fitness & Health",
        hashtags: ["Fitness", "Workout", "Gym", "HealthyLifestyle", "Nutrition", "WeightLoss", "StrengthTraining", "Running", "Yoga", "Wellness", "FitnessMotivation", "MentalHealth", "Hydration", "Sleep", "Recovery"],
        tips: [
            "Fitness X is anti-influencer — stats, before-after photos and protocols outperform aesthetic content.",
            "Health-skeptic takes (\"this common advice is wrong because...\") earn the most replies.",
            "Pair workout posts with a recovery angle — the audience is more interested in sleep and stress than reps.",
        ],
    },
    design: {
        label: "Design & Product",
        hashtags: ["Design", "UX", "UI", "ProductDesign", "Figma", "Designer", "DesignThinking", "WebDesign", "GraphicDesign", "Branding", "Typography", "DesignSystems", "UserExperience", "ProductManagement", "Sketch"],
        tips: [
            "Design X is screenshot-driven — text-only posts underperform image-rich ones by 5-10x.",
            "Before/after redesigns are the highest-converting format. Brand it, attribute originals respectfully.",
            "#DesignSystems is small but every tag user is highly influential — niche-down for compounding follower quality.",
        ],
    },
    general: {
        label: "General / Lifestyle",
        hashtags: ["X", "Twitter", "SocialMedia", "Trending", "Viral", "Tweet", "Community", "Discussion", "Hot Takes", "Thoughts", "DailyLife", "Inspiration", "Motivation", "Tips", "Learning"],
        tips: [
            "Generic tags rarely lift reach on X — focus on craft and consistent posting cadence instead of hashtag stuffing.",
            "On non-niche accounts, voice and personality drive growth more than any topic tag.",
            "Keep hashtags to 1-2 max. Anything more reads as spam to the For You algorithm.",
        ],
    },
};
// X-specific best posting times. These windows differ materially from TikTok
// because X's audience is text-first, news-driven, and skews older. Peak
// engagement aligns with morning commute + lunch + evening news windows.
const BEST_TIMES = {
    US: { slots: [
            { day: "Tuesday", time: "8:00 AM ET", note: "Morning commute + market-open news window" },
            { day: "Wednesday", time: "12:00 PM ET", note: "Lunch scroll — strongest weekday engagement" },
            { day: "Thursday", time: "5:30 PM ET", note: "End-of-workday hot-take window" },
            { day: "Friday", time: "9:00 AM ET", note: "Pre-weekend news + tech discourse peak" },
            { day: "Sunday", time: "7:00 PM ET", note: "Pre-week long-form thread sweet spot" },
        ] },
    GB: { slots: [
            { day: "Tuesday", time: "8:00 AM GMT", note: "Commute peak — London tech + finance crowd" },
            { day: "Wednesday", time: "12:30 PM GMT", note: "Lunch scroll across UK office hours" },
            { day: "Thursday", time: "8:00 PM GMT", note: "Evening news + sport reaction window" },
            { day: "Saturday", time: "10:00 AM GMT", note: "Weekend morning — football / news scroll" },
            { day: "Sunday", time: "6:00 PM GMT", note: "Pre-week reflective thread window" },
        ] },
    CA: { slots: [
            { day: "Tuesday", time: "8:00 AM ET", note: "Toronto commute peak — overlaps NYC tech" },
            { day: "Wednesday", time: "12:00 PM ET", note: "Midday lunch — strongest weekday" },
            { day: "Friday", time: "9:00 AM ET", note: "Long-weekend setup, news + tech" },
            { day: "Sunday", time: "7:00 PM ET", note: "Pre-Monday thread window" },
        ] },
    AU: { slots: [
            { day: "Tuesday", time: "7:30 AM AEDT", note: "Sydney/Melbourne commute window" },
            { day: "Wednesday", time: "12:30 PM AEDT", note: "Lunch scroll peak" },
            { day: "Thursday", time: "8:00 PM AEDT", note: "Evening sport + news reaction" },
            { day: "Sunday", time: "10:00 AM AEDT", note: "Weekend brunch browse" },
        ] },
    TR: { slots: [
            { day: "Tuesday", time: "8:30 AM TRT", note: "İstanbul sabah yolu + gündem peak" },
            { day: "Wednesday", time: "1:00 PM TRT", note: "Öğle arası - en yüksek hafta içi engagement" },
            { day: "Thursday", time: "9:00 PM TRT", note: "Akşam tartışma + spor reaksiyon penceresi" },
            { day: "Saturday", time: "11:00 AM TRT", note: "Hafta sonu kahvaltı browse" },
            { day: "Sunday", time: "8:00 PM TRT", note: "Pazar akşamı haftaya hazırlık thread'leri" },
        ] },
    DE: { slots: [
            { day: "Tuesday", time: "8:00 AM CET", note: "Berlin/Hamburg commute peak" },
            { day: "Wednesday", time: "12:00 PM CET", note: "Mittagspause scroll — tactical takes land here" },
            { day: "Thursday", time: "7:00 PM CET", note: "Feierabend news + sport window" },
            { day: "Sunday", time: "7:00 PM CET", note: "Pre-Monday reflective long-form" },
        ] },
    FR: { slots: [
            { day: "Tuesday", time: "8:30 AM CET", note: "Paris commute + breakfast scroll" },
            { day: "Wednesday", time: "1:00 PM CET", note: "Lunch break — extended French déjeuner" },
            { day: "Thursday", time: "8:00 PM CET", note: "Apéro window — political discourse spike" },
            { day: "Sunday", time: "8:00 PM CET", note: "Dimanche soir — culture & opinion peak" },
        ] },
    BR: { slots: [
            { day: "Tuesday", time: "8:00 AM BRT", note: "São Paulo commute peak" },
            { day: "Wednesday", time: "1:00 PM BRT", note: "Almoço peak — strongest weekday" },
            { day: "Thursday", time: "9:00 PM BRT", note: "Evening sport + entertainment news" },
            { day: "Sunday", time: "8:00 PM BRT", note: "Domingo à noite — pre-week scroll" },
        ] },
    MX: { slots: [
            { day: "Tuesday", time: "8:30 AM CST", note: "Mexico City commute window" },
            { day: "Wednesday", time: "2:00 PM CST", note: "Comida peak — extended Mexican lunch break" },
            { day: "Friday", time: "8:00 PM CST", note: "Viernes social — pre-weekend entertainment" },
            { day: "Sunday", time: "8:00 PM CST", note: "Domingo noche — highest weekend engagement" },
        ] },
    JP: { slots: [
            { day: "Tuesday", time: "7:30 AM JST", note: "Densha commute — train browsing peak" },
            { day: "Wednesday", time: "12:00 PM JST", note: "Hiruyasumi — lunch break scroll" },
            { day: "Thursday", time: "10:00 PM JST", note: "Late-evening news + anime/gaming window" },
            { day: "Sunday", time: "9:00 PM JST", note: "Pre-week Sunday night peak" },
        ] },
    AR: { slots: [
            { day: "Tuesday", time: "9:00 AM ART", note: "Buenos Aires morning peak" },
            { day: "Wednesday", time: "1:30 PM ART", note: "Lunch + late-afternoon football discourse" },
            { day: "Friday", time: "10:00 PM ART", note: "Friday night — sport + culture peak" },
            { day: "Sunday", time: "9:00 PM ART", note: "Late Sunday — late-night X is huge in ARG" },
        ] },
    IN: { slots: [
            { day: "Tuesday", time: "9:00 AM IST", note: "Mumbai/Delhi morning commute + work-start" },
            { day: "Wednesday", time: "1:30 PM IST", note: "Lunch + cricket / politics peak" },
            { day: "Friday", time: "8:00 PM IST", note: "Friday evening news + sport reaction" },
            { day: "Sunday", time: "9:30 PM IST", note: "Sunday night — pre-week thread sweet spot" },
        ] },
};
// X-specific hook formulas. Note: X hooks differ from TikTok hooks — they
// must land in line one (the only line visible before tap) and reward
// specificity over emotional setup.
const HOOKS = {
    Curiosity: [
        { formula: "Everyone's talking about [trend], but they're missing [specific insight].", example: "Everyone's talking about AI agents, but they're missing the cost-per-task math that kills 90% of use cases.", tip: "Land the insight in tweet one — don't make readers tap for the hook." },
        { formula: "The thing nobody admits about [topic]: [contrarian claim with receipt].", example: "The thing nobody admits about Premium creator payouts: 80% of revenue goes to creators who already had 100K followers before X paid anyone.", tip: "Pair a contrarian claim with a single specific receipt in line one to earn quote-tweets." },
        { formula: "I've spent [time] doing [thing]. Here's the part [authority] gets wrong.", example: "I've spent 3 years optimizing X content. Here's the part every \"X growth\" thread gets wrong about the algorithm.", tip: "First-person + time investment + corrective frame is the highest-converting structure for tech / business takes." },
    ],
    Controversy: [
        { formula: "[Popular advice] is mostly wrong. Here's what actually works.", example: "\"Reply to big accounts\" is mostly wrong. Here's what actually works for sub-10k accounts.", tip: "Challenge mainstream advice in line one — engagement velocity peaks on disagreement." },
        { formula: "Unpopular: [contrarian take] (and the data backs it).", example: "Unpopular: posting frequency matters more than tweet quality in 2026 (and the data backs it).", tip: "Label it unpopular so readers feel compelled to agree or disagree publicly." },
        { formula: "Stop doing [common action]. It's tanking your [outcome].", example: "Stop using 5+ hashtags on X. It's actively tanking your impression count.", tip: "Direct command + named negative consequence drives reply density faster than questions." },
    ],
    Authority: [
        { formula: "After [large specific number] [units], here's what I know about [topic].", example: "After 18,000 tweets and 8 figures in attributed pipeline, here's what I know about B2B on X.", tip: "Pair a large specific number with a high-stakes outcome — vague experience claims get ignored." },
        { formula: "[Insider role] never tell you these [number] things about [topic].", example: "Trading desk leads never tell you these 5 things about how FinTwit moves prices.", tip: "Insider framing earns immediate skepticism + curiosity — the dual response that maximizes replies." },
        { formula: "I built [thing] used by [scale] people. Here's the [number] decisions that mattered.", example: "I built a Twitter analytics tool used by 25,000 creators. Here's the 4 decisions that mattered.", tip: "Specific scale + numbered decisions makes the thread bookmark-worthy as a case study." },
    ],
    List: [
        { formula: "[Number] [topic] mistakes I see weekly, ranked by how badly they hurt:", example: "7 X bio mistakes I see weekly, ranked by how badly they hurt your follow-conversion:", tip: "Mistakes outperform tips because loss-aversion is the strongest engagement driver on X." },
        { formula: "[Number] things I wish I'd known about [topic] before [milestone]:", example: "12 things I wish I'd known about X creator ads revenue before I hit 25M impressions:", tip: "Regret framing positions the thread as a gift, lifting bookmark rate substantially." },
        { formula: "[Number] underrated [resources/tools/ideas] for [audience] in [year]:", example: "9 underrated X analytics tools for indie creators in 2026:", tip: "\"Underrated\" + year stamp earns shares from people who want to look ahead-of-the-curve." },
    ],
    Story: [
        { formula: "[Specific timestamp ago] I was [low point]. Today [milestone]. Here's the playbook.", example: "12 months ago I had 230 X followers. Today I cleared 25M impressions and qualified for ads rev share. Here's the playbook.", tip: "Specific time + specific metric anchors credibility before you ask for attention." },
        { formula: "[Underdog action] cost me [specific amount]. I'd do it again. Here's why.", example: "Deleting 8,000 old tweets cost me 47K impressions in week one. I'd do it again. Here's why.", tip: "Counter-intuitive cost + conviction signals an earned lesson worth reading." },
        { formula: "The [round number] tweet that changed my account — and what I learned from rerunning it.", example: "The 87th tweet that changed my account — and what I learned from rerunning the format 40 times.", tip: "Specific tweet number frames the post as data-driven, not vibes." },
    ],
    Question: [
        { formula: "[Specific yes/no question that forces a public take]?", example: "Is high follower count still the most overrated metric on X in 2026?", tip: "Falsifiable yes/no questions earn the highest reply-per-impression ratio on X." },
        { formula: "If you had to pick: [option A] or [option B] — which and why?", example: "If you had to pick: 280-char wit or 25,000-char long-form on Premium — which and why?", tip: "Forced binary choice + open \"why\" doubles average reply depth." },
        { formula: "What's the [topic] take you can't say out loud at [venue/community]?", example: "What's the AI take you can't say out loud at OpenAI events?", tip: "Permission to share spicy takes earns thread-length replies, not one-liners." },
    ],
    Numbers: [
        { formula: "I tracked [specific metric] for [duration]. The result: [counterintuitive number].", example: "I tracked tweet impressions across 90 days of posting at 4 different times. The result: 9pm ET outperformed 8am ET by 230%.", tip: "Tracking framing + counterintuitive single number drives screenshot-shareability." },
        { formula: "[Number]% of [tweets/threads] do [behavior]. The [small %] that don't get [outcome].", example: "97% of viral tweets do this one boring thing. The 3% that don't get suppressed.", tip: "Skewed-distribution stats earn bookmarks from anyone trying to optimize." },
        { formula: "$[amount] in [time] from [unlikely source]. The breakdown:", example: "$4,200 in 38 days from X creator ads revenue. The breakdown:", tip: "Money + specific time + breakdown promise is the highest-converting opener for monetization niches." },
    ],
    Reframe: [
        { formula: "[Common assumption] isn't [bad thing] — it's [reframe]. Here's what changes.", example: "Low follower count isn't a problem — it's a filter. Here's what changes when you stop optimizing for it.", tip: "Negative-to-positive reframes earn shares because they let readers feel insightful by association." },
        { formula: "Everyone optimizes for [vanity metric]. The real lever is [hidden metric].", example: "Everyone optimizes for impressions. The real lever is bookmark rate, and the 2026 algorithm just made it the biggest signal.", tip: "Naming a hidden metric earns you authority + saves from anyone playing the meta-game." },
        { formula: "You're not bad at [skill]. You're playing the wrong [game/structure].", example: "You're not bad at writing threads. You're publishing them at the wrong window — the algorithm reads first-30-min velocity, not 24-hour totals.", tip: "Absolves reader of fault then offers a frame shift — pairs blame-relief with insight." },
    ],
};
// X engagement bands per follower tier (follower-based formula).
// Bands compress sharply with follower count.
const ENGAGEMENT_BANDS = [
    { tier: "Nano (<1k followers)", max: 1000, excellent: 5.0, good: 2.0, average: 0.6, low: 0.2 },
    { tier: "Micro (1k-10k)", max: 10000, excellent: 3.0, good: 1.0, average: 0.3, low: 0.1 },
    { tier: "Mid (10k-100k)", max: 100000, excellent: 2.0, good: 0.7, average: 0.2, low: 0.05 },
    { tier: "Macro (100k-1M)", max: 1000000, excellent: 1.2, good: 0.4, average: 0.12, low: 0.03 },
    { tier: "Mega (1M+)", max: Infinity, excellent: 0.8, good: 0.25, average: 0.08, low: 0.02 },
];
// ============================================================
//  HELPERS
// ============================================================
const TWEET_URL_RE = /(?:twitter|x)\.com\/(?:[^/]+\/status|i\/web\/status|i\/status)\/(\d+)/i;
function extractTweetId(url) {
    const m = url.match(TWEET_URL_RE);
    return m ? m[1] : null;
}
function syndicationToken(id) {
    const n = Number(id) / 1e15;
    return ((n * Math.PI).toString(36)).replace(/(0+|\.)/g, '');
}
// ============================================================
//  ERROR + NETWORK HELPERS
// ============================================================
const VERSION = "1.3.0";
// Every failure goes back with isError: true so the calling model can tell
// a failed call from a successful one that merely contains the word
// "error". Without the flag, "❌ Tweet not found" is just text content and
// the model has no way to branch on it.
function toolError(text) {
    return { content: [{ type: "text", text: `❌ ${text}` }], isError: true };
}
const FETCH_TIMEOUT_MS = 15_000;
// fetch with a hard timeout. Neither upstream (X's syndication endpoint,
// xtapdown.com/api) has an SLA; without this a hung connection blocks the
// tool call — and the model waiting on it — indefinitely.
async function fetchWithTimeout(url, init = {}) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);
    try {
        return await fetch(url, { ...init, signal: ctrl.signal });
    }
    finally {
        clearTimeout(timer);
    }
}
// Map an upstream failure to something the model can act on. A bare
// "HTTP 429" tells it nothing; "wait 60s" does. 403 on the syndication
// endpoint is a protected account, which is a different situation from a
// deleted post and should not be reported as one.
function upstreamError(res, what) {
    if (res.status === 429) {
        const ra = res.headers.get("retry-after");
        const secs = ra && /^\d+$/.test(ra) ? Number(ra) : 60;
        return toolError(`Rate limited by upstream (HTTP 429). Wait ${secs}s before calling this tool again.`);
    }
    if (res.status === 403) {
        return toolError(`${what} is from a protected account — not accessible without following the author.`);
    }
    if (res.status === 404) {
        return toolError(`${what} not found — it may have been deleted, or the ID is wrong.`);
    }
    if (res.status >= 500) {
        return toolError(`Upstream is failing (HTTP ${res.status}). This is on their side; retry in a minute.`);
    }
    return toolError(`Upstream error: HTTP ${res.status}`);
}
// Network-level failures. Timeout is called out separately because the
// right response ("retry once") differs from a DNS or connection failure.
function networkError(err) {
    if (err instanceof Error && err.name === "AbortError") {
        return toolError(`Upstream timed out after ${FETCH_TIMEOUT_MS / 1000}s. Retry once; if it persists the source is down.`);
    }
    return toolError(`Network error: ${err instanceof Error ? err.message : "unknown"}`);
}
function pickBand(followers, er) {
    const tier = ENGAGEMENT_BANDS.find(b => followers < b.max) ?? ENGAGEMENT_BANDS[ENGAGEMENT_BANDS.length - 1];
    if (er >= tier.excellent)
        return { label: "Excellent", emoji: "🚀", tier: tier.tier };
    if (er >= tier.good)
        return { label: "Good", emoji: "✅", tier: tier.tier };
    if (er >= tier.average)
        return { label: "Average", emoji: "⚠️", tier: tier.tier };
    if (er >= tier.low)
        return { label: "Low", emoji: "⬇️", tier: tier.tier };
    return { label: "Inactive", emoji: "💤", tier: tier.tier };
}
// ============================================================
//  SERVER
// ============================================================
const server = new mcp_js_1.McpServer({
    name: "xtapdown",
    version: VERSION,
});
// ─── TOOL 1: Download X (Twitter) Post ──────────────────────────────────────
server.tool("download_tweet", "Download an X (Twitter) post — video, GIF, images, or article. Returns direct media URLs, author info, and engagement stats. Uses the public X syndication endpoint, no auth required.", {
    url: zod_1.z.string().describe("X / Twitter post URL (e.g. https://x.com/user/status/12345 or twitter.com equivalent)"),
}, async ({ url }) => {
    const id = extractTweetId(url);
    if (!id) {
        return toolError("Invalid URL. Provide an x.com or twitter.com /status/<id> link.");
    }
    try {
        const token = syndicationToken(id);
        const apiUrl = `https://cdn.syndication.twimg.com/tweet-result?id=${id}&token=${token}&lang=en`;
        const res = await fetchWithTimeout(apiUrl, {
            headers: {
                "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
                "Accept": "application/json",
            },
        });
        if (!res.ok)
            return upstreamError(res, "Post");
        const data = (await res.json());
        const media = data.mediaDetails || [];
        const videoMedia = media.find(m => m.type === "video" || m.type === "animated_gif");
        let mediaType = "none";
        let playUrl = "";
        let coverUrl = "";
        const images = [];
        if (videoMedia?.video_info?.variants?.length) {
            mediaType = videoMedia.type === "animated_gif" ? "gif" : "video";
            coverUrl = videoMedia.media_url_https || "";
            const mp4s = videoMedia.video_info.variants
                .filter(v => v.content_type === "video/mp4" && v.url)
                .sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0));
            playUrl = mp4s[0]?.url || "";
        }
        else if (media.length && media.every(m => m.type === "photo")) {
            mediaType = "image";
            for (const m of media)
                if (m.media_url_https)
                    images.push(m.media_url_https);
            coverUrl = images[0] || "";
        }
        const author = data.user || {};
        const lines = [
            `✅ X Post — via XTapDown`,
            ``,
            `📝 ${(data.text || "(no text)").slice(0, 280)}`,
            ``,
            `👤 ${author.name || "?"} (@${author.screen_name || "?"})`,
            `📅 ${data.created_at || "?"}`,
            ``,
            `📊 Stats:`,
            `  • Likes:    ${(data.favorite_count ?? 0).toLocaleString()}`,
            `  • Replies:  ${(data.conversation_count ?? 0).toLocaleString()}`,
            ``,
            `🎬 Media type: ${mediaType}`,
        ];
        if (mediaType === "video" || mediaType === "gif") {
            lines.push(``, `⬇️ Download:`, `  • Direct MP4: ${playUrl}`, `  • Thumbnail:  ${coverUrl}`);
        }
        else if (mediaType === "image") {
            lines.push(``, `⬇️ Image URLs (${images.length}):`);
            images.forEach((u, i) => lines.push(`  ${i + 1}. ${u}`));
        }
        else {
            lines.push(``, `(text-only post — no media to download)`);
        }
        lines.push(``, `🔗 Full toolkit (PDF/ZIP/archive export): https://xtapdown.com/tweet-downloader`);
        return { content: [{ type: "text", text: lines.join("\n") }] };
    }
    catch (err) {
        return networkError(err);
    }
});
// ─── TOOL 2: Get X Hashtags by Niche ───────────────────────────────────────
server.tool("get_x_hashtags", "Get curated X (Twitter) hashtags for a niche, plus 3 strategy tips on how to use them. Hashtag rules on X differ sharply from TikTok or Instagram — max 1-3 tags per post.", {
    niche: zod_1.z.enum([
        "tech", "finance", "marketing", "politics", "sports", "business", "ai", "gaming", "writing", "fitness", "design", "general"
    ]).describe("Niche label"),
}, async ({ niche }) => {
    const data = NICHES[niche];
    if (!data)
        return toolError("Unknown niche.");
    const tagList = data.hashtags.map(h => `#${h}`).join("  ");
    const out = [
        `📌 X Hashtags — ${data.label}`,
        ``,
        `Copy & use (max 1-3 per post on X — more triggers spam suppression):`,
        tagList,
        ``,
        `💡 Strategy:`,
        ...data.tips.map((t, i) => `${i + 1}. ${t}`),
        ``,
        `🔗 Full 40-niche library: https://xtapdown.com/hashtags`,
    ].join("\n");
    return { content: [{ type: "text", text: out }] };
});
// ─── TOOL 3: Best Time to Post on X ────────────────────────────────────────
server.tool("get_best_time_to_post_x", "Get the best times to post on X (Twitter) for a country, with day-by-day windows and the reasoning behind each slot. X engagement curves differ from TikTok — weighted toward morning commute, lunch, and evening news windows.", {
    country: zod_1.z.enum(["US", "GB", "CA", "AU", "TR", "DE", "FR", "BR", "MX", "JP", "AR", "IN"]).describe("Country code"),
}, async ({ country }) => {
    const data = BEST_TIMES[country];
    if (!data)
        return toolError("Country not supported yet.");
    const names = {
        US: "United States 🇺🇸", GB: "United Kingdom 🇬🇧", CA: "Canada 🇨🇦",
        AU: "Australia 🇦🇺", TR: "Türkiye 🇹🇷", DE: "Germany 🇩🇪",
        FR: "France 🇫🇷", BR: "Brazil 🇧🇷", MX: "Mexico 🇲🇽",
        JP: "Japan 🇯🇵", AR: "Argentina 🇦🇷", IN: "India 🇮🇳",
    };
    const out = [
        `⏰ Best Times to Post on X — ${names[country]}`,
        ``,
        ...data.slots.map(s => `📅 ${s.day} @ ${s.time}\n   → ${s.note}`),
        ``,
        `🔗 Full per-country schedules: https://xtapdown.com/best-time/${country}`,
    ].join("\n");
    return { content: [{ type: "text", text: out }] };
});
// ─── TOOL 4: Generate Tweet Hook ───────────────────────────────────────────
server.tool("generate_tweet_hook", "Generate proven tweet hook formulas for a category. Returns 3 ready-to-use templates with examples and execution tips. Hooks must land in line one because the rest of the post is hidden until tap.", {
    category: zod_1.z.enum(["Curiosity", "Controversy", "Authority", "List", "Story", "Question", "Numbers", "Reframe"])
        .describe("Hook category"),
    topic: zod_1.z.string().optional().describe("Optional topic (e.g. 'AI agents', 'crypto') to customize the examples"),
}, async ({ category, topic }) => {
    const hooks = HOOKS[category];
    if (!hooks)
        return toolError("Unknown category.");
    const out = [
        `⚡ Tweet ${category} Hook Formulas`,
        topic ? `   Topic: ${topic}` : "",
        ``,
        ...hooks.map((h, i) => [
            `${i + 1}. Formula:`,
            `   "${h.formula}"`,
            ``,
            `   Example:`,
            `   "${h.example}"`,
            ``,
            `   💡 ${h.tip}`,
            ``,
        ].join("\n")),
        `🔗 440+ hooks in 8 categories × 9 languages: https://xtapdown.com/hooks`,
    ].join("\n");
    return { content: [{ type: "text", text: out }] };
});
// ─── TOOL 5: X Engagement Rate Calculator ──────────────────────────────────
server.tool("calculate_x_engagement_rate", "Calculate X (Twitter) engagement rate using the public follower-based formula: (likes + reposts + replies + bookmarks + quotes) / followers × 100. Returns the percentage and the tier-aware benchmark band (Excellent / Good / Average / Low / Inactive).", {
    followers: zod_1.z.number().int().positive().describe("Account follower count"),
    likes: zod_1.z.number().int().min(0).describe("Likes on the post (or sum across posts)"),
    reposts: zod_1.z.number().int().min(0).describe("Reposts / retweets"),
    replies: zod_1.z.number().int().min(0).describe("Reply count"),
    bookmarks: zod_1.z.number().int().min(0).default(0).describe("Bookmarks (optional, default 0)"),
    quotes: zod_1.z.number().int().min(0).default(0).describe("Quote tweets (optional, default 0)"),
    posts: zod_1.z.number().int().positive().default(1).describe("Number of posts the engagement is summed over (default 1)"),
}, async ({ followers, likes, reposts, replies, bookmarks, quotes, posts }) => {
    const engagements = likes + reposts + replies + bookmarks + quotes;
    const perPost = engagements / posts;
    const er = (perPost / followers) * 100;
    const band = pickBand(followers, er);
    const out = [
        `📊 X Engagement Rate`,
        ``,
        `Inputs:`,
        `  Followers:    ${followers.toLocaleString()}`,
        `  Total engagements: ${engagements.toLocaleString()} across ${posts} post(s)`,
        `  Per-post avg: ${Math.round(perPost).toLocaleString()}`,
        ``,
        `📈 ER = ${er.toFixed(3)}%`,
        `${band.emoji} ${band.label} — ${band.tier}`,
        ``,
        `Formula: (likes + reposts + replies + bookmarks + quotes) / followers × 100.`,
        `Bookmarks became a public-weight signal in 2024 and are now part of the For You ranker.`,
        ``,
        `🔗 Niche-adjusted benchmarks: https://xtapdown.com/engagement-calculator`,
    ].join("\n");
    return { content: [{ type: "text", text: out }] };
});
// ─── TOOL 6: X Ads Revenue Calculator ──────────────────────────────────────
server.tool("calculate_x_ads_revenue", "Estimate monthly X Premium Creator Ads Revenue Share payout from impressions. X pays creators based on ads shown in REPLIES to their posts, not the posts themselves — so reply density is the lever. Requires X Premium + 500 verified followers + 25M impressions over the trailing 3 months for eligibility.", {
    monthlyImpressions: zod_1.z.number().int().min(0).describe("Total impressions on your posts in the past 30 days"),
    avgRepliesPerPost: zod_1.z.number().min(0).default(20).describe("Average replies per post (drives ad inventory in replies — default 20)"),
    cpmEstimate: zod_1.z.number().min(0).default(2.5).describe("Estimated CPM in USD for reply ads (industry estimate $1.50-$4 — default $2.50)"),
}, async ({ monthlyImpressions, avgRepliesPerPost, cpmEstimate }) => {
    // Eligibility check (rolling 3-month window approx by ×3)
    const projected3mo = monthlyImpressions * 3;
    const eligible = projected3mo >= 25_000_000;
    // Reply ad attribution heuristic: each reply averages ~2 ad impressions
    // (X serves ads in-thread on scroll). Adjust by avgRepliesPerPost.
    const ESTIMATED_REPLY_AD_IMPRESSIONS = monthlyImpressions * Math.min(avgRepliesPerPost / 10, 4);
    const estPayout = (ESTIMATED_REPLY_AD_IMPRESSIONS / 1000) * cpmEstimate;
    const out = [
        `💰 X Ads Revenue Share — Monthly Estimate`,
        ``,
        `Inputs:`,
        `  Monthly impressions:    ${monthlyImpressions.toLocaleString()}`,
        `  Avg replies / post:     ${avgRepliesPerPost}`,
        `  CPM estimate (USD):     $${cpmEstimate}`,
        ``,
        `Eligibility (25M / 3mo): ${eligible ? "✅ qualifies (projected " + projected3mo.toLocaleString() + ")" : "❌ below threshold (projected " + projected3mo.toLocaleString() + "/25,000,000)"}`,
        ``,
        `🧮 Estimated monthly payout: $${estPayout.toFixed(2)}`,
        ``,
        `⚠️ This is impression-based, NOT engagement-based. Reply DENSITY drives payout.`,
        `A post with 200k impressions + 12 replies routinely earns less than 60k impressions + 400 replies.`,
        ``,
        `🔗 Full calculator with niche tiers: https://xtapdown.com/x-ads-revenue-calculator`,
    ].join("\n");
    return { content: [{ type: "text", text: out }] };
});
// ─── TOOL 7: Get Live X Trends ─────────────────────────────────────────────
server.tool("get_x_trends", "Get the current top trending topics on X (Twitter) for a country. Live data refreshed roughly hourly by the XTapDown trends collector.", {
    country: zod_1.z.enum(["US", "GB", "CA", "AU", "TR", "DE", "FR", "BR", "MX", "JP", "AR", "IN", "ES", "IT", "NL", "SA", "AE"])
        .describe("Country code (ISO 3166-1 alpha-2)"),
    limit: zod_1.z.number().int().min(1).max(50).default(20).describe("Max trends to return (1-50, default 20)"),
}, async ({ country, limit }) => {
    try {
        const res = await fetchWithTimeout(`https://xtapdown.com/api/trends?country=${country}`, {
            headers: { "User-Agent": `xtapdown-mcp/${VERSION}` },
        });
        if (!res.ok)
            return upstreamError(res, "Trends feed");
        const data = await res.json();
        const trends = (data.trends ?? []).slice(0, limit);
        if (trends.length === 0) {
            return { content: [{ type: "text", text: `⚠️ No trends available for ${country} right now (collector may be backfilling).` }] };
        }
        const out = [
            `📈 X Trends — ${country} (top ${trends.length})`,
            ``,
            ...trends.map(t => {
                const name = t.name.startsWith("#") ? t.name : (t.isHashtag ? `#${t.name}` : t.name);
                return `${String(t.rank).padStart(2)}. ${name}\n     → ${t.url}`;
            }),
            ``,
            `🔗 Live dashboard: https://xtapdown.com/trends/${country}`,
        ].join("\n");
        return { content: [{ type: "text", text: out }] };
    }
    catch (err) {
        return networkError(err);
    }
});
// ─── TOOL 8: Count Tweet Characters (X-weighted) ──────────────────────────
server.tool("count_tweet_characters", "Count tweet characters using X's official weighted-length formula. CJK ideographs, fullwidth chars, and most emoji count as 2; URLs always count as 23 (t.co shortening). Returns char count, remaining budget for free + Premium limits, and a warning if a thread split is needed.", {
    text: zod_1.z.string().describe("Tweet text to measure"),
}, async ({ text }) => {
    const TCO_LEN = 23;
    const FREE_LIMIT = 280;
    const PREMIUM_LIMIT = 25_000;
    const URL_RE = /(?:https?:\/\/|www\.)\S+/gi;
    const normalized = text.replace(URL_RE, "x".repeat(TCO_LEN));
    let count = 0;
    for (const ch of normalized) {
        const cp = ch.codePointAt(0) || 0;
        if ((cp >= 0x1100 && cp <= 0x115F) || (cp >= 0x2E80 && cp <= 0x303E) ||
            (cp >= 0x3041 && cp <= 0x33FF) || (cp >= 0x3400 && cp <= 0x4DBF) ||
            (cp >= 0x4E00 && cp <= 0x9FFF) || (cp >= 0xA000 && cp <= 0xA4CF) ||
            (cp >= 0xAC00 && cp <= 0xD7A3) || (cp >= 0xF900 && cp <= 0xFAFF) ||
            (cp >= 0xFE30 && cp <= 0xFE4F) || (cp >= 0xFF00 && cp <= 0xFF60) ||
            (cp >= 0xFFE0 && cp <= 0xFFE6) || cp >= 0x1F000)
            count += 2;
        else
            count += 1;
    }
    const urls = (text.match(URL_RE) || []).length;
    const overFree = count > FREE_LIMIT;
    const overPremium = count > PREMIUM_LIMIT;
    const out = [
        `🔢 Tweet Length`,
        ``,
        `Weighted count: ${count}`,
        `URLs detected:  ${urls} (each counted as ${TCO_LEN} chars via t.co)`,
        ``,
        `Free tier (280):    ${count}/${FREE_LIMIT} — ${overFree ? `❌ over by ${count - FREE_LIMIT}, needs thread split` : `✅ ${FREE_LIMIT - count} remaining`}`,
        `Premium (25,000):   ${count}/${PREMIUM_LIMIT} — ${overPremium ? "❌ over limit" : `✅ ${(PREMIUM_LIMIT - count).toLocaleString()} remaining`}`,
        ``,
        overFree ? `💡 Use split_long_text_into_thread to break into a 280-char tweet sequence.` : ``,
        `🔗 Live counter: https://xtapdown.com/character-counter`,
    ].filter(Boolean).join("\n");
    return { content: [{ type: "text", text: out }] };
});
// ─── TOOL 9: Split Long Text Into Thread ───────────────────────────────────
server.tool("split_long_text_into_thread", "Split a long text into a numbered tweet thread (each tweet ≤ 280 chars). Uses X's weighted-length formula and t.co URL shortening (URLs always count as 23). Prefers sentence boundaries, then paragraph, then word.", {
    text: zod_1.z.string().describe("Long text to thread-split"),
    numbered: zod_1.z.boolean().default(true).describe("Append ' i/N' numbering to each tweet"),
}, async ({ text, numbered }) => {
    const TWEET_LIMIT = 280;
    const TCO_LEN = 23;
    const URL_RE = /(?:https?:\/\/|www\.)\S+/gi;
    const wlen = (s) => {
        const n = s.replace(URL_RE, "x".repeat(TCO_LEN));
        let c = 0;
        for (const ch of n) {
            const cp = ch.codePointAt(0) || 0;
            if ((cp >= 0x1100 && cp <= 0x115F) || (cp >= 0x2E80 && cp <= 0x303E) ||
                (cp >= 0x3041 && cp <= 0x33FF) || (cp >= 0x3400 && cp <= 0x4DBF) ||
                (cp >= 0x4E00 && cp <= 0x9FFF) || (cp >= 0xA000 && cp <= 0xA4CF) ||
                (cp >= 0xAC00 && cp <= 0xD7A3) || (cp >= 0xF900 && cp <= 0xFAFF) ||
                (cp >= 0xFE30 && cp <= 0xFE4F) || (cp >= 0xFF00 && cp <= 0xFF60) ||
                (cp >= 0xFFE0 && cp <= 0xFFE6) || cp >= 0x1F000)
                c += 2;
            else
                c += 1;
        }
        return c;
    };
    if (wlen(text) <= TWEET_LIMIT && !numbered) {
        return { content: [{ type: "text", text: `Single tweet (already within limit):\n\n${text}` }] };
    }
    // Two-pass split — first with conservative suffix reserve to know total
    const split = (suffixReserve) => {
        const limit = TWEET_LIMIT - suffixReserve;
        const tweets = [];
        let remaining = text.trim();
        while (remaining.length) {
            if (wlen(remaining) <= limit) {
                tweets.push(remaining);
                break;
            }
            let cutAt = 0, acc = 0;
            for (let i = 0; i < remaining.length; i++) {
                acc += wlen(remaining[i]);
                if (acc > limit)
                    break;
                cutAt = i;
            }
            const slice = remaining.slice(0, cutAt + 1);
            let breakAt = slice.lastIndexOf(". ");
            if (breakAt < 80)
                breakAt = slice.lastIndexOf("\n");
            if (breakAt < 40)
                breakAt = slice.lastIndexOf(" ");
            if (breakAt < 1)
                breakAt = cutAt;
            tweets.push(remaining.slice(0, breakAt + 1).trim());
            remaining = remaining.slice(breakAt + 1).trim();
        }
        return tweets;
    };
    const provisional = split(numbered ? 6 : 0);
    const total = provisional.length;
    const digitWidth = String(total).length;
    const finalReserve = numbered ? 1 + digitWidth + 1 + digitWidth : 0; // " N/N"
    const tweets = split(finalReserve);
    const numberedTweets = numbered
        ? tweets.map((t, i) => `${t} ${i + 1}/${tweets.length}`)
        : tweets;
    const out = [
        `🧵 Thread split — ${numberedTweets.length} tweet(s)`,
        ``,
        ...numberedTweets.map((t, i) => `[Tweet ${i + 1} — ${wlen(t)} chars]\n${t}`),
        ``,
        `🔗 Interactive splitter: https://xtapdown.com/thread-splitter`,
    ].join("\n\n");
    return { content: [{ type: "text", text: out }] };
});
// ─── TOOL 10: Build X Advanced Search URL ─────────────────────────────────
server.tool("build_x_search_url", "Build an X (Twitter) advanced search URL from structured filters. Returns a clickable URL using X's official advanced search operators (from:, since:, until:, min_faves:, lang:, filter:media etc).", {
    query: zod_1.z.string().optional().describe("Free-text keywords (e.g. 'AI agents')"),
    from: zod_1.z.string().optional().describe("Posts from a specific username (no @)"),
    to: zod_1.z.string().optional().describe("Posts replying to a specific username (no @)"),
    mentions: zod_1.z.string().optional().describe("Posts mentioning a username (no @)"),
    sinceDate: zod_1.z.string().optional().describe("YYYY-MM-DD lower bound (inclusive)"),
    untilDate: zod_1.z.string().optional().describe("YYYY-MM-DD upper bound (inclusive)"),
    minFaves: zod_1.z.number().int().min(0).optional().describe("Minimum likes"),
    minRetweets: zod_1.z.number().int().min(0).optional().describe("Minimum reposts"),
    minReplies: zod_1.z.number().int().min(0).optional().describe("Minimum replies"),
    minBookmarks: zod_1.z.number().int().min(0).optional().describe("Minimum bookmarks (the strongest save signal in 2026)"),
    lang: zod_1.z.string().optional().describe("ISO 639-1 language code (e.g. 'en', 'es', 'tr')"),
    mediaFilter: zod_1.z.enum(["any", "videos", "native_video", "images", "links"]).optional().describe("Media type filter"),
    verifiedOnly: zod_1.z.boolean().default(false).describe("filter:verified — verified accounts only"),
    excludeReplies: zod_1.z.boolean().default(false).describe("-filter:replies — exclude replies"),
    excludeRetweets: zod_1.z.boolean().default(false).describe("-filter:retweets — exclude reposts"),
    sortMode: zod_1.z.enum(["top", "live"]).default("top").describe("'top' (relevance) or 'live' (recent)"),
}, async (args) => {
    const parts = [];
    if (args.query)
        parts.push(args.query.trim());
    if (args.from)
        parts.push(`from:${args.from.replace(/^@/, "")}`);
    if (args.to)
        parts.push(`to:${args.to.replace(/^@/, "")}`);
    if (args.mentions)
        parts.push(`@${args.mentions.replace(/^@/, "")}`);
    if (args.sinceDate)
        parts.push(`since:${args.sinceDate}`);
    if (args.untilDate)
        parts.push(`until:${args.untilDate}`);
    if (args.minFaves != null)
        parts.push(`min_faves:${args.minFaves}`);
    if (args.minRetweets != null)
        parts.push(`min_retweets:${args.minRetweets}`);
    if (args.minReplies != null)
        parts.push(`min_replies:${args.minReplies}`);
    if (args.minBookmarks != null)
        parts.push(`min_bookmarks:${args.minBookmarks}`);
    if (args.lang)
        parts.push(`lang:${args.lang}`);
    if (args.mediaFilter) {
        const map = {
            any: "filter:media", videos: "filter:videos", native_video: "filter:native_video",
            images: "filter:images", links: "filter:links",
        };
        parts.push(map[args.mediaFilter]);
    }
    if (args.verifiedOnly)
        parts.push("filter:verified");
    if (args.excludeReplies)
        parts.push("-filter:replies");
    if (args.excludeRetweets)
        parts.push("-filter:retweets");
    if (!parts.length) {
        return toolError("Need at least one filter (query, from, since, min_faves, etc.)");
    }
    const q = parts.join(" ");
    const url = `https://x.com/search?q=${encodeURIComponent(q)}&src=typed_query&f=${args.sortMode === "live" ? "live" : "top"}`;
    const out = [
        `🔍 X Advanced Search URL`,
        ``,
        `Query: ${q}`,
        `Sort:  ${args.sortMode === "live" ? "Latest (live)" : "Top (relevance)"}`,
        ``,
        `🔗 ${url}`,
        ``,
        `📚 Full operator reference: https://xtapdown.com/search-operator-cheatsheet`,
        `🎯 Visual builder UI: https://xtapdown.com/advanced-search`,
    ].join("\n");
    return { content: [{ type: "text", text: out }] };
});
// ─── TOOL 11: Generate Fancy Unicode Text ─────────────────────────────────
const FANCY_MAPS = {
    bold: {
        upper: ["𝐀", "𝐁", "𝐂", "𝐃", "𝐄", "𝐅", "𝐆", "𝐇", "𝐈", "𝐉", "𝐊", "𝐋", "𝐌", "𝐍", "𝐎", "𝐏", "𝐐", "𝐑", "𝐒", "𝐓", "𝐔", "𝐕", "𝐖", "𝐗", "𝐘", "𝐙"],
        lower: ["𝐚", "𝐛", "𝐜", "𝐝", "𝐞", "𝐟", "𝐠", "𝐡", "𝐢", "𝐣", "𝐤", "𝐥", "𝐦", "𝐧", "𝐨", "𝐩", "𝐪", "𝐫", "𝐬", "𝐭", "𝐮", "𝐯", "𝐰", "𝐱", "𝐲", "𝐳"],
        digits: ["𝟎", "𝟏", "𝟐", "𝟑", "𝟒", "𝟓", "𝟔", "𝟕", "𝟖", "𝟗"],
    },
    italic: {
        upper: ["𝐴", "𝐵", "𝐶", "𝐷", "𝐸", "𝐹", "𝐺", "𝐻", "𝐼", "𝐽", "𝐾", "𝐿", "𝑀", "𝑁", "𝑂", "𝑃", "𝑄", "𝑅", "𝑆", "𝑇", "𝑈", "𝑉", "𝑊", "𝑋", "𝑌", "𝑍"],
        lower: ["𝑎", "𝑏", "𝑐", "𝑑", "𝑒", "𝑓", "𝑔", "ℎ", "𝑖", "𝑗", "𝑘", "𝑙", "𝑚", "𝑛", "𝑜", "𝑝", "𝑞", "𝑟", "𝑠", "𝑡", "𝑢", "𝑣", "𝑤", "𝑥", "𝑦", "𝑧"],
    },
    boldItalic: {
        upper: ["𝑨", "𝑩", "𝑪", "𝑫", "𝑬", "𝑭", "𝑮", "𝑯", "𝑰", "𝑱", "𝑲", "𝑳", "𝑴", "𝑵", "𝑶", "𝑷", "𝑸", "𝑹", "𝑺", "𝑻", "𝑼", "𝑽", "𝑾", "𝑿", "𝒀", "𝒁"],
        lower: ["𝒂", "𝒃", "𝒄", "𝒅", "𝒆", "𝒇", "𝒈", "𝒉", "𝒊", "𝒋", "𝒌", "𝒍", "𝒎", "𝒏", "𝒐", "𝒑", "𝒒", "𝒓", "𝒔", "𝒕", "𝒖", "𝒗", "𝒘", "𝒙", "𝒚", "𝒛"],
    },
    monospace: {
        upper: ["𝙰", "𝙱", "𝙲", "𝙳", "𝙴", "𝙵", "𝙶", "𝙷", "𝙸", "𝙹", "𝙺", "𝙻", "𝙼", "𝙽", "𝙾", "𝙿", "𝚀", "𝚁", "𝚂", "𝚃", "𝚄", "𝚅", "𝚆", "𝚇", "𝚈", "𝚉"],
        lower: ["𝚊", "𝚋", "𝚌", "𝚍", "𝚎", "𝚏", "𝚐", "𝚑", "𝚒", "𝚓", "𝚔", "𝚕", "𝚖", "𝚗", "𝚘", "𝚙", "𝚚", "𝚛", "𝚜", "𝚝", "𝚞", "𝚟", "𝚠", "𝚡", "𝚢", "𝚣"],
        digits: ["𝟶", "𝟷", "𝟸", "𝟹", "𝟺", "𝟻", "𝟼", "𝟽", "𝟾", "𝟿"],
    },
    script: {
        upper: ["𝒜", "ℬ", "𝒞", "𝒟", "ℰ", "ℱ", "𝒢", "ℋ", "ℐ", "𝒥", "𝒦", "ℒ", "ℳ", "𝒩", "𝒪", "𝒫", "𝒬", "ℛ", "𝒮", "𝒯", "𝒰", "𝒱", "𝒲", "𝒳", "𝒴", "𝒵"],
        lower: ["𝒶", "𝒷", "𝒸", "𝒹", "ℯ", "𝒻", "ℊ", "𝒽", "𝒾", "𝒿", "𝓀", "𝓁", "𝓂", "𝓃", "ℴ", "𝓅", "𝓆", "𝓇", "𝓈", "𝓉", "𝓊", "𝓋", "𝓌", "𝓍", "𝓎", "𝓏"],
    },
    doubleStruck: {
        upper: ["𝔸", "𝔹", "ℂ", "𝔻", "𝔼", "𝔽", "𝔾", "ℍ", "𝕀", "𝕁", "𝕂", "𝕃", "𝕄", "ℕ", "𝕆", "ℙ", "ℚ", "ℝ", "𝕊", "𝕋", "𝕌", "𝕍", "𝕎", "𝕏", "𝕐", "ℤ"],
        lower: ["𝕒", "𝕓", "𝕔", "𝕕", "𝕖", "𝕗", "𝕘", "𝕙", "𝕚", "𝕛", "𝕜", "𝕝", "𝕞", "𝕟", "𝕠", "𝕡", "𝕢", "𝕣", "𝕤", "𝕥", "𝕦", "𝕧", "𝕨", "𝕩", "𝕪", "𝕫"],
        digits: ["𝟘", "𝟙", "𝟚", "𝟛", "𝟜", "𝟝", "𝟞", "𝟟", "𝟠", "𝟡"],
    },
    smallCaps: {
        upper: ["ᴀ", "ʙ", "ᴄ", "ᴅ", "ᴇ", "ꜰ", "ɢ", "ʜ", "ɪ", "ᴊ", "ᴋ", "ʟ", "ᴍ", "ɴ", "ᴏ", "ᴘ", "ǫ", "ʀ", "ꜱ", "ᴛ", "ᴜ", "ᴠ", "ᴡ", "x", "ʏ", "ᴢ"],
        lower: ["ᴀ", "ʙ", "ᴄ", "ᴅ", "ᴇ", "ꜰ", "ɢ", "ʜ", "ɪ", "ᴊ", "ᴋ", "ʟ", "ᴍ", "ɴ", "ᴏ", "ᴘ", "ǫ", "ʀ", "ꜱ", "ᴛ", "ᴜ", "ᴠ", "ᴡ", "x", "ʏ", "ᴢ"],
    },
};
server.tool("generate_fancy_unicode_text", "Convert plain ASCII text into a fancy Unicode style suitable for X bios and tweets. 7 styles supported: bold, italic, boldItalic, monospace, script, doubleStruck, smallCaps.", {
    text: zod_1.z.string().describe("ASCII text to transform"),
    style: zod_1.z.enum(["bold", "italic", "boldItalic", "monospace", "script", "doubleStruck", "smallCaps"])
        .describe("Style preset"),
}, async ({ text, style }) => {
    const map = FANCY_MAPS[style];
    let out = "";
    for (const ch of text) {
        const code = ch.codePointAt(0) || 0;
        if (code >= 65 && code <= 90)
            out += map.upper[code - 65]; // A-Z
        else if (code >= 97 && code <= 122)
            out += map.lower[code - 97]; // a-z
        else if (code >= 48 && code <= 57 && map.digits)
            out += map.digits[code - 48]; // 0-9
        else
            out += ch;
    }
    const result = [
        `✨ Fancy Unicode (${style})`,
        ``,
        `Original: ${text}`,
        `Result:   ${out}`,
        ``,
        `📋 Copy & paste anywhere X accepts text (bio, posts, display name).`,
        `🔗 22 more styles + live preview: https://xtapdown.com/tweet-font-generator`,
    ].join("\n");
    return { content: [{ type: "text", text: result }] };
});
// ─── TOOL 12: Tweet Screenshot URL Builder ────────────────────────────────
server.tool("get_tweet_screenshot_url", "Generate a deep-link to XTapDown's tweet screenshot tool with the tweet URL and styling pre-filled. The PNG/JPG rendering happens client-side in the browser — this tool returns a ready-to-open URL plus a checklist of available styles.", {
    tweetUrl: zod_1.z.string().describe("X (Twitter) post URL to screenshot"),
    theme: zod_1.z.enum(["light", "dim", "pureBlack"]).default("light").describe("Native X theme to render against"),
    background: zod_1.z.enum(["plain", "gradient", "mesh", "grid", "noise", "dots", "wave"]).default("plain").describe("Decorative background preset"),
}, async ({ tweetUrl, theme, background }) => {
    const id = extractTweetId(tweetUrl);
    if (!id) {
        return toolError("Invalid URL. Provide an x.com or twitter.com /status/<id> link.");
    }
    const params = new URLSearchParams({ url: tweetUrl, theme, bg: background });
    const deepLink = `https://xtapdown.com/tweet-screenshot?${params.toString()}`;
    const out = [
        `🖼️ Tweet Screenshot — open in browser to render`,
        ``,
        `Tweet ID: ${id}`,
        `Theme:    ${theme}  (light · dim · pureBlack)`,
        `BG:       ${background}  (plain · gradient · mesh · grid · noise · dots · wave)`,
        ``,
        `🔗 ${deepLink}`,
        ``,
        `Click the link to open the tool with your settings preselected. Use the Download button there to save as PNG / JPG.`,
        `(PNG rendering requires the browser canvas — not generated server-side.)`,
    ].join("\n");
    return { content: [{ type: "text", text: out }] };
});
// ─── TOOL 13: Find Viral Tweets for Niche ─────────────────────────────────
const VIRAL_PATTERNS = {
    tech: {
        topCreators: ["@levelsio", "@swyx", "@dhh", "@patio11", "@simonw", "@danabra_mov"],
        templates: [
            { hook: "Just shipped: [feature] in [unexpectedly short time]. Here's the [number]-line trick.", why: "Build-in-public crowd shares + comments at high rate when shipping evidence is concrete." },
            { hook: "After [N] months running [project] in production, here's the [number] decisions I'd reverse.", why: "Regret/learning framing earns bookmarks from anyone building similar systems." },
            { hook: "Stop reaching for [popular tool]. [Less-known alternative] is faster, cheaper and easier to debug. Here's why.", why: "Contrarian tool takes generate quote-tweet debate, the strongest reach amplifier on X." },
        ],
    },
    finance: {
        topCreators: ["@Mr_Derivatives", "@TheFinanceNewb", "@MorningBrew", "@CompoundCharlie", "@MichelleSchroe1", "@business"],
        templates: [
            { hook: "$[amount] in [time] using [unconventional strategy]. Receipts in thread.", why: "Money outcome + time anchor + receipts promise is the highest-converting opener in FinTwit." },
            { hook: "Most people miss this about [topic] — and it's costing them $[amount] a year.", why: "Loss aversion + named dollar cost is the most reliable reply-driver in the niche." },
            { hook: "Predicted [event] [time] ago. Here's what I'm watching now (chart attached).", why: "Prior-call screenshot + new prediction is the FinTwit credibility stack." },
        ],
    },
    marketing: {
        topCreators: ["@amandagoetz", "@katelinholt", "@evyatarvf", "@gregisenberg", "@dickiebush", "@niktalreja"],
        templates: [
            { hook: "Audited [N] [niche] posts. [Counterintuitive % stat] do this one thing wrong.", why: "Audit framing + skewed-distribution stat is the most-bookmarked marketing format on X." },
            { hook: "Took a [client/account] from [X] to [Y] in [time]. The 3-tweet playbook:", why: "Outcome + time + small-number playbook promise lifts thread completion to 70%+." },
            { hook: "Hot take: the era of [outdated tactic] is dead. Here's what replaces it.", why: "Era-ending hot takes earn the most QT discourse in marketing X." },
        ],
    },
    politics: {
        topCreators: ["@nytimes", "@washingtonpost", "@axios", "@joshtpm", "@ezraklein", "@MaggieNYT"],
        templates: [
            { hook: "BREAKING: [specific fact]. Source: [outlet] — [date].", why: "Pure news framing with a hard source link wins the reply race during fast-moving stories." },
            { hook: "Three things that just happened in [story] that nobody's connecting yet:", why: "Synthesis framing during fast news lets you out-perform first-out-the-door takes." },
            { hook: "The [official/agency] just [verb]. This is exactly what [historical analog] did in [year].", why: "Historical analog framing earns long reply threads from policy wonks." },
        ],
    },
    sports: {
        topCreators: ["@FabrizioRomano", "@ESPNFC", "@TheAthletic", "@AdamSchefter", "@wojespn", "@OptaJoe"],
        templates: [
            { hook: "[Team] just [event]. [One sharp tactical/narrative claim].", why: "First-take framing during live moments captures the early reply window." },
            { hook: "[Player] career arc: a thread in [number] tweets and [number] charts.", why: "Stat-heavy career retrospectives earn off-day engagement long after games end." },
            { hook: "Tactical breakdown: how [team] beat [team] in [duration]. (with arrows)", why: "Annotated tactics screenshots are the most-bookmarked sports format on X." },
        ],
    },
    business: {
        topCreators: ["@naval", "@morganhousel", "@AlexHormozi", "@shaanvp", "@dharmesh", "@Suhail"],
        templates: [
            { hook: "[Counterintuitive business principle]. (And why every founder I respect ignores it.)", why: "Principle + dissent stance is the founder-X tonal sweet spot — earns saves AND quotes." },
            { hook: "Spent [years] building [type of business]. The [number] things I'd tell my younger self:", why: "Founder regret framing converts to follows at 2x normal advice posts." },
            { hook: "[Famous company] just made a $[amount] mistake. Here's the framework that would've prevented it.", why: "Case-study + framework promise pairs entertainment with utility — viral structure." },
        ],
    },
    ai: {
        topCreators: ["@karpathy", "@sama", "@AnthropicAI", "@OpenAI", "@goodside", "@simonw"],
        templates: [
            { hook: "[Model] just [capability]. Demo in [N] seconds:", why: "Capability + short demo is the AI niche's most-shared format. Pair with a screen recording." },
            { hook: "Compared [Model A] vs [Model B] on [task]. The result surprised me:", why: "A/B comparisons earn debate threads from researchers + practitioners alike." },
            { hook: "Built [thing] with [N] lines of code using [model]. Repo + demo:", why: "Code + demo + repo trio is the maximum-credibility AI tweet format." },
        ],
    },
    gaming: {
        topCreators: ["@GameSpot", "@IGN", "@Wario64", "@Geoff_LB", "@PlayStation", "@Xbox"],
        templates: [
            { hook: "[Game] just got [update/patch]. The [N] changes that actually matter:", why: "Patch synthesis framings out-perform raw patch-notes reposts during release windows." },
            { hook: "Played [N] hours of [new release]. Here's the unfiltered verdict.", why: "Hours-played stamp + 'unfiltered' framing earns trust before the take even starts." },
            { hook: "Speedrun: [game] in [time]. The [N] tricks I used:", why: "Achievement + how-to combination is universally shareable in gaming." },
        ],
    },
    writing: {
        topCreators: ["@nicolascole77", "@dickiebush", "@thejustinwelsh", "@SaltyAF_", "@WritersOfX"],
        templates: [
            { hook: "Wrote [N] words today. Here's the routine that made it possible:", why: "Output stamp + replicable routine earns saves from the entire writing community." },
            { hook: "Read [N] books on [topic]. The [number] frameworks that actually changed how I think:", why: "Reading-volume + distilled frameworks is the highest-leverage writing-X format." },
            { hook: "Rewrote this sentence [N] times. The final version is half as long and twice as good.", why: "Craft-process posts with before/after pair earn long reply threads from other writers." },
        ],
    },
    fitness: {
        topCreators: ["@bryanjohnson", "@HubermanLab", "@PeterAttiaMD", "@hubermanlab", "@MarkBellsPowerProject"],
        templates: [
            { hook: "Tracked [biomarker] for [N] days. Did [protocol]. Result: [counterintuitive number].", why: "Self-experimentation + biomarker is the n-of-1 framing fitness X rewards most." },
            { hook: "Stop doing [common fitness advice]. Here's what the research actually shows.", why: "Health-skeptic takes paired with citations earn the most replies in the niche." },
            { hook: "[N] supplements I quit. [N] I kept. Here's why:", why: "Subtract-then-add framing is the highest-converting wellness format on X." },
        ],
    },
    design: {
        topCreators: ["@jjcomms", "@steveschoger", "@meowwbarrk", "@dann", "@brian_lovin", "@adamwathan"],
        templates: [
            { hook: "Redesigned [famous brand]'s [thing]. Before / after:", why: "Unsolicited redesign with before/after is the niche's most-shareable format." },
            { hook: "[N] design mistakes I see weekly on [product type] — ranked by ugliness:", why: "Mistakes + ranking + visual examples drive saves." },
            { hook: "Why [popular design] secretly works: [N]-tweet breakdown.", why: "Reverse-engineering shipped designs is the most-bookmarked deep-dive format." },
        ],
    },
    general: {
        topCreators: ["@naval", "@elonmusk", "@PaulG", "@balajis", "@morganhousel"],
        templates: [
            { hook: "[Counterintuitive observation]. [One-line example].", why: "Aphoristic format is the highest-shared structure on X across all niches." },
            { hook: "Spent [time] thinking about [topic]. Here's the unified take:", why: "Synthesis posts after long thinking earn quote-tweets from across niches." },
            { hook: "The hardest part of [universal experience] is [non-obvious thing].", why: "Universal-truth + non-obvious payoff is the most-relatable opener on X." },
        ],
    },
};
server.tool("find_viral_tweets_for_niche", "Get the top X (Twitter) creators in a niche plus 3 viral tweet templates with explanations of why each one works. Pulls from XTapDown's curated viral pattern library.", {
    niche: zod_1.z.enum([
        "tech", "finance", "marketing", "politics", "sports", "business", "ai", "gaming", "writing", "fitness", "design", "general"
    ]).describe("Niche to surface viral patterns for"),
}, async ({ niche }) => {
    const data = VIRAL_PATTERNS[niche];
    if (!data)
        return toolError("Unknown niche.");
    const out = [
        `🔥 Viral Patterns — ${niche}`,
        ``,
        `Top creators to study:`,
        ...data.topCreators.map(c => `  ${c}`),
        ``,
        `Templates that go viral in this niche:`,
        ``,
        ...data.templates.map((t, i) => [
            `${i + 1}. "${t.hook}"`,
            `   💡 ${t.why}`,
            ``,
        ].join("\n")),
        `🔗 Live finder with full creator profiles + sorted search: https://xtapdown.com/viral-tweet-finder`,
    ].join("\n");
    return { content: [{ type: "text", text: out }] };
});
// ─── TOOL 14: X Search Operators Cheatsheet ────────────────────────────────
const SEARCH_OPS = [
    { category: "User & account", ops: [
            { syntax: "from:username", example: "from:elonmusk Tesla", desc: "Posts by a specific user." },
            { syntax: "-from:username", example: "AI -from:spambot", desc: "Exclude a user from results." },
            { syntax: "to:username", example: "to:nasa thanks", desc: "Replies directed at a user." },
            { syntax: "@username", example: "@OpenAI breakthrough", desc: "Mentions of a user anywhere in text." },
            { syntax: "filter:verified", example: "AI filter:verified", desc: "Verified accounts only (legacy + Premium)." },
            { syntax: "filter:blue_verified", example: "crypto filter:blue_verified", desc: "Premium (blue tick) accounts only." },
        ] },
    { category: "Engagement & virality", ops: [
            { syntax: "min_faves:N", example: "AI min_faves:1000", desc: "Posts with at least N likes — best viral-find operator." },
            { syntax: "min_retweets:N", example: "startup min_retweets:500", desc: "Posts with at least N reposts." },
            { syntax: "min_replies:N", example: "controversial min_replies:100", desc: "Posts with at least N replies — finds debate threads." },
            { syntax: "min_bookmarks:N", example: "AI guide min_bookmarks:500", desc: "Posts with at least N bookmarks — strongest 'save' signal since 2024." },
            { syntax: "min_quote_tweets:N", example: "hot take min_quote_tweets:50", desc: "Posts that triggered N+ quote tweets — viral debate signal." },
        ] },
    { category: "Date range", ops: [
            { syntax: "since:YYYY-MM-DD", example: "AI since:2026-01-01", desc: "Posts on or after the date." },
            { syntax: "until:YYYY-MM-DD", example: "AI until:2026-05-30", desc: "Posts on or before the date." },
            { syntax: "within_time:Nh", example: "launch within_time:24h", desc: "Posts within last N hours/days (6h, 3d, 2w)." },
        ] },
    { category: "Media & content type", ops: [
            { syntax: "filter:media", example: "tutorial filter:media", desc: "Any media attached." },
            { syntax: "filter:native_video", example: "demo filter:native_video", desc: "Only videos uploaded directly to X (excludes YouTube etc) — algorithm-favored." },
            { syntax: "filter:images", example: "design filter:images", desc: "Posts with images (excludes GIFs)." },
            { syntax: "filter:links", example: "news filter:links", desc: "Posts containing links." },
            { syntax: "card_name:player", example: "podcast card_name:player", desc: "Posts with audio/video player card." },
        ] },
    { category: "Phrase, exclusion, matching", ops: [
            { syntax: "\"exact phrase\"", example: "\"build in public\"", desc: "Exact phrase match." },
            { syntax: "term1 OR term2", example: "Claude OR ChatGPT", desc: "Either term." },
            { syntax: "-term", example: "AI -hype", desc: "Exclude a term." },
            { syntax: "lang:xx", example: "fitness lang:tr", desc: "Filter by language (ISO 639-1: en, tr, es, ja, ...)." },
        ] },
];
server.tool("get_x_search_operators_cheatsheet", "Return the complete X (Twitter) advanced search operators reference, grouped by category, with syntax / example / description for each operator. Updated for 2026.", {
    category: zod_1.z.enum(["all", "user", "engagement", "date", "media", "phrase"]).default("all")
        .describe("Filter by category — or 'all' for the full sheet"),
}, async ({ category }) => {
    const map = {
        user: "User & account", engagement: "Engagement & virality", date: "Date range",
        media: "Media & content type", phrase: "Phrase, exclusion, matching",
    };
    const filter = category === "all" ? null : map[category];
    const groups = filter ? SEARCH_OPS.filter(g => g.category === filter) : SEARCH_OPS;
    const lines = [`📚 X Advanced Search Operators${filter ? ` — ${filter}` : ""}`, ``];
    for (const g of groups) {
        lines.push(`## ${g.category}`);
        lines.push(``);
        for (const op of g.ops) {
            lines.push(`  • \`${op.syntax}\``);
            lines.push(`    Example: \`${op.example}\``);
            lines.push(`    ${op.desc}`);
            lines.push(``);
        }
    }
    lines.push(`🔗 Full live cheatsheet: https://xtapdown.com/search-operator-cheatsheet`);
    lines.push(`🎯 Build a query visually: https://xtapdown.com/advanced-search`);
    return { content: [{ type: "text", text: lines.join("\n") }] };
});
// ============================================================
//  TRANSPORT — stdio (local) or HTTP (Railway / Smithery)
// ============================================================
const isHttp = process.env.PORT !== undefined;
if (isHttp) {
    const app = (0, express_1.default)();
    app.use(express_1.default.json());
    app.post("/mcp", async (req, res) => {
        const transport = new streamableHttp_js_1.StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
        res.on("close", () => transport.close());
        await server.connect(transport);
        await transport.handleRequest(req, res, req.body);
    });
    app.get("/mcp", async (req, res) => {
        const transport = new streamableHttp_js_1.StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
        res.on("close", () => transport.close());
        await server.connect(transport);
        await transport.handleRequest(req, res);
    });
    app.get("/", (_req, res) => {
        res.json({ name: "xtapdown-mcp", version: "1.2.1", status: "ok" });
    });
    const port = Number(process.env.PORT) || 3000;
    app.listen(port, () => {
        console.log(`XTapDown MCP Server running on HTTP port ${port}`);
    });
}
else {
    (async () => {
        const transport = new stdio_js_1.StdioServerTransport();
        await server.connect(transport);
        console.error("XTapDown MCP Server running on stdio");
    })().catch(err => { console.error(err); process.exit(1); });
}
