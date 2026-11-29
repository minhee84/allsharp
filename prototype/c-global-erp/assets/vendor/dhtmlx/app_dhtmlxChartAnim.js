/*******************************************************************************
 * 파일명 : app_dhtmlxChartAnim.js
 * 설  명 : dhx.Chart(Suite 9.x) 등장 애니메이션 / 숫자 카운트업 / 두 선 사이 그라데이션 공통
 *          - dhx.Chart 는 애니메이션 옵션이 없으므로 렌더된 SVG에 CSS 애니메이션을 적용한다.
 *          - 실제 효과는 app_dhtmlxChartAnim.css 에 정의 (이 파일은 클래스 부여/재생 제어만 담당)
 *
 * [효과]
 *   bar   : 막대가 아래에서 위로 자라남 (막대별 시차)
 *   xbar  : 막대가 왼쪽에서 오른쪽으로 자라남 (막대별 시차)
 *   line / spline / area / splineArea : 선이 왼쪽→오른쪽으로 그려지고 포인트가 톡톡 등장
 *   donut / pie : 도넛이 살짝 회전하며 커지고, 퍼센트 글자는 뒤따라 페이드
 *
 * [사용]
 *   const chart = appChart.createChartBar('monthExp', data, true);
 *   appChart.animate('monthExp', 'bar');            // 화면에 보이는 순간 1회 재생
 *   appChart.replay('monthExp');                    // 데이터 재조회 후 다시 재생하고 싶을 때
 *   appChart.countUp(document.getElementById('kpi'), 12345, { suffix:'건' });
 *   appChart.fillBetween('accNrcChart', { upper:'inc', lower:'exp' }); // 두 선 사이 그라데이션
 *
 * [로딩 순서] suite.js → app_dhtmlxChart.js → app_dhtmlxChartAnim.js
 *
 * [참고] Suite 9.4.3 기준 SVG 구조(g.seria > path.chart.bar|xbar|line|spline, circle.point-circle)에 의존.
 *        Suite 버전업 시 이 파일과 css만 점검하면 된다.
 ******************************************************************************/
