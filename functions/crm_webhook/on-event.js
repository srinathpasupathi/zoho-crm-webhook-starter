'use strict';

// Put your own code here.
// event looks like: { event: 'lead_created', record_id: '123', email: 'a@b.com' }
//
// Keep it quick. Zoho CRM gives up after 10 seconds.
// CRM can send the same event twice, so make sure running this twice is safe.
module.exports = async function onEvent(event) {
  console.log(`Got ${event.event} for record ${event.record_id}`);
};
