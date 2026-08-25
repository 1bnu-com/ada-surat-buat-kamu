// Customize these names for your letter.
const partnerName = "Nama Pasangan";
const senderName = "Nama Kamu";

const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const envelopeButton = $("#envelopeButton");
const storyContent = $("#storyContent");
const music = $("#backgroundMusic");
const musicToggle = $("#musicToggle");
const musicMute = $("#musicMute");
const heartLayer = $("#heartLayer");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

$$('[data-partner]').forEach((element) => { element.textContent = partnerName; });
$$('[data-sender]').forEach((element) => { element.textContent = senderName; });

// Add or remove local media files here. Keep filenames exactly as they appear in the LOVE folder.
const lovePhotos = [
  "Images/1 (1).jpg",
  "Images/2 (1).jpg",
  "Images/3 (1).jpg",
  "Images/4 (1).jpg",
  "Images/5 (1).jpg"
];
const loveVideos = ["Video/Kita.mp4"];
const loveAudio = [];
const photoCaptions = [
  "Hari ketika semuanya mulai terasa berbeda.",
  "Senyum yang selalu ingin aku lihat.",
  "Momen sederhana yang ternyata sangat berarti.",
  "Tempatnya biasa, tetapi bersamamu menjadi istimewa.",
  "Satu foto, banyak cerita.",
  "Semoga masih ada ribuan foto setelah ini.",
  "Tidak harus sempurna untuk menjadi kenangan yang indah.",
  "Salah satu momen yang selalu ingin aku ulang."
];

function releaseHearts(amount = 12) {
  for (let index = 0; index < amount; index += 1) {
    const heart = document.createElement("span");
    heart.className = "heart-particle";
    heart.textContent = ["♥", "♡", "✦"][index % 3];
    heart.style.left = `${8 + Math.random() * 84}%`;
    heart.style.top = `${55 + Math.random() * 30}%`;
    heart.style.animationDelay = `${Math.random() * 0.35}s`;
    heartLayer.appendChild(heart);
    heart.addEventListener("animationend", () => heart.remove());
  }
}

function releaseConfetti(amount = 48) {
  const colors = ["confetti-red", "confetti-pink", "confetti-gold", "confetti-white"];
  for (let index = 0; index < amount; index += 1) {
    const piece = document.createElement("span");
    piece.className = `confetti-piece ${colors[index % colors.length]}`;
    piece.style.left = `${45 + Math.random() * 10}%`;
    piece.style.top = `${40 + Math.random() * 12}%`;
    piece.style.setProperty("--x", `${(Math.random() - 0.5) * 100}vw`);
    piece.style.setProperty("--y", `${40 + Math.random() * 55}vh`);
    piece.style.animationDelay = `${Math.random() * 0.3}s`;
    heartLayer.appendChild(piece);
    piece.addEventListener("animationend", () => piece.remove());
  }
}

function updateMusicButton() {
  const playing = !music.paused;
  musicToggle.classList.toggle("is-playing", playing);
  musicToggle.setAttribute("aria-pressed", String(playing));
  musicToggle.setAttribute("aria-label", playing ? "Jeda musik latar" : "Putar musik latar");
  $(".music-label").textContent = playing ? "Jeda" : "Musik";
  $(".music-icon").textContent = playing ? "Ⅱ" : "♫";
}

async function playMusic() {
  if (!loveAudio.length) { updateMusicButton(); return; }
  music.volume = 0.4;
  try { await music.play(); } catch (error) { /* The local audio file can be added later. */ }
  updateMusicButton();
}

