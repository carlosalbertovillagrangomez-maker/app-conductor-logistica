import test from 'node:test';
import assert from 'node:assert/strict';
import { registerNativePush } from '../src/nativePushRegistration.js';

const fakePush = () => {
  const listeners = new Map();
  const removed = [];
  return {
    listeners,
    removed,
    async addListener(name, callback) {
      listeners.set(name, callback);
      return { async remove() { removed.push(name); listeners.delete(name); } };
    },
    async register() { listeners.get('registration')({ value: 'test-device-token' }); }
  };
};
const flush = () => new Promise(resolve => setImmediate(resolve));

test('registration resolves and removes both temporary listeners', async () => {
  const push = fakePush();
  assert.equal(await registerNativePush(push), 'test-device-token');
  await flush();
  assert.deepEqual(push.removed.sort(), ['registration', 'registrationError']);
});

test('listener setup failure rejects instead of leaving a pending promise', async () => {
  const push = fakePush();
  push.addListener = async () => { throw new Error('listener unavailable'); };
  await assert.rejects(registerNativePush(push), /listener unavailable/);
});

test('failure installing the second listener removes the first', async () => {
  const push = fakePush();
  const add = push.addListener.bind(push);
  push.addListener = async (name, callback) => {
    if (name === 'registrationError') throw new Error('second listener unavailable');
    return add(name, callback);
  };
  await assert.rejects(registerNativePush(push), /second listener unavailable/);
  await flush();
  assert.deepEqual(push.removed, ['registration']);
});

test('native registration failure rejects and cleans listeners', async () => {
  const push = fakePush();
  push.register = async () => { throw new Error('register unavailable'); };
  await assert.rejects(registerNativePush(push), /register unavailable/);
  await flush();
  assert.equal(push.listeners.size, 0);
});

test('registration timeout rejects and cleans listeners', async () => {
  const push = fakePush();
  push.register = async () => {};
  await assert.rejects(registerNativePush(push, { timeoutMs: 10 }), /Tiempo agotado/);
  await flush();
  assert.equal(push.listeners.size, 0);
});

test('early native events still remove a listener returned after settlement', async () => {
  const push = fakePush();
  let registrations = 0;
  push.addListener = async (name, callback) => {
    registrations += 1;
    callback({ value: 'early-token' });
    return { async remove() { push.removed.push(name); } };
  };
  assert.equal(await registerNativePush(push), 'early-token');
  await flush();
  assert.equal(registrations, 1);
  assert.deepEqual(push.removed, ['registration']);
});

test('empty FCM tokens are rejected', async () => {
  const push = fakePush();
  push.register = async () => push.listeners.get('registration')({ value: '' });
  await assert.rejects(registerNativePush(push), /token válido/);
});
