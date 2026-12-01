import { useEffect, useRef, useState } from 'react'

type Stats = {
  totalVisitors: number
  todayVisitors: number
  date: string
  celebration?: { uniqueVisitors: number; cumulativeDailyVisitors: number; dailyVisitors: { day: number; visitors: number }[] }
}
type Props = { language: 'en' | 'ko' }
const visitorKey = 'luke-advent-visitor-id'
const number = new Intl.NumberFormat(undefined)
const seoulDate = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())

function getVisitorId() {
  try {
    let id = localStorage.getItem(visitorKey)
    if (!id) { id = crypto.randomUUID(); localStorage.setItem(visitorKey, id) }
    return id
  } catch { return null }
}

export default function VisitorCounter({ language }: Props) {
  const [stats, setStats] = useState<Stats | null>(null)
  const [display, setDisplay] = useState<[number, number] | null>(null)
  const [available, setAvailable] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const previous = useRef<[number, number] | null>(null)
  const frame = useRef(0)
  const id = useRef<string | null>(null)
  const registeredDate = useRef('')
  const ko = language === 'ko'

  useEffect(() => {
    id.current = getVisitorId()
    let alive = true
    let retrySuspended = false
    const readSnapshot = async () => {
      const response = await fetch('/api/stats')
      if (!response.ok) throw new Error('stats unavailable')
      return await response.json() as Stats
    }
    const registerVisit = async () => {
      if (!id.current) return
      const response = await fetch('/api/visit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ visitorId: id.current }) })
      if (!response.ok) throw new Error('visit unavailable')
      const registered = await response.json() as Stats
      registeredDate.current = registered.date
      if (alive) { setStats(registered); setAvailable(true) }
      if (registered.date >= '2026-12-24') {
        const celebration = await readSnapshot()
        if (alive) setStats(celebration)
      }
    }
    const refresh = async () => {
      try {
        if (id.current && seoulDate() !== registeredDate.current) await registerVisit()
        else {
          const next = await readSnapshot()
          if (alive) { setStats(next); setAvailable(true) }
        }
      } catch { retrySuspended = true; if (alive) setAvailable(false) }
    }
    const poll = () => { if (!retrySuspended && document.visibilityState === 'visible') void refresh() }
    const onVisible = () => { if (document.visibilityState === 'visible') { retrySuspended = false; void refresh() } }
    void refresh()
    const timer = window.setInterval(poll, 30_000)
    document.addEventListener('visibilitychange', onVisible)
    return () => { alive = false; window.clearInterval(timer); document.removeEventListener('visibilitychange', onVisible); cancelAnimationFrame(frame.current) }
  }, [])

  useEffect(() => {
    if (!stats) return
    const next: [number, number] = [stats.totalVisitors, stats.todayVisitors]
    const before = previous.current
    previous.current = next
    if (!before) { setDisplay(next); return }
    cancelAnimationFrame(frame.current)
    if (!next.some((value, index) => value > before[index])) { setDisplay(next); return }
    const start = performance.now()
    const animate = (time: number) => {
      const progress = Math.min((time - start) / 760, 1)
      const eased = 1 - (1 - progress) ** 3
      setDisplay(next.map((value, index) => value > before[index] ? Math.round(before[index] + (value - before[index]) * eased) : value) as [number, number])
      if (progress < 1) frame.current = requestAnimationFrame(animate)
    }
    frame.current = requestAnimationFrame(animate)
  }, [stats])

  const values = display || [null, null]
  const shown = (value: number | null) => value === null ? '—' : number.format(value)
  const story = ko ? '작은 빛 하나하나가 소중합니다. 말씀의 여정에 함께해 주셔서 감사해요.' : 'Every little light matters. Thank you for being part of this Advent journey.'

  return <>
    <button className={`visitor-counter ${expanded ? 'is-expanded' : ''}`} onClick={() => setExpanded(value => !value)} aria-expanded={expanded}>
      <span className="visitor-title">{ko ? '함께하는 말씀 여정' : 'A Journey We Share'}<i className={available ? 'counter-status is-ready' : 'counter-status'} aria-label={available ? (ko ? '통계 연결됨' : 'Statistics available') : (ko ? '통계 연결 안 됨' : 'Statistics unavailable')} /></span>
      <span className="visitor-counts"><span className="visitor-metric"><small>{ko ? '전체 방문자' : 'Total visitors'}</small><strong>{shown(values[0])}</strong></span><span className="visitor-divider" /><span className="visitor-metric"><small>{ko ? '오늘 방문자' : 'Visitors today'}</small><strong>{shown(values[1])}</strong></span></span>
      <span className={`visitor-note ${expanded ? 'visible' : ''}`} aria-hidden={!expanded}>{story}<small>{ko ? '익명 브라우저 ID 기준 · 날짜는 한국 시간' : 'Anonymous browser IDs · dates use Asia/Seoul'}</small></span>
    </button>
    {stats?.celebration && <section className="advent-celebration" aria-labelledby="advent-celebration-title">
      <span className="celebration-star">✦</span><p className="celebration-kicker">{ko ? '함께 밝힌 성탄의 빛' : 'A VILLAGE LIT TOGETHER'}</p><h2 id="advent-celebration-title">Together, we lit up December.</h2>
      <div className="celebration-totals"><div><strong>{number.format(stats.celebration.uniqueVisitors)}</strong><span>{ko ? '12월 1–24일 고유 브라우저 수' : 'Unique visitors · Dec 1–24'}</span></div><div><strong>{number.format(stats.celebration.cumulativeDailyVisitors)}</strong><span>{ko ? '일별 방문 수 누적 합계' : 'Cumulative daily visits · sum of days'}</span></div></div>
      <div className="celebration-chart" role="img" aria-label={ko ? '12월 1일부터 24일까지의 날짜별 고유 방문자 수' : 'Unique visitors per day from December 1 to 24'}>{stats.celebration.dailyVisitors.map(({ day, visitors }) => <div className="chart-day" key={day} title={`${day}: ${number.format(visitors)}`}><span style={{ height: `${Math.max(visitors ? 3 : 0, visitors / Math.max(1, ...stats.celebration!.dailyVisitors.map(item => item.visitors)) * 100)}%` }} /><small>{day}</small></div>)}</div>
      <p className="celebration-thanks">{ko ? '함께 빛을 밝혀 주셔서 고맙습니다. 복된 성탄 보내세요.' : 'Thank you for every window opened and every light shared. Merry Christmas.'}</p>
    </section>}
  </>
}
