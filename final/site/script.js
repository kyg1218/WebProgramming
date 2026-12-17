// ㈜펜테크 홈페이지 개편안 – 공통 스크립트
document.addEventListener("DOMContentLoaded", function () {
  // 1. 모바일 메뉴 열고 닫기
  var menuButton = document.querySelector(".menu-button");
  var nav = document.getElementById("site-nav");
  var header = document.querySelector(".site-header");
  if (menuButton && nav) {
    menuButton.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", String(isOpen));
      if (header) { header.classList.toggle("menu-open", isOpen); }
    });
  }

  // 1-1. 홈: 첫 화면을 지나면 투명 헤더를 흰 헤더로 바꾼다
  if (header && document.body.classList.contains("home")) {
    var updateHeader = function () { header.classList.toggle("scrolled", window.scrollY > 40); };
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
  }

  // 2. 탭 전환 (기술공법, 연혁) – 주소의 #roof 같은 값으로 바로 열 수 있다
  document.querySelectorAll('[role="tablist"]').forEach(function (tablist) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        var p = document.getElementById(t.getAttribute("aria-controls"));
        p.hidden = !on;
        if (on && p.classList.contains("playlist")) {
          document.dispatchEvent(new CustomEvent("playlistshown", { detail: p }));
        }
      });
      if (focus) { tab.focus(); }
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () {
        select(tab, false);
        // 하위 메뉴 바가 화면 위에 붙어 있을 때는 바뀐 내용의 처음으로 이동
        var panel = document.getElementById(tab.getAttribute("aria-controls"));
        var bar = tablist.closest(".local-nav");
        if (bar && panel && panel.getBoundingClientRect().top < bar.getBoundingClientRect().bottom) {
          window.scrollTo({ top: window.scrollY + panel.getBoundingClientRect().top - bar.offsetHeight - 77 - 32, behavior: "smooth" });
        }
        history.replaceState(null, "", "#" + tab.getAttribute("aria-controls"));
      });
      tab.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") { select(tabs[(i + 1) % tabs.length], true); }
        if (e.key === "ArrowLeft") { select(tabs[(i - 1 + tabs.length) % tabs.length], true); }
      });
    });
    function openFromHash() {
      var hash = location.hash.slice(1);
      if (hash === "floor") { hash = "parking"; } // 예전 주소(#floor) 호환
      tabs.forEach(function (t) {
        if (t.getAttribute("aria-controls") === hash) { select(t, false); }
      });
    }
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
  });

  // 3. 시공 사례 부위 필터
  var filterButtons = document.querySelectorAll(".filter-button");
  var videos = document.querySelectorAll(".cases-section .video-card");
  var count = document.getElementById("filter-count");
  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var filter = button.dataset.filter;
      var shown = 0;
      filterButtons.forEach(function (b) {
        b.classList.toggle("active", b === button);
        b.setAttribute("aria-pressed", String(b === button));
      });
      videos.forEach(function (card) {
        card.hidden = filter !== "all" && card.dataset.category !== filter;
        if (!card.hidden) { shown += 1; }
      });
      if (count) { count.textContent = button.textContent + " 영상 " + shown + "편"; }
    });
  });

  // 4. 자주 묻는 질문 열고 닫기
  document.querySelectorAll(".faq-question").forEach(function (q) {
    q.addEventListener("click", function () {
      var open = q.getAttribute("aria-expanded") === "true";
      q.setAttribute("aria-expanded", String(!open));
      document.getElementById(q.getAttribute("aria-controls")).hidden = open;
    });
  });

  // 6. 재생목록: 목록에서 고른 영상을 큰 화면에서 재생
  var frame = document.getElementById("player-frame");
  if (frame) {
    var playerTitle = document.getElementById("player-title");
    var playerLink = document.getElementById("player-link");
    // 영상 하나를 큰 화면에 올린다 (autoplay가 true면 바로 재생)
    var play = function (item, autoplay) {
      frame.src = "https://www.youtube-nocookie.com/embed/" + item.dataset.video + (autoplay ? "?autoplay=1" : "");
      playerTitle.textContent = item.querySelector(".playlist-text").lastChild.textContent.trim();
      playerLink.href = item.href;
      document.querySelectorAll(".playlist-item").forEach(function (other) {
        other.classList.toggle("playing", other === item);
        if (other === item) { other.setAttribute("aria-current", "true"); } else { other.removeAttribute("aria-current"); }
      });
    };
    document.querySelectorAll(".playlist-item").forEach(function (item) {
      item.addEventListener("click", function (event) {
        event.preventDefault();
        play(item, true);
        if (window.matchMedia("(max-width: 900px)").matches) {
          frame.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
    });
    // 다른 재생목록 탭을 열면 그 목록의 첫 영상을 큰 화면에 올린다 (자동 재생 없음)
    var showFirst = function (panel) {
      if (panel.querySelector(".playlist-item.playing")) { return; }
      var first = panel.querySelector(".playlist-item");
      if (first) { play(first, false); }
    };
    document.addEventListener("playlistshown", function (e) { showFirst(e.detail); });
    var visible = document.querySelector(".playlist:not([hidden])");
    if (visible) { showFirst(visible); }
  }

  // 7. 회사소개 특허 · 인증: 종류 필터 + 인증서 크게 보기
  var certButtons = document.querySelectorAll(".cert-filters .filter-button");
  certButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var f = button.dataset.filter;
      certButtons.forEach(function (b) {
        b.classList.toggle("active", b === button);
        b.setAttribute("aria-pressed", String(b === button));
      });
      document.querySelectorAll(".cert-gallery li").forEach(function (li) {
        li.hidden = !(f === "all" || li.dataset.cat === f);
      });
    });
  });
  // 주소의 ?cert= 값으로 처음 보여 줄 인증서를 고른다 (종류: patent 등, 공법: road 등)
  var certItems = document.querySelectorAll(".cert-gallery li");
  var certNotice = document.getElementById("cert-notice");
  var certParam = new URLSearchParams(location.search).get("cert");
  var productNames = { roof: "루프가드", parking: "펜터가드", road: "로드가드", polyurea: "폴리우레아", aireka: "에어레카" };
  if (certParam && certItems.length) {
    var byType = document.querySelector('.cert-filters [data-filter="' + certParam + '"]');
    if (byType) {
      byType.click();
    } else if (productNames[certParam]) {
      var shown = 0;
      certItems.forEach(function (li) {
        li.hidden = li.dataset.product !== certParam;
        if (!li.hidden) { shown += 1; }
      });
      certButtons.forEach(function (b) { b.classList.remove("active"); b.setAttribute("aria-pressed", "false"); });
      document.getElementById("cert-notice-text").textContent = productNames[certParam] + " 관련 인증서 " + shown + "건을 보고 있습니다.";
      certNotice.hidden = false;
    }
  }
  certButtons.forEach(function (b) { b.addEventListener("click", function () { if (certNotice) { certNotice.hidden = true; } }); });
  var showAll = document.getElementById("cert-show-all");
  if (showAll) { showAll.addEventListener("click", function () { document.querySelector('.cert-filters [data-filter="all"]').click(); }); }
  var certDialog = document.getElementById("cert-dialog");
  if (certDialog && typeof certDialog.showModal === "function") {
    var certImg = document.getElementById("cert-dialog-img");
    var certTitle = document.getElementById("cert-dialog-title");
    document.querySelectorAll(".cert-thumb").forEach(function (thumb) {
      thumb.addEventListener("click", function () {
        certImg.src = thumb.dataset.full;
        certImg.alt = thumb.dataset.title;
        certTitle.textContent = thumb.dataset.title;
        certDialog.showModal();
      });
    });
    document.getElementById("cert-dialog-close").addEventListener("click", function () { certDialog.close(); });
    certDialog.addEventListener("click", function (e) { if (e.target === certDialog) { certDialog.close(); } });
  }

  // 5. 문의 양식: 종류에 따라 항목 바꾸기 + 입력 확인 (실제 전송 없음)
  var form = document.getElementById("contact-form");
  if (!form) { return; }
  var result = document.getElementById("form-result");
  var companyLabel = document.getElementById("company-label");

  function applyType() {
    var type = form.elements.type.value;
    var isPartner = type === "partner";
    form.querySelectorAll(".quote-only").forEach(function (el) { el.hidden = isPartner; });
    companyLabel.textContent = isPartner ? "업체명" : (type === "aireka50" ? "단지명" : "회사명 · 단지명");
  }
  form.querySelectorAll('input[name="type"]').forEach(function (r) { r.addEventListener("change", applyType); });
  // 주소의 ?type= 값으로 문의 종류를 미리 고른다 (협약, 에어레카 프로젝트 50)
  var presetType = new URLSearchParams(location.search).get("type");
  if (presetType === "partner" || presetType === "aireka50") {
    form.querySelector('input[name="type"][value="' + presetType + '"]').checked = true;
  }
  applyType();

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var errors = [];
    ["name", "company", "phone", "email", "message"].forEach(function (id) {
      var input = form.elements[id];
      var empty = input.value.trim() === "";
      input.classList.toggle("invalid", empty);
      input.setAttribute("aria-invalid", String(empty));
      if (empty) { errors.push(input.labels[0].textContent.replace("*", "").trim()); }
    });
    var email = form.elements.email;
    if (email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      email.classList.add("invalid");
      email.setAttribute("aria-invalid", "true");
      errors.push("이메일 형식");
    }
    var phone = form.elements.phone;
    if (phone.value.trim() && !/^[0-9-]{9,13}$/.test(phone.value.trim())) {
      phone.classList.add("invalid");
      phone.setAttribute("aria-invalid", "true");
      errors.push("연락처 형식(숫자와 -)");
    }
    if (!form.elements.agree.checked) { errors.push("개인정보 수집 동의"); }

    result.className = "form-result";
    if (errors.length) {
      result.textContent = "다음 항목을 확인해 주세요: " + errors.join(", ");
      result.classList.add("error");
      var firstBad = form.querySelector(".invalid");
      if (firstBad) { firstBad.focus(); }
    } else {
      result.textContent = "입력이 확인되었습니다. 수업용 개편안이라 실제로 전송되지는 않습니다.";
      result.classList.add("success");
      form.reset();
      applyType();
    }
  });
});
