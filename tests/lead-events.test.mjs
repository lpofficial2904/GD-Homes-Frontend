import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leadEventPayload } from '../lib/lead-events.ts';
import { business } from '../lib/business.ts';
test('lead events exclude form details, coordinates and URL query parameters', () => {
 const result=leadEventPayload('generate_lead',{propertyId:'real-property-123',purpose:'Buy',pagePath:'/buy-property-in-jaipur?email=private@example.com#message',email:'private@example.com',phone:'9999999999',latitude:26.8,message:'Private message'});
 assert.deepEqual(result,{event:'generate_lead',property_id:'real-property-123',property_purpose:'Buy',page_path:'/buy-property-in-jaipur'});
 assert.equal(JSON.stringify(result).includes('private'),false);
});
test('invalid event context is excluded and business identity contains the supplied public office', () => {
 const result=leadEventPayload('contact_call',{propertyId:'bad/id?secret',purpose:'Invalid'});assert.deepEqual(result,{event:'contact_call'});
 assert.equal(business.postcode,'302020');assert.ok(business.address.includes('Narayan Vihar'));assert.equal(business.phone,'+919828325258');
});
