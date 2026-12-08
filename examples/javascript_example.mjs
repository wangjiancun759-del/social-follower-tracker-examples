// Run Social Follower Tracker with apify-client and print one line per profile.
//
// npm install apify-client
// APIFY_TOKEN=... node javascript_example.mjs
import { ApifyClient } from 'apify-client';

if (!process.env.APIFY_TOKEN) throw new Error('Set APIFY_TOKEN');
const client = new ApifyClient({ token: process.env.APIFY_TOKEN });

const input = {
    profileUrls: [
        'https://www.youtube.com/@MrBeast',
        'https://bsky.app/profile/bsky.app',
        'https://t.me/durov',
        'https://www.twitch.tv/shroud',
        'https://github.com/torvalds',
    ],
    githubUsers: ['apify'],
    onlyChanges: false,
};

const run = await client.actor('duongtuanvu1111/social-follower-tracker').call(input);
const { items } = await client.dataset(run.defaultDatasetId).listItems();

for (const row of items) {
    const delta = row.followersChange === null
        ? 'first run'
        : `${row.followersChange > 0 ? '+' : ''}${row.followersChange} (${row.followersChangePercent}%)`;
    console.log(`${row.platform.padEnd(9)} ${row.handle.padEnd(20)} ${row.followers} [${row.changeType}] ${delta}`);
}
