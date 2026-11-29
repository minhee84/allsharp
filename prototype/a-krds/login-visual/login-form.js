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
    <form class="form" autocomplete="off" novalidate>
      ${BI}
      <h1>로그인</h1>
      <div class="field">
        <label for="f-id">아이디</label>
        <div class="control"><input id="f-id" value="admin03" aria-describedby="f-id-msg"></div>
        <p class="field-msg" id="f-id-msg"></p>
      </div>
      <div class="field">
        <label for="f-pw">비밀번호</label>
        <div class="control">
          <input id="f-pw" type="password" value="password12" aria-describedby="f-pw-msg f-caps">
          <button type="button" class="suffix" id="f-eye" aria-label="비밀번호 보기"><i class="icon i-eye-off" aria-hidden="true"></i></button>
        </div>
        <p class="field-msg" id="f-pw-msg"></p>
        <p class="field-msg" id="f-caps" role="status"></p>
      </div>
      <p class="sr-only" id="f-live" aria-live="polite"></p>
      <div class="row">
        <label class="check"><input type="checkbox" checked>아이디 저장</label>
        <a href="#">비밀번호 재설정</a>
      </div>
      <button class="btn-primary" type="submit"><i class="icon i-log-in" aria-hidden="true"></i><span class="btn-label">로그인</span></button>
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

  // 필드 메시지 — 자리(<p class="field-msg">)는 HTML 에 비워 두고, 여기서 상태·아이콘·문구를 채우거나 비운다
  //   setMsg(el, "error" | "warning" | "success" | "info" | "help", "문구")  /  setMsg(el)  → 비움
  //   아이콘을 새로 넣으므로 같은 문구를 다시 띄워도 아이콘 인터랙션이 재생된다. 문구는 textContent 로만 넣는다
  const MSG_ICON = { error: "circle-x", warning: "triangle-alert", success: "circle-check", info: "info", help: "circle-help" };
  const setMsg = (el, type, text) => {
    el.className = text ? `field-msg is-${type}` : "field-msg";
    el.replaceChildren();
    if (!text) return;
    const icon = document.createElement("i");
    icon.className = `icon i-${MSG_ICON[type]}`; icon.setAttribute("aria-hidden", "true");
    el.append(icon, text);
  };
  // 입력칸 오류 — aria-invalid + 연결된 메시지(aria-describedby 의 첫 id)
  const fieldErr = (input, text) => {
    text ? input.setAttribute("aria-invalid", "true") : input.removeAttribute("aria-invalid");
    setMsg(side.querySelector("#" + input.getAttribute("aria-describedby").split(" ")[0]), "error", text);
  };
  // 오류를 알린다 — 오류 칸으로 포커스를 옮기면 화면낭독기가 연결된 메시지를 읽는다.
  //   이미 그 칸에 있으면(Enter 로 제출) 포커스 이동이 없어 읽히지 않으므로, 숨은 알림 영역으로 한 번만 읽힌다
  const live = side.querySelector("#f-live");
  const alertAt = (input, text) => {
    if (document.activeElement !== input) { input.focus(); return; }
    live.textContent = ""; setTimeout(() => { live.textContent = text; }, 50);
  };

  // Caps Lock — 상태가 바뀔 때만 채우고 비운다 (키마다 다시 읽히거나 흔들리지 않게)
  const pw = side.querySelector("#f-pw"), caps = side.querySelector("#f-caps");
  let capsOn = false;
  const setCaps = (on) => { if (on === capsOn) return; capsOn = on; setMsg(caps, "warning", on ? "Caps Lock이 켜져 있습니다." : ""); };
  const capsCheck = (e) => setCaps(!!(e.getModifierState && e.getModifierState("CapsLock")));
  pw.addEventListener("keydown", capsCheck); pw.addEventListener("keyup", capsCheck);
  pw.addEventListener("blur", () => setCaps(false));

  // 비밀번호 보기
  const eye = side.querySelector("#f-eye");
  eye.addEventListener("click", () => {
    const show = pw.type === "password";
    pw.type = show ? "text" : "password";
    eye.setAttribute("aria-label", show ? "비밀번호 숨기기" : "비밀번호 보기");
    eye.innerHTML = `<i class="icon i-${show ? "eye" : "eye-off"}" aria-hidden="true"></i>`;
  });

  // 유효성 검사 — 로그인을 누를 때만 검사한다 (칸을 벗어날 때는 검사하지 않음: 포커스가 이미 다음 칸이라 화면낭독기 사용자가 오류를 놓친다)
  //   다시 입력하면 그 칸의 오류를 지운다
  const id = side.querySelector("#f-id");
  const rules = [[id, "아이디를 입력해 주세요."], [pw, "비밀번호를 입력해 주세요."]];
  rules.forEach(([input]) => input.addEventListener("input", () => { if (input.value.trim()) fieldErr(input, ""); }));
  // 로그인 처리 (11-B · a-krds/proto.js initLogin 과 같은 흐름)
  //   처리 중(버튼 폭 유지·아이콘 회전·aria-busy) → 성공: 홈 / 실패: 비밀번호 하단 오류 + 남은 횟수, 5회째 잠금
  //   실패 흐름 보기: 비밀번호를 8자 미만으로 넣고 로그인
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const btn = side.querySelector(".btn-primary"), btnLabel = btn.querySelector(".btn-label"), btnIcon = btn.querySelector(".icon");
  let left = 5;
  const busy = (on) => {
    if (on) { btn.style.minWidth = btn.offsetWidth + "px"; btnLabel.textContent = "로그인 중"; btnIcon.className = "icon i-loader-circle"; }
    else { btn.style.minWidth = ""; btnLabel.textContent = "로그인"; btnIcon.className = "icon i-log-in"; }
    btn.classList.toggle("is-loading", on); on ? btn.setAttribute("aria-busy", "true") : btn.removeAttribute("aria-busy");
  };
  side.querySelector(".form").addEventListener("submit", (e) => {
    e.preventDefault();
    if (btn.classList.contains("is-loading")) return;
    const bad = rules.filter(([input, text]) => { const empty = !input.value.trim(); fieldErr(input, empty ? text : ""); return empty; });
    if (bad.length) { alertAt(bad[0][0], bad[0][1]); return; }
    const fail = () => {
      const text = left ? `아이디 또는 비밀번호가 맞지 않습니다. (남은 횟수 ${left}회)` : "5회 연속 실패로 계정이 잠겼습니다.";
      fieldErr(pw, text); alertAt(pw, text); pw.select();
    };
    if (!left) { fail(); return; } // 잠긴 뒤에는 처리하지 않고 잠금 문구만
    busy(true);
    setTimeout(() => {
      if (pw.value.length < 8) { busy(false); left = Math.max(0, left - 1); fail(); return; }
      location.href = "../home.html";
    }, reduce ? 50 : 700);
  });

  // 폼 입력 중 여부 → 비주얼이 움직임을 줄이는 데 쓴다
  side.addEventListener("focusin", (e) => { if (e.target.matches("input,select")) window.dispatchEvent(new CustomEvent("formfocus", { detail: true })); });
  side.addEventListener("focusout", () => setTimeout(() => {
    if (!side.contains(document.activeElement) || !document.activeElement.matches("input,select"))
      window.dispatchEvent(new CustomEvent("formfocus", { detail: false }));
  }, 0));
})();
