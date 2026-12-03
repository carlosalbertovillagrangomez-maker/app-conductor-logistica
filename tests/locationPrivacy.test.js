import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {canUseLocation,LOCATION_NOTICE} from '../src/locationPrivacy.js';
test('explicit consent and visible app are both required',()=>{
 for(const a of [null,false,true])for(const v of [false,true])assert.equal(canUseLocation(a,v),a===true&&v===true);
});
test('disclosure describes location, purposes and recipients',()=>{
 for(const s of ['ubicación GPS','Firebase','Torre de Control','clientes','Google Maps','segundo plano'])assert.ok(LOCATION_NOTICE.includes(s));
});
test('manifest excludes background permission from merge',()=>{
 const xml=readFileSync(new URL('../android/app/src/main/AndroidManifest.xml',import.meta.url),'utf8');
 assert.match(xml,/ACCESS_BACKGROUND_LOCATION" tools:node="remove"/);
});
test('gate precedes app mount and watch has explicit guard',()=>{
 const gate=readFileSync(new URL('../src/LocationConsentGate.jsx',import.meta.url),'utf8');
 const app=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8');
 assert.match(gate,/consent!==null/);
 assert.match(gate,/decide\(false\)/);
 assert.match(app,/!locationEnabled \|\| !locationPageVisible\(\) \|\| !shouldTrack/);
 assert.equal((app.match(/navigator\.geolocation\.watchPosition\(/g)||[]).length,1);
 assert.doesNotMatch(app,/navigator\.geolocation\.getCurrentPosition\(/);
});