function pauseMusic() { if (!music.paused) music.pause(); updateMusicButton(); }
envelopeButton.addEventListener("click", () => {
  if (envelopeButton.classList.contains("open")) return;
  envelopeButton.classList.add("open"); $(".envelope-scene").classList.add("open");
  releaseHearts(reducedMotion ? 4 : 18);
  window.setTimeout(() => { storyContent.hidden = false; storyContent.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" }); }, reducedMotion ? 100 : 950);
  playMusic();
});
musicToggle.addEventListener("click", () => music.paused ? playMusic() : pauseMusic());
musicMute.addEventListener("click", () => { music.muted = !music.muted; musicMute.classList.toggle("is-muted", music.muted); musicMute.textContent = music.muted ? "🔇" : "🔊"; musicMute.setAttribute("aria-pressed", String(music.muted)); musicMute.setAttribute("aria-label", music.muted ? "Nyalakan suara musik" : "Bisukan musik"); });
music.addEventListener("play", updateMusicButton); music.addEventListener("pause", updateMusicButton);

$$('.next-button').forEach((button) => button.addEventListener("click", () => $( `#${button.dataset.target}`).scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" })));

const hiddenPolaroids = $("#hiddenPolaroids");
lovePhotos.slice(0, 3).forEach((source, index) => {
  const photo = document.createElement("div");
  photo.className = `hidden-photo hidden-photo-${["one", "two", "three"][index]}`;
  photo.innerHTML = `<img src="${source}" alt=""><span>0${index + 1}</span>`;
  hiddenPolaroids.appendChild(photo);
  $("img", photo).addEventListener("error", () => photo.classList.add("missing"));
});

const galleryTrack = $("#galleryTrack");
lovePhotos.forEach((source, index) => {
  const card = document.createElement("button");
  card.className = `photo-card photo-${["one", "two", "three", "four", "five", "six"][index] || "extra"}`;
  card.type = "button";
  card.dataset.index = index;
  card.dataset.image = source;
  card.dataset.caption = photoCaptions[index % photoCaptions.length];
  card.innerHTML = `<span class="tape"></span><img src="${source}" loading="lazy" alt="${card.dataset.caption}"><span class="photo-fallback">Tambahkan foto favorit kita di sini ❤️</span><b>${card.dataset.caption}</b>`;
  galleryTrack.appendChild(card);
  const image = $("img", card);
  image.addEventListener("error", () => image.classList.add("missing"));
  image.addEventListener("load", () => image.classList.remove("missing"));
});

const photos = $$('.photo-card');
const gallery = $("#galleryTrack");
const dots = $("#galleryDots");
let galleryIndex = 0;
photos.forEach((card, index) => {
  const dot = document.createElement("button"); dot.className = "dot"; dot.type = "button"; dot.setAttribute("aria-label", `Lihat foto ${index + 1}`);
  dot.addEventListener("click", () => goToPhoto(index)); dots.appendChild(dot);
  card.addEventListener("click", () => { releaseHearts(1); openLightbox(index); });
});
function goToPhoto(index) { galleryIndex = (index + photos.length) % photos.length; photos[galleryIndex].scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "nearest", inline: "center" }); $$('.dot', dots).forEach((dot, dotIndex) => dot.classList.toggle("active", dotIndex === galleryIndex)); }
$("#galleryPrev").addEventListener("click", () => goToPhoto(galleryIndex - 1)); $("#galleryNext").addEventListener("click", () => goToPhoto(galleryIndex + 1)); goToPhoto(0);

const lightbox = $("#lightbox"); const lightboxImage = $("#lightboxImage"); const lightboxFallback = $("#lightboxFallback"); const lightboxCaption = $("#lightboxCaption");
function openLightbox(index) { galleryIndex = index; const card = photos[index]; lightboxCaption.textContent = card.dataset.caption; lightboxImage.alt = card.querySelector("img").alt; lightboxImage.classList.remove("missing"); lightboxFallback.classList.remove("visible"); lightboxImage.src = card.dataset.image; lightboxImage.onerror = () => { lightboxImage.classList.add("missing"); lightboxFallback.classList.add("visible"); }; lightbox.hidden = false; }
function closeLightbox() { lightbox.hidden = true; }
$("#lightboxClose").addEventListener("click", closeLightbox); $("#lightboxPrev").addEventListener("click", () => openLightbox((galleryIndex - 1 + photos.length) % photos.length)); $("#lightboxNext").addEventListener("click", () => openLightbox((galleryIndex + 1) % photos.length)); lightbox.addEventListener("click", (event) => { if (event.target === lightbox) closeLightbox(); });

const video = $("#memoryVideo"); const videoFrame = $(".video-frame"); const videoFallback = $("#videoFallback");
if (loveVideos.length) {
  video.src = loveVideos[0];
  if (lovePhotos.length) video.poster = lovePhotos[0];
} else {
  videoFallback.textContent = "Tambahkan video kenangan kita di sini 🎥";
}
video.addEventListener("error", () => videoFallback.classList.remove("hidden")); video.addEventListener("loadeddata", () => videoFallback.classList.add("hidden"));
function startVideo() { pauseMusic(); video.play().catch(() => {}); }
$("#videoPlayOverlay").addEventListener("click", startVideo); $("#playVideo").addEventListener("click", startVideo); video.addEventListener("play", () => { pauseMusic(); videoFrame.classList.add("playing"); }); video.addEventListener("pause", () => { videoFrame.classList.remove("playing"); if (!video.ended) playMusic(); }); video.addEventListener("ended", () => { videoFrame.classList.remove("playing"); playMusic(); });

const filmTrack = $("#filmTrack");
lovePhotos.forEach((source, index) => {
  const image = document.createElement("img");
  image.src = source; image.loading = "lazy"; image.alt = `Potongan kenangan ${index + 1}`;
  image.addEventListener("error", () => image.remove()); filmTrack.appendChild(image);
});
lovePhotos.forEach((source, index) => {
  const image = document.createElement("img");
  image.src = source; image.loading = "lazy"; image.alt = `Potongan kenangan ${index + 1}`;
  image.addEventListener("error", () => image.remove()); filmTrack.appendChild(image);
});

const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) entry.target.classList.add("visible"); }), { threshold: 0.2 });
$$('.timeline article').forEach((item) => observer.observe(item));
const storySections = $$('.story-section'); const progressLabel = $("#progressLabel"); const progressFill = $("#progressFill");
const progressObserver = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) { const index = storySections.indexOf(entry.target) + 1; progressLabel.textContent = `${String(index).padStart(2, "0")} / ${String(storySections.length).padStart(2, "0")}`; progressFill.style.width = `${(index / storySections.length) * 100}%`; } }), { threshold: 0.45 }); storySections.forEach((section) => progressObserver.observe(section));

