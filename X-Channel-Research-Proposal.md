# PROJECT PROPOSAL

# X (Twitter) Channel Research
**Automated Workflow for Chatbot Launch Content Strategy**

---

| | |
|---|---|
| **Prepared by:** | Marketing Team |
| **Date:** | June 17, 2026 |
| **Version:** | 1.0 |
| **Status:** | Draft |

---

## 1. Executive Summary

This proposal outlines a systematic, automated approach to research X (formerly Twitter) channels and content patterns prior to our chatbot product launch. The objective is to replace the current manual, time-consuming process of scrolling through random feeds with a data-driven workflow that identifies high-growth accounts in our niche, analyzes their engagement patterns, and extracts actionable content signals.

The project consists of two core workflows powered by n8n automation, third-party APIs, and AI-driven analysis. The total estimated cost for the first 3–4 months is **$0 (zero)**, leveraging free API credits and open-source tools.

| Timeline | Budget | Channels | Posts Analyzed |
|:---:|:---:|:---:|:---:|
| **2 weeks** | **$0** | **50+** | **10,000+** |

---

## 2. Background & Problem Statement

Our marketing team is preparing to launch and promote our chatbot product on X. The critical first step is understanding what content resonates with our target audience: what formats drive engagement, which accounts are growing fastest in our niche, and what patterns define viral posts within relevant X communities (subX).

**Current challenges:**

- Each team member's X feed is personalized to their individual behavior, not our research needs. The algorithmic timeline shows random, irrelevant content instead of niche-specific posts.
- Manual research is extremely time-consuming. Team members currently spend 1–2 hours daily scrolling through X with no systematic data collection.
- No structured process exists to identify fast-growing channels, benchmark engagement rates, or extract content strategy insights from competitors and influencers.
- Historical follower growth data is not available through X's API. Understanding how quickly a channel grew requires building our own tracking system from day one.

---

## 3. Objectives

1. **Discover high-growth X channels** in the chatbot/AI assistant niche with 800+ followers, prioritized by growth velocity.
2. **Analyze engagement patterns** across discovered channels: what content formats, posting schedules, and topics generate the highest interaction rates.
3. **Generate actionable content signals** using AI to synthesize patterns from top-performing posts into specific recommendations for our chatbot launch content.
4. **Build a repeatable, automated system** that can be rerun as the market evolves, reducing ongoing research time from 6+ hours/week to under 30 minutes.
5. **Establish a daily growth tracker** to monitor how target channels evolve over time, building proprietary follower growth data that X does not provide.

---

## 4. Scope of Work

### 4.1 Workflow 1 — Channel Discovery

**Purpose:** Identify and rank X channels in the chatbot/AI niche by growth velocity. This workflow runs once (or periodically when entering new markets).

**Process:**

1. **Keyword Search** — Query TwitterAPI.io with target keywords (chatbot, AI assistant, conversational AI, customer support bot, etc.) to find relevant accounts.
2. **Filter & Threshold** — Exclude accounts with fewer than 800 followers. Optionally filter by account age (e.g., created within the last 12 months) to focus on fast-growing newcomers.
3. **Growth Rate Calculation** — For each account: `growth_per_day = followers / account_age_days`. A composite `growth_score` normalizes this against account age to highlight genuinely fast growers vs. established accounts.
4. **Deduplication & Ranking** — Remove duplicates across keyword searches, sort by growth_score descending.
5. **Output** — Save to Google Sheets with columns: username, followers_count, account_age_days, growth_per_day, growth_per_month, growth_score, profile_url.

**Manual Review Step:**

After Workflow 1 completes, the team manually reviews the channel list in Google Sheets. Irrelevant accounts are removed before proceeding to Workflow 2. This human-in-the-loop step ensures quality control and prevents wasting API credits on off-topic channels.

### 4.2 Workflow 2 — Engagement Analysis

**Purpose:** Deep-dive into the content strategy of each approved channel. Extract engagement metrics, identify top-performing content formats, and generate AI-powered strategic recommendations.

**Process:**

1. **Tweet Collection** — Fetch the latest 200 tweets per channel via TwitterAPI.io's `get_user_last_tweets` endpoint.
2. **Engagement Calculation** — For each tweet: `total_engagement = likes + retweets + replies + quotes`. Engagement rate = total_engagement / followers_count. Identify statistical outliers (viral posts).
3. **Format Detection** — Classify each tweet by format: text_only, image, video, thread, poll, link. Calculate which format has the highest average engagement per channel.
4. **Posting Pattern Analysis** — Determine posts per week, peak posting hours (UTC), and day-of-week distribution.
5. **AI Pattern Analysis** — Feed engagement data to Claude API for synthesis. The AI outputs: content_strategy summary, key_patterns (recurring themes in top posts), recommended_formats, posting_cadence advice, and actionable_takeaways specific to our chatbot launch.
6. **Output** — Save to "Engagement Analysis" tab in Google Sheets. Includes per-channel metrics, AI insights, and direct links to the top 3 viral posts per channel for manual review.

