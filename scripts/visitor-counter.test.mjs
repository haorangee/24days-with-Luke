import test from 'node:test'
import assert from 'node:assert/strict'
import visit from '../api/visit.mjs'
import stats from '../api/stats.mjs'
import { seoulDate } from '../api/_visitor.mjs'

const sets = new Map()
const realDate = Date
const realFetch = globalThis.fetch
const uid = 'f47ac10b-58cc-4372-a567-0e02b2c3d479'

function freezeDate(value) {
  globalThis.Date = class extends realDate {
    constructor(...args) { super(...(args.length ? args : [value])) }
    static now() { return new realDate(value).getTime() }
  }
}

function response() {
  return { code: 200, headers: {}, body: null, status(code) { this.code = code; return this }, setHeader(key, value) { this.headers[key] = value }, json(body) { this.body = body } }
}

function request(method, body) { return { method, body, headers: { host: 'localhost:5173', origin: 'http://localhost:5173', 'content-type': 'application/json' } } }

function set(key) { if (!sets.has(key)) sets.set(key, new Set()); return sets.get(key) }

function mockRedis() {
  globalThis.fetch = async (_url, options) => {
    const command = JSON.parse(options.body)
    if (command[0] === 'EVAL') {
      const [, , , totalKey, dayKey, periodKey, visitorId, includePeriod] = command
      set(totalKey).add(visitorId); set(dayKey).add(visitorId)
      if (includePeriod === '1') set(periodKey).add(visitorId)
      return { ok: true, json: async () => ({ result: [set(totalKey).size, set(dayKey).size, 1, 1, Number(includePeriod)] }) }
    }
    return { ok: true, json: async () => command.map(([op, key]) => ({ result: op === 'SCARD' ? (sets.get(key)?.size || 0) : null })) }
  }
}

test('anonymous visitors are unique across retries, concurrent requests and Seoul dates', async () => {
  process.env.UPSTASH_REDIS_REST_URL = 'https://test.upstash.io'
  process.env.UPSTASH_REDIS_REST_TOKEN = 'test-only'
  mockRedis()
  try {
    freezeDate('2026-12-01T03:00:00Z')
    const first = response(); await visit(request('POST', { visitorId: uid }), first)
    assert.equal(first.code, 200)
    assert.equal(first.body.totalVisitors, 1)
    assert.equal(first.body.todayVisitors, 1)
    const retries = await Promise.all(Array.from({ length: 20 }, async () => {
      const res = response(); await visit(request('POST', { visitorId: uid }), res); return res
    }))
    assert.ok(retries.every(res => res.body.totalVisitors === 1 && res.body.todayVisitors === 1))
    freezeDate('2026-12-02T03:00:00Z')
    const nextDay = response(); await visit(request('POST', { visitorId: uid }), nextDay)
    assert.equal(nextDay.body.totalVisitors, 1)
    assert.equal(nextDay.body.todayVisitors, 1)
    assert.equal(set('advent:2026:visitors:2026-12-01').size, 1)
    assert.equal(set('advent:2026:visitors:2026-12-02').size, 1)
    assert.equal(set('advent:2026:visitors:2026-12-01-24').size, 1)
    const anotherBrowser = response(); await visit(request('POST', { visitorId: 'd9428888-122b-4a78-8888-15196f8f2a1b' }), anotherBrowser)
    assert.equal(anotherBrowser.body.totalVisitors, 2)
    assert.equal(anotherBrowser.body.todayVisitors, 2)
    assert.equal(seoulDate(new realDate('2026-12-01T14:59:59Z')), '2026-12-01')
    assert.equal(seoulDate(new realDate('2026-12-01T15:00:00Z')), '2026-12-02')
    freezeDate('2026-12-25T03:00:00Z')
    const snapshot = response(); await stats(request('GET'), snapshot)
    assert.equal(snapshot.code, 200)
    assert.equal(snapshot.headers['Cache-Control'].startsWith('public, max-age=0, s-maxage='), true)
    assert.equal(snapshot.body.celebration.uniqueVisitors, 2)
    assert.equal(snapshot.body.celebration.cumulativeDailyVisitors, 3)
    assert.equal(snapshot.body.celebration.dailyVisitors.length, 24)
    assert.equal(snapshot.body.celebration.dailyVisitors[0].visitors, 1)
    assert.equal(snapshot.body.celebration.dailyVisitors[1].visitors, 2)
  } finally { globalThis.Date = realDate; globalThis.fetch = realFetch }
})

test('invalid IDs and Redis outages fail closed without breaking the visitor site', async () => {
  process.env.UPSTASH_REDIS_REST_URL = 'https://test.upstash.io'
  process.env.UPSTASH_REDIS_REST_TOKEN = 'test-only'
  const invalid = response(); await visit(request('POST', { visitorId: 'not-a-uuid' }), invalid)
  assert.equal(invalid.code, 400)
  const foreign = request('POST', { visitorId: uid }); foreign.headers.origin = 'https://attacker.example'
  const rejectedOrigin = response(); await visit(foreign, rejectedOrigin)
  assert.equal(rejectedOrigin.code, 403)
  globalThis.fetch = async () => ({ ok: false, status: 429 })
  try {
    const unavailable = response(); await stats(request('GET'), unavailable)
    assert.equal(unavailable.code, 503)
    assert.equal(unavailable.body.error, 'counter_unavailable')
  } finally { globalThis.fetch = realFetch }
})
