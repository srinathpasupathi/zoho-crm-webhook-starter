# Test results

What happened when I ran this starter with a real Zoho CRM account.
I work on Catalyst at Zoho. I ran these tests with Claude Code, and I've included the parts where Catalyst fell short.

## Setup

| | |
|---|---|
| Test date | 11 December 2026, about 20:35 to 22:45 IST |
| Catalyst plan | Free tier, no payment method added |
| Catalyst environment | Development |
| Data centre | India (`.in`) for both Catalyst and Zoho CRM |
| Function | Node.js 22, 256 MB |
| Zoho CRM | A test account with made-up leads |

Catalyst shows the data centre but not a more exact region.
This was one evening and a handful of leads, so treat the timings as what I saw, not a guarantee.

## What was tested

1. **Webhook path:** new lead > workflow rule > webhook > this function.
2. **Signals path:** new lead > Catalyst Signals > an event function. No webhook, secret or workflow rule.

## Results: webhook path

| Test | Result |
|---|---|
| New lead with the right secret | Accepted, and the lead's ID arrived |
| New lead with the wrong secret | Refused with a 401 |
| Function replies after 8 seconds | Accepted |
| Function replies after 12 or 25 seconds | CRM logged "Socket timeout" and **did not retry** |
| Function returns an error (401 or 503) | CRM retried |
| Function recovers during the retries | All 3 waiting leads were delivered |

### Retry timing

The CRM help page says one more try after 15 minutes. That is not what I saw.

One lead kept getting a 401. CRM sent it five times, then stopped:

| Attempt | Time (IST) | Gap |
|---|---|---|
| 1 | 21:11:57 | |
| 2 | 21:17:02 | 5 min 5 s |
| 3 | 21:22:07 | 5 min 5 s |
| 4 | 21:27:12 | 5 min 5 s |
| 5 | 21:32:17 | 5 min 5 s |

In a second run, three leads got a 503 until 22:07. CRM retried all three together at 21:58:07, 22:03:21 and 22:08:38, and the last one worked.

- **The first retry can come early.** CRM retries in batches, about every 5 minutes. One lead waited only 70 seconds.
- **Retries arrive together.** After an outage, expect everything that failed to arrive at once.
- **Slow replies get no retry.** Both timed-out leads were sent once. The function still finished its work after CRM had given up.
- **CRM reports error failures late.** The 401 showed up under Webhooks > Failures only after the fifth attempt, 20 minutes after the first. Timeouts showed up straight away.
- **Fixing the secret may not save waiting events.** I corrected it in CRM before 21:20, but the same lead was still refused at 21:22, 21:27 and 21:32. New leads worked. It looks like retries keep the old header, though I didn't log the header to prove it.

## Results: Signals path

| Test | Result |
|---|---|
| New lead reaches the function | Yes, 6 of 6 |
| What arrives | The full lead record, plus an attempt number |
| Reading it in Node.js | `event.getRawData()` worked. `event.getData()` was undefined |
| Function reports a failure | Signals retried |

The rule used the default settings: 5 retries with automatic timing. The same lead failed on purpose each time:

| Attempt | Time (IST) | Gap |
|---|---|---|
| 1 | 21:56:57 | |
| 2 | 21:59:58 | 3 min |
| 3 | 22:04:00 | 4 min |
| 4 | 22:10:03 | 6 min |
| 5 | 22:20:08 | 10 min |
| 6 | 22:30:13 | 10 min |

After that, the Signals log marked the event as failed. That is six attempts over 33 minutes.

The docs say the first automatic retry comes after 1 minute. I saw 3.

## Results: Catalyst function limits

Measured on a simple test function, not through CRM.

| Test | Result |
|---|---|
| 15 requests at once | All accepted |
| 20 requests at once | 15 accepted, 5 refused with a 429, in 3 of 3 runs |
| 25 and 32 seconds of work | Finished |
| 40 seconds of work | Stopped after 35 to 40 seconds, in 3 of 3 runs. The documented limit is 30 |
| First reply after 10, 20 and 30 idle minutes | 428 to 469 ms, then 65 to 78 ms for the next one |

Catalyst's docs say the limit on requests at once is higher in Production. I haven't tested that.

## Not tested

- Production environment, paid plans and other data centres
- Large imports, or many leads created at once through CRM
- CRM events other than a new lead
- Python and Java
