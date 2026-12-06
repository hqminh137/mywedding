const opening = document.getElementById("opening");
const openButton = opening.querySelector(".open-button");
function openInvitation() {
  opening.classList.add("is-open");
  document.body.classList.remove("is-locked");

  const audio = document.getElementById("weddingAudio");
  const musicButton = document.getElementById("musicToggle");

  if (audio && audio.paused) {
    audio
      .play()
      .then(() => {
        musicButton?.classList.add("is-playing");
        if (musicButton) musicButton.title = "Tắt nhạc";
      })
      .catch((error) => {
        console.log("Trình duyệt chưa cho phép tự phát nhạc:", error);
      });
  }

  window.setTimeout(() => opening.setAttribute("aria-hidden", "true"), 900);
}
opening.addEventListener("click", openInvitation);
opening.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    openInvitation();
  }
});
openButton.addEventListener("click", (event) => {
  event.stopPropagation();
  openInvitation();
});

// Ngày cưới: 27/12/2026, 18:00 giờ Việt Nam.
const weddingDate = new Date("2026-12-27T18:00:00+07:00").getTime();
const countdownEls = {
  days: document.getElementById("days"),
  hours: document.getElementById("hours"),
  minutes: document.getElementById("minutes"),
  seconds: document.getElementById("seconds"),
};
const pad = (value) => String(value).padStart(2, "0");
function updateCountdown() {
  let diff = Math.max(0, weddingDate - Date.now());
  const days = Math.floor(diff / 86400000);
  diff %= 86400000;
  const hours = Math.floor(diff / 3600000);
  diff %= 3600000;
  const minutes = Math.floor(diff / 60000);
  diff %= 60000;
  const seconds = Math.floor(diff / 1000);
  countdownEls.days.textContent = pad(days);
  countdownEls.hours.textContent = pad(hours);
  countdownEls.minutes.textContent = pad(minutes);
  countdownEls.seconds.textContent = pad(seconds);
}
updateCountdown();
setInterval(updateCountdown, 1000);

// =====================================
// SỔ LƯU BÚT - GUESTBOOK
// =====================================

// const guestbookForm = document.getElementById("guestbookForm");
const guestNameInput = document.getElementById("guestName");
const guestMessageInput = document.getElementById("guestMessage");
const guestbookStatus = document.getElementById("guestbookStatus");
const guestbookEntries = document.getElementById("guestbookEntries");
// const wishSuggestion = document.getElementById("wishSuggestion");

const GUESTBOOK_KEY = "minh-uyen-guestbook";

// Một số lời chúc gợi ý
// const wishSuggestions = [
//   "Chúc hai bạn trăm năm hạnh phúc, luôn yêu thương và đồng hành cùng nhau!",
//   "Chúc Minh và Uyên có một cuộc sống hôn nhân thật viên mãn, ngập tràn tiếng cười!",
//   "Chúc hai bạn mãi giữ được tình yêu như những ngày đầu và cùng nhau xây dựng tổ ấm hạnh phúc!",
//   "Chúc mừng ngày trọng đại! Mong mọi điều tốt đẹp nhất sẽ đến với hai bạn!",
// ];

let suggestionIndex = 0;

// Đọc danh sách lời chúc
function getGuestbookEntries() {
  try {
    return JSON.parse(localStorage.getItem(GUESTBOOK_KEY) || "[]");
  } catch {
    return [];
  }
}

// Hiển thị danh sách lời chúc
function renderGuestbook() {
  const entries = getGuestbookEntries();

  guestbookEntries.replaceChildren();

  entries
    .slice()
    .reverse()
    .forEach((entry) => {
      const item = document.createElement("div");
      item.className = "guestbook-entry";

      const name = document.createElement("strong");
      name.textContent = entry.name;

      const message = document.createElement("p");
      message.textContent = entry.message;

      item.append(name, message);
      guestbookEntries.appendChild(item);
    });
}

// Gợi ý lời chúc khi bấm nút cây đũa phép
// wishSuggestion.addEventListener("click", () => {
//   guestMessageInput.value = wishSuggestions[suggestionIndex];

//   suggestionIndex = (suggestionIndex + 1) % wishSuggestions.length;

//   guestMessageInput.focus();
// });

// Gửi lời chúc
// guestbookForm.addEventListener("submit", (event) => {
//   event.preventDefault();

