# Integration guide

Four ways to get Social Follower Tracker rows into the tools you already use. All of them need an Apify API token from **Console > Settings > API & Integrations**. Keep it in a credential or secret store, never inside a shared workflow body.

Two endpoints do most of the work:

| Endpoint | Use it when |
| --- | --- |
| `POST https://api.apify.com/v2/acts/duongtuanvu1111~social-follower-tracker/run-sync-get-dataset-items` | Your tool starts the run and wants the rows back in the same request. |
| `GET https://api.apify.com/v2/datasets/<datasetId>/items` | Apify ran the actor (on a schedule) and you fetch the rows afterwards. |

Send the token as the header `Authorization: Bearer <token>`.

**About history.** The actor remembers the previous count per saved task. Every call to the actor endpoint itself shares one history record. If you run several separate lists (clients, competitors), save each as a task in the Apify Console and call `https://api.apify.com/v2/actor-tasks/<TASK_ID>/run-sync-get-dataset-items` instead, so each list keeps its own history.

## n8n

The file `n8n/workflow.json` runs every day at 08:00, calls the actor with `onlyChanges: true`, keeps rows whose `changeType` is `up` or `down`, and posts one Slack message per row.

1. In n8n, open **Workflows > Import from File** and pick `n8n/workflow.json`.
2. Open the **Run Social Follower Tracker** node. Under **Credential for Header Auth**, create a new credential with name `Authorization` and value `Bearer <your Apify token>`.
3. Edit the **JSON body** in the same node with your own profile URLs or handle lists.
4. Open **Post to Slack**, connect your Slack credential, and change the channel `#social-growth` to yours.
5. Click **Test workflow**. The first run returns every profile as `new`, so nothing reaches Slack yet; this is expected. From the next run on, changed profiles are posted.
6. Toggle the workflow to **Active**.

To alert only on bigger moves, change the IF node to a Number condition such as `{{ Math.abs($json.followersChangePercent) }}` is larger than `1`.

To log to Google Sheets instead of Slack, replace the Slack node with a **Google Sheets > Append Row** node (see the Google Sheets section).

## Make

1. Create a scenario. Add **Schedule** settings on the first module (for example every day at 08:00).
2. Add the module **HTTP > Make a request**:
   - URL: `https://api.apify.com/v2/acts/duongtuanvu1111~social-follower-tracker/run-sync-get-dataset-items`
   - Method: `POST`
   - Headers: `Authorization` = `Bearer <your Apify token>`
   - Body type: `Raw`, content type `JSON (application/json)`
   - Request content:

     ```json
     {"profileUrls": ["https://www.twitch.tv/shroud", "https://t.me/durov"], "onlyChanges": true}
     ```

   - Parse response: `Yes`
   - Timeout: raise it to 300 seconds.
3. Add an **Iterator** on the response body (it is an array, one bundle per profile).
4. Add a **filter** between the Iterator and the next module: `changeType` not equal to `new`.
5. Add **Slack > Create a Message** or **Google Sheets > Add a Row** and map `displayName`, `platform`, `followers`, `followersChange`, `followersChangePercent`, `date`.
6. Run once, check the output, then turn scheduling on.

Make also has an official Apify app with "Run an Actor" and "Watch Actor Runs" modules if you prefer those to raw HTTP.

## Zapier or any webhook receiver (Apify pushes the result)

Use this when the schedule lives on Apify and you want Apify to notify another tool after each run.

1. In the Apify Console, open the actor, click **Save as a new task**, and fill in your input.
2. In **Schedules**, create a schedule (for example cron `0 8 * * *`) and add the task.
3. In your receiving tool, create an inbound webhook URL:
   - Zapier: **Webhooks by Zapier > Catch Hook**.
   - n8n: a **Webhook** node.
   - Make: **Webhooks > Custom webhook**.
4. In the task, open **Integrations**, add a **HTTP webhook**, choose the event **Run succeeded**, and paste the webhook URL.
5. The default payload contains `resource.defaultDatasetId`. In the next step of your Zap or workflow, fetch the rows with a GET request to `https://api.apify.com/v2/datasets/{{resource.defaultDatasetId}}/items` and the `Authorization` header.
6. Filter on `changeType` and send the rows on (Slack, email, Sheets).

Zapier also has an official Apify app with a "Finished Actor Run" trigger that does steps 3 to 5 for you.

## Google Sheets

**From n8n.** After the HTTP Request node, add **Google Sheets > Append Row in Sheet**. Create a sheet with the header row:

```
date | platform | handle | displayName | followers | previousFollowers | followersChange | followersChangePercent | changeType
```

Choose **Map Automatically** (column names match the field names). Turn `onlyChanges` off in the actor input if you want a full row for every profile every day, which makes a clean time series for charts.

**From Make.** Use **Google Sheets > Add a Row** after the Iterator and map the same fields.

**Without an automation tool.** A Google Sheets formula can import the latest run as CSV:

```
=IMPORTDATA("https://api.apify.com/v2/acts/duongtuanvu1111~social-follower-tracker/runs/last/dataset/items?format=csv&token=YOUR_TOKEN")
```

This puts your token inside the sheet, so anyone who can view the sheet can use it. Only do this in a private sheet, and prefer a token with limited scope if your account supports it. It also shows only the last run, not a history; use one of the options above to build a history.
