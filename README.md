# Tone Locker — Content Pipeline

Social media content workflow for [Tone Locker](https://tonelocker.com).

## What This Is

A lightweight Kanban board for managing social media drafts across Instagram, TikTok, YouTube, and X (Twitter). All content lives as markdown files in the repo — no platform lock-in.

### Features

- **Kanban board** with 4 stages: Trending → Drafting → Review → Published
- **Markdown storage** — every draft is a `.md` file in `content/drafts/` or `content/published/`
- **Brand voice reference** built into the editor for Tone Locker's specific tone guidelines
- **Drag-and-drop** cards between columns
- **Live preview** of markdown content before publishing

## Getting Started

```bash
# Install dependencies
npm install

# Run locally
npm run dev
# → http://localhost:3000
```

## Deployment

Deployed to Vercel. Connect your GitHub repo and push to deploy automatically.

## Content Structure

All drafts are stored as markdown files with frontmatter:

```markdown
---
title: Your Draft Title
platform: instagram
status: drafting
created_at: 2026-07-06T12:00:00Z
---

Your content here. Supports full Markdown.
```

## Brand Voice

The editor includes a built-in reference to Tone Locker's brand voice guide. For the complete guidelines, see the `tone-locker-brand-voice` skill in Hermes Agent.

### Quick Reference

- **Voice:** The friend at a music shop who knows an unreasonable amount about gear
- **Tone:** Curious, confident but not arrogant, slightly tongue-in-cheek
- **Avoid:** revolutionary, disruptive, game changing, ecosystem, creators, synergy
- **Prefer:** gear, rig, setup, collection, locker, tone, player, build, story

## Team Access

Share the GitHub repo for collaboration. Each team member can:
1. Clone the repo
2. Run `npm run dev` locally
3. Or access the live Vercel deployment

## Future Integrations

- [ ] Direct posting to Instagram (Graph API)
- [ ] Direct posting to TikTok (Content Posting API)
- [ ] YouTube upload automation
- [ ] Trend monitoring cron job integration
- [ ] Team approval workflows
