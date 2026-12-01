import { useEffect, useRef, useState } from 'react'
import VisitorCounter from './VisitorCounter'

type Language = 'en' | 'ko'
type Verse = { verse: number; text: string }
type Stored = { complete: number[]; notes: Record<number, string>; language: Language; begun: boolean; music: boolean }
type ChapterCopy = { title: string; question: string }
type TrackId = 'silent' | 'holy' | 'hark'
type MusicSettings = { track: TrackId; volume: number; enabled: boolean; muted: boolean; repeat: boolean }

const empty: Stored = { complete: [], notes: {}, language: 'en', begun: false, music: false }
const musicKey = 'luke-advent-music-2026'
const defaultMusic: MusicSettings = { track: 'silent', volume: 75, enabled: false, muted: false, repeat: true }
const readMusic = (): MusicSettings => {
  try {
    const value = JSON.parse(localStorage.getItem(musicKey) || 'null') as Partial<MusicSettings> | null
    return { track: value?.track === 'holy' || value?.track === 'hark' ? value.track : 'silent', volume: typeof value?.volume === 'number' ? Math.max(0, Math.min(100, value.volume)) : 75, enabled: value?.enabled === true, muted: value?.muted === true, repeat: value?.repeat !== false }
  } catch { return defaultMusic }
}
const tracks: Record<TrackId, { en: string; ko: string; src: string }> = {
  silent: { en: 'Silent Night', ko: '고요한 밤 거룩한 밤', src: '/audio/silent-night.mp3' },
  holy: { en: 'O Holy Night', ko: '오 거룩한 밤', src: '/audio/o-holy-night.oga' },
  hark: { en: 'Hark! The Herald Angels Sing', ko: '천사 찬송하기를', src: '/audio/hark-the-herald-angels-sing.mp3' },
}
const emptyScripture: Record<string, Verse[]> = {}
const readStorage = (): Stored => {
  try {
    const value = JSON.parse(localStorage.getItem('luke-advent-2026') || 'null') as Partial<Stored> | null
    return { complete: Array.isArray(value?.complete) ? value.complete.filter(n => Number.isInteger(n) && n >= 1 && n <= 24) : [], notes: value?.notes && typeof value.notes === 'object' ? value.notes : {}, language: value?.language === 'ko' ? 'ko' : 'en', begun: value?.begun === true, music: value?.music === true }
  } catch { return empty }
}

const copy: Record<Language, { subtitle: string; secondary: string; journey: string; progress: (count: number) => string; chapter: string; verse: string; reflection: string; journal: string; placeholder: string; done: string; undo: string; share: string; close: string; locked: (day: number) => string; christmas: string; complete: string; version: string; noteSaved: string; begin: string; quiet: string; musicOn: string; musicOff: string; musicUnavailable: string; musicTitle: string; play: string; pause: string; previous: string; next: string; repeat: string; muted: string; volume: string; deviceVolume: string; creator: string; season: string; musicCredits: string }> = {
  en: { subtitle: '24 chapters. 24 days. One beautiful story.', secondary: 'Make room for Him this Christmas.', journey: 'Your Advent journey', progress: count => `${count} of 24 chapters`, chapter: 'Chapter', verse: 'Verse of the day', reflection: 'A moment to reflect', journal: 'A little space for your thoughts', placeholder: 'What would you like to remember?', done: 'Mark as read', undo: 'Mark as unread', share: 'Share today’s verse', close: 'Close chapter', locked: d => `This window opens on December ${d}.`, christmas: 'A Christmas morning blessing', complete: 'The whole village is glowing. You made room for the story of Jesus.', version: 'World English Bible (WEB)', noteSaved: 'Your journal stays on this device.', begin: 'Begin Your Journey', quiet: 'Begin without music', musicOn: 'Music player', musicOff: 'Music player', musicUnavailable: 'Music could not play here. The reading calendar is still ready.', musicTitle: 'Christmas Melodies', play: 'Play', pause: 'Pause', previous: 'Previous song', next: 'Next song', repeat: 'Repeat current song', muted: 'Mute', volume: 'Volume', deviceVolume: 'On iPhone or Instagram, use your device volume buttons if needed.', creator: 'Made with faith & love.', season: 'Advent 2026 · 24 Days with Luke', musicCredits: 'Music Credits' },
  ko: { subtitle: '24장. 24일. 하나의 아름다운 이야기.', secondary: '이번 성탄, 그분을 위한 자리를 마련해요.', journey: '나의 말씀 여정', progress: count => `24장 중 ${count}장 읽음`, chapter: '누가복음', verse: '오늘의 핵심 구절', reflection: '잠시 묵상해 보세요', journal: '나만의 묵상 기록', placeholder: '마음에 남은 것을 적어 보세요.', done: '읽기 완료', undo: '읽기 완료 취소', share: '오늘의 말씀 공유하기', close: '말씀 닫기', locked: d => `12월 ${d}일에 창문이 열립니다.`, christmas: '성탄 아침의 축복', complete: '마을의 모든 불빛이 켜졌어요. 예수님의 이야기를 함께 걸어왔습니다.', version: '개역한글판 (1961)', noteSaved: '묵상은 이 기기에만 저장됩니다.', begin: '말씀 여정 시작하기', quiet: '음악 없이 시작하기', musicOn: '음악 플레이어', musicOff: '음악 플레이어', musicUnavailable: '이 브라우저에서 음악을 재생할 수 없지만 말씀은 계속 읽을 수 있어요.', musicTitle: '크리스마스 선율', play: '재생', pause: '일시정지', previous: '이전 곡', next: '다음 곡', repeat: '현재 곡 반복', muted: '음소거', volume: '볼륨', deviceVolume: 'iPhone 또는 Instagram에서는 기기 측면 음량 버튼을 사용해 주세요.', creator: '믿음과 사랑을 담아 만들었습니다.', season: '2026 대림절 · 누가복음과 함께하는 24일', musicCredits: '음원 출처' },
}

