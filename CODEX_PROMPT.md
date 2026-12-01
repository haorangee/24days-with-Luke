# 24 Days with Luke --- Codex implementation brief

## 0. Mandatory: Ponytail Skill

작업 전 저장소와 AGENTS.md 및 설치된 Ponytail Skill을 확인하고 반드시 적용한다. 미설치라면 사실을 보고하고 다음 원칙을 준수한다. 불필요한 추상화, 의존성, 파일, 컴포넌트, 중복 코드, 미래를 위한 기능을 만들지 않는다. CSS로 충분하면 JS를 쓰지 않는다. 단순함을 이유로 디자인 품질을 희생하지 않는다. 기존 코드가 있다면 재사용한다.

## 1. Goal

2026년 12월 1\~24일 하루 한 장씩 누가복음을 읽는 무료 디지털 어드벤트 캘린더를 실제 구현한다. 25일에는 특별 성탄 메시지를 제공한다. Instagram Reels/Stories 유입을 고려한 글로벌 모바일 우선 웹이다. - Brand: 24 Days with Luke - Tagline: 24 chapters. 24 days. One beautiful story. - Secondary: Make room for Him this Christmas. - 기본 언어 English, 한국어 전환 지원.

## 2. Stack

React + TypeScript + Vite, CSS 또는 기존 Tailwind, Motion(필요한 경우만), SVG/CSS, LocalStorage, Vercel. 공유 이미지는 Canvas 또는 html-to-image 중 단순하고 안정적인 방법 하나만 선택한다. 백엔드, DB, 로그인, 유료 API, Three.js는 제외한다.

## 3. Art direction --- A Magical Christmas Village

빈티지 유럽 크리스마스 동화책, 눈 내리는 밤, 베들레헴의 별, 따뜻한 촛불, 정교한 손그림과 에디토리얼 타이포그래피. 24개의 문/창문을 마을 건물에 자연스럽게 배치한다. 모바일에서 날짜 식별 및 터치가 쉬워야 한다. 필요한 경우 사용 가능한 이미지 생성 도구로 일러스트를 제작하고, 불가능하면 정교한 SVG/CSS를 사용한다. 에셋 권리를 확인한다. 플레이스홀더를 최종 결과에 남기지 않는다. - Midnight Navy #101C32; Pine #294B38; Cranberry #82343E; Antique Gold #C6A15B; Ivory #F5EBDD. - EN: Cormorant Garamond / DM Sans. KO: Noto Serif KR / Noto Sans KR. 폰트 라이선스 및 로딩 최적화. - 일반 SaaS 카드 그리드, 네온 보라색, 과도한 둥근 모서리, 글래스모피즘, 이모지 장식, 저품질 클립아트 금지.

## 4. Experience and interactions

-   최초 방문: 별빛 → 마을 → 타이틀 → 오늘 창문 강조. 2초 이내, 재방문 시 반복하지 않는다.
-   눈, 별빛, 촛불, 가벼운 깊이감은 CSS 중심으로 구현한다.
-   현지 날짜 기준 2026-12-01\~24 순차 해제. 이전 날짜는 다시 열 수 있고 미래 날짜는 잠금. 12월 이전에는 모두 잠금, 25일 이후에는 모두 열람 가능. 연도 경계도 검증한다.
-   창문 클릭: 경첩 중심 CSS perspective/rotateY, 황금빛 입자, 따뜻한 빛, 읽기 화면 전환. 잠긴 창문은 가벼운 흔들림과 해당 해제 날짜 안내.
-   읽기 화면: 날짜, 장 제목, 전체 본문, 핵심 구절, 묵상 질문, 개인 묵상 입력, 읽기 완료/취소, 공유 버튼. 아이보리 배경과 충분한 여백으로 가독성 확보.
-   완료: 창문 점등, 짧은 금빛 효과, 진행률 증가. 완료 취소 가능. 24장 완독 시 마을 전체 점등 및 축하 메시지. 25일 특별 메시지는 완독 여부와 무관하게 제공.
-   LocalStorage에 완료 장, 묵상, 언어를 저장한다. 저장 실패 시 앱이 중단되지 않도록 한다. 묵상은 외부 전송하지 않는다.

## 5. Bilingual UI

