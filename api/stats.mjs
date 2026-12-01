import { dayUntilSeoulMidnight, redis, redisConfig, send, seoulDate, totalKey, periodKey } from './_visitor.mjs'

export default async function handler(req, res) {
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return send(res, 405, { error: 'method_not_allowed' }) }
  try {
    const config = redisConfig()
    if (!config) return send(res, 503, { error: 'counter_unavailable' })
    const date = seoulDate()
    const showCelebration = date >= '2026-12-24'
    const dayKey = `advent:2026:visitors:${date}`
    const commands = [['SCARD', totalKey], ['SCARD', dayKey]]
    if (showCelebration) {
      commands.push(['SCARD', periodKey])
      for (let day = 1; day <= 24; day++) commands.push(['SCARD', `advent:2026:visitors:2026-12-${String(day).padStart(2, '0')}`])
    }
    const [totalResult, todayResult, ...adventResults] = await redis(config, '/pipeline', commands)
    const ttl = Math.min(30, dayUntilSeoulMidnight())
    /** @type {{ totalVisitors: number, todayVisitors: number, date: string, celebration?: { uniqueVisitors: number, cumulativeDailyVisitors: number, dailyVisitors: { day: number, visitors: number }[] } }} */
    const stats = {
      totalVisitors: Number(totalResult.result),
      todayVisitors: Number(todayResult.result),
      date,
    }
    if (showCelebration) {
      const uniqueVisitors = Number(adventResults[0].result)
      const dailyVisitors = adventResults.slice(1).map((item, index) => ({ day: index + 1, visitors: Number(item.result) }))
      stats.celebration = {
        uniqueVisitors,
        cumulativeDailyVisitors: dailyVisitors.reduce((sum, item) => sum + item.visitors, 0),
        dailyVisitors,
      }
    }
    return send(res, 200, stats, ttl ? `public, max-age=0, s-maxage=${ttl}` : 'no-store')
  } catch {
    return send(res, 503, { error: 'counter_unavailable' })
  }
}
