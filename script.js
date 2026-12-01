/* ====== CẤU HÌNH – CHỈNH Ở ĐÂY ====== */
const CONFIG = {
  partyTime: "2026-12-27T19:00:00+07:00", // giờ khai tiệc (đếm ngược)
  endTime: "2026-12-27T21:30:00+07:00",   // giờ kết thúc (file lịch)
  venue: "Nhà hàng tiệc cưới Bạch Kim",
  address: "579 Âu Cơ, Tân Phú, Hồ Chí Minh",
  defaultGuest: "Quý khách",              // hiện khi link không có tên
  // Dán URL Google Apps Script / Formspree để nhận RSVP. Để trống = chỉ lưu tạm trên máy khách.
  endpoint: ""
};

const $ = (s, el = document) => el.querySelector(s);

/* ====== 1. TÊN KHÁCH MỜI TỪ LINK: /?to=Anh%20Vinh ====== */
const params = new URLSearchParams(location.search);
const guest = (params.get("to") || params.get("ten") || "").trim().slice(0, 60) || CONFIG.defaultGuest;
document.querySelectorAll(".guest").forEach(el => (el.textContent = guest));
if (guest !== CONFIG.defaultGuest) {
  $("#rName").value = guest;
  document.title = "Thiệp mời " + guest + " – Quang Minh & Phương Uyên";
}

/* ====== 2. HIỆN DẦN KHI CUỘN ====== */
const hasIO = "IntersectionObserver" in window;
const items = hasIO ? [...document.querySelectorAll(
  "main section > *:not(.cd):not(.tl):not(.story):not(.fam), .cd > div, .tl .row, .story .st, .fam > div, footer > *"
)] : [];
if (hasIO) {
  document.documentElement.classList.add("js");
  items.forEach(el => {
    el.classList.add("rv");
    const p = el.parentElement;
    if (p.matches(".cd,.fam")) el.style.setProperty("--d", [...p.children].indexOf(el) * 0.12 + "s");
  });
}
function startReveal() {
  if (!hasIO) return;
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  items.forEach(el => io.observe(el));
}

/* ====== 3. MỞ PHONG BÌ + NHẠC ====== */
const audio = $("#audio"), musicBtn = $("#music");
function setMusic(on) {
  if (on) audio.play().then(() => musicBtn.classList.add("play")).catch(() => {});
  else { audio.pause(); musicBtn.classList.remove("play"); }
}
const cover = $("#cover");
function openCover() {
  if (cover.classList.contains("open")) return;
  cover.classList.add("open");
  document.body.classList.remove("locked");
  setMusic(true);
  setTimeout(startReveal, 900);
  setTimeout(() => cover.remove(), 1800);
}
cover.addEventListener("click", openCover);
cover.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") openCover(); });
musicBtn.addEventListener("click", () => setMusic(audio.paused));

/* ====== 4. ĐẾM NGƯỢC ====== */
const target = new Date(CONFIG.partyTime).getTime();
function tick() {
  const s = Math.max(0, Math.floor((target - Date.now()) / 1000));
  $("#d").textContent = Math.floor(s / 86400);
  $("#h").textContent = Math.floor((s % 86400) / 3600);
  $("#m").textContent = Math.floor((s % 3600) / 60);
  $("#s").textContent = s % 60;
}
tick(); setInterval(tick, 1000);

/* ====== 5. BẢN ĐỒ + THÊM VÀO LỊCH ====== */
$("#mapLink").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(CONFIG.venue + ", " + CONFIG.address);
$("#ics").addEventListener("click", () => {
  const f = t => new Date(t).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "BEGIN:VEVENT",
    "DTSTART:" + f(CONFIG.partyTime), "DTEND:" + f(CONFIG.endTime),
    "SUMMARY:Tiệc cưới Quang Minh & Phương Uyên",
    "LOCATION:" + CONFIG.venue + ", " + CONFIG.address, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  a.download = "tiec-cuoi.ics"; a.click();
});

/* ====== 6. MỪNG CƯỚI (accordion) ====== */
$("#acc").addEventListener("click", e => {
  const p = $("#accp"), open = p.hidden;
  p.hidden = !open;
  e.currentTarget.setAttribute("aria-expanded", open);
});

/* ====== 7. GỬI XÁC NHẬN THAM DỰ + LỜI CHÚC ====== */
$("#rSend").addEventListener("click", async () => {
  const msg = $("#rMsg"), name = $("#rName").value.trim();
  if (!name) return (msg.textContent = "Vui lòng nhập họ và tên.");
  const payload = {
    type: "rsvp", name, guest,
    answer: $('input[name="att"]:checked').value,
    text: $("#rText").value.trim(),
    at: new Date().toISOString()
  };
  try {
    if (CONFIG.endpoint) {
      // text/plain tránh preflight CORS khi dùng Google Apps Script
      await fetch(CONFIG.endpoint, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(payload) });
    }
    try {
      const a = JSON.parse(localStorage.getItem("thiep-rsvp") || "[]");
      a.push(payload); localStorage.setItem("thiep-rsvp", JSON.stringify(a));
    } catch (e) {}
    msg.textContent = "Cảm ơn " + name + "! Chúng tôi đã nhận được xác nhận.";
  } catch (e) {
    msg.textContent = "Chưa gửi được, vui lòng thử lại.";
  }
});
