"""Run Social Follower Tracker with apify-client and print one line per profile.

pip install apify-client
APIFY_TOKEN=... python python_example.py
"""
import os

from apify_client import ApifyClient

client = ApifyClient(os.environ["APIFY_TOKEN"])

run_input = {
    "profileUrls": [
        "https://www.youtube.com/@MrBeast",
        "https://bsky.app/profile/bsky.app",
        "https://t.me/durov",
        "https://www.twitch.tv/shroud",
        "https://github.com/torvalds",
    ],
    "kickChannels": ["xqc"],
    "onlyChanges": False,
}

run = client.actor("duongtuanvu1111/social-follower-tracker").call(run_input=run_input)

for row in client.dataset(run["defaultDatasetId"]).iterate_items():
    change = row["followersChange"]
    delta = "first run" if change is None else f"{change:+d} ({row['followersChangePercent']}%)"
    print(f"{row['platform']:9} {row['handle']:20} {row['followers']} [{row['changeType']}] {delta}")
