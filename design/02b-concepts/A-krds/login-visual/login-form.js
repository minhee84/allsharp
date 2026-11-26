// 로그인 폼 — Figma 7:2(A안) 문구·구성 그대로. 세 안 공통.
(function () {
  // BI — Figma "Logo/ALL# Mark" 인라인 SVG (외부 파일 없이 공유해도 보이도록)
  //   라이트: Size=28, Color=Default (30:1942) · 다크: Size=28, Color=White (182:35)
  const BI = `<svg class="bi bi-light" viewBox="0 0 60 28" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="ALL#(올샵)"><path d="M14.3321 7.80627H11.2309L7.49887 27.9533H12.1384L12.3678 26.239L13.2584 19.4452L14.282 10.9332H14.3321V7.80627Z" fill="#CE1B22"/><path d="M0 21.208C0 21.208 15.4149 24.333 27.1503 21.208C38.886 18.0827 45.3163 13.3988 59.8087 12.6966C59.8087 12.6966 45.3613 11.6886 29.6178 16.9412C15.7592 21.565 5.54469 21.6411 0 21.208Z" fill-rule="evenodd" clip-rule="evenodd" fill="#28AAE1"/><path d="M22.5111 7.80627H27.1503V24.0702H32.1935V27.9533H22.5111V7.80627Z" fill="#CE1B22"/><path d="M33.7062 7.80627H38.3457V24.0702H43.3892V27.9533H33.7062V7.80627Z" fill="#CE1B22"/><path d="M48.713 5.64593H46.8346L46.3649 8.19953H48.2428L48.713 5.64593ZM43.0779 10.4341H41.1737V8.19953H43.4957L43.9648 5.64593H42.0609V3.41178H44.3823L44.9823 0H47.878L47.2517 3.41178H49.13L49.7557 0H52.6254L51.9997 3.41178H53.9037V5.64593H51.582L51.1126 8.19953H53.0169V10.4341H50.6952L50.0951 13.8454H47.2261L47.8253 10.4341H45.9477L45.3471 13.8454H42.4781L43.0779 10.4341Z" fill="#005395"/><path d="M14.3322 7.80627H17.4334L21.1655 27.9533H16.526L16.2966 26.239L15.4059 19.4452L14.3824 10.9332H14.3322V7.80627Z" fill="#CE1B22"/></svg>`;
  const BI_WHITE = `<svg class="bi bi-dark" viewBox="0 0 60 28" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="ALL#(올샵)"><path d="M14.3321 7.80627H11.2309L7.49887 27.9533H12.1384L12.3678 26.239L13.2584 19.4452L14.282 10.9332H14.3321V7.80627Z" fill="#FFFFFF"/><path d="M0 21.208C0 21.208 15.4149 24.333 27.1503 21.208C38.886 18.0827 45.3163 13.3988 59.8087 12.6966C59.8087 12.6966 45.3613 11.6886 29.6178 16.9412C15.7592 21.565 5.54469 21.6411 0 21.208Z" fill-rule="evenodd" clip-rule="evenodd" fill="#28AAE1"/><path d="M22.5111 7.80627H27.1503V24.0702H32.1935V27.9533H22.5111V7.80627Z" fill="#FFFFFF"/><path d="M33.7062 7.80627H38.3457V24.0702H43.3892V27.9533H33.7062V7.80627Z" fill="#FFFFFF"/><path d="M48.713 5.64593H46.8346L46.3649 8.19953H48.2428L48.713 5.64593ZM43.0779 10.4341H41.1737V8.19953H43.4957L43.9648 5.64593H42.0609V3.41178H44.3823L44.9823 0H47.878L47.2517 3.41178H49.13L49.7557 0H52.6254L51.9997 3.41178H53.9037V5.64593H51.582L51.1126 8.19953H53.0169V10.4341H50.6952L50.0951 13.8454H47.2261L47.8253 10.4341H45.9477L45.3471 13.8454H42.4781L43.0779 10.4341Z" fill="#FFFFFF"/><path d="M14.3322 7.80627H17.4334L21.1655 27.9533H16.526L16.2966 26.239L15.4059 19.4452L14.3824 10.9332H14.3322V7.80627Z" fill="#FFFFFF"/></svg>`;
  const html = `
  <div class="topbar">
    <div class="seg" role="group" aria-label="화면 모드">
      <button type="button" data-theme-btn="light" aria-pressed="true"><i data-lucide="sun"></i>라이트</button>
      <button type="button" data-theme-btn="dark" aria-pressed="false"><i data-lucide="moon"></i>다크</button>
    </div>
    <button type="button" class="ghost"><i data-lucide="type"></i>글자 크기 보통</button>
  </div>
  <div class="center">
    <form class="form" onsubmit="return false" autocomplete="off">
      ${BI}
      ${BI_WHITE}
      <h1>로그인</h1>
      <div class="field">
        <label for="f-id">아이디</label>
        <div class="control"><input id="f-id" value="admin03"></div>
      </div>
      <div class="field">
        <label for="f-pw">비밀번호</label>
        <div class="control">
          <input id="f-pw" type="password" value="password12">
          <button type="button" class="suffix" id="f-eye" aria-label="비밀번호 보기"><i data-lucide="eye-off"></i></button>
        </div>
        <p class="hint" id="f-caps" role="status"><i data-lucide="triangle-alert"></i>Caps Lock이 켜져 있습니다.</p>
      </div>
      <div class="row">
        <label class="check"><input type="checkbox" checked>아이디 저장</label>
        <a href="#">비밀번호 재설정</a>
      </div>
      <button class="btn-primary" type="submit"><i data-lucide="log-in"></i>로그인</button>
      <div class="helps">
        <a href="#"><i data-lucide="book-open"></i>매뉴얼</a>
        <a href="#"><i data-lucide="headphones"></i>지원요청</a>
        <a href="#"><i data-lucide="monitor"></i>원격지원</a>
      </div>
      <p class="notice"><i data-lucide="info"></i>5회 연속 실패 시 계정이 잠깁니다. Chrome·Edge 최신 버전을 권장하며, 공용 PC에서는 로그아웃 후 브라우저를 닫아 주세요.</p>
    </form>
  </div>
  <div class="footer"><strong>개인정보처리방침</strong><span>이용약관</span><span>© 2026 ALL# 2.0</span></div>`;

  const side = document.querySelector(".form-side");
  side.innerHTML = html;

  // 테마
  const setTheme = (t) => {
    document.documentElement.dataset.theme = t;
    side.querySelectorAll("[data-theme-btn]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.themeBtn === t));
    window.dispatchEvent(new CustomEvent("themechange", { detail: t }));
  };
  side.querySelectorAll("[data-theme-btn]").forEach((b) => b.addEventListener("click", () => setTheme(b.dataset.themeBtn)));
  // 다크 버전 HTML 은 <html data-theme="dark"> 로 시작한다
  if (document.documentElement.dataset.theme === "dark") setTheme("dark");

  // Caps Lock
  const pw = side.querySelector("#f-pw"), caps = side.querySelector("#f-caps");
  const capsCheck = (e) => caps.classList.toggle("on", !!(e.getModifierState && e.getModifierState("CapsLock")));
  pw.addEventListener("keydown", capsCheck); pw.addEventListener("keyup", capsCheck);
  pw.addEventListener("blur", () => caps.classList.remove("on"));

  // 비밀번호 보기
  const eye = side.querySelector("#f-eye");
  eye.addEventListener("click", () => {
    const show = pw.type === "password";
    pw.type = show ? "text" : "password";
    eye.setAttribute("aria-label", show ? "비밀번호 숨기기" : "비밀번호 보기");
    eye.innerHTML = `<i data-lucide="${show ? "eye" : "eye-off"}"></i>`;
    window.lucide && lucide.createIcons();
  });

  // 폼 입력 중 여부 → 비주얼이 움직임을 줄이는 데 쓴다
  side.addEventListener("focusin", (e) => { if (e.target.matches("input,select")) window.dispatchEvent(new CustomEvent("formfocus", { detail: true })); });
  side.addEventListener("focusout", () => setTimeout(() => {
    if (!side.contains(document.activeElement) || !document.activeElement.matches("input,select"))
      window.dispatchEvent(new CustomEvent("formfocus", { detail: false }));
  }, 0));
})();
