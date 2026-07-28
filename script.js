const weddingStart = new Date("2026-08-29T19:00:00+01:00");
const weddingEnd = new Date("2026-08-30T00:00:00+01:00");
const title = "زفاف عبدالرحمان وهدى";
const locationText = "Espace Nahawand, 2 شارع 13 أوت، سكرة، أريانة";
const details = "يسرنا أن ندعوكم لمشاركتنا فرحتنا والاحتفال بزفافنا.";

const pad = (value) => String(value).padStart(2, "0");
const utcStamp = (date) => {
  return date.getUTCFullYear() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    "T" +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    "Z";
};

const escapeIcs = (value) => value.replace(/[\\,;]/g, "\\$&").replace(/\n/g, "\\n");
const ics = [
  "BEGIN:VCALENDAR",
  "VERSION:2.0",
  "PRODID:-//Abderrahmane Houda Wedding//Invitation//AR",
  "BEGIN:VEVENT",
  `UID:${Date.now()}@abderrahmane-houda-wedding`,
  `DTSTAMP:${utcStamp(new Date())}`,
  `DTSTART:${utcStamp(weddingStart)}`,
  `DTEND:${utcStamp(weddingEnd)}`,
  `SUMMARY:${escapeIcs(title)}`,
  `DESCRIPTION:${escapeIcs(details)}`,
  `LOCATION:${escapeIcs(locationText)}`,
  "END:VEVENT",
  "END:VCALENDAR"
].join("\r\n");

const calendarBlob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
const calendarUrl = URL.createObjectURL(calendarBlob);

document.getElementById("appleCalendar").href = calendarUrl;
document.getElementById("icsDownload").href = calendarUrl;

const dates = `${utcStamp(weddingStart)}/${utcStamp(weddingEnd)}`;
document.getElementById("googleCalendar").href =
  `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${dates}&details=${encodeURIComponent(details)}&location=${encodeURIComponent(locationText)}`;
document.getElementById("outlookCalendar").href =
  `https://outlook.live.com/calendar/0/deeplink/compose?subject=${encodeURIComponent(title)}&startdt=${encodeURIComponent(weddingStart.toISOString())}&enddt=${encodeURIComponent(weddingEnd.toISOString())}&body=${encodeURIComponent(details)}&location=${encodeURIComponent(locationText)}`;

const root = document.documentElement;
const openButton = document.getElementById("openDoor");
const opening = document.getElementById("opening");
const petalsLayer = document.getElementById("petals");
let musicStarted = false;

function playSoftMusic() {
  if (musicStarted) return;
  musicStarted = true;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = 0.055;
  master.connect(ctx.destination);

  const notes = [261.63, 329.63, 392, 493.88, 392, 329.63];
  notes.forEach((frequency, index) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0, ctx.currentTime + index * 0.72);
    gain.gain.linearRampToValueAtTime(0.28, ctx.currentTime + index * 0.72 + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + index * 0.72 + 1.8);
    osc.connect(gain).connect(master);
    osc.start(ctx.currentTime + index * 0.72);
    osc.stop(ctx.currentTime + index * 0.72 + 1.9);
  });
}

function releasePetals(amount = 34) {
  for (let i = 0; i < amount; i += 1) {
    const petal = document.createElement("span");
    petal.className = "petal";
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.setProperty("--drift", `${Math.random() * 220 - 110}px`);
    petal.style.setProperty("--duration", `${7 + Math.random() * 6}s`);
    petal.style.animationDelay = `${Math.random() * 1.8}s`;
    petalsLayer.appendChild(petal);
    setTimeout(() => petal.remove(), 14000);
  }
}

function openExperience() {
  opening.classList.add("opened");
  openButton.setAttribute("aria-hidden", "true");
  playSoftMusic();
  releasePetals(48);
  setTimeout(() => {
    document.querySelectorAll(".screen")[1].scrollIntoView({ behavior: "smooth" });
  }, 1850);
}

opening.addEventListener("click", openExperience, { once: true });
openButton.addEventListener("click", (event) => {
  event.stopPropagation();
  openExperience();
}, { once: true });

function updateCountdown() {
  const diff = weddingStart - new Date();
  const countdown = document.getElementById("countdown");
  const today = document.getElementById("todayMessage");
  if (diff <= 0) {
    countdown.classList.add("done");
    today.classList.add("show");
    return;
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  document.getElementById("days").textContent = days;
  document.getElementById("hours").textContent = pad(hours);
  document.getElementById("minutes").textContent = pad(minutes);
  document.getElementById("seconds").textContent = pad(seconds);
}

document.querySelectorAll(".screen > :not(img), .program li").forEach((element) => {
  element.classList.add("reveal");
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      if (entry.target.classList.contains("screen")) releasePetals(5);
    }
  });
}, { threshold: 0.35 });

document.querySelectorAll(".reveal, .screen").forEach((element) => observer.observe(element));
updateCountdown();
setInterval(updateCountdown, 1000);

window.addEventListener("beforeunload", () => URL.revokeObjectURL(calendarUrl));
