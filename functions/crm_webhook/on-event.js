'use strict';

// Put your own code here.
// event looks like: { event: 'lead_created', record_id: '123', email: 'a@b.com' }
//
// Finish within 8 seconds. Zoho CRM gives up on slow replies and doesn't retry them.
// If this throws, CRM sends the same event again, so make sure running it twice is safe.
module.exports = async function onEvent(event) {
  console.log(`Got ${event.event} for record ${event.record_id}`);
};
