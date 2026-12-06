(() => {
  "use strict";
  const config = window.OFFBEAT || {};
  const $ = (id) => document.getElementById(id);
  const make = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  // Always use Korean calendar dates, even for visitors overseas.
  function koreaToday() {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit",
    }).formatToParts(new Date());
    const get = (key) => parts.find((p) => p.type === key).value;
    return `${get("year")}-${get("month")}-${get("day")}`;
  }

  function validDate(value) {
    if (typeof value !== "string" || !/^\d{4}-(0[1-9]|1[0-2])(?:-(0[1-9]|[12]\d|3[01]))?$/.test(value)) return false;
    const [y, m, d] = value.split("-").map(Number);
    return !d || d <= new Date(Date.UTC(y, m, 0)).getUTCDate();
  }

  const today = koreaToday();
  const isUpcoming = (show) => show.date >= today.slice(0, show.date.length);
  const shows = (Array.isArray(config.shows) ? config.shows : [])
    .filter((show) => show && validDate(show.date) && typeof show.title === "string" && show.title.trim())
    .sort((a, b) => b.date.localeCompare(a.date));
  const dateLabel = (date) => date.replaceAll("-", ".");
  const days = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

  // Each show has its own booking URL and optional setlist image.
  function bookingHref(value) {
    if (typeof value !== "string" || !value.trim()) return "";
    try {
      const url = new URL(value.trim());
      return ["https:", "http:"].includes(url.protocol) ? url.href : "";
    } catch (_) { return ""; }
  }

  function imageHref(value) {
    if (typeof value !== "string" || !value.trim() || value.trim().startsWith("#")) return "";
    try {
      const url = new URL(value.trim(), document.baseURI);
      if (["https:", "http:"].includes(url.protocol)) return url.href;
      // Relative paths also work when index.html is opened locally.
      if (location.protocol === "file:" && url.protocol === "file:" && !/^[a-z][a-z0-9+.-]*:/i.test(value.trim())) return url.href;
    } catch (_) { /* invalid path */ }
    return "";
  }

  function configureBooking(link, href) {
    if (href) {
      link.href = href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.removeAttribute("aria-disabled");
      link.removeAttribute("tabindex");
      link.removeAttribute("title");
    } else {
      link.removeAttribute("href");
      link.setAttribute("aria-disabled", "true");
      link.tabIndex = -1;
      link.title = "관람신청 링크 준비 중";
    }
  }

  function setlistControl(show, onMissing) {
    const button = make("button", "button outline setlist-button");
    button.type = "button";
    const href = imageHref(show.setlistImage);
    const label = make("span", "setlist-button-label", "셋리스트 보기");
    button.append(label, make("span", "setlist-arrow", "↗"));
    button.lastChild.setAttribute("aria-hidden", "true");
    button.disabled = true;
    if (!href) return button;
    const thumbnail = make("img", "setlist-thumb");
    thumbnail.alt = "";
    thumbnail.decoding = "async";
    thumbnail.addEventListener("load", () => { button.disabled = false; }, { once: true });
    thumbnail.addEventListener("error", () => {
      thumbnail.remove();
      button.disabled = true;
      onMissing();
    }, { once: true });
    button.prepend(thumbnail);
    thumbnail.src = href;
    button.addEventListener("click", () => {
      const dialog = $("setlist-dialog");
      if (!dialog || typeof dialog.showModal !== "function") {
        window.open(href, "_blank", "noopener,noreferrer");
        return;
      }
      $("setlist-title").textContent = show.title + " / 셋리스트";
      $("setlist-full").src = href;
      $("setlist-full").alt = show.title + " 셋리스트 이미지";
      $("setlist-original").href = href;
      dialog.showModal();
    });
    return button;
  }

  function renderNext() {
    const next = shows.filter(isUpcoming).sort((a, b) => a.date.localeCompare(b.date))[0];
    const area = $("next-show");
    const heroBooking = $("hero-booking");
    heroBooking.hidden = !next;
    if (!next) { area.hidden = true; return; }
    const booking = bookingHref(next.bookingUrl);
    configureBooking(heroBooking, booking);
    const [year, month, day] = next.date.split("-");
    const left = make("div", "next-when");
    const label = make("p", "next-label");
    label.append(make("span", "signal"), document.createTextNode("NEXT LIVE"));
    label.firstChild.setAttribute("aria-hidden", "true");
    left.append(label, make("p", "next-date", day ? `${month}.${day}` : month));
    const weekday = day ? ` / ${days[new Date(`${next.date}T00:00:00Z`).getUTCDay()]}` : " / 예정";
    left.append(make("p", "next-year", `${year}${weekday}`));
    const detail = make("div", "next-details");
    detail.append(make("p", "next-type", next.type || "공연"), make("h3", "next-title", next.title));
    detail.append(make("p", "next-meta", [next.time ? `${next.time} (KST)` : null, next.info || null].filter(Boolean).join(" · ") || "공연 예정 · 세부 안내는 추후 공개됩니다."));
    const actions = make("div", "next-actions");
    const buttons = make("div", "next-buttons");
    const link = make("a", "button primary booking-button", "관람신청 ↗");
    configureBooking(link, booking);
    let hasImage = Boolean(imageHref(next.setlistImage));
    const note = make("p", "next-action-note");
    function refreshNote() {
      const pending = [!booking ? "관람신청 링크" : "", !hasImage ? "셋리스트 이미지" : ""].filter(Boolean);
      note.textContent = pending.length ? pending.join(" · ") + " 준비 중" : "";
      note.hidden = !pending.length;
    }
    const setlist = setlistControl(next, () => { hasImage = false; refreshNote(); });
    buttons.append(link, setlist);
    actions.append(buttons, note);
    refreshNote();
    area.replaceChildren(left, detail, actions);
    area.hidden = false;
  }

  function showRow(show) {
    const row = make("article", "show-row");
    const date = make("time", "show-date", dateLabel(show.date));
    date.dateTime = show.date;
    const title = make("div", "show-main");
    title.append(make("h3", "", show.title));
    if (show.info || show.time) title.append(make("p", "show-info", [show.time, show.info].filter(Boolean).join(" · ")));
    const upcoming = isUpcoming(show);
    row.append(date, title, make("span", "show-type", show.type || "공연"), make("span", `show-status${upcoming ? " upcoming" : ""}`, upcoming ? "예정" : "완료"));
    return row;
  }

  function renderList(filter) {
    const list = $("show-list");
    const filtered = shows.filter((show) => filter === "all" || (filter === "upcoming" ? isUpcoming(show) : !isUpcoming(show)));
    list.replaceChildren(...filtered.map(showRow));
    if (!filtered.length) list.append(make("p", "empty", filter === "upcoming" ? "새로운 공연 소식을 준비 중입니다." : "등록된 공연이 없습니다."));
  }

  function setupFilters() {
    const filters = [["all", "전체"], ["upcoming", "예정 공연"], ["past", "지난 공연"]];
    const buttons = filters.map(([key, label]) => {
      const button = make("button", "", label);
      button.type = "button";
      button.setAttribute("aria-pressed", String(key === "all"));
      button.addEventListener("click", () => {
        buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
        renderList(key);
      });
      return button;
    });
    $("filters").replaceChildren(...buttons);
  }

  function fallbackCopy(text) {
    const el = document.createElement("textarea");
    el.value = text;
    el.setAttribute("readonly", "");
    el.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none";
    document.body.append(el);
    el.focus();
    el.select();
    let success = false;
    try { success = document.execCommand("copy"); } catch (_) { /* may be unavailable */ }
    el.remove();
    $("copy-phone").focus();
    return success;
  }

  function setupContact() {
    const phone = String(config.phone || $("phone-link").textContent).trim();
    const tel = `tel:${phone.replace(/[^\d+]/g, "")}`;
    $("phone-link").textContent = phone;
    $("phone-link").href = tel;
    $("call-link").href = tel;
    $("copy-phone").addEventListener("click", async () => {
      let copied = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(phone);
          copied = true;
        }
      } catch (_) { /* try legacy copy for local preview */ }
      if (!copied) copied = fallbackCopy(phone);
      $("copy-status").textContent = copied ? "연락처를 복사했습니다." : "복사할 수 없습니다. 위 번호를 직접 선택해 주세요.";
    });
  }

  $("show-count").textContent = String(shows.length).padStart(2, "0");
  $("copyright-year").textContent = today.slice(0, 4);
  const dialog = $("setlist-dialog");
  $("setlist-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  renderNext();
  setupFilters();
  renderList("all");
  setupContact();
})();
