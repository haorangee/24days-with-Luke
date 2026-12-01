import { isSameOrigin, redis, redisConfig, send, seoulDate, totalKey, periodKey } from './_visitor.mjs'

const recordVisit = `
local total = redis.call('SADD', KEYS[1], ARGV[1])
local today = redis.call('SADD', KEYS[2], ARGV[1])
local period = 0
if ARGV[2] == '1' then period = redis.call('SADD', KEYS[3], ARGV[1]) end
return {redis.call('SCARD', KEYS[1]), redis.call('SCARD', KEYS[2]), total, today, period}
`

export default async function handler(req, res) {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return send(res, 405, { error: 'method_not_allowed' }) }
  if (!isSameOrigin(req)) return send(res, 403, { error: 'origin_not_allowed' })
  if (Number(req.headers['content-length'] || 0) > 256) return send(res, 413, { error: 'request_too_large' })
  if (!req.headers['content-type']?.startsWith('application/json')) return send(res, 415, { error: 'json_required' })
  const id = req.body?.visitorId
  if (typeof id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    return send(res, 400, { error: 'invalid_visitor_id' })
  }
  try {
    const config = redisConfig()
    if (!config) return send(res, 503, { error: 'counter_unavailable' })
    const date = seoulDate()
    const inAdvent = date >= '2026-12-01' && date <= '2026-12-24'
    const dayKey = `advent:2026:visitors:${date}`
    const result = await redis(config, '/', ['EVAL', recordVisit, '3', totalKey, dayKey, periodKey, id, inAdvent ? '1' : '0'])
    const [total, today] = result.result
    return send(res, 200, { totalVisitors: Number(total), todayVisitors: Number(today), date })
  } catch {
    return send(res, 503, { error: 'counter_unavailable' })
  }
}
