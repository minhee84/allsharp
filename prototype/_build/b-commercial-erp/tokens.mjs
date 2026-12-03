// 2안 토큰 원본 (Tokens Studio 세트 형식). 값은 Figma 2안 홈(4312:3828) get_design_context 결과 그대로.
// CSS 이름 = --allsharp- + 경로 (세트 이름 제외). build.mjs 가 ds/tokens.json · assets/tokens.css 로 낸다.
const c = (value) => ({ value, type: 'color' });
const d = (value) => ({ value, type: 'dimension' });
const o = (value) => ({ value, type: 'other' });

export const tokens = {
  base: {
    font: { family: o('"Pretendard GOV", "Pretendard GOV Variable", "Malgun Gothic", sans-serif') },
    color: {
      white: c('#ffffff'),
      page: c('#f6f8fb'),
      text: {
        strong: c('#13181e'), primary: c('#202a36'), body: c('#364250'), secondary: c('#586574'),
        'secondary-alt': c('#4e5866'), tertiary: c('#616b79'), muted: c('#8592a3'), disabled: c('#9aa4b1'),
        'kpi-sub': c('#34486e'), danger: c('#b42318'), success: c('#166534'), warning: c('#92400e'),
        // 밝은 그림(프로필 아바타) 위 글자 — 그림이 다크 모드에서도 밝으므로 값을 바꾸지 않는다
        'on-art-avatar': c('#34486e'),
      },
      border: {
        default: c('#dde2e8'), strong: c('#616b79'), field: c('#dbe1e8'), chip: c('#e2e7f0'), button: c('#cbd2da'),
 divider: c('#d7dde4'), workplace: c('#e0e5eb'), nav: c('#dfe4ea'), kpi: c('#dee4f1'),
        tab: c('#cbd2dc'), widget: c('#e0e6f1'), row: c('#eef1f5'), tile: c('#dce5f6'),
        // 아이콘 버튼 호버 테두리 (MDI 탭 즐겨찾기 · 닫기 · 2026-12-03 · 1안 border-hover 와 같은 값) — 흰 면 대비 3.04:1 = 비텍스트 3:1 을 충족하는 가장 연한 회색
        hover: c('#8b95a2'),
      },
      surface: {
        // 카드 · 패널 · 입력 바탕 (밝게 = 흰색). 다크 모드에서 바뀌는 면 — 파란 버튼 위 흰 글자 · 스위치 손잡이는 color/white 그대로
        default: c('#ffffff'),
        field: c('#f6f8fc'), workplace: c('#f6f7f9'), subtle: c('#fafbfc'),
        success: c('#e7f5ea'), 'success-badge': c('#eaf6ee'), warning: c('#fff2da'), chip: c('#e8eeff'),
        track: c('#e8edf3'), 'kpi-band': c('rgba(255,255,255,0.61)'), 'kpi-edge': c('rgba(255,255,255,0.96)'),
        'kpi-divider': c('rgba(194,206,224,0.5)'), scrim: c('rgba(19,24,30,0.32)'), toast: c('#202a36'),
        // 화면 설정 패널 (Figma 2안 C2 / 화면 설정 패널 4416:1039) — 틀은 글래스(bg/glass-panel), 화면 모드 미리보기는 semantic Light/Dark 값
        'glass-panel': c('rgba(255,255,255,0.88)'), 'mode-light': c('#f4f6f9'), 'mode-dark': c('#0d1116'), 'mode-dark-card': c('#13181e'),
        'mode-dark-line': c('#8b95a2'), 'mode-dark-accent': c('#2563eb'),
        // 사업장 선택 목록 항목 Hover (Figma 2안 bg/hover · C2 / 사업장 선택 · 항목 4465:1264)
        hover: c('#f4f6f9'),
      },
      // 테마 컬러 견본 = Figma theme 컬렉션 primary/600 (A · B · C 모드)
      swatch: { 'trust-blue': c('#2563eb'), 'calm-teal': c('#0d9488'), 'graphite-indigo': c('#4f46e5') },
      accent: { ochre: c('#b45309'), expense: c('#e3a13f') },
      shadow: {
        kpi: c('rgba(52,71,126,0.05)'), widget: c('rgba(66,88,133,0.05)'), tile: c('rgba(66,88,133,0.07)'),
        'tile-hover': c('rgba(66,88,133,0.16)'), bar: c('rgba(63,114,226,0.12)'), panel: c('rgba(19,24,30,0.18)'),
        gnb: c('rgba(66,88,133,0.08)'), // GNB 아래 4px 그림자 (2026-12-02 · 연하게 · 티 안 나게)
      },
      // 02 인사현황(재직기준일) — Figma 2안 02 인사현황 4006:329 (iframe 4010:1393 · MDI 탭 바 4134:2716) 값 그대로
      hr: {
        'required': c('#b91c1c'), 'cell-text': c('#354e52'),
        'chip-selected-border': c('#b9cbff'), 'summary-from': c('#fcfdff'), 'summary-to': c('#f0f4ff'), 'summary-border': c('#dce4f4'), 'summary-divider': c('#dce1e7'),
        'users-from': c('#dceaff'), 'users-to': c('#f0f5ff'), 'users-icon': c('#597ff0'),
        'gender-from': c('#e7dafa'), 'gender-to': c('#faf6ff'), 'gender-icon': c('#9567d8'),
        'tenure-from': c('#ffe7ce'), 'tenure-to': c('#fff7ed'), 'tenure-icon': c('#c98243'),
        'age-from': c('#dfe9ff'), 'age-to': c('#f4f6ff'), 'age-icon': c('#6984ce'),
        'tile-edge': c('rgba(255,255,255,0.9)'),
        'select-bar': c('#f3f6ff'), 'grid-head': c('#f0f3f9'), 'grid-line': c('#e0eae9'), 'freeze-line': c('#b8c2d0'), 'grid-foot-line': c('#e8ecf2'),
        'modified-bg': c('#edf2ff'), 'action': c('#315fe0'),
        'active-dot': c('#15803d'), 'leave-dot': c('#d97706'), 'dispatch-bg': c('#e6f3f9'), 'dispatch-dot': c('#0284c7'), 'dispatch-text': c('#0369a1'),
        'mdi-bar': c('#ebeef2'), 'mdi-tab-edge': c('#838d9b'), 'fav-star': c('#f59e0b'), 'fav-star-edge': c('#d98005'),
      },
      chart: {
        'y2025-top': c('#e3e8f0'), 'y2025-bottom': c('#c3ccd9'), 'pending-top': c('#d4e3fd'), 'pending-bottom': c('#afc8f8'),
        'bar-edge': c('rgba(255,255,255,0.7)'), 'balance-top': c('rgba(110,163,242,0.32)'), 'balance-bottom': c('rgba(110,163,242,0.03)'),
      },
      frost: {
        p50: c('#eff6ff'), p100: c('#dbeafe'), p400: c('#60a5fa'), p500: c('#3b82f6'), p600: c('#2563eb'), p700: c('#1d4ed8'), p800: c('#1e40af'),
        'p50-a78': c('rgba(239,246,255,0.78)'), 'p100-a35': c('rgba(219,234,254,0.35)'), 'p100-a45': c('rgba(219,234,254,0.45)'),
        'p100-a66': c('rgba(219,234,254,0.66)'), 'p200-a36': c('rgba(191,219,254,0.36)'), 'p200-a48': c('rgba(191,219,254,0.48)'),
        'p200-a52': c('rgba(191,219,254,0.52)'), 'p200-a55': c('rgba(191,219,254,0.55)'), 'p600-a06': c('rgba(37,99,235,0.06)'),
        'p600-a14': c('rgba(37,99,235,0.14)'), 'p600-a36': c('rgba(37,99,235,0.36)'), 'p700-a20': c('rgba(29,78,216,0.2)'),
        'p700-a26': c('rgba(29,78,216,0.26)'), 'p700-a28': c('rgba(29,78,216,0.28)'), 'p800-a18': c('rgba(30,64,175,0.18)'),
        'w-a52': c('rgba(255,255,255,0.52)'), 'w-a92': c('rgba(255,255,255,0.92)'), 'w-a96': c('rgba(255,255,255,0.96)'), 'w-a98': c('rgba(255,255,255,0.98)'),
        'glass-mid': c('rgba(245,250,255,0.84)'), 'glass-hi': c('rgba(247,252,255,0.86)'), 'att-shadow': c('rgba(28,71,199,0.28)'),
      },
    },
    radius: { xs: d('2px'), sm: d('4px'), md: d('6px'), control: d('8px'), field: d('10px'), 'panel-sm': d('12px'), panel: d('14px'), widget: d('16px'), pill: d('9999px') },
    space: { gutter: d('34px'), gap: d('16px'), 'widget-x': d('24px'), 'widget-y': d('20px') },
    size: { lnb: d('240px'), 'lnb-collapsed': d('72px'), header: d('52px') },
    motion: {
      'duration-fast': o('120ms'), 'duration-base': o('200ms'), 'duration-slow': o('550ms'),
      'duration-bounce': o('1400ms'), 'duration-loop': o('2400ms'),
      'ease-standard': o('cubic-bezier(.2,.8,.2,1)'), 'ease-spring': o('cubic-bezier(.34,1.56,.64,1)'),
    },
  },
  'theme/trust-blue': {
    color: {
      primary: c('#2f63e8'), 'primary-strong': c('#1e46b8'), 'primary-700': c('#1d4ed8'), 'primary-50': c('#eff6ff'),
      'primary-200': c('#bfdbfe'), 'nav-active-bg': c('#e8efff'), 'nav-active-text': c('#2854ba'),
      'kpi-blue-from': c('rgb(249,251,255)'), 'kpi-blue-to': c('rgb(226,237,255)'),
      'kpi-orange-from': c('rgb(255,252,248)'), 'kpi-orange-to': c('rgb(255,240,227)'),
      'kpi-lilac-from': c('rgb(252,250,255)'), 'kpi-lilac-to': c('rgb(238,230,252)'),
      'tile-to': c('rgb(238,243,253)'), 'ai-from': c('#618cff'), 'ai-to': c('#305ee0'), 'kbd-bg': c('#f0f3f9'), 'y2026-top': c('#a3c4fa'), 'y2026-bottom': c('#5b8fee'), income: c('#5b8fee'),
      // 흰 글자가 올라가는 채움(주 버튼 · 체크 · 스위치) — 밝게는 primary-700 과 같은 값. 다크에서 primary-700 은 글자용으로 밝아지므로 채움을 따로 둔다
      'primary-fill': c('#1d4ed8'), 'primary-fill-hover': c('#1e46b8'),
      // 검색창 포커스 링 (밝게 = frost/p100 과 같은 값)
      'focus-ring': c('#dbeafe'),
    },
  },
  // ── 다크 모드 (화면 설정 › 화면 모드 '어둡게' · '시스템 설정') ──
  // 2안 Figma 에는 다크 화면이 없어 1안 다크 세트(prototype/a-krds ds/tokens.json mode/dark · theme/trust-blue/dark)의 중립색 단계를 따른다.
  // 화면 설정 패널의 '어둡게' 미리보기 값(surface/mode-dark #0d1116 · mode-dark-card #13181e)이 바탕 · 카드와 같다.
  // 프로스트(유리) 아이콘 색(frost/*)은 일러스트라 바꾸지 않는다.
  'mode/dark': {
    color: {
      page: c('#0d1116'),
      text: {
        strong: c('#f1f4f8'), primary: c('#e8ecf1'), body: c('#c9d1db'), secondary: c('#a6b0bd'),
        'secondary-alt': c('#a6b0bd'), tertiary: c('#8b95a2'), muted: c('#6a7480'), disabled: c('#59626e'),
        'kpi-sub': c('#bcd0f5'), danger: c('#fb7185'), success: c('#34d399'), warning: c('#fb923c'),
      },
      border: {
        default: c('#2a323d'), strong: c('#6a7480'), field: c('#2a323d'), chip: c('#2a323d'), button: c('#3a4350'),
        divider: c('#2a323d'), workplace: c('#2a323d'), nav: c('#222a33'), kpi: c('#26303c'),
        tab: c('#3a4350'), widget: c('#252d37'), row: c('#1f262e'), tile: c('#26324a'),
        hover: c('#616b79'), // 다크 surface-default(#13181e) 대비 3.30:1
      },
      surface: {
        default: c('#13181e'), field: c('#1b2129'), workplace: c('#1b2129'), subtle: c('#1b2129'),
        success: c('#0b2a20'), 'success-badge': c('#0b2a20'), warning: c('#2e1b0e'), chip: c('#172554'),
        track: c('#232a33'), 'kpi-band': c('rgba(255,255,255,0.03)'), 'kpi-edge': c('rgba(255,255,255,0.08)'),
        'kpi-divider': c('rgba(139,149,162,0.24)'), scrim: c('rgba(0,0,0,0.56)'), toast: c('#2a323d'),
        'glass-panel': c('rgba(19,24,30,0.9)'), hover: c('#1b2129'),
      },
      shadow: {
        kpi: c('rgba(0,0,0,0.24)'), widget: c('rgba(0,0,0,0.24)'), tile: c('rgba(0,0,0,0.28)'),
        'tile-hover': c('rgba(0,0,0,0.48)'), bar: c('rgba(0,0,0,0.32)'), panel: c('rgba(0,0,0,0.5)'),
        gnb: c('rgba(0,0,0,0.28)'),
      },
      accent: { ochre: c('#f59e0b') },
      hr: {
        'required': c('#f87171'), 'cell-text': c('#c9d1db'),
        'chip-selected-border': c('#3b5bb5'), 'summary-from': c('#161c24'), 'summary-to': c('#172038'), 'summary-border': c('#26324a'), 'summary-divider': c('#2a323d'),
        'users-from': c('#1a2a4a'), 'users-to': c('#141c2c'), 'users-icon': c('#7b9cf5'),
        'gender-from': c('#2a1f40'), 'gender-to': c('#1a1626'), 'gender-icon': c('#b48cf0'),
        'tenure-from': c('#3a2a18'), 'tenure-to': c('#221a12'), 'tenure-icon': c('#e0a060'),
        'age-from': c('#1c2848'), 'age-to': c('#151b2c'), 'age-icon': c('#8aa2e6'),
        'tile-edge': c('rgba(255,255,255,0.06)'),
        'select-bar': c('#172038'), 'grid-head': c('#1b2129'), 'grid-line': c('#232a33'), 'freeze-line': c('#4e5866'), 'grid-foot-line': c('#232a33'),
        'modified-bg': c('#1e2f5c'), 'action': c('#2563eb'),
        'active-dot': c('#34d399'), 'leave-dot': c('#fbbf24'), 'dispatch-bg': c('#0a2830'), 'dispatch-dot': c('#38bdf8'), 'dispatch-text': c('#7dd3fc'),
        'mdi-bar': c('#0a0d11'), 'mdi-tab-edge': c('#6a7480'),
      },
      chart: {
        'y2025-top': c('#4e5866'), 'y2025-bottom': c('#3a4350'), 'pending-top': c('#1e40af'), 'pending-bottom': c('#1e3a8a'),
        'bar-edge': c('rgba(255,255,255,0.08)'),
      },
    },
  },
  'theme/trust-blue/dark': {
    color: {
      primary: c('#6b9bf5'), 'primary-strong': c('#93b4fb'), 'primary-700': c('#7aa7f7'), 'primary-50': c('#172554'),
      'primary-200': c('#1e40af'), 'nav-active-bg': c('#172554'), 'nav-active-text': c('#bcd0fb'),
      'kpi-blue-from': c('#151c2a'), 'kpi-blue-to': c('#182642'),
      'kpi-orange-from': c('#1b1915'), 'kpi-orange-to': c('#2b1f13'),
      'kpi-lilac-from': c('#191724'), 'kpi-lilac-to': c('#241c38'),
      'tile-to': c('#172038'), 'kbd-bg': c('#1b2129'), 'y2026-top': c('#6b9bf5'), 'y2026-bottom': c('#3b6fd8'), income: c('#7aa7f7'),
      'primary-fill': c('#2563eb'), 'primary-fill-hover': c('#1d4ed8'), 'focus-ring': c('#1e3a8a'),
    },
  },
  'theme/calm-teal': {},
  'theme/graphite-indigo': {},
};
