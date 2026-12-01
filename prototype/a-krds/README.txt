ALL# 2.0 · 시안 1안 (KRDS) · Trust Blue 테마 — 클릭 프로토타입

■ 여는 법
  login.html 을 더블클릭하세요. (인터넷 연결 · 설치 · 서버 필요 없음)
  권장: Chrome 또는 Edge 최신 버전, 화면 1920×1080 (최소 1280)

■ 화면
  index.html          화면 바로가기 목록 (아래 화면들로 바로 이동)
  login.html          로그인 (로그인 3안 중 '3안 추천' — 3안 선택 전이라 바뀔 수 있음)
  login-visual/       로그인 비주얼 3안 비교 (index.html 부터 · 1안 · 2안 · 3안 추천, 라이트 · 다크)
  home.html           01 홈 · 대시보드
  hr-status.html      02 인사현황(재직기준일)
  work-standard.html  03 근무기준설정
  lnb/                LNB 케이스 비교 (index.html 부터 · 01~07 케이스 · Figma 노드 바로가기)
                      케이스 화면은 home.html 에서 LNB 만 바꾼 것 (_build/a-krds/lnb-cases.mjs 로 다시 생성)
                      → 02 블릿·약어 적용 (2026-11-30): 펼침 "·" 블릿 · 접힘 약어. 기존 아이콘 스타일은 01 케이스로 비교만
  fav/                화면 즐겨찾기 케이스 비교 (index.html 부터 · 인사현황 · 근무기준설정 × ★ 등록됨 / ☆ 미등록)
                      케이스 화면은 원본 화면에서 즐겨찾기 상태만 바꾼 것 (_build/a-krds/fav-cases.mjs 로 다시 생성)
  loading/            로딩 표시 케이스 비교 — KRDS 스피너 3안 (index.html 부터 · 1안 굵은 링 · 2안 가는 링 · 3안 가로 반 호)
                      케이스 화면은 hr-status.html 에서 조회 오버레이 카드 안 스피너만 바꾼 것 (_build/a-krds/loading-cases.mjs 로 다시 생성)
                      → 1안 굵은 링으로 확정 (2026-11-29): 인사현황 · 근무기준설정 조회 오버레이에 적용 (assets/components.css .spinner)

■ 해 볼 수 있는 것
  · 로그인 → 홈. 비밀번호를 8자 미만으로 넣으면 실패 흐름(남은 횟수)을 볼 수 있습니다.
  · GNB 메뉴 검색 — 검색창을 누르거나 Ctrl+K. 결과가 검색창 바로 아래로 펼쳐짐 (초성 가능, 예: ㅇㅅㅎㅎ) · ↑↓ 이동 · Enter 열기 · Esc 1번 닫기 · 2번 검색어 지우기
  · Alt+I ALL#_i 패널 · Esc 로 닫기
  · GNB 기관 버튼(충남도립대학교) — 누르면 아래로 기관 목록이 펼쳐짐. 고르면 버튼 이름이 바뀌고 다른 화면에서도 유지 (기관 A~C 는 자리표시)
  · GNB '화면 설정' —화면 모드(밝게 · 어둡게 · 시스템) · 글자 크기(100 · 110 · 125%)
  · LNB '인사관리' · '복무관리' → 메뉴 드로어(최근 사용 · 즐겨찾기 · 메뉴 트리 · 메뉴 검색). 즐겨찾기 [전체 보기] → 오른쪽 패널에 즐겨찾기 목록(보기 전용)
    (등록·해제는 MDI 탭 별에서). Esc · 닫기 · 어두운 영역 클릭으로 닫힘. '메뉴 접기'
  · MDI 탭 즐겨찾기 별 · 닫기 (저장 안 한 탭은 닫을 때 확인)
  · 홈: 오늘 근태 출근·퇴근·익일퇴근·외출·복귀(외출 시간은 근무시간에서 뺌) · 초기화 확인창 · 위젯 새로고침 · 캘린더 달 이동
    출퇴근 허용 IP 밖 상태는 home.html?ip=off 로 열어 보세요. 기록 시각은 정의서 예시 값(08:52 · 13:10 · 14:02 · 18:05 · 01:20)입니다.
  · 홈 화면 둘러보기(단계형 투어 5단계): 첫 방문에만 자동 실행 · 닫으면 다시 안 뜸(이 브라우저에 저장) · 다시 보기 = 화면 도움말 패널 맨 위 버튼 · 기록 지우기 = home.html?tour=reset
    월별 지출현황 막대에 마우스를 올리면 값 툴팁 (실제 개발 라이브러리 dhx.Chart 로 그림 · Figma 확정 841:29704)
  · 인사현황: 재직기준일 입력(요일 자동) · 상세 조건 · 조회 · 행 선택(Shift+클릭) · 헤더 우클릭 · 엑셀 다운로드
  · 근무기준설정: 분 입력 검증(00~59) · 초과근무 사용 토글 · 변경 건수 · 저장 · 저장 안 하고 이동하면 확인창

■ 알아 둘 것
  · 서버 없이 흉내만 냅니다. 저장 · 조회 결과는 새로고침하면 처음으로 돌아갑니다.
  · 테마는 Trust Blue 만 들어 있습니다 (화면 설정의 다른 테마를 골라도 Trust Blue 로 표시).
  · LNB 메뉴 중 인사관리 · 복무관리 외에는 화면이 없습니다.
  · 로그인 왼쪽 물결 그림(login-visual 2안의 선으로 그려지는 ALL# 마크 포함)은 움직임 때문에 HTML 안에 SVG 로 들어 있습니다. 그 밖의 아이콘 · 로고는 CSS 코드입니다.

■ 출처
  Figma: ALL# 2.0 · 시안 1안(KRDS) — 03 1안 대표 화면 시안
  글꼴: Pretendard GOV 굵기별 정적 subset 400·500·600·700 + 가변(드문 글자 대체) (SIL OFL 1.1, assets/vendor/Pretendard-LICENSE.txt)
  아이콘: Lucide 0.460.0 (ISC)
  차트: DHTMLX Suite 9.4.3 Professional (XB Software · DHTMLX Ultimate License, 회사 보유 상용 라이선스 · 홈 월별 지출현황)
        assets/vendor/dhtmlx/ — suite.css 는 오프라인 실행을 위해 외부 아이콘 글꼴 @import 와 Roboto @font-face 만 지움
        라이선스 없이 쓸 수 없는 상용 라이브러리이므로 회사 밖으로 이 폴더를 넘길 때는 라이선스 범위를 먼저 확인할 것
  로그인 3안 비교(login-visual/): Three.js r128 (MIT) · Pretendard GOV Variable 1.3.9 (SIL OFL 1.1, login-visual/vendor/Pretendard-LICENSE.txt)
  디자인시스템 입력: ds/tokens.json · ds/components.json

만든 날: 2026-11-26
