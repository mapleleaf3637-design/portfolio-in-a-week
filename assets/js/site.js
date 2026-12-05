"use strict";
(() => {
  const config = window.PORTFOLIO_CONFIG || {};
  const root = document.body.dataset.root;
  function element(tag, text, style) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (style) node.className = style;
    return node;
  }
  function secureUrl(value) {
    try {
      const url = new URL(value);
      if (url.protocol === "https:" && !url.username && !url.password) return url.href;
    } catch {}
    return "";
  }
  function link(label, url) {
    const anchor = element("a", label);
    anchor.href = url;
    return anchor;
  }
  function restoreProgress(kind, total, unit) {
    const key = "portfolio-in-a-week:v1:" + kind;
    const boxes = document.querySelectorAll("[data-" + kind + "]");
    const counts = document.querySelectorAll("[data-" + kind + "-count]");
    if (!counts.length && !boxes.length) return;
    function read() {
      try {
        const ids = JSON.parse(localStorage.getItem(key));
        if (Array.isArray(ids)) return new Set(ids.filter(i => Number.isInteger(i) && i >= 1 && i <= total));
      } catch {}
      return new Set();
    }
    let state = read();
    let canSave = true;
    function draw() {
      for (const box of boxes) box.checked = state.has(Number(box.dataset[kind]));
      for (const count of counts) {
        count.textContent = (kind === "day" ? "Đã hoàn thành " : "Đã kiểm ") + state.size + "/" + total + " " + unit;
      }
      document.querySelectorAll("[data-" + kind + "-progress]").forEach(bar => bar.value = state.size);
    }
    for (const box of boxes) {
      box.addEventListener("change", () => {
        if (canSave) state = read();
        const id = Number(box.dataset[kind]);
        if (box.checked) state.add(id);
        else state.delete(id);
        try { localStorage.setItem(key, JSON.stringify([...state])); }
        catch { canSave = false; }
        draw();
      });
    }
    window.addEventListener("storage", e => { if (!e.key || e.key === key) { state = read(); draw(); } });
    window.addEventListener("pageshow", () => { if (canSave) state = read(); draw(); });
    draw();
  }
  restoreProgress("day", 7, "ngày");
  restoreProgress("check", 18, "mục");

  for (const button of document.querySelectorAll("[data-copy]")) {
    button.addEventListener("click", async () => {
      const box = document.getElementById(button.dataset.copy);
      const message = button.nextElementSibling;
      try {
        await navigator.clipboard.writeText(box.value);
        message.textContent = "Đã sao chép khung hồ sơ.";
        box.hidden = true;
      } catch {
        message.textContent = "Đã chọn nội dung bên dưới. Hãy dùng lệnh Sao chép trên thiết bị.";
        box.hidden = false; box.focus(); box.select();
      }
    });
  }
  for (const target of document.querySelectorAll("[data-form]")) {
    const form = config.forms?.[target.dataset.form] || {};
    const url = secureUrl(form.url);
    const embed = secureUrl(form.embed);
    if (!url && !embed) continue;
    target.replaceChildren(link("Mở biểu mẫu ↗", url || embed));
    if (embed) {
      const frame = element("iframe");
      frame.title = target.parentElement.querySelector("h3").textContent;
      frame.loading = "lazy"; frame.src = embed;
      target.append(frame);
    }
  }
  const team = document.querySelector("[data-team]");
  const reviews = document.querySelector("[data-reviews]");
  function profile(record, title) {
    const header = element("div", "", "profile-head");
    const photo = secureUrl(record.photo) || (/^assets\/[\w./-]+$/.test(record.photo || "") && !record.photo.includes("..") ? root + record.photo : "");
    if (photo) {
      const img = element("img"); img.src = photo; img.loading = "lazy"; img.alt = "";
      header.append(img);
    }
    const label = element("div");
    label.append(element("h3", title));
    if (record.faculty) label.append(element("small", record.faculty));
    header.append(label);
    return header;
  }
  if (team) {
    for (const member of (config.members || []).filter(m => m.name?.trim())) {
      const card = element("article", "", "panel");
      card.append(profile(member, member.name));
      if (member.role) card.append(element("p", member.role, "topic"));
      if (member.bio) card.append(element("p", member.bio));
      if (member.contribution) card.append(element("p", member.contribution));
      team.append(card);
    }
    if (!team.childElementCount) {
      const card = element("article", "", "panel");
      card.append(element("h3","Nhóm 53 · ULIS"), element("p","Chúng mình thiết kế lộ trình, biên soạn các hồ sơ mẫu và xây dựng website để bạn có thể bắt đầu từ chính bài tập của mình."));
      team.append(card);
    }
  }
  if (reviews) {
    for (const review of config.reviews || []) {
      const sample = review.status === "sample";
      if (!review.text || (sample ? !config.showSampleReviews : review.status !== "approved")) continue;
      const card = element("article", "", "panel");
      card.append(profile(review, sample ? "Cảm nhận minh họa" : review.name || "Người tham gia"), element("p", review.topic, "topic"), element("blockquote", review.text));
      reviews.append(card);
    }
    if (!reviews.childElementCount) reviews.append(element("p","Bạn có thể gửi cảm nhận đầu tiên về trải nghiệm của mình."));
  }
  const contacts = document.querySelector("[data-contacts]");
  if (contacts) {
    const links = [];
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.email || "")) links.push(link(config.email, "mailto:" + config.email));
    if (/^[+\d ()-]{6,24}$/.test(config.phone || "")) links.push(link(config.phone, "tel:" + config.phone.replace(/[ ()-]/g, "")));
    if (secureUrl(config.facebook)) links.push(link("Facebook của nhóm", secureUrl(config.facebook)));
    if (links.length) contacts.replaceChildren(...links);
  }
  if (root === "./") {
    const tabs = [...document.querySelectorAll(".tabs a")];
    const sections = tabs.map(a => document.getElementById(a.hash.slice(1)));
    function highlight() {
      let index = 0;
      for (let i = 1; i < sections.length; i++) {
        if (sections[i].getBoundingClientRect().top <= window.innerHeight * .35) index = i;
      }
      tabs.forEach((a, i) => i === index ? a.setAttribute("aria-current","location") : a.removeAttribute("aria-current"));
    }
    window.addEventListener("scroll", highlight, {passive: true});
    highlight();
  }
})();
