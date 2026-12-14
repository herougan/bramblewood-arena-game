# IMPROVE-1: better coders, and the free Gemini / ChatGPT / Grok quotas (2026-12-14)

Owner ask (12-14 15:09): recommend courses, MCP servers, GitHub projects and "the 4 horsemen of Claude"; then use the free Gemini, Codex and Grok daily. Free only. Nothing here needs a purchase, an account made for the owner, or a key typed by Claude. Items we already have (Supabase and Vercel MCP, Playwright tests, skills and agents in `.claude/`, gstack / pstack / Ponytail ideas in CREDITS.md) are not repeated.

## Do now (top 5)

| # | Do | Why |
|---|---|---|
| 1 | Take the free Anthropic Academy courses: Claude Code in Action, Intro to Agent Skills, Intro to MCP | Official, free, certificates; fills gaps in our skills / hooks / MCP use |
| 2 | Add Playwright MCP (or Chrome DevTools MCP) to Claude Code | Claude can click through the game and read console errors itself, instead of only running `tests/run.js`. Coordinator note: in these cloud chats Claude already drives your Chrome and the desktop app's browser, and the cloud workspace cannot reach vercel.app; this helps most in a local Claude Code on your Mac |
| 3 | Skim `hesreallyhim/awesome-claude-code`, then try `anthropics/skills` and Dev Browser | One curated list of skills, hooks and test tools; pick 2, not 20 |
| 4 | Use Gemini (web, signed-in Chrome) every day for art drafts and a "second look" on diffs | Free; a different model catches different mistakes |
| 5 | Use ChatGPT free as a diff reviewer and Grok free for quick text questions, on a fixed daily routine (section 5) | Spends quota that is otherwise lost each day |

## 1. Programmes and courses (free first)

- **Anthropic Academy** (anthropic.skilljar.com): courses include Claude Code 101, Claude Code in Action, Introduction to MCP, MCP Advanced Topics, Introduction to Agent Skills, Introduction to subagents, Introduction to Claude Cowork [1]. A third-party write-up says every course is free, needs only an email and no payment method, and gives a certificate [2]. The Academy page itself does not state the price, so check at sign-up. The owner signs up; Claude never creates accounts.
- **DeepLearning.AI, "Claude Code: A Highly Agentic Coding Assistant"**: about 1 h 50 min short course [3]. Price not confirmed here; DeepLearning.AI short courses have usually been free, but check the page.
- **Official docs, "Features overview"**: one page that explains when to use skills, subagents, hooks, MCP and plugins [4]. Free. Best 20-minute read for the owner's "which tool for which job" question.
- Paid, not recommended: Frontend Masters Claude Code course [5], Codecademy [6].

## 2. MCP servers for this project

| Server | Does for us | Cost | Setup | Risk |
|---|---|---|---|---|
| **Playwright MCP** | Drives a real browser: open the live game, click, screenshot, read console | Free | `claude mcp add playwright npx @playwright/mcp@latest` [7] | It can act on any page it opens; point it at localhost or the Vercel URL only. New: we use Playwright in tests, not as a live tool |
| **Chrome DevTools MCP** | Console logs, network, performance traces for the 66k-line app (perf agent) | Free | `claude mcp add chrome-devtools npx chrome-devtools-mcp@latest`; Chrome needs remote debugging on [7] | Remote debugging exposes the browser; use a separate profile, not the owner's signed-in one |
| **Context7** | Current library docs (GSAP, Supabase JS, Playwright) so Claude stops guessing old APIs | Free tier needs an API key [7] | `claude mcp add ... context7` | The key must be typed by the owner, not Claude. Optional; skip if not wanted |
| **Sentry MCP** | Production errors from the live site | Sentry has a free plan; not checked here | Plugin install [7] | Only worth it if we add Sentry to the game; not now |

Already connected, so skip: Supabase MCP, Vercel MCP [7]. A GitHub MCP is not needed; the `gh` CLI already works.

## 3. GitHub projects

