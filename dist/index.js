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
    version: "1.0.0",
});
// ─── TOOL 1: Download X (Twitter) Post ──────────────────────────────────────
server.tool("download_tweet", "Download an X (Twitter) post — video, GIF, images, or article. Returns direct media URLs, author info, and engagement stats. Uses the public X syndication endpoint, no auth required.", {
    url: zod_1.z.string().describe("X / Twitter post URL (e.g. https://x.com/user/status/12345 or twitter.com equivalent)"),
}, async ({ url }) => {
    const id = extractTweetId(url);
    if (!id) {
        return { content: [{ type: "text", text: "❌ Invalid URL. Provide an x.com or twitter.com /status/<id> link." }] };
    }
    try {
        const token = syndicationToken(id);
        const apiUrl = `https://cdn.syndication.twimg.com/tweet-result?id=${id}&token=${token}&lang=en`;
        const res = await fetch(apiUrl, {
            headers: {
                "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
                "Accept": "application/json",
            },
        });
        if (res.status === 404) {
            return { content: [{ type: "text", text: "❌ Tweet not found — it may be deleted, private, or from a protected account." }] };
        }
        if (!res.ok) {
            return { content: [{ type: "text", text: `❌ Upstream error: HTTP ${res.status}` }] };
        }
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
        return { content: [{ type: "text", text: `❌ Network error: ${err instanceof Error ? err.message : "unknown"}` }] };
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
        return { content: [{ type: "text", text: "❌ Unknown niche." }] };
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
        return { content: [{ type: "text", text: "❌ Country not supported yet." }] };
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
        return { content: [{ type: "text", text: "❌ Unknown category." }] };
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
        res.json({ name: "xtapdown-mcp", version: "1.0.0", status: "ok" });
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
