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

Vercel can build with `npm run build` and serve `dist`. No server or environment variables are required. Reading data is bundled with the site, so opening a chapter does not need an API call.

## What is included

- 24 numbered, date-gated windows over an original illustrated Christmas village.
- A hinged shutter, amber window light, snowfall and small starlight effects; completed chapters stay lit.
- Full Luke 1–24 in both languages, a chapter highlight, bilingual reflection prompts and a personal journal.
- Completion progress, notes and language saved to browser LocalStorage only.
- A Christmas Day message, independent of completion progress.
- A 1080 × 1920 PNG verse card with the selected language and device share sheet or download fallback.
- An optional, low-volume looping piano recording, started only after a visitor chooses the music option; the preference is saved locally. The audio is not preloaded before playback.
- A first-visit storybook introduction with a silent-start option, plus an on-page music toggle and attribution.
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

## Music attribution and license

“Silent Night” — Kevin MacLeod (incompetech.com), piano recording, 2:11. The 2.35 MB Ogg Vorbis file is preferred; a 3.40 MB MP3 fallback is included for older Safari/WebKit versions without Ogg container support. Both are Wikimedia Commons transcodes, and the Commons source MP3 is 5.12 MB. The Commons file pages identify the recording as **CC BY 3.0**. The format was transcoded; the performance and content were not edited. Only the browser-selected format is fetched, and the audio is not preloaded. Playback begins only after a visitor chooses the music-enabled start button or enables music with the speaker control. A Web Audio gain fades it in to 16% and fades it out on request; it loops and can be turned off at any time.

Attribution: [Silent Night — Kevin MacLeod (incompetech.com)](https://commons.wikimedia.org/wiki/File:Silent_Night_(ISRC_USUAN1100075).mp3) · [Commons Ogg Vorbis file and MP3 transcode](https://commons.wikimedia.org/wiki/File:Silent_Night_(Kevin_MacLeod)_(ISRC_USUAN1100075).oga) · [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).

## Stack and deployment

React, TypeScript and Vite; CSS for motion, HTML Audio with a native Web Audio gain node for optional music, Canvas for the share image, and LocalStorage for preferences and progress. The village illustration, audio and scripture are static local assets. No backend, database, login or third-party runtime API is used.

## License

Application code: not yet assigned a standalone license. Scripture data and the illustration have separate source and use terms described above. Do not assume that the app code license applies to either asset.

*Make room for Him this Christmas.*
