export const RANKS = [
  { v: "1.0", name: "Absolute Beginner", desc: "Just starting out. Know the basic rules but struggle to hit the ball consistently over the net.", tier: 1 },
  { v: "1.5", name: "Beginner", desc: "Maintain a very slow rally from the baseline but no control over direction. Rarely use the walls.", tier: 1 },
  { v: "2.0", name: "Advanced Beginner", desc: "Consistent serve, occasional net play, feel stuck when the ball hits the glass.", tier: 2 },
  { v: "2.5", name: "Improving Beginner", desc: "Starting to use the back glass. Basic volleys, no power or depth yet.", tier: 2 },
  { v: "3.0", name: "Lower Intermediate", desc: "Sustain medium-paced rally. Understand net vs. baseline. Learning the Bandeja.", tier: 3 },
  { v: "3.5", name: "Intermediate", desc: "Comfortable with glass walls for defense. Deeper volleys, direct shots to feet.", tier: 3 },
  { v: "4.0", name: "High Intermediate", desc: "Reliable Vibora. Finish points with power. Few unforced errors on easy balls.", tier: 4 },
  { v: "4.5", name: "Performance Intermediate", desc: "Vary pace (lobs, chiquitas). Defend off side glass. High physical stamina.", tier: 4 },
  { v: "5.0", name: "Advanced", desc: "Total technical control. Bajada with high speed. Consistent Par 3 (kick smash).", tier: 5 },
  { v: "5.5", name: "Competitive", desc: "High intensity. Top-tier local tournaments. Complex tactics like 'the fridge'.", tier: 5 },
  { v: "6.0", name: "Elite", desc: "Top regional/national. Error-free under pressure. Semi-pro conditioning.", tier: 6 },
  { v: "6.5", name: "Professional", desc: "FIP / Premier Padel qualifiers. Top few hundred in the world.", tier: 7 },
  { v: "7.0", name: "World Class", desc: "Absolute peak. Main-draw professional player.", tier: 7 }
];

export const rankTierColor = (tier) => `var(--rank-${Math.min(tier, 7)})`;

export const VENUES = [
  {
    id: "v1",
    name: "Ilidža Padel Club",
    neighborhood: "Ilidža",
    distance: 3.2,
    rating: 4.8,
    reviews: 214,
    courts: 4,
    indoor: 3,
    outdoor: 1,
    openHours: { open: 7, close: 23 },
    prices: { 30: 12, 60: 22, 90: 30, 120: 38 },
    amenities: ["Parking", "Showers", "Pro shop", "Café"],
    address: "Butmirska cesta 18, Ilidža",
    courtList: [
      { id: "c1", name: "Court 1", type: "Indoor", surface: "Blue mesh" },
      { id: "c2", name: "Court 2", type: "Indoor", surface: "Blue mesh" },
      { id: "c3", name: "Court 3", type: "Indoor", surface: "Green mesh" },
      { id: "c4", name: "Court 4", type: "Outdoor", surface: "Blue mesh" }
    ]
  },
  {
    id: "v2",
    name: "Skenderija Sport",
    neighborhood: "Centar",
    distance: 1.4,
    rating: 4.6,
    reviews: 158,
    courts: 3,
    indoor: 3,
    outdoor: 0,
    openHours: { open: 8, close: 24 },
    prices: { 30: 14, 60: 26, 90: 36, 120: 44 },
    amenities: ["Parking", "Locker rooms", "Café"],
    address: "Terezija bb, Sarajevo",
    courtList: [
      { id: "c1", name: "Court A", type: "Indoor", surface: "Blue mesh" },
      { id: "c2", name: "Court B", type: "Indoor", surface: "Blue mesh" },
      { id: "c3", name: "Court C", type: "Indoor", surface: "Red mesh" }
    ]
  },
  {
    id: "v3",
    name: "Vogošća Racquet",
    neighborhood: "Vogošća",
    distance: 6.1,
    rating: 4.4,
    reviews: 92,
    courts: 2,
    indoor: 1,
    outdoor: 1,
    openHours: { open: 9, close: 22 },
    prices: { 30: 10, 60: 18, 90: 26, 120: 32 },
    amenities: ["Parking", "Showers"],
    address: "Igmanska 34, Vogošća",
    courtList: [
      { id: "c1", name: "Court 1", type: "Indoor", surface: "Green mesh" },
      { id: "c2", name: "Court 2", type: "Outdoor", surface: "Blue mesh" }
    ]
  },
  {
    id: "v4",
    name: "Stup Arena Padel",
    neighborhood: "Novo Sarajevo",
    distance: 4.7,
    rating: 4.7,
    reviews: 176,
    courts: 6,
    indoor: 4,
    outdoor: 2,
    openHours: { open: 7, close: 23 },
    prices: { 30: 13, 60: 24, 90: 32, 120: 40 },
    amenities: ["Parking", "Showers", "Pro shop", "Café", "Coaching"],
    address: "Bulevar Meše Selimovića 2, Stup",
    courtList: [
      { id: "c1", name: "Court 1", type: "Indoor", surface: "Blue mesh" },
      { id: "c2", name: "Court 2", type: "Indoor", surface: "Blue mesh" },
      { id: "c3", name: "Court 3", type: "Indoor", surface: "Green mesh" },
      { id: "c4", name: "Court 4", type: "Indoor", surface: "Blue mesh" },
      { id: "c5", name: "Court 5", type: "Outdoor", surface: "Blue mesh" },
      { id: "c6", name: "Court 6", type: "Outdoor", surface: "Green mesh" }
    ]
  },
  {
    id: "v5",
    name: "Otoka Padel House",
    neighborhood: "Novi Grad",
    distance: 2.8,
    rating: 4.5,
    reviews: 123,
    courts: 3,
    indoor: 2,
    outdoor: 1,
    openHours: { open: 8, close: 23 },
    prices: { 30: 11, 60: 20, 90: 28, 120: 36 },
    amenities: ["Showers", "Café"],
    address: "Džemala Bijedića 160, Otoka",
    courtList: [
      { id: "c1", name: "Court 1", type: "Indoor", surface: "Blue mesh" },
      { id: "c2", name: "Court 2", type: "Indoor", surface: "Blue mesh" },
      { id: "c3", name: "Court 3", type: "Outdoor", surface: "Green mesh" }
    ]
  }
];

