// 2안 토큰 원본 (Tokens Studio 세트 형식). 값은 Figma 2안 홈(4312:3828) get_design_context 결과 그대로.
// CSS 이름 = --ds- + 경로 (세트 이름 제외). build.mjs 가 ds/tokens.json · assets/tokens.css 로 낸다.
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
      },
      border: {
        default: c('#dde2e8'), strong: c('#616b79'), field: c('#dbe1e8'), chip: c('#e2e7f0'), button: c('#cbd2da'),
        mode: c('#d1e2de'), divider: c('#d7dde4'), workplace: c('#e0e5eb'), nav: c('#dfe4ea'), kpi: c('#dee4f1'),
        tab: c('#cbd2dc'), widget: c('#e0e6f1'), row: c('#eef1f5'), tile: c('#dce5f6'),
      },
      surface: {
        field: c('#f6f8fc'), workplace: c('#f6f7f9'), subtle: c('#fafbfc'), 'mode-btn': c('rgba(255,255,255,0.78)'),
        success: c('#e7f5ea'), 'success-badge': c('#eaf6ee'), warning: c('#fff2da'), chip: c('#e8eeff'),
        track: c('#e8edf3'), 'kpi-band': c('rgba(255,255,255,0.61)'), 'kpi-edge': c('rgba(255,255,255,0.96)'),
        'kpi-divider': c('rgba(194,206,224,0.5)'), scrim: c('rgba(19,24,30,0.32)'), toast: c('#202a36'),
      },
      accent: { ochre: c('#b45309'), expense: c('#e3a13f') },
      shadow: {
        kpi: c('rgba(52,71,126,0.05)'), widget: c('rgba(66,88,133,0.05)'), tile: c('rgba(66,88,133,0.07)'),
        'tile-hover': c('rgba(66,88,133,0.16)'), bar: c('rgba(63,114,226,0.12)'), panel: c('rgba(19,24,30,0.18)'),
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
    },
  },
  'theme/calm-teal': {},
  'theme/graphite-indigo': {},
};
