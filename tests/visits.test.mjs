import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { isAdmin } from '../lib/admin.js';

const client = readFileSync('public/beimang.js', 'utf8');
const marker = 'hasVisited_v7';

// No browser or network access. All requests, storage and timers are in memory.
async function simulate({hostname = 'prose-works.pages.dev', cookie = '', seen = false, article = true} = {}) {
  const log = [], methods = [], scripts = [], storage = new Map([['visitor_id_v1', 'visitor-test']]);
  if (seen) storage.set(marker, 'true');
  const handlers = {};
  const window = {addEventListener(name, handler) { handlers[name] = handler; }};
  window.top = window;
  const counter = {hidden:true};
  const document = {
    cookie,
    getElementById: () => article && counter,
    currentScript: {dataset:{beacon:'mock'}},
    createElement: () => ({dataset:{}}),
    head: {append: script => scripts.push(script)}
  };
  function record(url) {
    const query = new URL(url, 'https://example.test').searchParams;
    assert.equal(query.get('vid'), 'visitor-test');
    log.push(query.get('type'));
    return true;
  }
  runInNewContext(client, {
    window, document, location: {hostname}, URLSearchParams,
    localStorage: {getItem:key=>storage.get(key), setItem:(key,value)=>storage.set(key,value)},
    navigator: {sendBeacon:record},
    setInterval(callback, ms) { assert.equal(ms, 30000); handlers.tick = callback; },
    clearInterval() {},
    async fetch(url, options) {
      if (url.startsWith('/api/visit-log?')) record(url);
      else {
        assert.match(url, /^\/api\/count\/prose-beimang\?t=/);
        methods.push(options.method);
      }
      return Response.json({count:7});
    }
  });
  await new Promise(resolve => setImmediate(resolve));
  return {log, methods, scripts, handlers, counter, storage, document};
}

test('first visit counts once and retains the original visitor lifecycle', async () => {
  const data = await simulate();
  assert.deepEqual(data.methods, ['POST']);
  assert.equal(data.storage.get(marker), 'true');
  assert.match(data.document.cookie, /hasVisited_v7=true; Max-Age=31536000/);
  assert.equal(data.counter.textContent, 7);
  assert.equal(data.scripts[0].dataset.cfBeacon, 'mock');
  data.handlers.tick();
  data.handlers.pagehide();
  assert.deepEqual(data.log, ['enter', 'heartbeat', 'leave']);
});

test('either marker suffices to suppress another increment', async () => {
  for (const input of [{seen:true}, {cookie:'other=1; hasVisited_v7=true'}]) {
    const data = await simulate(input);
    assert.deepEqual(data.methods, ['GET']);
    assert.deepEqual(data.log, ['enter']);
  }
});

test('no tracking on previews, offline or outside the memoir', async () => {
  for (const input of [{hostname:''}, {hostname:'127.0.0.1'}, {hostname:'preview.prose-works.pages.dev'}, {article:false}]) {
    const {methods, log, scripts} = await simulate(input);
    assert.equal(methods.length + log.length + scripts.length, 0);
  }
});

test('management fails closed and only read-only queries accept legacy URL tokens', () => {
  const env = {ADMIN_TOKEN:'test-only'};
  const url = 'https://example.test/?token=test-only';
  assert.equal(isAdmin(new Request(url), {}), false);
  assert.equal(isAdmin(new Request(url), env), true);
  assert.equal(isAdmin(new Request(url, {method:'DELETE'}), env), false);
  assert.equal(isAdmin(new Request(url, {method:'DELETE', headers:{Authorization:'Bearer test-only'}}), env), true);
});