(function (global) {
	const appChart = global.appChart || (global.appChart = {});

	const BASE_CLS = "cnf-chart-anim";
	const WAIT_CLS = "cnf-chart-anim--wait";
	const LINE_TYPES = ["line", "spline", "area", "splineArea"];

	/* 사용자 OS 설정이 '동작 줄이기'면 애니메이션 생략 */
	const reduceMotion = function () {
		return global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches;
	};

	/* tagId(문자열) / HTMLElement / dhx.Chart 인스턴스 → 컨테이너 엘리먼트 */
	const resolveEl = function (target) {
		if (!target) return null;
		if (typeof target === "string") return document.getElementById(target);
		if (target.nodeType === 1) return target;
		if (target.config && target.config.container) return resolveEl(target.config.container); /*dhx.Chart*/
		return null;
	};

	/* dhx.Chart 인스턴스에서 타입 추출 (series에 type이 섞여 있으면 첫번째 기준) */
	const resolveType = function (target, type) {
		if (type) return type;
		if (target && target.config) {
			return target.config.type || (target.config.series && target.config.series[0] && target.config.series[0].type) || "bar";
		}
		return "bar";
	};

	/********************************************************************************
	 * 설  명 : 차트 등장 애니메이션 적용
	 * @param target : tagId | HTMLElement | dhx.Chart
	 * @param type   : bar | xbar | line | spline | area | splineArea (생략 시 chart.config.type)
	 * @param opt    : { onVisible: true(default) → 화면에 보일 때 재생, false → 즉시 재생 }
	 ********************************************************************************/
	appChart.animate = function (target, type, opt) {
		const el = resolveEl(target);
		if (!el || reduceMotion()) return;
		opt = opt || {};
		type = resolveType(target, type);

		/*이전 타입 클래스 정리*/
		el.className = el.className.replace(/\bcnf-chart-anim--(?!wait)\S+/g, "").trim();
		el.classList.add(BASE_CLS, BASE_CLS + "--" + (LINE_TYPES.indexOf(type) > -1 ? "line" : type));

		/*도넛/파이 : 조각 전체를 담은 <g>에 표시 (Suite 9.4: g > g(조각) > path.chart.donut)*/
		if (type === "donut" || type === "pie") {
			let tries = 0;
			const mark = function () {   /*도넛은 한두 프레임 늦게 그려지므로 나타날 때까지 확인*/
				const slice = el.querySelector("path.chart.donut, path.chart.pie");
				const g = slice && slice.parentNode && slice.parentNode.parentNode;
				if (g && g.tagName.toLowerCase() === "g") { g.classList.add("cnf-pie-g"); return; }
				if (++tries < 60) requestAnimationFrame(mark);
			};
			requestAnimationFrame(mark);
		}

		/*화면 밖(스크롤 아래)에 있는 차트는 보이는 순간 재생*/
		if (opt.onVisible !== false && "IntersectionObserver" in global) {
			el.classList.add(WAIT_CLS);
			const io = new IntersectionObserver(function (entries) {
				entries.forEach(function (en) {
					if (en.isIntersecting) {
						el.classList.remove(WAIT_CLS);
						io.disconnect();
					}
				});
			}, { threshold: 0.2 });
			io.observe(el);
		}
	};

	/********************************************************************************
	 * 설  명 : 애니메이션 다시 재생 (데이터 재조회 후 등)
	 *          dhx.Chart는 data.parse 시 기존 SVG 노드를 재사용(패치)하므로 CSS 애니메이션이
	 *          자동으로 다시 돌지 않는다 → 클래스를 뺐다가 다음 프레임에 다시 넣는다.
	 ********************************************************************************/
	appChart.replay = function (target) {
		const el = resolveEl(target);
		if (!el || reduceMotion()) return;
		el.classList.remove(BASE_CLS);
		void el.offsetWidth; /*reflow 강제*/
		el.classList.add(BASE_CLS);
	};

	/********************************************************************************
	 * 설  명 : 숫자 카운트업 (0 → 목표값)
	 * @param el  : 대상 엘리먼트
	 * @param to  : 목표값
	 * @param opt : { duration:1200, decimals:0, prefix:'', suffix:'' }
	 ********************************************************************************/
	appChart.countUp = function (el, to, opt) {
		if (!el) return;
		opt = opt || {};
		const duration = opt.duration || 1200;
		const decimals = opt.decimals || 0;
		const fmt = function (v) {
			return (opt.prefix || "") + Number(v).toLocaleString("ko-KR", {
				minimumFractionDigits: decimals, maximumFractionDigits: decimals
			}) + (opt.suffix || "");
		};
		to = Number(to) || 0;
		if (reduceMotion()) { el.textContent = fmt(to); return; }

		const start = performance.now();
		const ease = function (t) { return 1 - Math.pow(1 - t, 3); }; /*easeOutCubic*/
		const step = function (now) {
			const t = Math.min(1, (now - start) / duration);
			el.textContent = fmt(to * ease(t));
			if (t < 1) requestAnimationFrame(step);
		};
		requestAnimationFrame(step);
	};

	/********************************************************************************
	 * 설  명 : 두 선형 시리즈 "사이" 영역을 그라데이션으로 채우기 (+ 마지막 지점 강조 원)
	 *          dhx.Chart에는 두 선 사이를 채우는 기능이 없어서, 렌더된 SVG에 영역을 직접 추가한다.
	 *          - 위쪽 선 아래 영역에서 아래쪽 선 아래 영역을 mask로 빼는 방식 → line/spline 모두 지원
	 *          - 리사이즈/데이터 변경/범례 토글로 선이 다시 그려지면 자동으로 따라 갱신
	 *
	 * @param target : tagId | HTMLElement | dhx.Chart
	 * @param opt : {
	 *     upper     : 위쪽 시리즈 value 키 (예: "inc")
	 *     lower     : 아래쪽 시리즈 value 키 (예: "exp")
	 *     color     : 그라데이션 색 (default: 위쪽 선 색)
	 *     opacity   : 위쪽 진하기 (default: .28)  → 아래로 갈수록 옅어짐
	 *     lastPoint : true 면 각 선의 마지막 지점에 강조 원 표시 (default: true)
	 * }
	 * ex) appChart.fillBetween("accNrcChart", { upper:"inc", lower:"exp" });
	 ********************************************************************************/
	let bandSeq = 0;
	appChart.fillBetween = function (target, opt) {
		const el = resolveEl(target);
		if (!el || !opt || !opt.upper || !opt.lower) return;
		const NS = "http://www.w3.org/2000/svg";
		const uid = "cnfBand" + (++bandSeq);
		const opacity = opt.opacity != null ? opt.opacity : .28;
		const showLast = opt.lastPoint !== false;

		const mk = function (tag, attrs, parent) {
			const n = document.createElementNS(NS, tag);
			Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
			if (parent) parent.appendChild(n);
			return n;
		};
		/*g.seria 의 aria-label 은 "chart {value키}" 형식*/
		const findLine = function (key) {
			const g = el.querySelector('g.seria[aria-label="chart ' + key + '"]');
			return g ? g.querySelector("path.chart[fill='none'], path.chart.line, path.chart.spline") : null;
		};
		/*path d 의 첫 점 / 끝 점 (getPointAtLength 는 다시 그려지는 도중 옛 값을 줄 때가 있어 d 문자열에서 직접 읽음)*/
		const ends = function (path) {
			const n = (path.getAttribute("d") || "").match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi) || [];
			if (n.length < 4) return null;
			return { x0: +n[0], y0: +n[1], x1: +n[n.length - 2], y1: +n[n.length - 1] };
		};
		/*선 path 를 바닥까지 닫아서 "선 아래 영역" path 로 만든다*/
		const toArea = function (path, bottom) {
			const e = ends(path);
			if (!e) return "";
			return path.getAttribute("d") + " L" + e.x1 + " " + bottom + " L" + e.x0 + " " + bottom + " Z";
		};

		let busy = false;
		const draw = function () {
			busy = true;
			try { drawInner(); } catch (e) { /*선이 다시 그려지는 도중이면 다음 변화 때 다시 그림*/ }
			finally { busy = false; }
		};
		const drawInner = function () {
			const upPath = findLine(opt.upper), lowPath = findLine(opt.lower);
			const graph = el.querySelector("rect.dhx_chart-graph_area");
			let band = el.querySelector("g.cnf-band[data-uid='" + uid + "']");
			let marks = el.querySelector("g.cnf-band-marks[data-uid='" + uid + "']");

			/*한쪽 선이 범례로 숨겨진 경우 등 → 영역 숨김*/
			if (!upPath || !lowPath || !graph) {
				if (band) band.style.display = "none";
				if (marks) marks.style.display = "none";
				return;
			}
			const parent = upPath.closest("g.seria").parentNode;
			const w = Number(graph.getAttribute("width")) || 0;
			const h = Number(graph.getAttribute("height")) || 0;
			const color = opt.color || upPath.getAttribute("stroke") || "#2379bf";

			/*영역 : 첫 번째 g.seria 앞에 넣어 선 아래에 깔리게*/
			if (!band) {
				band = mk("g", { "class": "cnf-band", "data-uid": uid });
				const defs = mk("defs", {}, band);
				const grad = mk("linearGradient", { id: uid + "G", x1: "0", y1: "0", x2: "0", y2: "1" }, defs);
				mk("stop", { offset: "0%", "class": "s0" }, grad);
				mk("stop", { offset: "100%", "class": "s1" }, grad);
				const mask = mk("mask", { id: uid + "M", maskUnits: "userSpaceOnUse" }, defs);
				mk("rect", { "class": "m-all", fill: "#fff" }, mask);
				mk("path", { "class": "m-low", fill: "#000" }, mask);
				mk("path", { "class": "area", fill: "url(#" + uid + "G)", mask: "url(#" + uid + "M)" }, band);
			}
			const firstSeria = parent.querySelector(":scope > g.seria");
			if (band.parentNode !== parent || band.nextSibling !== firstSeria) parent.insertBefore(band, firstSeria);
			band.style.display = "";
			const stops = band.querySelectorAll("stop");
			stops[0].setAttribute("stop-color", color); stops[0].setAttribute("stop-opacity", opacity);
			stops[1].setAttribute("stop-color", color); stops[1].setAttribute("stop-opacity", opacity * .15);
			const mAll = band.querySelector(".m-all");
			mAll.setAttribute("x", -10); mAll.setAttribute("y", -10);
			mAll.setAttribute("width", w + 20); mAll.setAttribute("height", h + 20);
			band.querySelector(".m-low").setAttribute("d", toArea(lowPath, h + 10));
			band.querySelector(".area").setAttribute("d", toArea(upPath, h));

			/*마지막 지점 강조 원 : 맨 뒤에 넣어 선 위에 보이게*/
			if (showLast) {
				if (!marks) marks = mk("g", { "class": "cnf-band-marks", "data-uid": uid });
				if (marks.parentNode !== parent || marks !== parent.lastElementChild) parent.appendChild(marks);
				marks.style.display = "";
				marks.textContent = "";
				[upPath, lowPath].forEach(function (p) {
					const e = ends(p);
					if (!e) return;
					mk("circle", { cx: e.x1, cy: e.y1, r: 4.5, fill: "#fff", stroke: p.getAttribute("stroke"), "stroke-width": 2.5 }, marks);
				});
			}
		};

		/*선이 다시 그려지면(리사이즈·데이터·범례) 갱신*/
		let pending = false;
		const isOurs = function (n) {
			return n && n.nodeType === 1 && (n.matches("g.cnf-band, g.cnf-band-marks") || !!n.closest("g.cnf-band, g.cnf-band-marks"));
		};
		const mo = new MutationObserver(function (records) {
			if (busy || pending) return;
			/*내가 추가/수정한 노드 변화는 무시 (무한 갱신 방지)*/
			const relevant = records.some(function (r) {
				if (isOurs(r.target)) return false;
				const nodes = Array.prototype.slice.call(r.addedNodes).concat(Array.prototype.slice.call(r.removedNodes));
				return nodes.length === 0 || nodes.some(function (n) { return !isOurs(n); });
			});
			if (!relevant) return;
			pending = true;
			requestAnimationFrame(function () { pending = false; draw(); });
		});
		/*컨테이너 크기가 바뀌면(위젯 크기 변경·창 크기) 차트가 다시 그려진 뒤 한 번 더 맞춤*/
		let rzTimer = null;
		const ro = ("ResizeObserver" in global) ? new ResizeObserver(function () {
			clearTimeout(rzTimer);
			rzTimer = setTimeout(draw, 120);
		}) : null;
		requestAnimationFrame(function () {
			draw();
			mo.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ["d"] });
			if (ro) ro.observe(el);
		});
		return { redraw: draw, destroy: function () { mo.disconnect(); if (ro) ro.disconnect(); clearTimeout(rzTimer); } };
	};

})(window);