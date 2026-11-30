import test from 'node:test';
import assert from 'node:assert/strict';
import {apiEndpoint} from '../src/triplogixApi.js';
test('central origin overrides Preview API destinations and keeps original paths',()=>{
  const env={VITE_TRIPLOGIX_API_BASE:'https://qa-api.triplogix.org/',VITE_STRIPE_TEST_API_BASE:'https://old.example'};
  assert.equal(apiEndpoint('/api/stripe/driver-status?driverId=driver1','stripe',env),'https://qa-api.triplogix.org/api/stripe/driver-status?driverId=driver1');
  assert.equal(apiEndpoint('/api/auth-migration/claim','auth',env),'https://qa-api.triplogix.org/api/auth-migration/claim');
  assert.equal(apiEndpoint('/api/auth-migration/claim','auth',{}),'/api/auth-migration/claim');
});
test('tokens cannot be routed through plain HTTP or a URL containing credentials, query, fragment or path',()=>{
  for(const base of ['http://example.com','https://user:pass@example.com','https://example.com/path','https://example.com/?secret=value','https://example.com/#x'])
    assert.throws(()=>apiEndpoint('/api/stripe/connect-onboard','stripe',{VITE_TRIPLOGIX_API_BASE:base}));
});