export const SAMPLE_PLAYERS = [
  { id: "p1", name: "Amar Kadić", nick: "Amo", rank: "3.5", avatar: "A" },
  { id: "p2", name: "Lejla Hodžić", nick: "Lee", rank: "3.0", avatar: "L" },
  { id: "p3", name: "Nedim Spahić", nick: "Spaha", rank: "4.0", avatar: "N" },
  { id: "p4", name: "Selma Begić", nick: "Selma", rank: "2.5", avatar: "S" },
  { id: "p5", name: "Faris Tanović", nick: "Faro", rank: "3.5", avatar: "F" },
  { id: "p6", name: "Maja Delić", nick: "Maja", rank: "4.5", avatar: "M" },
  { id: "p7", name: "Kenan Zolj", nick: "Kenza", rank: "3.0", avatar: "K" },
  { id: "p8", name: "Dina Softić", nick: "Din", rank: "2.0", avatar: "D" },
  { id: "p9", name: "Haris Mulaosmanović", nick: "Muli", rank: "5.0", avatar: "H" },
  { id: "p10", name: "Ema Krajišnik", nick: "Emi", rank: "3.5", avatar: "E" }
];

export const EXISTING_RESERVATIONS = {
  "v1:c1:0": [{ start: 9, durationMin: 90, by: "Private" }, { start: 18, durationMin: 60, by: "Public" }],
  "v1:c2:0": [{ start: 17, durationMin: 90, by: "Public" }],
  "v1:c3:0": [{ start: 10, durationMin: 60, by: "Private" }, { start: 19, durationMin: 120, by: "Private" }],
  "v1:c1:1": [{ start: 11, durationMin: 60, by: "Public" }],
  "v2:c1:0": [{ start: 8, durationMin: 60, by: "Public" }, { start: 19, durationMin: 90, by: "Public" }],
  "v2:c2:0": [{ start: 18, durationMin: 60, by: "Private" }],
  "v4:c1:0": [{ start: 12, durationMin: 60, by: "Public" }, { start: 20, durationMin: 90, by: "Public" }],
  "v4:c2:1": [{ start: 9, durationMin: 60, by: "Private" }],
};

