# Zoho CRM webhook starter

Runs your code when something happens in Zoho CRM, for example when a new lead comes in.
It's one small function on [Catalyst by Zoho](https://catalyst.zoho.com/). There's no server to look after.

I work on Catalyst at Zoho. This is my own starter, not an official Zoho product.

## Quickest way

Clone the repo, open it in Claude Code, Codex or Cursor, and paste the prompt from [PROMPT.md](PROMPT.md).

## Doing it yourself

You need Node.js 20 or later, a Catalyst project, and the Catalyst CLI (`npm install -g zcatalyst-cli`, then `catalyst login`).

1. Link the folder to your project. Keep the existing `catalyst.json` if it asks.

   ```bash
   catalyst init --org YOUR_ORG_ID -p YOUR_PROJECT_ID -ni
   ```

2. Copy the config file, then replace `replace-me` with a long random value. Git ignores this file.

   ```bash
   cp functions/crm_webhook/catalyst-config.example.json functions/crm_webhook/catalyst-config.json
   ```

3. Put your code in `functions/crm_webhook/on-event.js`.

4. Test, deploy, and send a test event to the URL that deploy prints.

   ```bash
   npm test
   catalyst deploy --only functions:crm_webhook
   npm run send -- YOUR_FUNCTION_URL
   ```

## Connect Zoho CRM

1. Go to **Setup > Automation > Actions > Webhooks** and click **Configure Webhook**.
2. Choose **POST**, paste your function URL, and pick the module, such as Leads.
3. Under **Header > Custom Parameters**, add `x-webhook-secret` with your secret as the value.
4. Under **Body**, set the type to **Raw** and the format to **JSON**, then enter this. For another module, type `#` and pick its ID field.

   ```json
   { "event": "lead_created", "record_id": "${Leads.Lead Id}" }
   ```

5. Go to **Setup > Automation > Workflow Rules**, create a rule, and add the webhook to it.

## Things that can catch you out

- **Zoho CRM waits 10 seconds.** If your code takes longer, CRM treats it as failed.
- **CRM tries once more, after 15 minutes.** After that, the event is gone. See the [CRM webhook help page](https://help.zoho.com/portal/en/kb/crm/automate-business-processes/actions/articles/webhooks-workflow).
- **The same event can arrive twice.** Make sure your code can handle that.
- **Big bursts can be refused.** Catalyst returns a 429 error when too many functions run at once, and the limit is lower in Development. See the [Catalyst FAQ](https://docs.catalyst.zoho.com/en/faq/serverless/functions-concurrency/).

If you import thousands of records at a time, look at [Catalyst Signals](https://docs.catalyst.zoho.com/en/signals/) before using a webhook. It has Zoho CRM events built in and can retry up to 20 times.

## When you don't need this

If all you want is to update a field or send an email, a CRM workflow or function is simpler.

## License

MIT