const chapters: Record<Language, ChapterCopy[]> = {
  en: [
    { title: 'The promise begins', question: 'What hope is beginning to take shape in your life?' }, { title: 'A song in the night', question: 'Where have you noticed quiet joy lately?' }, { title: 'A voice in the wilderness', question: 'What might you need to make room for?' }, { title: 'A new kind of kingdom', question: 'What does a life shaped by love look like today?' }, { title: 'Mercy on the road', question: 'Who could use your patient attention?' }, { title: 'The good news travels', question: 'What simple good news can you carry to someone?' }, { title: 'Sent with peace', question: 'Where might peace be needed in your neighbourhood?' }, { title: 'A table for everyone', question: 'Who could you welcome more warmly?' }, { title: 'The lost are found', question: 'What is worth celebrating again?' }, { title: 'A welcome for the overlooked', question: 'Whose story have you not listened to yet?' }, { title: 'A light that cannot hide', question: 'What small light can you keep tending?' }, { title: 'The open door', question: 'What would it mean to ask, seek, and knock?' }, { title: 'A gentler way', question: 'Where could you choose compassion over hurry?' }, { title: 'The invitation', question: 'What might you need to let go of to say yes?' }, { title: 'A story of coming home', question: 'What does home mean to you this season?' }, { title: 'Faith for the journey', question: 'What helps you keep going when the way is long?' }, { title: 'The kingdom among us', question: 'Where do you see love already at work?' }, { title: 'A child is welcomed', question: 'What can a child teach us about trust?' }, { title: 'The road to Jerusalem', question: 'What are you carrying into this week?' }, { title: 'A humble king', question: 'What does quiet courage look like to you?' }, { title: 'The city holds its breath', question: 'What truth is asking for your attention?' }, { title: 'A promise remembered', question: 'What promise gives you courage?' }, { title: 'The cross and the dawn', question: 'Where have you found hope after sorrow?' }, { title: 'The story lives on', question: 'What part of this story will you carry with you?' },
  ],
  ko: [
    { title: '약속이 시작되다', question: '내 삶에서 새롭게 싹트는 소망은 무엇인가요?' }, { title: '밤을 밝히는 노래', question: '최근에 조용한 기쁨을 발견한 순간이 있나요?' }, { title: '광야의 목소리', question: '무엇을 위해 마음의 자리를 비울 수 있을까요?' }, { title: '새로운 나라', question: '오늘 사랑으로 살아간다는 것은 어떤 모습일까요?' }, { title: '길 위의 자비', question: '누구에게 다정한 관심을 건넬 수 있을까요?' }, { title: '멀리 퍼지는 기쁜 소식', question: '누구에게 어떤 작은 기쁜 소식을 전하고 싶나요?' }, { title: '평화를 전하는 사람들', question: '우리 이웃에게 평화가 필요한 곳은 어디인가요?' }, { title: '모두를 위한 식탁', question: '누구를 더 따뜻하게 맞이할 수 있을까요?' }, { title: '잃은 이를 찾다', question: '다시 기뻐할 만한 소중한 일은 무엇인가요?' }, { title: '소외된 이에게 내민 손', question: '아직 귀 기울여 듣지 못한 사람의 이야기가 있나요?' }, { title: '숨길 수 없는 빛', question: '어떤 작은 빛을 계속 돌볼 수 있을까요?' }, { title: '열린 문', question: '구하고 찾고 두드리는 것은 내게 어떤 의미인가요?' }, { title: '더 온화한 길', question: '서두름 대신 자비를 선택할 수 있는 순간은 언제인가요?' }, { title: '초대', question: '기꺼이 응답하기 위해 내려놓을 것은 무엇인가요?' }, { title: '집으로 돌아오는 이야기', question: '이번 계절에 집은 내게 어떤 의미인가요?' }, { title: '여정을 위한 믿음', question: '길이 멀게 느껴질 때 나를 붙드는 것은 무엇인가요?' }, { title: '우리 가운데 있는 나라', question: '이미 어디에서 사랑이 일하고 있나요?' }, { title: '한 아이를 품다', question: '아이가 가르쳐 주는 신뢰는 무엇인가요?' }, { title: '예루살렘으로 가는 길', question: '이번 주에 나는 무엇을 마음에 담고 가나요?' }, { title: '겸손한 왕', question: '나에게 조용한 용기는 어떤 모습인가요?' }, { title: '숨죽인 도시', question: '지금 내 관심을 필요로 하는 진실은 무엇인가요?' }, { title: '기억된 약속', question: '어떤 약속이 내게 용기를 주나요?' }, { title: '십자가와 새벽', question: '슬픔 뒤에 찾아온 소망을 경험한 적이 있나요?' }, { title: '계속되는 이야기', question: '이 이야기에서 무엇을 오래 간직하고 싶나요?' },
  ],
}