//   const name = guestNameInput.value.trim();
//   const message = guestMessageInput.value.trim();

//   if (!name || !message) {
//     guestbookStatus.textContent = "Vui lòng nhập tên và lời chúc.";
//     return;
//   }

//   const entry = {
//     name,
//     message,
//     createdAt: new Date().toISOString(),
//   };

//   try {
//     const entries = getGuestbookEntries();

//     entries.push(entry);

//     localStorage.setItem(GUESTBOOK_KEY, JSON.stringify(entries));

//     guestbookStatus.textContent =
//       "Cảm ơn bạn đã gửi lời chúc đến Minh và Uyên!";

//     guestbookForm.reset();
//     renderGuestbook();
//   } catch {
//     guestbookStatus.textContent = "Không thể lưu lời chúc. Vui lòng thử lại.";
//   }
// });

// Hiển thị lời chúc đã lưu khi mở trang
// renderGuestbook();

// =====================================
// CÁ NHÂN HÓA TÊN NGƯỜI NHẬN
// =====================================

function formatRecipientName(value) {
  return value
    .trim()
    .replace(/\s+/g, " ")
    .toLocaleLowerCase("vi-VN")
    .split(" ")
    .map((word) => word.charAt(0).toLocaleUpperCase("vi-VN") + word.slice(1))
    .join(" ");
}

const params = new URLSearchParams(window.location.search);
const recipient = params.get("to") || "";

const guestGreeting = document.getElementById("guestGreeting");

if (guestGreeting) {
  const recipientName = recipient
    ? formatRecipientName(recipient)
    : "Quý khách";

  guestGreeting.textContent = "";

  const strong = document.createElement("strong");
  const span = document.createElement("span");

  span.className = "recipient-name";
  span.textContent = recipientName;

  strong.appendChild(span);
  guestGreeting.appendChild(strong);
}

// =====================================
// NHẠC NỀN WEBSITE
// =====================================

const musicButton = document.getElementById("musicToggle");
const audio = document.getElementById("weddingAudio");

if (musicButton && audio) {
  audio.volume = 0.6;

  musicButton.addEventListener("click", async () => {
    if (audio.paused) {
      try {
        await audio.play();
        musicButton.classList.add("is-playing");
        musicButton.title = "Tắt nhạc";
      } catch (error) {
        console.error("Không thể phát nhạc:", error);
      }
    } else {
      audio.pause();
      musicButton.classList.remove("is-playing");
      musicButton.title = "Bật nhạc";
    }
  });

  audio.addEventListener("ended", () => {
    musicButton.classList.remove("is-playing");
  });
}

// ===============================
// ALBUM ẢNH CƯỚI - SWIPER
// ===============================

const albumTotal = 8;

const albumSwiper = new Swiper(".wedding-swiper", {
  effect: "coverflow",
  centeredSlides: true,
  slidesPerView: "auto",
  loop: true,

  // Chuyển động chậm và mượt hơn
  speed: 850,

  grabCursor: true,
  watchSlidesProgress: true,

  // Giảm độ dịch chuyển giữa các ảnh
  coverflowEffect: {
    rotate: 0,
    stretch: -25,
    depth: 100,
    modifier: 1,
    slideShadows: false,
  },

  autoplay: false,

  keyboard: {
    enabled: true,
    onlyInViewport: true,
  },

  // Tối ưu cập nhật vị trí slide
  roundLengths: true,
  observer: true,
  observeParents: true,

  on: {
    init: function () {
      updateAlbumCounter(this);
    },

    slideChange: function () {
      updateAlbumCounter(this);
    },
  },
});

// Cập nhật số thứ tự ảnh
function updateAlbumCounter(swiper) {
  const counter = document.getElementById("albumCounter");

  if (!counter) return;

  const current = swiper.realIndex + 1;

  counter.textContent = `${String(current).padStart(2, "0")} / ${String(albumTotal).padStart(2, "0")}`;
}

// Nút ảnh trước
const albumPrev = document.getElementById("albumPrev");

albumPrev.addEventListener("click", () => {
  albumSwiper.slidePrev();
});

// Nút ảnh tiếp theo
const albumNext = document.getElementById("albumNext");

albumNext.addEventListener("click", () => {
  albumSwiper.slideNext();
});
