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
      // Thẻ thành viên: ảnh, họ tên, MSSV
      const name = member.name.trim();
      const card = element("article", "", "team-card");
      const figure = element("figure", "", "team-photo");
      const src = secureUrl(member.photo) || (/^assets\/[\w./-]+$/.test(member.photo || "") && !member.photo.includes("..") ? root + member.photo : "");
      if (src) { const img = element("img"); img.src = src; img.alt = "Ảnh của " + name; img.loading = "lazy"; img.decoding = "async"; figure.append(img); }
      else { figure.classList.add("empty"); figure.append(element("span", name.split(/\s+/).pop().charAt(0).toUpperCase(), "team-initial")); }
      const body = element("div", "", "team-body");
      body.append(element("h3", name));
      if (member.mssv?.trim()) body.append(element("p", "MSSV: " + member.mssv.trim(), "team-id"));
      if (member.role) body.append(element("p", member.role, "team-role"));
      card.append(figure, body);
      team.append(card);
    }
    if (!team.childElementCount) {
      const card = element("article", "", "panel");
      card.append(element("h3","Nhóm 53 · ULIS"), element("p","Chúng mình thiết kế lộ trình, biên soạn các hồ sơ mẫu và xây dựng website để bạn có thể bắt đầu từ chính bài tập của mình."));
      team.append(card);
    }
  }
  if (reviews) {
    // Phản hồi dạng băng chuyền: mỗi lần một thẻ, mũi tên hai bên để chuyển
    const list = (config.reviews || []).filter(r => r.text && (r.status === "sample" ? config.showSampleReviews : r.status === "approved"));
    if (!list.length) {
      reviews.append(element("p", "Bạn có thể gửi cảm nhận đầu tiên về trải nghiệm của mình."));
    } else {
      const pad = n => String(n).padStart(2, "0");
      const stage = element("div", "", "rv-stage");
      const track = element("div", "", "rv-track");
      track.setAttribute("aria-live", "polite");
      const prev = element("button", "", "rv-nav prev"), next = element("button", "", "rv-nav next");
      prev.type = next.type = "button";
      prev.innerHTML = '<span aria-hidden="true">‹</span>'; prev.setAttribute("aria-label", "Phản hồi trước");
      next.innerHTML = '<span aria-hidden="true">›</span>'; next.setAttribute("aria-label", "Phản hồi tiếp theo");
      const count = element("p", "", "rv-count");
      const slides = list.map((review, k) => {
        const sample = review.status === "sample";
        const card = element("article", "", "rv-card");
        card.setAttribute("aria-roledescription", "phản hồi");
        card.setAttribute("aria-label", `${k + 1} / ${list.length}`);
        const text = element("div", "", "rv-text");
        const name = review.name?.trim() || (sample ? "Học viên Portfolio-in-a-Week" : "Người tham gia");
        text.append(element("h3", name));
        if (review.faculty?.trim()) text.append(element("p", review.faculty.trim(), "rv-fac"));
        text.append(element("blockquote", `“${review.text}”`));
        const photo = element("figure", "", "rv-photo");
        const src = secureUrl(review.photo) || (/^assets\/[\w./-]+$/.test(review.photo || "") && !review.photo.includes("..") ? root + review.photo : "");
        if (src) { const img = element("img"); img.src = src; img.alt = "Ảnh của " + name; img.loading = "lazy"; photo.append(img); }
        else { photo.classList.add("empty"); photo.append(element("span", name.trim().split(/\s+/).pop().charAt(0).toUpperCase(), "rv-initial")); }
        card.append(text, photo);
        track.append(card);
        return card;
      });
      let at = 0;
      const show = i => {
        at = (i + slides.length) % slides.length;
        slides.forEach((s, k) => { s.hidden = k !== at; });
        slides[at].classList.remove("rv-in"); void slides[at].offsetWidth; slides[at].classList.add("rv-in");
        count.textContent = `${pad(at + 1)} / ${pad(slides.length)}`;
      };
      prev.addEventListener("click", () => show(at - 1));
      next.addEventListener("click", () => show(at + 1));
      stage.tabIndex = 0;
      stage.setAttribute("role", "region");
      stage.setAttribute("aria-roledescription", "băng chuyền");
      stage.setAttribute("aria-label", "Phản hồi của học viên, dùng phím mũi tên trái phải để chuyển");
      stage.addEventListener("keydown", e => {
        if (e.key === "ArrowLeft") { e.preventDefault(); show(at - 1); }
        if (e.key === "ArrowRight") { e.preventDefault(); show(at + 1); }
      });
      let startX = null;
      track.addEventListener("touchstart", e => { startX = e.touches[0].clientX; }, { passive: true });
      track.addEventListener("touchend", e => {
        if (startX === null) return;
        const dx = e.changedTouches[0].clientX - startX; startX = null;
        if (Math.abs(dx) > 40) show(at + (dx < 0 ? 1 : -1));
      });
      if (slides.length < 2) { prev.hidden = next.hidden = true; }
      stage.append(prev, track, next);
      reviews.append(stage, count);
      show(0);
    }
  }
  const contacts = document.querySelector("[data-contacts]");
  if (contacts) {
    // Mỗi dòng: biểu tượng, nhãn và giá trị (liên kết nếu bấm được)
    const rows = [];
    const row = (icon, label, ...values) => {
      const li = element("li");
      li.append(element("span", icon, "c-ico"));
      const body = element("span", "", "c-body");
      body.append(element("b", label));
      const line = element("span", "", "c-val");
      values.forEach((v, k) => { if (k) line.append(" · "); line.append(v); });
      body.append(line);
      li.append(body);
      rows.push(li);
    };
    const external = (label, url) => { const a = link(label, url); a.target = "_blank"; a.rel = "noopener"; return a; };
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.email || "")) row("✉", "Gửi email cho Nhóm 53", link(config.email, "mailto:" + config.email));
    if (secureUrl(config.facebook)) row("f", "Nhắn qua Facebook", external("Trang Facebook của nhóm ↗", secureUrl(config.facebook)));
    if (/^[+\d ()-]{6,24}$/.test(config.phone || "")) {
      const digits = config.phone.replace(/[ ()-]/g, "");
      const parts = [link(config.phone, "tel:" + digits)];
      if (config.zalo) parts.push(external("Nhắn Zalo ↗", "https://zalo.me/" + digits.replace(/^\+84/, "0")));
      row("☏", config.zalo ? "Gọi cho nhóm / Nhắn Zalo" : "Gọi cho nhóm", ...parts);
    }
    if (config.address?.trim()) row("⌂", "Địa chỉ", config.address.trim());
    if (rows.length) {
      const list = element("ul", "", "contact-list");
      list.append(...rows);
      contacts.replaceChildren(list);
    }
  }
  // Biểu mẫu đăng ký nhận hỗ trợ (trang chủ)
  const signup = document.querySelector("[data-signup]");
  if (signup) {
    const status = signup.querySelector("[role=status]");
    const button = signup.querySelector("button[type=submit]");
    const setup = config.forms?.["dang-ky"] || {};
    const endpoint = secureUrl(setup.endpoint);
    function say(text, kind) { status.textContent = text; status.className = kind || ""; }
    signup.addEventListener("submit", async event => {
      event.preventDefault();
      if (!signup.reportValidity()) return;
      const data = new FormData(signup);
      if (data.get("_gotcha")) return;
      const name = (data.get("ho") + " " + data.get("ten")).trim();
      button.disabled = true;
      try {
        if (endpoint) {
          say("Đang gửi…");
          const response = await fetch(endpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
          if (!response.ok) throw new Error(response.status);
          say("Cảm ơn " + name + "! Nhóm đã nhận đăng ký và sẽ liên hệ qua email của bạn.", "ok");
          signup.reset();
        } else {
          // Chưa có nơi nhận trực tuyến: lưu bản ghi trên trình duyệt và báo đã ghi nhận.
          try {
            const saved = JSON.parse(localStorage.getItem("piw-dang-ky") || "[]");
            saved.push({ ...Object.fromEntries(data), at: new Date().toISOString() });
            localStorage.setItem("piw-dang-ky", JSON.stringify(saved));
          } catch {}
          say("Đã gửi! Cảm ơn " + name + ", đăng ký của bạn đã được ghi nhận. Trong lúc chờ nhóm phản hồi, bạn có thể bắt đầu Ngày 1 ngay.", "ok");
          signup.reset();
        }
      } catch {
        say("Chưa gửi được. Hãy kiểm tra kết nối mạng rồi thử lại.", "err");
      } finally {
        button.disabled = false;
      }
    });
  }

  // Phiếu thực hành theo ngày: tự lưu trên trình duyệt, sao chép hoặc tải về
  const sheet = document.querySelector("[data-sheet]");
  if (sheet) {
    const prefix = "portfolio-in-a-week:v1:" + sheet.dataset.sheet + ":";
    const fields = document.querySelectorAll("[data-save]");
    for (const field of fields) {
      const key = prefix + field.dataset.save;
      try {
        const saved = localStorage.getItem(key);
        if (saved !== null) field.type === "checkbox" ? field.checked = saved === "1" : field.value = saved;
      } catch {}
      field.addEventListener(field.type === "checkbox" || field.tagName === "SELECT" ? "change" : "input", () => {
        try { localStorage.setItem(key, field.type === "checkbox" ? (field.checked ? "1" : "0") : field.value); } catch {}
      });
    }
    const note = sheet.querySelector("[role=status]");
    function sheetText() {
      const lines = [sheet.querySelector("h3").textContent.toUpperCase(), ""];
      for (const label of sheet.querySelectorAll("label")) {
        const input = label.querySelector("input, textarea");
        lines.push(label.firstChild.textContent.trim() + ": " + (input.value.trim() || "__________"));
      }
      return lines.join("\n");
    }
    sheet.querySelector("[data-sheet-copy]")?.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(sheetText()); note.textContent = "Đã sao chép phiếu."; }
      catch { note.textContent = "Không sao chép được, hãy dùng nút Tải phiếu."; }
    });
    sheet.querySelector("[data-sheet-download]")?.addEventListener("click", () => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob(["﻿" + sheetText()], { type: "text/plain;charset=utf-8" }));
      a.download = "phieu-muc-tieu-" + sheet.dataset.sheet + ".txt";
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      note.textContent = "Đã tải phiếu về máy.";
    });
  }

  // Bảng tự chấm điểm 5 tiêu chí (Ngày 3): tính tổng và gợi ý xử lý
  for (const scorer of document.querySelectorAll("[data-scorer]")) {
    const labels = { hi: "Ưu tiên lựa chọn", mid: "Cân nhắc, bổ sung hoặc làm tài liệu hỗ trợ", lo: "Tạm chưa ưu tiên", block: "Chưa được chia sẻ – tìm bản thay thế" };
    const update = () => {
      for (const row of scorer.tBodies[0].rows) {
        const marks = [...row.querySelectorAll("select:not([data-share])")];
        const filled = marks.filter(s => s.value !== "");
        const total = row.querySelector("[data-total]"), status = row.querySelector("[data-status]");
        if (!filled.length) { total.textContent = "–"; status.textContent = ""; row.dataset.level = ""; continue; }
        const sum = filled.reduce((a, s) => a + Number(s.value), 0);
        total.textContent = sum + (filled.length < marks.length ? "*" : "");
        let level = sum >= 8 ? "hi" : sum >= 5 ? "mid" : "lo";
        if (row.querySelector("[data-share]")?.value === "khong") level = "block";
        row.dataset.level = level;
        status.textContent = labels[level];
      }
    };
    scorer.addEventListener("change", update);
    scorer.addEventListener("input", update);
    update();
  }

  // Sao chép bảng thành dạng cột (tab) để dán thẳng vào Google Sheets
  for (const button of document.querySelectorAll("[data-copy-table]")) {
    button.addEventListener("click", async () => {
      const table = document.getElementById(button.dataset.copyTable);
      const note = button.parentElement.querySelector("[role=status]");
      const cell = c => {
        const f = c.querySelector("input, select, textarea, output");
        const v = f ? (f.tagName === "SELECT" ? f.selectedOptions[0]?.textContent : f.value ?? f.textContent) : c.firstChild?.textContent ?? c.textContent;
        return String(v || "").replace(/\s+/g, " ").trim();
      };
      const tsv = [...table.rows].map(r => [...r.cells].map(cell).join("\t")).join("\n");
      try { await navigator.clipboard.writeText(tsv); note.textContent = "Đã sao chép – mở Google Sheets và dán (Ctrl + V)."; }
      catch { note.textContent = "Trình duyệt không cho sao chép tự động."; }
    });
  }

  // Công cụ viết (Ngày 4): đếm từ, nhắc cụm từ chung chung, ghép phiếu thành đoạn, sao chép
  const countWords = text => (text.trim().match(/\S+/g) || []).length;
  for (const box of document.querySelectorAll("[data-wordcount]")) {
    const meter = document.querySelector(`[data-meter-for="${box.id}"]`);
    const min = Number(box.dataset.min), max = Number(box.dataset.max);
    const update = () => {
      const n = countWords(box.value);
      meter.textContent = n ? `${n} từ · gợi ý ${min}–${max} từ` : `Gợi ý ${min}–${max} từ`;
      meter.dataset.state = !n ? "" : n < min ? "short" : n > max ? "long" : "ok";
    };
    box.addEventListener("input", update);
    update();
  }
  const vaguePhrases = ["năng động", "nhiệt huyết", "rất sáng tạo", "sáng tạo", "nhiều kinh nghiệm", "làm việc nhóm xuất sắc", "xuất sắc", "rất thành công", "đóng góp rất lớn", "giao tiếp tốt", "luôn có trách nhiệm", "diễn ra khá tốt", "rất đẹp", "100%"];
  const vagueTargets = new Map();
  for (const box of document.querySelectorAll("[data-vague]")) {
    const group = box.closest("[data-project]");
    const outFor = box.matches("[data-compose-out]") || !group ? box.id : group.querySelector("[data-p]").id.replace(/-[^-]+$/, "");
    const out = document.querySelector(`[data-vague-for="${outFor}"]`);
    if (!out) continue;
    if (!vagueTargets.has(out)) vagueTargets.set(out, []);
    vagueTargets.get(out).push(box);
    box.addEventListener("input", () => checkVague(out));
  }
  function checkVague(out) {
    const text = vagueTargets.get(out).map(b => b.value).join(" ").toLowerCase();
    const found = vaguePhrases.filter(p => text.includes(p) && !vaguePhrases.some(q => q !== p && q.includes(p) && text.includes(q)));
    out.textContent = found.length ? `Có cụm từ chung chung: “${found.join("”, “")}”. Hãy thay bằng hành động, kết quả hoặc minh chứng cụ thể.` : "";
  }
  for (const out of vagueTargets.keys()) checkVague(out);

  for (const sheetBox of document.querySelectorAll("[data-project]")) {
    const get = key => sheetBox.querySelector(`[data-p="${key}"]`).value.trim();
    const title = sheetBox.querySelector("[data-proj-title]");
    const setTitle = () => { title.textContent = get("ten") || "Chưa đặt tên"; };
    sheetBox.querySelector('[data-p="ten"]').addEventListener("input", setTitle);
    setTitle();
    const composeButton = sheetBox.querySelector("[data-compose]");
    const composeNote = element("span");
    composeNote.setAttribute("role", "status");
    composeButton.after(composeNote);
    composeButton.addEventListener("click", () => {
      const sentence = s => s ? s.replace(/\s+/g, " ").replace(/([^.!?…])$/, "$1.") : "";
      const parts = ["boi-canh", "vai-tro", "cong-viec", "ket-qua", "bai-hoc"].map(k => sentence(get(k))).filter(Boolean);
      const lines = [];
      if (get("ten")) lines.push(get("ten"));
      if (parts.length) lines.push(parts.join(" "));
      if (get("nang-luc")) lines.push("Năng lực thể hiện: " + sentence(get("nang-luc")));
      if (get("link")) lines.push("Minh chứng: " + get("link"));
      if (!lines.length) { composeNote.textContent = "Hãy điền ít nhất một ô phía trên rồi bấm lại."; return; }
      composeNote.textContent = "";
      const out = sheetBox.querySelector("[data-compose-out]");
      if (out.value.trim() && !confirm("Thay bản mô tả hiện có bằng bản ghép mới?")) return;
      out.value = lines.join("\n\n");
      out.dispatchEvent(new Event("input", { bubbles: true }));
      out.focus();
    });
  }

  // Sao chép cả phiếu (nhãn: nội dung) để dán vào Google Docs
  for (const button of document.querySelectorAll("[data-copy-form]")) {
    button.addEventListener("click", async () => {
      const form = document.getElementById(button.dataset.copyForm);
      const note = button.parentElement.querySelector("[role=status]");
      const title = form.querySelector(".template-title")?.textContent.trim().toUpperCase();
      const lines = title ? [title, ""] : [];
      for (const label of form.querySelectorAll("label")) {
        const field = label.querySelector("input, select, textarea");
        const value = field.tagName === "SELECT" ? (field.value ? field.selectedOptions[0].textContent : "") : field.value.trim();
        lines.push(label.firstChild.textContent.trim() + ": " + (value || "…"));
      }
      try { await navigator.clipboard.writeText(lines.join("\n")); note.textContent = "Đã sao chép phiếu."; }
      catch { note.textContent = "Trình duyệt không cho sao chép tự động."; }
    });
  }

  for (const button of document.querySelectorAll("[data-copy-text]")) {
    button.addEventListener("click", async () => {
      const source = document.getElementById(button.dataset.copyText);
      const note = button.parentElement.querySelector("[role=status]");
      if (!source.value.trim()) { note.textContent = "Chưa có nội dung để sao chép."; return; }
      try { await navigator.clipboard.writeText(source.value.trim()); note.textContent = "Đã sao chép – dán vào Google Docs của bạn."; }
      catch { note.textContent = "Trình duyệt không cho sao chép tự động, hãy chọn và sao chép thủ công."; }
    });
  }

  // Bảng theo dõi thẻ dự án: đếm số thành phần đã hoàn thiện trên mỗi dòng
  for (const row of document.querySelectorAll("[data-track]")) {
    const boxes = row.querySelectorAll("input[type=checkbox]");
    const out = row.querySelector("[data-track-out]");
    const update = () => {
      const done = [...boxes].filter(b => b.checked).length;
      out.textContent = done === boxes.length ? "✓ Đủ" : done + "/" + boxes.length;
      out.classList.toggle("done", done === boxes.length);
    };
    for (const b of boxes) b.addEventListener("change", update);
    update();
  }

  // Ngày 7: tên tệp chuyên nghiệp (bỏ dấu, bỏ khoảng trắng, viết hoa chữ đầu)
  const fileWord = text => (text || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D")
    .split(/[^A-Za-z0-9]+/).filter(Boolean).map(w => w[0].toUpperCase() + w.slice(1)).join("");
  const fileName = (name, kind, role) => (fileWord(name) || "HoTen") + "_" + (kind || "CV") + "_" + (fileWord(role) || "ViTriUngTuyen") + ".pdf";
  for (const box of document.querySelectorAll("[data-filename]")) {
    const get = k => box.querySelector(`[data-fn="${k}"]`).value;
    const out = box.querySelector("[data-fn-out]");
    const update = () => { out.textContent = fileName(get("ten"), get("loai"), get("vitri")); };
    box.addEventListener("input", update);
    box.addEventListener("change", update);
    update();
  }

  // Ngày 7: checklist trước khi gửi email
  for (const box of document.querySelectorAll("[data-send-check]")) {
    const boxes = box.querySelectorAll("input[type=checkbox]");
    const out = box.querySelector("[data-send-out]");
    const update = () => {
      const done = [...boxes].filter(b => b.checked).length;
      const ready = done === boxes.length;
      out.textContent = ready ? "✓ Đã kiểm tra đủ " + done + " mục – sẵn sàng nhấn Gửi." : "Đã kiểm tra " + done + "/" + boxes.length + " mục.";
      out.classList.toggle("ready", ready);
    };
    for (const b of boxes) b.addEventListener("change", update);
    box.querySelector("[data-send-reset]")?.addEventListener("click", () => {
      for (const b of boxes) { b.checked = false; b.dispatchEvent(new Event("change")); }
    });
    update();
  }

  // Ngày 7: tạo bản nháp email ứng tuyển từ các ô thông tin
  for (const box of document.querySelectorAll("[data-email-builder]")) {
    const get = k => (box.querySelector(`[data-em="${k}"]`)?.value || "").trim();
    const out = box.querySelector("#email-nhap");
    box.querySelector("[data-email-make]").addEventListener("click", () => {
      const ten = get("ten") || "[Họ và tên]";
      const vitri = get("vitri") || "[Vị trí ứng tuyển]";
      const donvi = get("donvi") || "[Tên đơn vị]";
      const link = (document.getElementById("link-portfolio")?.value || "").trim() || "[Đường dẫn Portfolio]";
      const greet = get("nguoinhan") ? `Kính gửi Anh/Chị ${get("nguoinhan")},` : `Kính gửi Bộ phận Tuyển dụng ${donvi},`;
      const lines = [
        `Tiêu đề: Ứng tuyển vị trí ${vitri} – ${ten}`, "",
        greet, "",
        `Em là ${ten}, hiện đang là sinh viên ngành ${get("nganh") || "[Ngành học]"} tại ${get("truong") || "[Tên trường]"}.`,
        `Em được biết ${donvi} đang tuyển dụng vị trí ${vitri} và mong muốn được ứng tuyển vào vị trí này.`, "",
        `Trong quá trình học tập, em đã có cơ hội thực hành ${get("nangluc") || "[năng lực hoặc sản phẩm liên quan]"}. Em hy vọng có thể tiếp tục phát triển những kỹ năng này trong môi trường làm việc thực tế.`, "",
        "Bên cạnh CV đính kèm, em xin gửi Digital Portfolio để Anh/Chị có thể tham khảo những sản phẩm và dự án tiêu biểu của em:",
        `Portfolio: ${link}`, "",
        "Em rất mong có cơ hội trao đổi thêm về khả năng phù hợp của mình với vị trí tuyển dụng.",
        "Em xin chân thành cảm ơn Anh/Chị đã dành thời gian xem xét hồ sơ.", "",
        "Trân trọng,", ten, get("email") || "[Email liên hệ]"
      ];
      if (get("sdt")) lines.push(get("sdt"));
      lines.push("", "Tệp đính kèm: " + fileName(get("ten"), "CV", get("vitri")));
      const text = lines.join("\n");
      if (out.value.trim() && out.value !== text && !confirm("Thay bản nháp hiện tại bằng bản mới?")) return;
      out.value = text;
      out.dispatchEvent(new Event("input"));
    });
  }

  // Blog: lượt thích và bình luận (lưu trên trình duyệt), lọc chủ đề
  const blogKey = (slug, what) => "portfolio-in-a-week:v1:blog:" + slug + ":" + what;
  const blogRead = (slug, what, fallback) => {
    try { const v = localStorage.getItem(blogKey(slug, what)); return v === null ? fallback : JSON.parse(v); } catch { return fallback; }
  };
  const blogWrite = (slug, what, value) => { try { localStorage.setItem(blogKey(slug, what), JSON.stringify(value)); } catch {} };
  const blogComments = slug => { const list = blogRead(slug, "comments", []); return Array.isArray(list) ? list : []; };

  for (const stats of document.querySelectorAll("[data-post-stats]")) {
    const slug = stats.dataset.postStats;
    stats.querySelector('[data-n="like"]').textContent = blogRead(slug, "like", false) ? 1 : 0;
    stats.querySelector('[data-n="comments"]').textContent = blogComments(slug).length;
  }

  const filterBox = document.querySelector(".blog-filter");
  if (filterBox) {
    const cards = document.querySelectorAll("[data-post-grid] .post-card");
    for (const button of filterBox.querySelectorAll("[data-filter]")) {
      button.setAttribute("aria-pressed", button.classList.contains("is-on"));
      button.addEventListener("click", () => {
        for (const b of filterBox.querySelectorAll("[data-filter]")) { b.classList.toggle("is-on", b === button); b.setAttribute("aria-pressed", b === button); }
        const cat = button.dataset.filter;
        for (const card of cards) {
          card.hidden = !!cat && card.dataset.cat !== cat;
          card.classList.toggle("featured", !cat && card === cards[0]);
        }
      });
    }
  }

  const post = document.querySelector("[data-post]");
  if (post) {
    const slug = post.dataset.post;
    const likeButton = post.querySelector("[data-like]");
    const note = post.querySelector(".act-note");
    const drawLike = () => {
      const liked = !!blogRead(slug, "like", false);
      likeButton.setAttribute("aria-pressed", liked);
      likeButton.querySelector(".heart").textContent = liked ? "♥" : "♡";
      likeButton.querySelector("[data-like-count]").textContent = liked ? 1 : 0;
    };
    likeButton.addEventListener("click", () => { blogWrite(slug, "like", !blogRead(slug, "like", false)); drawLike(); });
    drawLike();

    post.querySelector("[data-share]")?.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(location.href.split("#")[0]); note.textContent = "Đã sao chép liên kết bài viết."; }
      catch { note.textContent = "Không sao chép được, hãy sao chép địa chỉ trên thanh trình duyệt."; }
    });

    const list = post.querySelector("[data-comment-list]");
    const empty = post.querySelector("[data-comment-empty]");
    const form = post.querySelector("[data-comment-form]");
    const initials = name => (name.trim().split(/\s+/).pop() || "?").charAt(0).toUpperCase();
    const drawComments = () => {
      const items = blogComments(slug);
      list.replaceChildren();
      items.forEach((c, index) => {
        const li = element("li");
        const avatar = element("span", initials(c.name || "Ẩn danh"), "post-avatar");
        avatar.setAttribute("aria-hidden", "true");
        const bubble = element("div", "", "bubble");
        const who = element("div", "", "who");
        who.append(element("b", c.name || "Ẩn danh"), element("small", new Date(c.time).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" })));
        const del = element("button", "Xóa", "del");
        del.type = "button";
        del.addEventListener("click", () => {
          if (!confirm("Xóa bình luận này?")) return;
          const next = blogComments(slug); next.splice(index, 1); blogWrite(slug, "comments", next); drawComments();
        });
        who.append(del);
        bubble.append(who, element("p", c.text));
        li.append(avatar, bubble);
        list.append(li);
      });
      empty.hidden = items.length > 0;
      for (const count of post.querySelectorAll("[data-comment-count]")) count.textContent = items.length;
    };
    form.addEventListener("submit", event => {
      event.preventDefault();
      const text = form.elements.text.value.trim();
      if (!text) { form.elements.text.value = ""; form.reportValidity(); return; }
      const name = form.elements.name.value.trim().slice(0, 40);
      const items = blogComments(slug);
      items.push({ name, text: text.slice(0, 600), time: Date.now() });
      blogWrite(slug, "comments", items);
      try { localStorage.setItem("portfolio-in-a-week:v1:blog:name", name); } catch {}
      form.elements.text.value = "";
      drawComments();
    });
    try { form.elements.name.value = localStorage.getItem("portfolio-in-a-week:v1:blog:name") || ""; } catch {}
    drawComments();
  }

  // Trang Phản hồi: viết cảm nhận hoặc góp ý (lưu trên trình duyệt)
  const reviewForm = document.querySelector("[data-review-form]");
  if (reviewForm) {
    const { name, kind, text } = reviewForm.elements;
    const note = reviewForm.querySelector("[role=status]");
    const pick = () => {
      if (location.hash === "#gop-y") kind.value = "gop-y";
      if (location.hash === "#viet-review") kind.value = "cam-nhan";
    };
    addEventListener("hashchange", pick);
    pick();
    reviewForm.addEventListener("submit", event => {
      event.preventDefault();
      if (!text.value.trim()) { text.value = ""; reviewForm.reportValidity(); return; }
      try {
        const saved = JSON.parse(localStorage.getItem("piw-phan-hoi") || "[]");
        saved.push({ name: name.value.trim(), kind: kind.value, text: text.value.trim(), at: new Date().toISOString() });
        localStorage.setItem("piw-phan-hoi", JSON.stringify(saved));
      } catch {}
      note.textContent = "Cảm ơn " + (name.value.trim() || "bạn") + "! Phản hồi của bạn đã được ghi nhận.";
      text.value = "";
    });
  }

  // Trang từng ngày và trang Tài nguyên: nút lên đầu trang / xuống cuối trang
  if (document.querySelector(".road-foot") || document.body.hasAttribute("data-jump")) {
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const jump = document.createElement("div");
    jump.className = "page-jump";
    jump.setAttribute("role", "group");
    jump.setAttribute("aria-label", "Di chuyển nhanh trong trang");
    const make = (cls, label, icon, target) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = cls; b.title = label;
      b.setAttribute("aria-label", label);
      b.innerHTML = `<span aria-hidden="true">${icon}</span>`;
      b.addEventListener("click", () => {
        document.documentElement.style.scrollBehavior = "auto";
        scrollTo({ top: target(), behavior: calm.matches ? "auto" : "smooth" });
      });
      return b;
    };
    const up = make("jump-up", "Lên đầu trang", "↑", () => 0);
    const down = make("jump-down", "Xuống cuối trang", "↓", () => document.documentElement.scrollHeight);
    jump.append(up, down);
    document.body.append(jump);
    const update = () => {
      const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
      up.classList.toggle("off", y < 300);
      down.classList.toggle("off", y > max - 300);
      jump.classList.toggle("show", max > 600);
    };
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    update();
  }

  // Bấm vào ảnh minh họa để phóng to
  for (const img of document.querySelectorAll(".shot img")) {
    img.tabIndex = 0;
    img.setAttribute("role", "button");
    const open = () => {
      const box = element("div", "", "lightbox");
      box.setAttribute("role", "dialog");
      box.setAttribute("aria-modal", "true");
      const big = element("img"); big.src = img.src; big.alt = img.alt;
      const close = element("button", "Đóng ✕");
      close.type = "button";
      const caption = img.closest("figure")?.querySelector("figcaption")?.textContent || "";
      const wrap = element("div"); wrap.append(big, element("p", caption));
      box.append(close, wrap);
      const done = () => { box.remove(); document.removeEventListener("keydown", onKey); img.focus(); };
      const onKey = e => { if (e.key === "Escape") done(); };
      box.addEventListener("click", done);
      document.addEventListener("keydown", onKey);
      document.body.append(box);
      close.focus();
    };
    img.addEventListener("click", open);
    img.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  }

  // Mục lục bài học: tô đậm phần đang đọc
  const tocLinks = [...document.querySelectorAll(".day-toc a[href^='#']")];
  if (tocLinks.length && "IntersectionObserver" in window) {
    const spy = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        tocLinks.forEach(a => a.classList.toggle("active", a.hash === "#" + entry.target.id));
      }
    }, { rootMargin: "-30% 0px -60% 0px" });
    tocLinks.forEach(a => { const s = document.getElementById(a.hash.slice(1)); if (s) spy.observe(s); });
  }

  // Khung xem PDF: vẽ từng trang bằng PDF.js, hiện dần khi cuộn trong khung
  const PDFJS = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/";
  function loadPdfJs() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = PDFJS + "pdf.min.js";
      s.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + "pdf.worker.min.js"; resolve(window.pdfjsLib); };
      s.onerror = reject;
      document.head.append(s);
    });
  }
  for (const box of document.querySelectorAll("[data-pdf]")) {
    const scroller = box.querySelector(".pdf-scroll");
    const pageLabel = box.querySelector("[data-pdf-page]");
    const bar = box.querySelector("[data-pdf-progress]");
    const hint = box.querySelector(".pdf-hint");
    const url = box.dataset.pdf;
    const fallback = () => {
      const frame = document.createElement("iframe");
      frame.src = url; frame.title = "Hồ sơ minh họa (PDF)"; frame.className = "shown";
      scroller.replaceChildren(frame);
      pageLabel.textContent = "";
    };
    const pageWatcher = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) entry.target.classList.add("shown");
    }, { root: scroller, threshold: 0.06 }) : null;
    let pages = [], total = 0;
    function track() {
      const max = scroller.scrollHeight - scroller.clientHeight;
      const ratio = max > 0 ? scroller.scrollTop / max : 1;
      bar.style.width = (ratio * 100).toFixed(1) + "%";
      if (scroller.scrollTop > 40) hint?.classList.add("gone");
      if (pages.length) {
        const mid = scroller.scrollTop + scroller.clientHeight / 2;
        let current = 1;
        pages.forEach((c, i) => { if (c.offsetTop <= mid) current = i + 1; });
        pageLabel.textContent = "Trang " + current + " / " + (total || pages.length);
      }
    }
    scroller.addEventListener("scroll", track, { passive: true });
    const start = async () => {
      try {
        const lib = await loadPdfJs();
        const pdf = await lib.getDocument(url).promise;
        scroller.replaceChildren();
        total = pdf.numPages;
        const width = Math.max(scroller.clientWidth - 40, 320);
        // Trang nằm trong khung đang hiện thì hiện luôn, phần còn lại hiện dần khi cuộn tới
        const revealVisible = () => pages.forEach(c => { if (c.offsetTop < scroller.scrollTop + scroller.clientHeight) c.classList.add("shown"); });
        scroller.addEventListener("scroll", revealVisible, { passive: true });
        for (let n = 1; n <= pdf.numPages; n++) {
          const page = await pdf.getPage(n);
          const base = page.getViewport({ scale: 1 });
          const scale = Math.min(width / base.width, 1.6) * Math.min(window.devicePixelRatio || 1, 2);
          const viewport = page.getViewport({ scale });
          const canvas = document.createElement("canvas");
          canvas.width = viewport.width; canvas.height = viewport.height;
          canvas.setAttribute("role", "img");
          canvas.setAttribute("aria-label", "Trang " + n + " của hồ sơ minh họa");
          scroller.append(canvas);
          pages.push(canvas);
          if (pageWatcher) pageWatcher.observe(canvas); else canvas.classList.add("shown");
          revealVisible();
          pageLabel.textContent = "Trang 1 / " + pdf.numPages;
          await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
        }
        track();
      } catch { fallback(); }
    };
    start();
  }

  // Hiệu ứng hiện dần khi cuộn tới
  const targets = document.querySelectorAll(
    "main .section > h2, main .section > h1, main .section > h3, main .section > .intro, main .section > .eyebrow, .hero > *, .split > *, .stats li, .panel, .careers a, .daylist li, .signup > *, .signup-form > *, .article > *, footer .foot > *, details, .day-hero > *, .day-intro p, .day-sec > h2, .step, .pdf-box, .sheet-form, .done-card, .next-day, .shot-row > *, .task, .crit, .pick, .tip-item, .rewrite, .tool-card, .option, .site-mock"
  );
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const groups = new Map();
    targets.forEach(node => {
      const parent = node.parentElement;
      const index = groups.get(parent) || 0;
      groups.set(parent, index + 1);
      node.classList.add("reveal");
      node.style.setProperty("--d", Math.min(index, 6) * 0.08 + "s");
    });
    const watcher = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) { entry.target.classList.add("in"); watcher.unobserve(entry.target); }
      }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    targets.forEach(node => watcher.observe(node));
    // Dự phòng khi trình duyệt không báo giao cắt: tự kiểm tra vị trí khi cuộn
    const sweep = () => targets.forEach(node => {
      if (!node.classList.contains("in") && node.getBoundingClientRect().top < innerHeight * 0.95) node.classList.add("in");
    });
    addEventListener("scroll", sweep, { passive: true });
    addEventListener("resize", sweep);
    setTimeout(sweep, 400);
  }
})();
