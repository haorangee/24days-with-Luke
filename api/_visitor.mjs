export const totalKey = 'advent:2026:visitors:total'
export const periodKey = 'advent:2026:visitors:2026-12-01-24'

export function seoulDate(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now)
  const part = name => parts.find(item => item.type === name)?.value
  return `${part('year')}-${part('month')}-${part('day')}`
}

export function dayUntilSeoulMidnight(now = new Date()) {
  const [year, month, day] = seoulDate(now).split('-').map(Number)
  return Math.max(0, Math.floor((Date.UTC(year, month - 1, day + 1) - 9 * 60 * 60 * 1000 - now.getTime()) / 1000))
}

export function redisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) return null
  const parsed = new URL(url)
  if (parsed.protocol !== 'https:') throw new Error('Redis REST must use HTTPS')
  return { url: parsed.toString().replace(/\/$/, ''), token }
}

export async function redis(config, path, body) {
  const response = await fetch(`${config.url}${path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(5000),
  })
  if (!response.ok) throw new Error(`Redis REST returned ${response.status}`)
  const result = await response.json()
  if (Array.isArray(result)) {
    if (result.some(item => item.error)) throw new Error('Redis pipeline failed')
  } else if (result.error) throw new Error('Redis command failed')
  return result
}

export function send(res, status, body, cache = 'no-store') {
  res.setHeader('Cache-Control', cache)
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.status(status).json(body)
}

export function isSameOrigin(req) {
  const origin = req.headers.origin
  if (!origin || !req.headers.host) return false
  try { return new URL(origin).host === req.headers.host } catch { return false }
}
