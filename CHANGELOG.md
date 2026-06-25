# Changelog

All notable changes to xtapdown-mcp follow [Keep a Changelog](https://keepachangelog.com/) and [Semantic Versioning](https://semver.org/).

## [1.2.1] — 2026-06-25

### Added
- `mcpName` field in `package.json` for Anthropic MCP Registry indexing (`io.github.farukkolip/xtapdown-mcp`).
- `server.json` manifest at root — required for MCP Registry CLI ingestion and Pulse auto-discovery.
- Expanded `keywords` array (added `claude`, `anthropic`, `x-tools`, `twitter-tools`, `tweet-downloader`, `engagement-rate`).

### Notes
- No behavioral change. Metadata-only release to align with MCP Registry submission standards.

## [1.2.0] — 2026-06-25

### Added
- `get_tweet_screenshot_url` — deep-link to `/tweet-screenshot` with theme + background presets.
- `find_viral_tweets_for_niche` — 12 niches × 6 top creators × 3 viral templates each with execution notes.

Now covers all 17 XTapDown web tools across 14 MCP tools (4 downloaders consolidated under `download_tweet`).

## [1.1.0] — 2026-06-25

### Added
- `get_x_trends` — live trending topics by country (17 countries).
- `count_tweet_characters` — X-weighted counter with t.co URL math + thread-split warning.
- `split_long_text_into_thread` — sentence/word-boundary splitter respecting URL shortening.
- `build_x_search_url` — structured filters → X advanced-search URL.
- `generate_fancy_unicode_text` — 7 Unicode font styles for bios.
- `get_x_search_operators_cheatsheet` — full 2026 operator reference, grouped by category.

## [1.0.0] — 2026-06-25

### Added
- Initial release — 6 tools: `download_tweet`, `get_x_hashtags`, `get_best_time_to_post_x`, `generate_tweet_hook`, `calculate_x_engagement_rate`, `calculate_x_ads_revenue`.
- Stdio + Streamable HTTP transports.
- Smithery + Docker deployment config.
