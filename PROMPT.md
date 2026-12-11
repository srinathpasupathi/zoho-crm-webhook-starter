# The prompt

Open this folder in Claude Code, Codex or Cursor, fill in the last line, and paste this:

```text
Set up this repo as a Zoho CRM webhook on Catalyst. Read README.md first.

1. Check that the Catalyst CLI is installed and I'm logged in. If not, tell me what to run and wait.
2. Show me my Catalyst projects and ask which one to use. Don't pick one for me.
3. Run `catalyst init` for that project. Keep the existing catalyst.json and functions folder.
4. Copy functions/crm_webhook/catalyst-config.example.json to catalyst-config.json in the same folder.
   Put a new random secret in WEBHOOK_SECRET. Don't print it and don't commit it.
5. Change only functions/crm_webhook/on-event.js to do what I describe below.
   Make it finish within 8 seconds, and safe to run twice for the same record.
6. Run `npm test`. Then show me what will be deployed and ask before you deploy.
7. Run `catalyst deploy --only functions:crm_webhook`, then `npm run send -- <function URL>`.
8. Tell me exactly what to enter in Zoho CRM, and where to find the secret.

When a lead is created, I want it to: <write what you want here>
```
