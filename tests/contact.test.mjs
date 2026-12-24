import assert from 'node:assert/strict';
import { test } from 'node:test';
import handler from '../api/contact.js';

function responseMock() {
  return {
    code: 200, body: undefined, headers: {},
    setHeader(key, value) { this.headers[key.toLowerCase()] = value; return this; },
    status(code) { this.code = code; return this; },
    json(body) { this.body = body; return this; },
  };
}
function requestMock(body, headers = {}, method = 'POST') {
  return { method, body, headers: { host: 'appliedquantitativereasoning.com', origin: 'https://appliedquantitativereasoning.com', ...headers }, socket: { remoteAddress: '127.0.0.1' } };
}

test('contact rejects bad methods, cross-site submissions and missing fields', async () => {
  let res = responseMock();
  await handler(requestMock({}, {}, 'GET'), res);
  assert.equal(res.code, 405);
  res = responseMock();
  await handler(requestMock({}, { origin: 'https://example.invalid' }), res);
  assert.equal(res.code, 403);
  res = responseMock();
  await handler(requestMock({}), res);
  assert.equal(res.code, 400);
  res = responseMock();
  await handler(requestMock({ name: 'N', email: 'user@example.com', message: 'M' }, { 'content-length': '99999' }), res);
  assert.equal(res.code, 413);
});

test('contact requires Turnstile and sends only after successful verification', async () => {
  const keys = ['TURNSTILE_SECRET', 'RESEND_API_KEY', 'CONTACT_TO_EMAIL', 'CONTACT_FROM_EMAIL', 'KV_REST_API_URL', 'KV_REST_API_TOKEN'];
  const original = Object.fromEntries(keys.map(key => [key, process.env[key]]));
  const originalFetch = globalThis.fetch;
  const calls = [];
  try {
    process.env.TURNSTILE_SECRET = 'test-turnstile-secret';
    process.env.RESEND_API_KEY = 'test-resend-key';
    process.env.CONTACT_TO_EMAIL = 'recipient@example.invalid';
    process.env.CONTACT_FROM_EMAIL = 'sender@example.invalid';
    delete process.env.KV_REST_API_URL;
    delete process.env.KV_REST_API_TOKEN;
    globalThis.fetch = async (url, options) => {
      calls.push({ url: String(url), options });
      if (String(url).includes('challenges.cloudflare.com/turnstile/v0/siteverify')) {
        return { ok: true, json: async () => ({ success: true }) };
      }
      if (String(url).includes('api.resend.com/emails')) return { ok: true, status: 200 };
      throw new Error('Unexpected outbound URL ' + url);
    };
    const valid = { name: 'Test', email: 'test@example.invalid', message: 'Test message' };
    let res = responseMock();
    await handler(requestMock(valid), res);
    assert.equal(res.code, 400, 'Missing Turnstile token must block delivery');
    assert.equal(calls.length, 0, 'No service should be called without a token');
    res = responseMock();
    await handler(requestMock({ ...valid, 'cf-turnstile-response': 'test-token' }), res);
    assert.equal(res.code, 200);
    assert.equal(res.body.ok, true);
    assert.equal(calls.length, 2);
    const delivery = JSON.parse(calls[1].options.body);
    assert.equal(delivery.reply_to, valid.email);
    assert.deepEqual(delivery.to, ['recipient@example.invalid']);
  } finally {
    globalThis.fetch = originalFetch;
    for (const key of keys) original[key] === undefined ? delete process.env[key] : process.env[key] = original[key];
  }
});

test('contact fails closed if Turnstile verifier is missing', async () => {
  const keys = ['TURNSTILE_SECRET', 'RESEND_API_KEY', 'CONTACT_TO_EMAIL', 'CONTACT_FROM_EMAIL'];
  const before = Object.fromEntries(keys.map(key => [key, process.env[key]]));
  const oldFetch = globalThis.fetch;
  try {
    delete process.env.TURNSTILE_SECRET;
    process.env.RESEND_API_KEY = 'test-only';
    process.env.CONTACT_TO_EMAIL = 'owner@example.invalid';
    process.env.CONTACT_FROM_EMAIL = 'sender@example.invalid';
    let calls = 0;
    globalThis.fetch = async () => { calls += 1; throw new Error('No outgoing calls expected'); };
    const res = responseMock();
    await handler(requestMock({ name: 'A', email: 'test@example.invalid', message: 'Hello', 'cf-turnstile-response': 'fake-token' }), res);
    assert.equal(res.code, 503);
    assert.equal(res.body.ok, false);
    assert.equal(calls, 0);
  } finally {
    globalThis.fetch = oldFetch;
    for (const key of keys) before[key] === undefined ? delete process.env[key] : process.env[key] = before[key];
  }
});


test('contact rejects oversized tokens, insecure origins and non-success verification HTTP responses', async () => {
  const keys = ['TURNSTILE_SECRET','RESEND_API_KEY','CONTACT_TO_EMAIL','CONTACT_FROM_EMAIL','KV_REST_API_URL','KV_REST_API_TOKEN'];
  const before = Object.fromEntries(keys.map(k=>[k,process.env[k]]));
  const oldFetch = globalThis.fetch;
  let calls=0;
  try {
    Object.assign(process.env,{TURNSTILE_SECRET:'test-only', RESEND_API_KEY:'test-only', CONTACT_TO_EMAIL:'owner@example.invalid', CONTACT_FROM_EMAIL:'sender@example.invalid'});
    delete process.env.KV_REST_API_URL; delete process.env.KV_REST_API_TOKEN;
    globalThis.fetch=async (url,options)=>{
      calls++; assert.match(url,/challenges.cloudflare.com/);
      assert.equal(options.redirect,'error');
      return {ok:false,status:503,json:async()=>({success:true})};
    };
    const valid={name:'Test',email:'reader@example.invalid',message:'Hello','cf-turnstile-response':'test'};
    let res=responseMock();
    await handler(requestMock(valid,{origin:'http://appliedquantitativereasoning.com'}),res);
    assert.equal(res.code,403); assert.equal(calls,0);
    res=responseMock();
    await handler(requestMock({...valid,'cf-turnstile-response':'x'.repeat(2049)}),res);
    assert.equal(res.code,400); assert.equal(calls,0);
    res=responseMock(); await handler(requestMock(valid),res);
    assert.equal(res.code,503); assert.equal(calls,1);
  } finally {
    globalThis.fetch=oldFetch;
    for(const k of keys) before[k]===undefined?delete process.env[k]:process.env[k]=before[k];
  }
});