---

## 5. Technical Architecture

Both workflows are built as importable n8n JSON files, requiring no coding from the marketing team. The architecture follows a modular pipeline pattern:

| Layer | Tool | Purpose | Cost |
|-------|------|---------|------|
| Automation | n8n (self-hosted) | Workflow orchestration | Free (open-source) |
| Data Source | TwitterAPI.io | X data (search, tweets, profiles) | Free (100K credits on signup) |
| AI Analysis | Claude API (Anthropic) | Pattern recognition, insights | ~$2–5/run (optional) |
| Storage | Google Sheets | Data storage & team view | Free |
| Notifications | Slack (optional) | Team alerts | Free |

---

## 6. Timeline & Milestones

| Day | Activity | Owner | Deliverable |
|-----|----------|-------|-------------|
| Day 1 | Set up n8n, TwitterAPI.io account, Google Cloud OAuth, Google Sheet | Tech Lead | Environment ready |
| Day 2 | Import & configure Workflow 1, define keywords | Marketing Lead | WF1 configured |
| Day 3 | Run Workflow 1, collect channel list | Marketing Team | Raw channel list |
| Day 4–5 | Manual review: filter irrelevant channels, finalize watchlist | Marketing Team | Approved list |
| Day 6 | Import & run Workflow 2 on approved channels | Marketing Lead | Engagement report |
| Day 7–8 | Team reviews engagement analysis + AI insights | Full Team | Strategy brief |
| Day 9–10 | Activate daily tracker (Workflow 3), begin content creation | Marketing Team | Tracking live |

---

## 7. Budget Estimation

| Item | Credits Used | Cost | Notes |
|------|:-----------:|:----:|-------|
| WF1: 5 keywords × 50 results | ~250 | **$0** | Within free tier |
| WF2: 30 channels × 200 tweets | ~6,000 | **$0** | Within free tier |
| WF3: 30 channels × 30 days | ~900/month | **$0** | Within free tier |
| Claude AI Analysis (optional) | N/A | ~$2–5 | Per full run |
| **TOTAL (Month 1–3)** | **~8,000** | **$0–$5** | **100K free credits** |

> **Note:** TwitterAPI.io provides 100,000 free credits upon registration. At our projected usage of approximately 8,000 credits per month, the free tier covers 3–4 months of operation before any payment is required. Post-free-tier cost is approximately $0.15 per 1,000 API calls.

---

## 8. Expected Deliverables

- **Channel Discovery Report** — Google Sheet with 50+ ranked X channels in the chatbot/AI niche, including growth rate, follower count, and profile links.
- **Engagement Analysis Report** — Detailed per-channel breakdown of engagement rates, top-performing formats, posting schedules, and links to viral posts.
- **AI Content Strategy Brief** — AI-generated insights per channel: what content strategy is working, key patterns, recommended formats, and actionable takeaways for our launch.
- **Reusable n8n Workflows** — Three importable JSON workflow files that can be rerun at any time with updated keywords or channels.
- **Growth Tracking Dashboard** — Google Sheet with daily follower snapshots, building proprietary growth trajectory data over time.

---

## 9. Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Channels discovered | 50+ relevant channels | Count in Google Sheet |
| Research time reduction | 80% (from 6hrs to <1hr/week) | Team time tracking |
| Content signals identified | 10+ actionable patterns | AI analysis output |
| Top format identification | Clear format ranking per niche | Engagement analysis |
| Workflow reusability | Rerun in <5 min with new keywords | Execution time |

---

## 10. Risk Mitigation

| Risk | Likelihood | Impact | Mitigation |
|------|:----------:|--------|------------|
| TwitterAPI.io free tier runs out | Low | Workflow pauses | Budget ~$15/month for continued access; or switch to Apify ($0.25/1K tweets) |
| API rate limiting | Medium | Slower execution | Built-in retry logic with exponential backoff in all workflows |
| X ToS enforcement on scraping | Low | Service interruption | Using authorized third-party API (not direct scraping); stay under 1M posts/day |
| Keyword mismatch (irrelevant results) | Medium | Wasted analysis time | Manual review step between WF1 and WF2 catches irrelevant channels |

---

## 11. Next Steps

1. **Approve this proposal** and assign a project lead.
2. **Register for TwitterAPI.io** (twitterapi.io) to receive 100K free credits.
3. **Set up n8n instance** (self-hosted on any machine with Docker, or use n8n Cloud).
4. **Configure Google Cloud OAuth** following the setup guide provided with the workflow files.
5. **Import and run Workflow 1** with agreed-upon keywords.
6. **Begin content creation** based on insights from Workflow 2 analysis.

---

*End of Proposal*
