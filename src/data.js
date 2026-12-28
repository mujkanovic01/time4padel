// Date, time, rank and price helpers.
export const rankTierColor = (tier) => `var(--rank-${Math.min(tier, 7)})`;

export const PASSWORD_HINT = "At least 8 characters, with upper and lower case letters and a number.";

// Same rules as the account service, checked before anything is sent.
export function checkNewPassword(password) {
  const ok = password.length >= 8 && /[a-z]/.test(password) && /[A-Z]/.test(password) && /\d/.test(password) && password.trim() === password;
  if (!ok) throw new Error(`Choose a stronger password. ${PASSWORD_HINT}`);
}

// Bookings carry a date (YYYY-MM-DD) and hours in the venues' time, wherever the player is.
const VENUE_CLOCK = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Sarajevo", hourCycle: "h23",
  year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
});

function venueNow() {
  const p = Object.fromEntries(VENUE_CLOCK.formatToParts(new Date()).map(x => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) + Number(p.minute) / 60 };
}

// The next `count` dates, starting today.
export function nextDates(count) {
  const start = new Date(`${venueNow().date}T00:00:00Z`);
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(start);
    d.setUTCDate(d.getUTCDate() + i);
    return d.toISOString().slice(0, 10);
  });
}

export function byTime(a, b) {
  return a.date.localeCompare(b.date) || a.start - b.start;
}

export function hasEnded(booking) {
  const now = venueNow();
  if (booking.date !== now.date) return booking.date < now.date;
  return booking.start + booking.durationMin / 60 <= now.hour;
}

export function dayLabel(date) {
  const [year, month, day] = date.split("-").map(Number);
  const d = new Date(year, month - 1, day);
  const dow = d.toLocaleDateString("en-US", { weekday: "short" });
  const dom = d.getDate();
  const mon = d.toLocaleDateString("en-US", { month: "short" });
  return { dow, dom, mon, full: `${dow}, ${mon} ${dom}`, today: date === venueNow().date };
}

export function hours(h) {
  const H = Math.floor(h);
  const M = Math.round((h - H) * 60);
  return `${String(H).padStart(2, "0")}:${String(M).padStart(2, "0")}`;
}

export function rangeIsFree(slots, startH, durationMin) {
  const endH = startH + durationMin / 60;
  const range = slots.filter(s => s.h >= startH && s.end <= endH);
  return range.length === durationMin / 30 && range.every(s => s.state === "free");
}

export function compareRanks(a, b) {
  return parseFloat(a) - parseFloat(b);
}

export function ranksInRange(ranks, min, max) {
  return ranks.filter(r => compareRanks(r.v, min) >= 0 && compareRanks(r.v, max) <= 0);
}

export function formatPriceKM(n) {
  return `${n} KM`;
}

const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const PHOTO_ACCEPT = PHOTO_TYPES.join(",");

// Returns what a form needs to preview and later upload a chosen photo, or an error to show.
export function readPhoto(file) {
  if (!PHOTO_TYPES.includes(file.type)) return { error: "Please choose a JPG, PNG or WebP image." };
  if (file.size > 5 * 1024 * 1024) return { error: "Please choose a photo under 5 MB." };
  return { photo: URL.createObjectURL(file), photoFile: file };
}