- **hesreallyhim/awesome-claude-code**: curated list of skills, agents, hooks, status lines, testing tools and guides [8]. Start here.
- **anthropics/skills**: Anthropic's own skill format, template and examples [8]. Compare against our `.claude/skills/`.
- **anthropics/claude-code-security-review**: GitHub Action that reviews PR diffs for vulnerabilities [8]. Relevant to our Supabase RLS work. Risk: the Action runs on GitHub and needs an Anthropic key stored as a repo secret; the owner decides, we do not add it now.
- **SawyerHood/dev-browser**: skill that lets Claude test its own web work in a browser [8]. Alternative to Playwright MCP.
- **luongnv89/claude-howto**: chapter guide to commands, skills, subagents, MCP, hooks, plugins [8]. Good as self-study.
- **ccstatusline** (status line with model, branch, token use) and **claudio** (sounds on hook events) [8]: small quality-of-life, optional.
- Licences differ; check each before copying anything. Adapt ideas in our own words, as CREDITS.md does for gstack / pstack.

## 4. "The 4 horsemen of Claude"

No clear source found. The only match for "four horsemen" with AI coding is Paul Ford's essay "Four AI Coding Horsemen of the Apocalypse" [9]. It is about risks of AI coding in general, not about Claude, and it does not name four Claude tools.

Guess (marked as a guess): the owner means the four building blocks Claude Code is usually explained with: **skills, subagents, hooks, MCP** (plugins bundle them) [4]. If he heard it from a video or person, ask for the source; I could not confirm it.

## 5. Free tiers (Chrome, owner signed in; no API keys, nothing bought)

| Tool | Free today | Suits our jobs |
|---|---|---|
| **Gemini** (web app) | Last published numbers I found are from Sep 2025: 5 Pro prompts a day, 100 image generations a day, 5 Deep Research reports a month [10]. Google has cut free image use since (twice a day for Nano Banana Pro in one report) [11]. Treat numbers as unstable; the app shows what is left | Art drafts (follow the art skills; prompt rules in CLAUDE.md: always a background, banned words); second review of a diff or doc; long-text summaries |
| **ChatGPT** (free) | Unlimited text chats from the week of Aug 10, 2026 on one model; image generation, file upload, Codex and Deep Research are limited, with no published caps; one weekly limit; see Settings > Usage [12]. The Codex page lists a Free plan "to explore Codex on quick coding tasks" in the desktop app, subject to rollout, with no stated limits; it says image generation is not available on Free [13] | Second reviewer: paste a diff or one function, ask for bugs; small Codex tasks if the desktop app offers it |
| **Grok** (free) | Basic chats and some web / X search, capped, no exact numbers [14]. One third-party source says no image generation on Free [15] | Quick text questions, "what is the current way to do X" lookups; not art |
| **Gemini CLI** | Google-account login gave 1,000 requests a day, but unpaid users moved to Antigravity CLI on 2026-06-18 [16] | Not used: the owner asked for Chrome only |

Daily routine (about 15 minutes, owner or Claude in the owner's Chrome, no keys typed):
1. Morning: open Gemini; run 2-4 art drafts for the card or map on the roadmap; save to a scratch folder, not the repo (art still goes through the art skills and the QA gate).
2. Midday: take the day's biggest diff; ask ChatGPT free to review it; ask Gemini the same. Keep only findings Claude can reproduce with a command (same rule as the `interrogate` skill).
3. Evening: use any left-over ChatGPT or Gemini quota on a translation spot-check or a docs summary; ask Grok one lookup question.
4. Never paste secrets, the owner's email, tokens or player data into any of them. Never use output without checking it; the engine and tests decide.

## Sources

1. https://anthropic.skilljar.com/
2. https://dev.to/amareswer/anthropic-academy-free-claude-courses-and-certificates-22ki
3. https://www.deeplearning.ai/courses/claude-code-a-highly-agentic-coding-assistant
4. https://code.claude.com/docs/en/features-overview
5. https://frontendmasters.com/courses/claude-code/
6. https://www.codecademy.com/learn/agentic-ai-in-claude
7. https://composio.dev/blog/best-mcp-servers-claude-code-codex
8. https://raw.githubusercontent.com/hesreallyhim/awesome-claude-code/HEAD/README.md
9. https://ftrain.com/aboard-four-ai-coding-horsemen-of-the-apocalypse
10. https://www.searchenginejournal.com/google-publishes-exact-gemini-usage-limits-across-all-tiers/555433/
11. https://www.aol.com/articles/google-cuts-free-nano-banana-150520578.html
12. https://engadget.com/2234173/chatgpt-free-features-2026
13. https://learn.chatgpt.com/docs/pricing
14. https://www.engadget.com/2281213/spacexai-grok-free-features-2026/
15. https://www.atlascloud.ai/blog/guides/grok-xai-image-generation-daily-limit
16. https://geminicli.com/docs/resources/quota-and-pricing
