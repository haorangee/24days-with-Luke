# 24 Days with Luke

**24 chapters. 24 days. One beautiful story.**

A bilingual Christmas Advent calendar: enter through a quiet Christmas storybook introduction, then read one complete chapter of Luke each day from December 1–24. The illustrated winter village, hinged glowing windows, vintage book-like reading panel and gentle instrumental soundtrack are designed for small screens and sharing.

한국어와 영어로 누가복음 한 장씩 읽으며 성탄을 기다리는 모바일 우선 어드벤트 캘린더입니다. 첫 화면에서 배경음악을 켜거나 조용히 시작할 수 있고, 12월 1일부터 24일까지 날짜에 따라 창문이 열리며, 성탄절에는 특별한 메시지를 보여 줍니다.

## Run locally

Requires Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
```

Production output and local preview:

```sh
npm run build
npm run preview
```

Vercel builds the static app in `dist` and deploys the two small `/api` functions. Scripture is bundled, so reading chapters never requires the counter API. The counter needs the two server-only Upstash environment variables documented below; if they are absent, scripture reading still works and the counts remain unavailable.

## What is included

- 24 numbered, date-gated windows over an original illustrated Christmas village.
- A hinged shutter, amber window light, snowfall and small starlight effects; completed chapters stay lit.
- Full Luke 1–24 in both languages, a chapter highlight, bilingual reflection prompts and a personal journal.
- Completion progress, notes, language, music preference and an anonymous browser ID saved to browser LocalStorage only. Notes and reading progress never leave the device.
- A Christmas Day message, independent of completion progress.
- A 1080 × 1920 PNG verse card with the selected language and device share sheet or download fallback.
- An optional three-song piano playlist with play/pause, previous/next, repeat, mute and volume controls; it starts only after a visitor chooses music and is not preloaded before playback.
- A first-visit storybook introduction with a silent-start option, plus a small vintage-styled player popover and music credits.
- Keyboard close/escape, visible focus, responsive reading panel and `prefers-reduced-motion` support.

LocalStorage does not sync across devices or Instagram's in-app browser and can be cleared by the browser. Notes are not included in shared images. The card footer uses the current site's hostname; replace it with the production domain if the card should display a fixed canonical URL.

## Scripture sources and rights

The application ships only Luke (book 42), chapters 1–24, in `src/luke-en.json` and `src/luke-ko.json`. The dataset was downloaded on **2026-12-01** from the GetBible v2 chapter API and checked to contain all 24 chapters. The KRV module omits two numbered placeholders found in the Korean Bible Society's presentation: Luke 17:36 and 23:17 are `(없음)`. These labels were restored at their original verse numbers so references remain consecutive; no verse text was generated or translated. WEB places Luke 17:36 in a textual footnote rather than the main text. The footnote wording was restored at verse number 36 from eBible's official WEB Luke page, marked with `†` so it is not mistaken for the main reading. The app uses a selected verse from that same chapter for the share card. The two files are loaded separately so the first page load downloads only the selected language.

| Text | Dataset source and edition | Rights recorded by source |
| --- | --- | --- |
| Korean Revised Version (개역한글판, 1961; GetBible `korean` 2.0.1) | [GetBible v2 Luke](https://api.getbible.net/v2/korean/42.json); its translation catalogue identifies Wikisource as the source text. | GetBible lists the module as Public Domain. The Korean Bible Society says the economic copyright term for the 1961 edition expired on 2011-12-31; retain the attribution and respect integrity rights: **성경전서 개역한글판 (대한성서공회, 1961)**. [Korean Bible Society rights notice](https://www.bskorea.or.kr/bbs/content.php?co_id=subpage2_3_4_1) · [GetBible catalogue](https://api.getbible.net/v2/translations.json) |
| World English Bible Classic (WEB, 2020 stable text; GetBible `web`) | [GetBible v2 Luke](https://api.getbible.net/v2/web/42.json), cross-checked against the official [eBible WEB Luke edition](https://ebible.org/eng-web/). | eBible states that the WEB text is Public Domain and may be freely redistributed. The trademarked name is reserved for faithful copies, so the main text is kept unaltered; the numbered 17:36 footnote is retained from eBible. This replaces KJV because the KJV has Crown rights in the UK, while the GetBible KJV module also carries a separate GPL distribution label. [eBible edition and rights](https://www.ebible.org/find/details.php?id=eng-web) · [eBible WEB FAQ](https://www.ebible.org/eng-web/webfaq.htm) · [GetBible API provenance](https://getbible.net/api/bible/) |

The English app label and verse share card identify WEB; the reader keeps the source text intact. Do not treat the Korean and English text rights as identical. This project does not include NIV text or generated scripture.

SHA-256 of the bundled chapter extracts:

```text
src/luke-en.json  0C4DB1FCC43D2111B899AA132E9EBBE9619DB59F3DC9F0C5B290FF003E9BD4EA
src/luke-ko.json  34E04659E83077C94B352E4B693B481F08ECE73E0B0AA8154715F753732E9690
```

The Korean Society's reader shows Luke 17:36 as `(없음)` and its rights/translation reference identifies the 1961 edition: [Luke 17:36](https://www.bskorea.or.kr/bible/korbibReadpage.php?linkBible=%22BGAEluk017036%22) · [rights notice](https://www.bskorea.or.kr/bbs/content.php?co_id=subpage2_3_4_1). The Korean placeholder at Luke 23:17 reflects its absent verse slot; the site's note describes it as present in some manuscripts.

## Design and fonts

The village painting was generated specifically for this project from a written art brief; the supplied images were visual references only. It is stored as `public/images/winter-village.jpg` (600 KB). Google Fonts loads Cormorant Garamond, DM Sans and Noto Serif KR; their respective font files are distributed under the [SIL Open Font License](https://openfontlicense.org/). If fonts cannot load, the page uses local serif and sans-serif fallbacks. No animation or image library is used.

## Music Credits

All three instrumental files are bundled under `public/audio/`; playback uses one HTML audio element and does not fetch music from a third-party host. Audio is not preloaded. Playback begins only after a user selects **Begin Your Journey** or presses Play. Music selection, volume, enabled state, mute, and repeat preference are saved separately from the reading/journal record in LocalStorage. Reloading never starts audio automatically.

| Track | Composer / recording | Source and license | Local file / changes |
| --- | --- | --- | --- |
| Silent Night | Franz Xaver Gruber; piano recording by Kevin MacLeod (incompetech.com) | [Wikimedia Commons file](https://commons.wikimedia.org/wiki/File:Silent_Night_(Kevin_MacLeod)_(ISRC_USUAN1100075).oga), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) | `silent-night.mp3` is the Commons MP3 transcode; no performance edits. Source Ogg file retained as `silent-night.oga`. |
| O Holy Night | Adolphe Adam; piano recording by Kevin MacLeod (incompetech.com) | [Wikimedia Commons file](https://commons.wikimedia.org/wiki/File:Oh_Holy_Night_(Kevin_MacLeod)_(ISRC_USUAN1100127).oga), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) | `o-holy-night.oga`, Ogg Vorbis version from Commons, unchanged. |
| Hark! The Herald Angels Sing | Felix Mendelssohn; piano arrangement/rendering from Hymn Commons | [Hymn Commons piano library](https://hymncommons.org/piano-hymn-library/) and [its public-domain statement](https://hymncommons.org/about/) | `hark-the-herald-angels-sing.mp3`, supplied MP3, unchanged. Hymn Commons states that its public-domain hymn arrangements and files are public domain. |

The two Kevin MacLeod recordings are identified by Commons as piano solos with relaxed/calming mood and licensed under CC BY 3.0. The website gives attribution and a license link, and files may be redistributed with attribution. Hark's text and melody are public domain; the recording/arrangement is also offered by Hymn Commons as public domain. No license has been inferred for a file whose source did not state its terms.

The former music gain cap of 16% caused the low perceived volume. The player now defaults to 75% and routes the audio through a gentle Web Audio compressor followed by a master gain (up to 3×); this brings quiet recordings forward while keeping loud peaks under control. Browsers without Web Audio use the native audio-volume fallback. The files were not re-encoded or loudness-normalized; original mixes can still differ somewhat. iOS Safari and Instagram in-app audio controls can restrict software volume, so the player also advises using the device's physical volume buttons. The O Holy Night file is Ogg Vorbis; Safari's support depends on OS version, so older iOS versions may not decode that track.

## Anonymous visitor counter

The small counter below the Advent greeting uses two Vercel Functions and one Upstash Redis database. It reports **unique browser IDs**, not unique people. On first use, the browser creates a random `crypto.randomUUID()` in LocalStorage; Redis stores only that ID in non-expiring Sets for the 2026 total, the current Seoul date, and (during Dec 1–24 only) the Advent-period unique count. There are no names, emails, notes, reading progress, or IP fields in the application's Redis data. Existing journal, progress, language, and music preferences remain local.

The visit function runs one atomic Redis Lua command containing `SADD` and `SCARD`; duplicate submits and concurrent submits of the same UUID cannot add it twice. The server chooses the date using `Asia/Seoul`, ignores client dates, and never adds post-Dec-24 visits to the Advent-period set. The stats function returns only aggregate counts, never visitor IDs. It uses Redis REST directly (no Redis SDK), and its shared response is cached for up to 30 seconds, shortened to the next Seoul midnight. The browser polls once per 30 seconds while visible and refreshes when a background tab returns. On a Seoul date change it registers that browser for the new day once; ordinary stats reads do not register visits. After an API error it pauses periodic retries and tries again when the visitor returns to the tab.

The Dec 24 celebration distinguishes **unique browsers during Dec 1–24** from the **sum of the 24 daily unique-browser counts**. It uses a lightweight CSS bar chart. On Dec 25 and later, these figures remain fixed; the all-time and current-day counters continue independently.

### Create the free Upstash database

1. Create an account at [Upstash](https://console.upstash.com/) and create one **Redis** database in a region near your Vercel deployment. Keep it on the Free plan; do not add a paid plan or enable paid upgrades.
2. On the database page, copy its **REST URL** and **REST token**. The app uses the REST API over HTTPS; it does not use a Redis TCP connection.
3. In the Vercel project, open **Settings → Environment Variables**. Add `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` for the environments you use (Production, Preview, and optionally Development), then redeploy. Both variables are server-only and must not use a `VITE_` prefix.
4. For local Vercel Functions, link the project with the Vercel CLI and run `vercel env pull .env.local`, or copy `.env.example` to `.env.local` and fill the two values. `.env.local` is ignored by Git. `npm run dev` starts Vite only; use `vercel dev` to run the API routes locally.

`/api/visit` accepts only a UUID v4 and a same-origin browser request. `/api/stats` is read-only and exposes aggregate counts. If Redis is unset, unavailable, or over quota, the API returns an unavailable response and the Bible reader, windows, music, and local journal continue to work. The UI shows an em dash until it receives real counts; it does not invent numbers.

### Free usage and limits

Verified against the providers' official pricing pages on **2026-12-01**:

- [Upstash Redis Free](https://upstash.com/pricing/redis): one free database/account, 250 MB, 10 GB monthly bandwidth, and **500,000 Redis commands/month**. The 24-day stats snapshot needs 27 `SCARD` commands per uncached request. A POST uses one atomic `EVAL`; Upstash counts commands executed inside a script too, so budget up to 6 commands per visit during Dec 1–24 (and 5 outside that window). Pipelines reduce HTTP round trips, not Redis command usage. Redis data has no expiry, so the Advent totals persist; storage consists of one total Set, one per-day Set, and one Dec 1–24 Set.
- [Vercel Hobby](https://vercel.com/docs/plans/hobby): free for personal, non-commercial projects; includes **1 million Function invocations/month**, 4 CPU-hours, and 360 GB-hours of provisioned memory. Hobby usage limits can throttle service after the included quota is exhausted; they do not turn this project into an auto-paid service. Each poll is an edge request even when the stats response is served from the CDN, so long-lived open tabs consume more of the Vercel request allowance. The intended use is brief visits and a small calendar audience, not guaranteed capacity for a sustained crowd of 10,000.
- CDN caching reduces origin calls, but cache behavior can vary by edge region and traffic pattern. On Dec 24, a cache miss executes 27 Redis commands. Check the Upstash and Vercel usage dashboards during the event; if usage nears the free limit, disable only the counter by removing the server environment variables.

Free quotas and terms can change. Re-check the linked provider pages before launch. This visitor counter is best-effort and is not a guaranteed zero-cost/high-availability analytics service.

### Local checks

```sh
npm run test:visitor
npx vercel dev
```

The first command runs an in-memory Redis REST mock. It checks first visit, same-ID retries, 20 concurrent duplicate requests, a second browser ID, a new Seoul day, the Dec 1–24 unique-versus-daily totals, API cache headers, invalid IDs, a foreign origin, and a quota-style API failure. It does **not** prove a real Upstash connection. For an end-to-end check, set local server environment variables, run `vercel dev`, then use a normal browser, refresh it, and open a private/incognito window: refresh should keep the same counts, while the private window should add one total ID. To test midnight without waiting, use the included date-boundary assertions (Dec 1 23:59:59 → Dec 2 00:00:00 KST). The actual hosted Redis connection can only be verified after you create the database and add its secrets.

Anonymous UUIDs and an origin check deter accidental cross-site requests but cannot stop a person or bot from minting UUIDs and sending forged requests. With no accounts, CAPTCHA, or IP collection, exact person counts and comprehensive abuse prevention are not possible. Vercel/Upstash may separately process standard infrastructure request logs under their own policies.

## Stack and deployment

React, TypeScript and Vite; two small Vercel Node functions use the built-in `fetch` API to call Upstash Redis REST, with no added runtime package. CSS handles motion and the visitor chart, HTML Audio plus a native Web Audio gain node handles optional music, Canvas renders the share image, and LocalStorage stores preferences and personal reading data. The village illustration, audio, and scripture are bundled static assets. No Supabase, Firebase, relational database, separate server, account system, or personal-data upload is used.

## License

Application code: not yet assigned a standalone license. Scripture data and the illustration have separate source and use terms described above. Do not assume that the app code license applies to either asset.

*Make room for Him this Christmas.*
