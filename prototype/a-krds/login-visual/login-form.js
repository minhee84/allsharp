// 로그인 폼 — Figma 7:2(A안) 문구·구성 그대로. 세 안 공통.
(function () {
  // BI — Figma "Logo/ALL# Mark" · 그림은 login-common.css 의 .bi (CSS data URI, 외부 파일 없음)
  //   라이트: Size=28, Color=Default (30:1942) · 다크: Size=28, Color=White (182:35)
  const BI = `<span class="bi" role="img" aria-label="ALL#(올샵)"></span>`;
  const html = `
  <div class="topbar">
    <div class="seg" role="group" aria-label="화면 모드">
      <button type="button" data-theme-btn="light" aria-pressed="true"><i class="icon i-sun" aria-hidden="true"></i>라이트</button>
      <button type="button" data-theme-btn="dark" aria-pressed="false"><i class="icon i-moon" aria-hidden="true"></i>다크</button>
    </div>
    <button type="button" class="ghost"><i class="icon i-type" aria-hidden="true"></i>글자 크기 보통</button>
  </div>
  <div class="center">
    <form class="form" onsubmit="return false" autocomplete="off">
      ${BI}
      <h1>로그인</h1>
      <div class="field">
        <label for="f-id">아이디</label>
        <div class="control"><input id="f-id" value="admin03" aria-describedby="f-id-err"></div>
        <p class="hint error" id="f-id-err"><i class="icon i-circle-x" aria-hidden="true"></i>아이디를 입력해 주세요.</p>
      </div>
      <div class="field">
        <label for="f-pw">비밀번호</label>
        <div class="control">
          <input id="f-pw" type="password" value="password12" aria-describedby="f-pw-err f-caps">
          <button type="button" class="suffix" id="f-eye" aria-label="비밀번호 보기"><i class="icon i-eye-off" aria-hidden="true"></i></button>
        </div>
        <p class="hint error" id="f-pw-err"><i class="icon i-circle-x" aria-hidden="true"></i>비밀번호를 입력해 주세요.</p>
        <p class="hint" id="f-caps" role="status"><i class="icon i-triangle-alert" aria-hidden="true"></i>Caps Lock이 켜져 있습니다.</p>
      </div>
      <div class="row">
        <label class="check"><input type="checkbox" checked>아이디 저장</label>
        <a href="#">비밀번호 재설정</a>
      </div>
      <button class="btn-primary" type="submit"><i class="icon i-log-in" aria-hidden="true"></i>로그인</button>
      <div class="helps">
        <a href="#"><i class="icon i-book-open" aria-hidden="true"></i>매뉴얼</a>
        <a href="#"><i class="icon i-headphones" aria-hidden="true"></i>지원요청</a>
        <a href="#"><i class="icon i-monitor" aria-hidden="true"></i>원격지원</a>
      </div>
      <p class="notice"><i class="icon i-info" aria-hidden="true"></i>5회 연속 실패 시 계정이 잠깁니다. Chrome·Edge 최신 버전을 권장하며, 공용 PC에서는 로그아웃 후 브라우저를 닫아 주세요.</p>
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
    eye.innerHTML = `<i class="icon i-${show ? "eye" : "eye-off"}" aria-hidden="true"></i>`;
  });

  // 유효성 검사 — 빈 칸이면 오류 문구 (로그인 누를 때 · 칸을 벗어날 때), 다시 입력하면 해제
  const rules = [[side.querySelector("#f-id"), side.querySelector("#f-id-err")], [pw, side.querySelector("#f-pw-err")]];
  const validate = (input, err) => {
    const bad = !input.value.trim();
    input.setAttribute("aria-invalid", bad); err.classList.toggle("on", bad);
    return !bad;
  };
  rules.forEach(([input, err]) => {
    input.addEventListener("blur", () => validate(input, err));
    input.addEventListener("input", () => { if (input.value.trim()) validate(input, err); });
  });
  side.querySelector(".form").addEventListener("submit", () => {
    const results = rules.map(([input, err]) => validate(input, err));
    const i = results.indexOf(false);
    if (i >= 0) rules[i][0].focus();
  });

  // 폼 입력 중 여부 → 비주얼이 움직임을 줄이는 데 쓴다
  side.addEventListener("focusin", (e) => { if (e.target.matches("input,select")) window.dispatchEvent(new CustomEvent("formfocus", { detail: true })); });
  side.addEventListener("focusout", () => setTimeout(() => {
    if (!side.contains(document.activeElement) || !document.activeElement.matches("input,select"))
      window.dispatchEvent(new CustomEvent("formfocus", { detail: false }));
  }, 0));
})();
