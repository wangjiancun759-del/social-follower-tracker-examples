# Social Follower Tracker examples

Examples for calling [Social Follower Tracker](https://apify.com/duongtuanvu1111/social-follower-tracker), an Apify actor that returns follower counts for YouTube, Bluesky, Telegram, Twitch, Kick, Mastodon and GitHub profiles, with the previous count, the change and the change % on every row. History is kept in your Apify account between runs, so a daily schedule gives you daily growth without a server or database.

This repo only holds client examples. The actor itself runs on Apify.

## Quick start

1. Create a free Apify account and copy your API token from **Console > Settings > API & Integrations**.
2. Export it:

   ```bash
   export APIFY_TOKEN=your_token_here
   ```

3. Run one of the examples:

   ```bash
   ./examples/curl.sh

   pip install apify-client
   python examples/python_example.py

   npm install apify-client
   node examples/javascript_example.mjs
   ```

The first run returns every profile with `changeType: "new"`. Run it again later and you get `up`, `down` or `same`, with `previousFollowers`, `followersChange` and `followersChangePercent` filled in.

## Input

```json
{
  "profileUrls": ["https://www.youtube.com/@MrBeast", "https://t.me/durov", "https://github.com/torvalds"],
  "twitchChannels": ["shroud"],
  "onlyChanges": true
}
```

- `profileUrls`: links from any supported network; the network is detected from the URL.
- `youtubeChannels`, `blueskyHandles`, `telegramChannels`, `twitchChannels`, `kickChannels`, `mastodonAccounts` (`user@instance`), `githubUsers`: plain handles per network.
- `onlyChanges`: return only profiles whose follower count changed since the last run, plus new ones.
- `githubToken`: optional, for more than about 50 GitHub accounts per run.

Instagram, TikTok, X and Facebook are not supported.

## Output fields

`date`, `platform`, `handle`, `url`, `displayName`, `followers`, `following`, `posts`, `previousFollowers`, `followersChange`, `followersChangePercent`, `previousDate`, `changeType` (`new` / `up` / `down` / `same`), `approximate` (`true` for YouTube, which rounds subscriber counts).

## What is in here

| Path | What it is |
| --- | --- |
| `examples/curl.sh` | One HTTP call to `run-sync-get-dataset-items` |
| `examples/python_example.py` | Same run with the Python `apify-client` |
| `examples/javascript_example.mjs` | Same run with the JavaScript `apify-client` |
| `n8n/workflow.json` | Daily schedule, run the actor, keep rows that went up or down, post to Slack |
| `INTEGRATION.md` | Step-by-step setup for n8n, Make, Zapier/webhooks and Google Sheets |

## Pricing

$3.00 per 1,000 rows (one row = one profile in one run). See the [store page](https://apify.com/duongtuanvu1111/social-follower-tracker) for details.

## Links

- Actor: https://apify.com/duongtuanvu1111/social-follower-tracker
- API ID: `duongtuanvu1111~social-follower-tracker`
- Apify API docs for running actors: https://docs.apify.com/api/v2