const windows = [[11,40],[27,42],[43,38],[59,44],[76,40],[90,45],[6,56],[19,59],[33,54],[47,60],[62,55],[77,59],[92,55],[10,69],[24,73],[39,67],[54,73],[71,68],[87,72],[16,83],[33,80],[51,85],[70,80],[88,83]]
const verseFor = [1,38,11,18,32,36,16,15,10,21,28,32,30,27,20,17,21,16,10,38,33,37,46,6]

function getDayState(day: number) {
  const now = new Date()
  const opens = new Date(2026, 11, day)
  const christmas = new Date(2026, 11, 25)
  if (now < new Date(2026, 11, 1)) return 'locked'
  if (now >= christmas) return 'open'
  return now >= opens ? 'open' : 'locked'
}

function App() {
  const [saved, setSaved] = useState<Stored>(readStorage)
  const [scripture, setScripture] = useState<Record<string, Verse[]>>(emptyScripture)
  const [active, setActive] = useState<number | null>(null)
  const [toast, setToast] = useState('')
  const [music, setMusic] = useState<MusicSettings>(readMusic)
  const [musicPlaying, setMusicPlaying] = useState(false)
  const [playerOpen, setPlayerOpen] = useState(false)
  const audioRef = useRef<HTMLAudioElement>(null)
  const playerRef = useRef<HTMLDivElement>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const gainRef = useRef<GainNode | null>(null)
  const fadeRef = useRef<number | null>(null)
  const t = copy[saved.language]
  const allOpen = saved.complete.length === 24
  const today = new Date().getFullYear() === 2026 && new Date().getMonth() === 11 ? new Date().getDate() : 0

  useEffect(() => {
    document.documentElement.lang = saved.language
    try { localStorage.setItem('luke-advent-2026', JSON.stringify(saved)) } catch { /* storage is optional */ }
  }, [saved])

  useEffect(() => { try { localStorage.setItem(musicKey, JSON.stringify(music)) } catch { /* storage is optional */ } }, [music])

  useEffect(() => {
    let current = true
    const data = saved.language === 'ko' ? import('./luke-ko.json') : import('./luke-en.json')
    void data.then(module => { if (current) setScripture(module.default) })
    return () => { current = false }
  }, [saved.language])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 2400)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => () => { if (fadeRef.current !== null) window.clearTimeout(fadeRef.current); void audioContextRef.current?.close() }, [])

  useEffect(() => {
    if (!playerOpen) return
    const onPointerDown = (event: PointerEvent) => { if (!playerRef.current?.contains(event.target as Node)) setPlayerOpen(false) }
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') setPlayerOpen(false) }
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => { document.removeEventListener('pointerdown', onPointerDown); window.removeEventListener('keydown', onKeyDown) }
  }, [playerOpen])

  useEffect(() => {
    if (active === null) return
    const previousOverflow = document.body.style.overflow
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null
    document.body.style.overflow = 'hidden'
    document.querySelector<HTMLButtonElement>('.close')?.focus()
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setActive(null) }
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = previousOverflow; previouslyFocused?.focus() }
  }, [active])

  const setLanguage = (language: Language) => setSaved(value => ({ ...value, language }))
  const ensureAudioGraph = () => {
    const audio = audioRef.current
    if (!audio) return false
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new AudioContext()
        gainRef.current = audioContextRef.current.createGain()
        const compressor = audioContextRef.current.createDynamicsCompressor()
        compressor.threshold.value = -24
        compressor.knee.value = 12
        compressor.ratio.value = 4
        compressor.attack.value = .004
        compressor.release.value = .25
        audio.volume = 1
        audioContextRef.current.createMediaElementSource(audio).connect(compressor).connect(gainRef.current).connect(audioContextRef.current.destination)
      }
      return true
    } catch { return true }
  }
  const setOutputGain = (target: number, seconds = 0) => {
    const audio = audioRef.current
    if (!audio) return
    if (gainRef.current && audioContextRef.current) {
      const now = audioContextRef.current.currentTime
      gainRef.current.gain.cancelScheduledValues(now)
      gainRef.current.gain.setValueAtTime(gainRef.current.gain.value, now)
      const mastered = Math.min(3, target * 3)
      if (seconds) gainRef.current.gain.linearRampToValueAtTime(mastered, now + seconds)
      else gainRef.current.gain.setValueAtTime(mastered, now)
    } else audio.volume = target
  }
  const stopMusic = () => {
    const audio = audioRef.current
    if (!audio) return
    if (fadeRef.current !== null) window.clearTimeout(fadeRef.current)
    fadeRef.current = null
    setOutputGain(0, .55)
    fadeRef.current = window.setTimeout(() => { audio.pause(); setMusicPlaying(false); fadeRef.current = null }, 560)
  }
  const startTrack = (track: TrackId, reset = false) => {
    const audio = audioRef.current
    if (!audio || !ensureAudioGraph()) { setToast(t.musicUnavailable); return }
    if (fadeRef.current !== null) window.clearTimeout(fadeRef.current)
    fadeRef.current = null
    if (reset || !audio.src.endsWith(tracks[track].src)) {
      audio.pause()
      audio.currentTime = 0
      audio.src = tracks[track].src
      audio.load()
    }
    audio.loop = music.repeat
    setOutputGain(0)
    void Promise.all([audioContextRef.current?.resume() || Promise.resolve(), audio.play()]).then(() => {
      setMusicPlaying(true)
      setOutputGain(music.muted ? 0 : music.volume / 100, .9)
    }).catch(() => { audio.pause(); setMusicPlaying(false); setToast(t.musicUnavailable) })
  }
  const begin = (withMusic: boolean) => {
    setSaved(value => ({ ...value, begun: true, music: withMusic }))
    setMusic(value => ({ ...value, enabled: withMusic }))
    if (withMusic) startTrack(music.track)
    else stopMusic()
  }
  const togglePlayback = () => {
    const enabled = !musicPlaying
    setMusic(value => ({ ...value, enabled }))
    setSaved(value => ({ ...value, music: enabled }))
    if (enabled) startTrack(music.track)
    else stopMusic()
  }
  const selectTrack = (track: TrackId) => {
    if (track === music.track && musicPlaying) return
    setMusic(value => ({ ...value, track, enabled: true }))
    setSaved(value => ({ ...value, music: true }))
    startTrack(track, true)
  }
  const adjustVolume = (volume: number) => {
    setMusic(value => ({ ...value, volume }))
    setOutputGain(music.muted ? 0 : volume / 100, .12)
  }
  const toggleMute = () => {
    const muted = !music.muted
    setMusic(value => ({ ...value, muted }))
    setOutputGain(muted ? 0 : music.volume / 100, .12)
  }
  const changeTrack = (offset: number) => {
    const list: TrackId[] = ['silent', 'holy', 'hark']
    selectTrack(list[(list.indexOf(music.track) + offset + list.length) % list.length])
  }
  const markRead = () => setSaved(value => ({ ...value, complete: value.complete.includes(active!) ? value.complete.filter(day => day !== active) : [...value.complete, active!].sort((a, b) => a - b) }))
  const saveNote = (note: string) => setSaved(value => ({ ...value, notes: { ...value.notes, [active!]: note } }))

  const share = async (day: number, verse: Verse) => {
    await Promise.race([document.fonts.ready, new Promise<void>(resolve => window.setTimeout(resolve, 800))])
    const canvas = document.createElement('canvas')
    canvas.width = 1080; canvas.height = 1920
    const ctx = canvas.getContext('2d')!
    const bg = ctx.createLinearGradient(0, 0, 1080, 1920)
    bg.addColorStop(0, '#111d35'); bg.addColorStop(.56, '#1a2c45'); bg.addColorStop(1, '#101a2b')
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 1080, 1920)
    ctx.strokeStyle = 'rgba(211,177,111,.55)'; ctx.lineWidth = 2; ctx.strokeRect(48, 48, 984, 1824)
    ctx.fillStyle = '#d9b56e'; ctx.textAlign = 'center'; ctx.font = '24px sans-serif'; ctx.fillText('✦', 540, 176)
    ctx.font = '600 28px sans-serif'; ctx.fillText('24 DAYS WITH LUKE', 540, 250)
    ctx.fillStyle = '#d7c69e'; ctx.font = '22px sans-serif'; ctx.fillText(saved.language === 'ko' ? `12월 ${String(day).padStart(2, '0')}일  ·  ${saved.complete.length}/24장 읽음  ·  누가복음 ${day}:${verse.verse}` : `DECEMBER ${String(day).padStart(2, '0')}  ·  ${saved.complete.length}/24 READ  ·  LUKE ${day}:${verse.verse}`, 540, 326, 930)
    const quote = `“${verse.text}”`
    const font = saved.language === 'ko' ? '42px serif' : 'italic 48px Georgia, serif'
    ctx.font = font; ctx.fillStyle = '#f6eddd'
    const maxWidth = 760; const words = saved.language === 'ko' ? [...quote] : quote.split(' ')
    const lines: string[] = []; let line = ''
    for (const word of words) { const next = saved.language === 'ko' ? line + word : line ? `${line} ${word}` : word; if (ctx.measureText(next).width > maxWidth && line) { lines.push(line); line = word } else line = next }
    if (line) lines.push(line)
    const lineHeight = 68; const startY = 820 - (lines.length * lineHeight) / 2
    lines.forEach((text, index) => ctx.fillText(text, 540, startY + index * lineHeight, maxWidth))
    ctx.fillStyle = '#d9b56e'; ctx.font = '24px sans-serif'; ctx.fillText(saved.language === 'ko' ? '성경전서 개역한글판 (1961)' : 'WORLD ENGLISH BIBLE', 540, 1160)
    ctx.fillStyle = '#f6eddd'; ctx.font = saved.language === 'ko' ? '42px serif' : 'italic 46px Georgia, serif'; ctx.fillText(saved.language === 'ko' ? '이번 성탄, 그분을 위한 자리를 마련해요.' : 'Make room for Him this Christmas.', 540, 1560, 850)
    ctx.fillStyle = '#d7c69e'; ctx.font = '23px sans-serif'; ctx.fillText(window.location.host, 540, 1785)
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'))
    if (!blob) { setToast(saved.language === 'ko' ? '이미지를 만들지 못했어요.' : 'The image could not be created.'); return }
    const file = new File([blob], `luke-${day}-verse.png`, { type: 'image/png' })
    if (navigator.canShare?.({ files: [file] }) && navigator.share) { try { await navigator.share({ files: [file], title: '24 Days with Luke' }); return } catch { /* fall back if sharing is unavailable or dismissed */ } }
    const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = file.name; link.click(); URL.revokeObjectURL(url); setToast(saved.language === 'ko' ? '말씀 이미지를 저장했어요.' : 'Your verse image is ready.')
  }

  const chapterData = active === null ? null : scripture[String(active)]
  const verse = active === null ? null : chapterData?.find(line => line.verse === verseFor[active - 1]) || chapterData?.[0]

  return <main className="page">
    <div className="snow" aria-hidden="true" />
    <audio ref={audioRef} preload="none" onEnded={() => { if (!music.repeat) { setMusicPlaying(false); setMusic(value => ({ ...value, enabled: false })) } }} />
    {!saved.begun ? <section className="welcome" id="top">
      <div className="welcome-top"><a className="wordmark" href="#top"><span className="wordmark-star">✦</span> ADVENT <i>2026</i></a><div className="language" aria-label="Language"><button className={saved.language === 'en' ? 'selected' : ''} onClick={() => setLanguage('en')} aria-pressed={saved.language === 'en'}>EN</button><button className={saved.language === 'ko' ? 'selected' : ''} onClick={() => setLanguage('ko')} aria-pressed={saved.language === 'ko'}>KO</button></div></div>
      <div className="welcome-copy"><span className="welcome-star">✧</span><p className="welcome-kicker">A CHRISTMAS STORYBOOK</p><h1>{saved.language === 'ko' ? '기다림의 계절,' : 'A season of'}<br /><em>{saved.language === 'ko' ? '빛을 따라' : 'wonder & light'}</em></h1><p>{saved.language === 'ko' ? '누가의 이야기를 따라, 성탄의 빛을 하나씩 밝혀 보세요.' : 'Follow Luke’s story and let the light return, one window at a time.'}</p><button className="begin-button" onClick={() => begin(true)}>{t.begin}<span>↗</span></button><button className="quiet-button" onClick={() => begin(false)}>{t.quiet}</button></div>
      <div className="welcome-foot"><span>LUKE 2:11</span><span>✦</span><span>{saved.language === 'ko' ? '큰 기쁨의 좋은 소식' : 'GOOD TIDINGS OF GREAT JOY'}</span></div><p className="music-credit welcome-credit"><a href="https://commons.wikimedia.org/wiki/File:Silent_Night_(ISRC_USUAN1100075).mp3" target="_blank" rel="noreferrer">Silent Night — Kevin MacLeod (incompetech.com)</a> · <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">CC BY 3.0</a> · Wikimedia Commons Ogg/MP3 transcodes</p>
    </section> : <>
    <header className="topbar"><a className="wordmark" href="#top" aria-label="24 Days with Luke home"><span className="wordmark-star">✦</span> ADVENT <i>2026</i></a><div className="top-actions"><div className="music-control" ref={playerRef}><button className="music-toggle" onClick={() => setPlayerOpen(value => !value)} aria-label={t.musicTitle} aria-expanded={playerOpen} aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l12-2v13M9 18c0 1.1-1.6 2-3.5 2S2 19.1 2 18s1.6-2 3.5-2S9 16.9 9 18Zm12-2c0 1.1-1.6 2-3.5 2S14 17.1 14 16s1.6-2 3.5-2S21 14.9 21 16Z" /></svg></button>{playerOpen && <section className="music-popover" role="dialog" aria-label={t.musicTitle}><div className="player-heading"><div><span className="player-kicker">ADVENT MUSIC</span><h2>{t.musicTitle}</h2></div><button className="player-close" onClick={() => setPlayerOpen(false)} aria-label={saved.language === 'ko' ? '닫기' : 'Close'}>×</button></div><div className="track-list">{(Object.keys(tracks) as TrackId[]).map(id => <button className={`track-option ${music.track === id ? 'current' : ''}`} key={id} onClick={() => selectTrack(id)} aria-current={music.track === id ? 'true' : undefined}><span className="track-state">{music.track === id && musicPlaying ? <span className="sound-wave"><i /><i /><i /></span> : <span className="track-note">♫</span>}</span><span>{tracks[id][saved.language]}</span></button>)}</div><div className="player-controls"><button onClick={() => changeTrack(-1)} aria-label={t.previous}>|‹</button><button className="main-play" onClick={togglePlayback} aria-label={musicPlaying ? t.pause : t.play}>{musicPlaying ? 'Ⅱ' : '▶'}</button><button onClick={() => changeTrack(1)} aria-label={t.next}>›|</button><button className={`repeat-button ${music.repeat ? 'active' : ''}`} onClick={() => { const repeat = !music.repeat; setMusic(value => ({ ...value, repeat })); if (audioRef.current) audioRef.current.loop = repeat }} aria-label={t.repeat} aria-pressed={music.repeat}>↻</button></div><div className="volume-row"><button className="mute-button" onClick={toggleMute} aria-label={music.muted ? (saved.language === 'ko' ? '음소거 해제' : 'Unmute') : t.muted} aria-pressed={music.muted}>{music.muted || music.volume === 0 ? '◖̸' : '◖))'}</button><label htmlFor="music-volume">{t.volume}</label><input id="music-volume" type="range" min="0" max="100" value={music.volume} onChange={event => adjustVolume(Number(event.target.value))} style={{ '--volume': `${music.volume}%` } as React.CSSProperties} /><output htmlFor="music-volume">{music.volume}%</output></div><p className="device-volume-note">{t.deviceVolume}</p></section>}</div><div className="language" aria-label="Language"><button className={saved.language === 'en' ? 'selected' : ''} onClick={() => setLanguage('en')} aria-pressed={saved.language === 'en'}>EN</button><button className={saved.language === 'ko' ? 'selected' : ''} onClick={() => setLanguage('ko')} aria-pressed={saved.language === 'ko'}>KO</button></div></div></header>

    <section className="intro" id="top"><div className="eyebrow"><span /> A LITTLE LIGHT FOR EVERY DAY <span /></div><h1>24 Days <em>with Luke</em></h1><p className="tagline">{t.subtitle}</p><p className="secondary">{t.secondary}</p><VisitorCounter language={saved.language} /></section>

    <section className={`village ${allOpen ? 'all-lit' : ''}`} aria-label={t.journey}>
      <div className="art"><div className="art-wash" /><div className="twinkle twinkle-a">✦</div><div className="twinkle twinkle-b">✧</div><div className="twinkle twinkle-c">✦</div>
        {windows.map(([x,y], index) => {
          const day = index + 1; const unlocked = getDayState(day) === 'open'; const complete = saved.complete.includes(day)
          return <button key={day} className={`window ${complete ? 'completed' : ''} ${day === today && unlocked && !complete ? 'today' : ''} ${active === day ? 'opening' : ''}`} style={{ left: `${x}%`, top: `${y}%` }} onClick={() => unlocked ? setActive(day) : setToast(t.locked(day))} aria-label={saved.language === 'ko' ? `${t.chapter} ${day}${complete ? ', 읽음' : ''}${unlocked ? '' : ', 잠김'}` : `${t.chapter} ${day}${complete ? ', read' : ''}${unlocked ? '' : ', locked'}`} aria-disabled={!unlocked}>
            <span className="window-glow" /><span className="window-frame"><span className="window-number">{complete ? '✦' : String(day).padStart(2, '0')}</span><span className="shutter" /></span>
          </button>
        })}
      </div>
      <div className="village-caption"><span className="caption-star">✧</span><div><strong>{t.journey}</strong><small>{t.progress(saved.complete.length)}</small></div><div className="progress"><span style={{ width: `${(saved.complete.length / 24) * 100}%` }} /></div></div>
    </section>

    <footer className="footer"><span>{saved.language === 'en' ? 'LUKE 2:11 · GOOD TIDINGS OF GREAT JOY' : '누가복음 2:11 · 큰 기쁨의 좋은 소식'}</span><span>{saved.language === 'en' ? 'BE STILL · BEHOLD' : '잠잠히 · 바라보다'}</span></footer><div className="music-credits"><details><summary>{t.musicCredits}</summary><ul><li>Silent Night — Franz Xaver Gruber · piano recording by Kevin MacLeod (incompetech.com) · <a href="https://commons.wikimedia.org/wiki/File:Silent_Night_(Kevin_MacLeod)_(ISRC_USUAN1100075).oga" target="_blank" rel="noopener noreferrer">Wikimedia Commons source</a> · <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener noreferrer">CC BY 3.0</a>. MP3 transcode; no performance edits.</li><li>O Holy Night — Adolphe Adam · piano recording by Kevin MacLeod (incompetech.com) · <a href="https://commons.wikimedia.org/wiki/File:Oh_Holy_Night_(Kevin_MacLeod)_(ISRC_USUAN1100127).oga" target="_blank" rel="noopener noreferrer">Wikimedia Commons source</a> · <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener noreferrer">CC BY 3.0</a>. Ogg Vorbis format; unchanged.</li><li>Hark! The Herald Angels Sing — Felix Mendelssohn · Hymn Commons piano arrangement/rendering · <a href="https://hymncommons.org/piano-hymn-library/" target="_blank" rel="noopener noreferrer">Hymn Commons piano library</a> · Public Domain as stated by Hymn Commons.</li></ul></details></div><div className="maker-credit"><p>{t.creator}</p><a className="instagram-link" href="https://www.instagram.com/itsordinarysky/" target="_blank" rel="noopener noreferrer" aria-label="Instagram @itsordinarysky"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".7" className="instagram-dot" /></svg>@itsordinarysky</a><small>{t.season}</small></div>

    {active !== null && <div className="overlay" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setActive(null) }}><section className="reader" role="dialog" aria-modal="true" aria-labelledby="reader-title" onKeyDown={event => { if (event.key !== 'Tab') return; const items = event.currentTarget.querySelectorAll<HTMLElement>('button, textarea'); const first = items[0]; const last = items[items.length - 1]; if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() } }}><button className="close" onClick={() => setActive(null)} aria-label={t.close}>×</button><div className="reader-top"><span>{saved.language === 'ko' ? '12월' : 'DECEMBER'} {String(active).padStart(2,'0')} <i>·</i> {t.chapter.toUpperCase()} {active}</span><div className="reader-meta"><div className="language reader-language" aria-label="Language"><button className={saved.language === 'en' ? 'selected' : ''} onClick={() => setLanguage('en')} aria-pressed={saved.language === 'en'}>EN</button><button className={saved.language === 'ko' ? 'selected' : ''} onClick={() => setLanguage('ko')} aria-pressed={saved.language === 'ko'}>KO</button></div><span className="read-count">{saved.complete.length} / 24</span></div></div><div className="reader-scroll"><div className="reader-star">✧</div><h2 id="reader-title">{chapters[saved.language][active - 1].title}</h2><p className="translation">{t.version}</p>{!chapterData || !verse ? <p className="scripture" aria-live="polite">{saved.language === 'ko' ? '말씀을 불러오는 중…' : 'Opening the chapter…'}</p> : <><div className="scripture">{chapterData.map(line => <p key={line.verse} className={line.verse === verse.verse ? 'highlight' : ''}><sup>{line.verse}</sup>{line.text}</p>)}</div><div className="verse-feature"><span>{t.verse} &nbsp;·&nbsp; {saved.language === 'ko' ? '누가복음' : 'LUKE'} {active}:{verse.verse}</span><blockquote>{verse.text}</blockquote></div></>}<div className="reflection"><span>{t.reflection}</span><p>{chapters[saved.language][active - 1].question}</p></div><label className="journal"><span>{t.journal}</span><textarea value={saved.notes[active] || ''} onChange={event => saveNote(event.target.value)} placeholder={t.placeholder} rows={3} /><small>{t.noteSaved}</small></label><button className={`complete-button ${saved.complete.includes(active) ? 'is-complete' : ''}`} onClick={markRead}>{saved.complete.includes(active) ? t.undo : t.done}<span>✦</span></button>{verse && <button className="share-button" onClick={() => void share(active, verse)}><span>↗</span>{t.share}</button>}</div></section></div>}

    {new Date() >= new Date(2026,11,25) && <div className="christmas-banner"><span>✦</span><div><small>{t.christmas}</small><strong>{allOpen ? t.complete : saved.language === 'en' ? 'Unto you is born this day a Saviour.' : '오늘 너희를 위하여 구주가 나셨으니.'}</strong></div></div>}
    </>}
    {toast && <div role="status" className="toast">{toast}</div>}
  </main>
}

export default App