export const PUBLIC_MATCHES = [
  {
    id: "m1", venueId: "v1", courtId: "c2", dayOffset: 0, start: 17, durationMin: 90,
    host: "p1", players: ["p1", "p2"], minRank: "3.0", maxRank: "4.0", note: "Friendly evening session"
  },
  {
    id: "m2", venueId: "v2", courtId: "c1", dayOffset: 0, start: 19, durationMin: 90,
    host: "p3", players: ["p3"], minRank: "3.5", maxRank: "4.5", note: "Looking for 3 to play"
  },
  {
    id: "m3", venueId: "v4", courtId: "c1", dayOffset: 0, start: 20, durationMin: 90,
    host: "p9", players: ["p9", "p6"], minRank: "4.0", maxRank: "5.5", note: "Higher intensity"
  },
  {
    id: "m4", venueId: "v1", courtId: "c1", dayOffset: 1, start: 11, durationMin: 60,
    host: "p5", players: ["p5", "p10"], minRank: "3.0", maxRank: "4.0", note: "Morning hit, anyone?"
  },
  {
    id: "m5", venueId: "v5", courtId: "c3", dayOffset: 2, start: 18, durationMin: 90,
    host: "p2", players: ["p2"], minRank: "2.5", maxRank: "3.5", note: "Slow-paced, learning"
  },
  {
    id: "m6", venueId: "v4", courtId: "c3", dayOffset: 3, start: 19, durationMin: 120,
    host: "p6", players: ["p6", "p9"], minRank: "4.0", maxRank: "5.5", note: "2-hour session"
  },
  {
    id: "m7", venueId: "v2", courtId: "c2", dayOffset: 0, start: 20, durationMin: 60,
    host: "p7", players: ["p7", "p1", "p5"], minRank: "3.0", maxRank: "3.5", note: "One spot left!"
  },
  {
    id: "m8", venueId: "v3", courtId: "c2", dayOffset: 4, start: 10, durationMin: 60,
    host: "p4", players: ["p4"], minRank: "2.0", maxRank: "3.0", note: "Weekend casual"
  }
];

export function dayLabel(offset) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const dow = d.toLocaleDateString("en-US", { weekday: "short" });
  const dom = d.getDate();
  const mon = d.toLocaleDateString("en-US", { month: "short" });
  return { dow, dom, mon, full: `${dow}, ${mon} ${dom}`, iso: d.toISOString().slice(0, 10), today: offset === 0 };
}

export function venueById(id) { return VENUES.find(v => v.id === id); }
export function playerById(id) { return SAMPLE_PLAYERS.find(p => p.id === id); }

export function hours(h) {
  const H = Math.floor(h);
  const M = Math.round((h - H) * 60);
  return `${String(H).padStart(2, "0")}:${String(M).padStart(2, "0")}`;
}

export function buildSlots(venue, courtId, dayOffset) {
  const { open, close } = venue.openHours;
  const existing = EXISTING_RESERVATIONS[`${venue.id}:${courtId}:${dayOffset}`] || [];
  const now = new Date();
  const nowHour = now.getHours() + now.getMinutes() / 60;
  const slots = [];
  for (let h = open; h < close; h += 0.5) {
    const end = h + 0.5;
    let state = "free";
    for (const r of existing) {
      const rEnd = r.start + r.durationMin / 60;
      if (h < rEnd && end > r.start) { state = "taken"; break; }
    }
    if (dayOffset === 0 && h < nowHour) state = "closed";
    slots.push({ h, end, state });
  }
  return slots;
}

export function slotsForRange(slots, startH, durationMin) {
  const endH = startH + durationMin / 60;
  return slots.filter(s => s.h >= startH && s.end <= endH);
}

export function rangeIsFree(slots, startH, durationMin) {
  const range = slotsForRange(slots, startH, durationMin);
  return range.length === durationMin / 30 && range.every(s => s.state === "free");
}

export function compareRanks(a, b) {
  return parseFloat(a) - parseFloat(b);
}

export function ranksInRange(min, max) {
  return RANKS.filter(r => compareRanks(r.v, min) >= 0 && compareRanks(r.v, max) <= 0);
}

export function formatPriceKM(n) {
  return `${n} KM`;
}