우측 상단 EN / KO 버튼. 기본 EN, 즉시 전환, 재접속 시 설정 복원. 브랜드명은 공통 유지. 모든 사용자 문구, 날짜, 장 제목, 잠금 안내, 묵상 질문, 접근성 라벨, 공유 카드를 현지화한다. HTML lang 갱신. 전환 시 진행률, 열린 장, 묵상 및 인트로 상태 유지. 사용자 묵상은 자동 번역하지 않는다. en \| ko 타입과 단순 번역 딕셔너리로 구현하고 페이지를 복제하거나 i18n 프레임워크를 불필요하게 추가하지 않는다. - Your Advent Journey / 나의 말씀 여정 - Today's Scripture / 오늘의 말씀 - Verse of the Day / 오늘의 핵심 구절 - Daily Reflection / 오늘의 묵상 - My Journal / 나의 묵상 기록 - Mark as Read / 읽기 완료 - Share Today's Verse / 오늘의 말씀 공유하기

## 6. Scripture and rights

KO: 대한성서공회 성경전서 개역한글판(1961, KRV). EN: King James Version (KJV). NIV는 한 권 전체 재배포에 별도 허가가 필요할 수 있어 기본 선택에서 제외한다. KJV는 영국 등 지역별 권리 및 사용 데이터의 라이선스를 확인한다. 개역한글도 공식 이용 조건과 데이터 출처의 재배포 권리를 확인한다. 확인되지 않으면 무단 수록하지 말고 차단 사유를 보고한다. 영어 대안 WEB은 사용자 승인 후 변경한다. - 누가복음 1\~24장만 검증된 정적 JSON 등으로 수록. AI로 성경 본문 생성/번역 금지. - 원문, 절 번호, 장별 절 수, 누락 및 중복 검증. 핵심 구절은 해당 번역본의 실제 텍스트에서 추출한다. - 24개 장 제목 및 묵상 질문은 EN/KO 의미를 맞추되 자연스럽게 작성한다. - 읽기 화면과 공유 카드에 번역본 및 장절 표기. README에 실제 데이터 URL, 판본, 라이선스, 권리 확인 결과, 출처 표시 요건을 기록한다. - 확인할 공식 사이트: https://www.bskorea.or.kr/ , https://www.biblica.com/permissions/ , https://www.cambridge.org/bibles/ .

## 7. Instagram sharing

1080×1920 PNG 독립 디자인: 브랜드, 핵심 구절, 장절/번역본, 날짜, 진행률, 크리스마스 장식, 실제 배포 URL. 선택 언어 반영. 폰트 로딩 후 렌더링, 긴 구절 줄바꿈 및 한글 깨짐 검증. 파일 공유 지원 시 Web Share API, 미지원 시 저장 또는 이미지 열기 대안 제공. 인스타그램 직접 게시를 보장하지 않는다.

## 8. Performance & accessibility

모바일 우선, iOS Safari/Android Chrome/Instagram 인앱 브라우저 고려. 이미지 WebP/AVIF 최적화, 필요한 에셋만 로딩, 레이아웃 이동 및 가로 넘침 방지. 키보드 접근, 명확한 포커스, 충분한 대비, 터치 영역 최소 44px 권장, 모달 포커스 관리, prefers-reduced-motion 지원. 자동 음원 재생 금지. 지속적인 고비용 JS 애니메이션 금지.

## 9. Implementation and verification

실제 구현한다. 설명만 하지 않는다. 기존 구조 확인 → Ponytail 적용 → 디자인 → 날짜/읽기/언어/저장 → 공유 → 테스트 → 정리. 브라우저 도구가 있으면 390×844, 430×932, 1440×900 스크린샷을 EN/KO로 확인하고 실제 시각적 품질을 개선한다. 날짜 경계, 미래 잠금, 완료 취소, 새로고침, 언어 전환, 본문 무결성, 공유 이미지, reduced motion, 모바일 레이아웃을 검증한다. npm run build 및 기존 검사 명령을 실행한다. 테스트하지 못한 환경은 명시한다.

## 10. Deliverables

실행 가능한 앱, 실제 에셋, 검증된 본문, README.md, Vercel 배포 가능한 설정. README 초안이 있으면 실제 구현에 맞게 갱신한다. 사용하지 않는 코드와 패키지를 제거한다. 완료 보고: 구현 기능, 주요 파일, 의존성 이유, Ponytail 적용 여부, 권리 확인 결과, 테스트 결과, 제한 사항, 실행/배포 방법. 실제 배포 권한이 없다면 배포했다고 주장하지 않는다.

Build a beautifully crafted interactive Christmas storybook, not a generic Bible reading app. Make the window-opening moment memorable enough to stop someone scrolling through Instagram Reels.