$$('.flip-card').forEach((card) => card.addEventListener("click", () => { card.classList.toggle("flipped"); releaseHearts(2); }));
const messages = ["Tenang, aku juga sedang memikirkanmu.", "Kalau kangen bisa dikirim, mungkin ponselmu sudah penuh.", "Kamu adalah bagian favorit dari hariku.", "Kalau harus memilih lagi, aku tetap memilih kamu.", "Senyummu adalah notifikasi favoritku.", "Sayangnya, cintaku ke kamu tidak punya tombol skip.", "Jangan senyum sendiri, nanti ketahuan kalau kamu bahagia."];
$("#loveButton").addEventListener("click", () => { const message = $("#randomMessage"); message.textContent = messages[Math.floor(Math.random() * messages.length)]; message.classList.remove("pop"); void message.offsetWidth; message.classList.add("pop"); releaseHearts(8); });

$("#meterButton").addEventListener("click", (event) => { const fill = $("#meterFill"); const value = $("#meterValue"); const status = $("#meterStatus"); event.currentTarget.disabled = true; const stages = [[10, "Mulai dihitung..."], [50, "Kok masih terus naik?"], [100, "Sepertinya alatnya rusak."], [999, "Tidak bisa dihitung! ❤️"]]; let stage = 0; const timer = window.setInterval(() => { const [amount, text] = stages[stage]; value.textContent = `${amount}%`; status.textContent = text; fill.style.width = `${Math.min(amount, 100)}%`; stage += 1; if (stage === stages.length) window.clearInterval(timer); }, reducedMotion ? 30 : 650); });

const noButton = $("#noButton"); function dodgeNoButton() { noButton.style.transform = `translate(${Math.random() * 90 - 45}px,${Math.random() * 60 - 30}px)`; } noButton.addEventListener("mouseenter", dodgeNoButton); noButton.addEventListener("touchstart", (event) => { event.preventDefault(); dodgeNoButton(); }); noButton.addEventListener("keydown", (event) => { if (["Enter", " "].includes(event.key)) { event.preventDefault(); dodgeNoButton(); } });
const yesModal = $("#yesModal"); $("#yesButton").addEventListener("click", () => { yesModal.hidden = false; releaseHearts(28); releaseConfetti(); }); $("#modalClose").addEventListener("click", () => { yesModal.hidden = true; }); $("#hugButton").addEventListener("click", (event) => { event.currentTarget.innerHTML = "Dua hati, satu pelukan <span>♥</span>"; releaseHearts(22); });
document.addEventListener("keydown", (event) => { if (event.key === "Escape") { closeLightbox(); yesModal.hidden = true; } });

$(".cursor-glow"); document.addEventListener("pointermove", (event) => { $(".cursor-glow").style.left = `${event.clientX}px`; $(".cursor-glow").style.top = `${event.clientY}px`; });
