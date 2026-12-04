ALL# 2.0 · 시안 3안 (해외 ERP) · Trust Blue — 클릭 프로토타입

시작
  login.html 을 더블클릭하세요.
  화면만 바로 보려면 home.html 을 여세요.

포함 화면
  login.html         로그인
  home.html          Figma 3안 홈 대시보드 (node 2125:4484)
  hr-status.html     인사현황(재직기준일)
  work-standard.html 근무기준설정
  index.html         전체 화면 목록

홈에서 동작하는 것
  근태 카드: 출근·퇴근 / 외출·복귀 2×2 (Figma 2169:732) (처리 중 → 기록 시각 → 토스트, 시각은 시연 값)
  KPI 카드: 누르면 카드 강조
  지출진행 대기현황: 카드를 두 번 누르거나 포커스 후 R → 스켈레톤 → 값 갱신, 바뀐 숫자만 강조
  월별 지출현황: 월별 / 분기 전환
  위젯 관리 (2안과 같은 기능, 2026-12-01): 제목 줄 '위젯 관리' 버튼 → 오른쪽 패널에서 위젯 9개 표시/숨김 · 초기화 · 취소 · 적용
    (이 브라우저에 저장 · 숨긴 위젯 자리는 나머지가 채움 · 딤 · 포커스 가둠 · Esc 닫기 · 닫으면 버튼으로 초점 복귀)
    Figma: 02 Components › Shell/위젯 관리 패널 (2292:2118) · 열린 화면 '3안 · 01 홈 · A. Trust Blue · 위젯 관리 열림' (2292:2146)
  주제 탭: ←→ Home End 로 이동 (재무회계 외 주제는 Figma 에 위젯이 없어 빈 상태 안내)
  화면 둘러보기(단계형 투어 5단계): 첫 방문에만 자동 실행 · 닫으면 다시 안 뜸(이 브라우저에 저장) · 다시 보기 = 화면 도움말 패널 맨 위 버튼 · 기록 지우기 = 주소 끝 ?tour=reset
  공통: 메뉴 검색(검색창 클릭 또는 Ctrl+K — 결과가 검색창 바로 아래로 펼쳐짐 · 초성 가능 · Esc 1번 닫기 2번 지우기 · 1안과 같은 방식) · Alt+I ALL#_i · 화면 도움말 · LNB 메뉴 서랍 · Esc 로 닫기

공유
  c-global-erp 폴더만 압축해 전달할 수 있습니다.
  외부 CDN이나 서버가 필요 없고 file:// 환경에서 동작합니다.

기준
  Figma: ALL# 2.0 · 시안 3안 · 01 홈 · A. Trust Blue
  화면 크기: 1920×1080, 최소 1280×800
  작성일: 2026-11-29

다시 만들기 (prototype/_build/c-global-erp)
  build-icons.mjs         Phosphor v2.1.1 SVG(phosphor/) → assets/svg.css 의 .i-* 아이콘 규칙 (Figma 3안 Icons 와 같은 세트)
  build-home-assets.mjs   Figma 홈 SVG(figma-svg/) → assets/svg.css 의 .c3-art 규칙
  build-tokens.mjs        ds/tokens.json → assets/tokens.css
  build-components.mjs    화면의 data-ds 개수 → ds/components.json
  apply-shell.mjs         홈의 3안 셸(GNB · LNB) → 인사현황 · 근무기준설정, 셸 CSS → assets/c-shell.css

구현 메모
  홈 차트는 CSS 막대와 Figma 곡선 SVG(CSS 데이터 URI)로 그립니다. 외부 SVG 파일은 쓰지 않습니다.
  Figma 의 11px 글자는 프로토타입 규칙(12px 이상)에 따라 12px 로 표시합니다.
  모든 화면의 셸(GNB · LNB)은 Figma 3안 홈과 같습니다.
  인사현황 · 근무기준설정 본문과 로그인은 공통 기반(1안과 같은 구성)을 재사용했습니다.
  MDI 탭 (2026-12-01): Figma 3안 'MDI Tab · 3안' (2307:535) B. 셀형 평면 — 인사현황 Figma 화면 2297:2080 과 같음
    탭 선택 인터랙션 (2026-12-03): 탭을 눌러 들어왔을 때만(메뉴 이동 · 새로고침은 재생 안 함) 선택 탭 아래쪽 파란 선이 가운데 → 양쪽으로 한 번 펼쳐짐 (0.15초 · 움직임 줄이기 설정이면 꺼짐)
    '저장하지 않은 변경 사항이 있습니다' 확인 창 = 시연할 때만 숨김 (2026-12-03 · 실제 개발에서는 씀) — 묻지 않고 바로 이동 · 닫기 · 다시 켜기 = proto.js LEAVE_CONFIRM = true
    탭 위치 (2026-12-04 · AS-IS 탭 메뉴 '탭 위치'): 탭 설정 버튼 → 메뉴에서 상단 / 하단. 하단 = 탭 바가 본문 아래 (상단 모양을 위아래로 뒤집음 — 기준선 = 바 위쪽 · 아래 모서리 둥글게 · 선택 탭 테두리 좌·하·우 · 선택 파랑 3px 선 = 탭 위쪽). 탭을 옮겨도 유지 · 좌측 · 우측 · 탭 스타일은 아직 없음
    Default 밝은 면 + 윤곽 · Hover 진한 윤곽 + 하단 회색 2px · 선택 흰 면 + 하단 파랑 3px (2026-12-03 상단 → 하단, 1안과 구분)
    탭의 수정됨 점(Active · 수정됨 · 파랑) = 사용 보류 (2026-12-03 · 개발 구현 검토 중) — 시연할 때만 숨김 · 폐기 아님(쓸 수 있음)
      케이스는 남김: components.css .mdi-tab.is-dirty · ds/components.json mdiTab.hold · 다시 켜기 = proto.js TAB_DIRTY_MARK = true
    (assets/components.css @ds mdiTab · 토큰 --allsharp-border-medium 추가 = build-tokens.mjs)
  MDI 탭 오른쪽 끝 '전체화면' 버튼 (2026-12-02 · 1안과 같음): GNB · LNB 숨김 → 탭 + 화면이 창 전체를 씀 · 끝내기 = 버튼 다시 누르기 또는 Esc
    다른 탭으로 옮겨도 유지(이 창에서만) · 브라우저 전체화면은 쓰지 않음
