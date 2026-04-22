import { useState, useMemo } from 'react';
import { VENUES, venueById, hours, formatPriceKM } from './data.js';
import { Icon, Segmented, Placeholder } from './components.jsx';

const VenueThumb = ({ venue, aspect }) => (
  <div className="venue-thumb" style={aspect ? { width: "100%", height: "auto", aspectRatio: aspect } : {}}>
    <Placeholder label={`${venue.neighborhood.toUpperCase()} · ${venue.courts} COURTS`} />
  </div>
);

const VenueCard = ({ venue, onOpen }) => (
  <button className="venue-card" onClick={() => onOpen(venue.id)}>
    <VenueThumb venue={venue} />
    <div style={{ flex: 1, minWidth: 0 }}>
      <div className="row justify-between" style={{ gap: 12 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontFamily: "var(--serif)", fontSize: 22, letterSpacing: "-0.01em", marginBottom: 2 }}>{venue.name}</div>
          <div className="text-dim" style={{ fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}>
            <Icon name="mapPin" size={13} /> {venue.neighborhood} · <span className="num">{venue.distance} km</span>
          </div>
        </div>
        <div className="row gap-4" style={{ alignSelf: "flex-start" }}>
          <Icon name="star" size={14} />
          <span className="num" style={{ fontSize: 14 }}>{venue.rating}</span>
          <span className="text-dim" style={{ fontSize: 12 }}>({venue.reviews})</span>
        </div>
      </div>
      <div className="row gap-6 flex-wrap" style={{ marginTop: 12 }}>
        <span className="chip chip-outline chip-static"><span className="num">{venue.courts}</span> courts</span>
        <span className="chip chip-outline chip-static">Indoor · <span className="num">{venue.indoor}</span></span>
        {venue.outdoor > 0 && <span className="chip chip-outline chip-static">Outdoor · <span className="num">{venue.outdoor}</span></span>}
        <span className="chip chip-outline chip-static num">{hours(venue.openHours.open)}–{hours(venue.openHours.close)}</span>
      </div>
      <div className="row justify-between" style={{ marginTop: 14, fontSize: 13 }}>
        <div className="text-dim">From <span className="num" style={{ color: "var(--ink)", fontWeight: 500 }}>{formatPriceKM(venue.prices[60])}</span> / hour</div>
        <div className="row gap-6" style={{ color: "var(--ink-2)" }}>
          Book <Icon name="chevronRight" size={14} />
        </div>
      </div>
    </div>
  </button>
);

export const VenuesPage = ({ onOpenVenue }) => {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("distance");
  const list = useMemo(() => {
    const filtered = VENUES.filter(v =>
      v.name.toLowerCase().includes(query.toLowerCase()) ||
      v.neighborhood.toLowerCase().includes(query.toLowerCase())
    );
    filtered.sort((a, b) => {
      if (sort === "distance") return a.distance - b.distance;
      if (sort === "price") return a.prices[60] - b.prices[60];
      if (sort === "rating") return b.rating - a.rating;
      return 0;
    });
    return filtered;
  }, [query, sort]);

  return (
    <div className="screen-anim">
      <div className="page-header">
        <div>
          <div className="page-kicker">Sarajevo & surroundings</div>
          <h1 className="page-title">Padel venues</h1>
          <p className="page-sub">Browse clubs across the city. Tap any venue to pick a court and reserve your slot.</p>
        </div>
        <div className="row gap-10">
          <div className="search-bar" style={{ background: "var(--bg-raised)" }}>
            <Icon name="search" size={16} />
            <input placeholder="Neighborhood or club name" value={query} onChange={e => setQuery(e.target.value)} />
          </div>
          <Segmented value={sort} onChange={setSort} options={[
            { value: "distance", label: "Nearest" },
            { value: "price", label: "Cheapest" },
            { value: "rating", label: "Top rated" },
          ]} />
        </div>
      </div>

      <div className="grid-2">
        {list.map(v => <VenueCard key={v.id} venue={v} onOpen={onOpenVenue} />)}
      </div>
    </div>
  );
};

export const VenueDetail = ({ venueId, onBack, onStartReservation }) => {
  const venue = venueById(venueId);
  if (!venue) return null;
  return (
    <div className="screen-anim">
      <button className="btn btn-ghost btn-sm" onClick={onBack} style={{ marginBottom: 16 }}>
        <Icon name="chevronLeft" size={14} /> Venues
      </button>

      <div className="hero-img">
        <Placeholder label={`HERO IMAGE · ${venue.name.toUpperCase()}`} />
      </div>

      <div className="split" style={{ marginTop: 24 }}>
        <div>
          <div className="page-kicker">{venue.neighborhood} · {venue.distance} km away</div>
          <h1 className="page-title" style={{ marginTop: 4 }}>{venue.name}</h1>
          <div className="row gap-16 mt-12" style={{ color: "var(--ink-2)", fontSize: 14, flexWrap: "wrap" }}>
            <span className="row gap-4"><Icon name="star" size={14} /> <span className="num">{venue.rating}</span> <span className="text-dim">({venue.reviews} reviews)</span></span>
            <span className="row gap-4"><Icon name="clock" size={14} /> <span className="num">{hours(venue.openHours.open)}–{hours(venue.openHours.close)}</span></span>
            <span className="row gap-4"><Icon name="mapPin" size={14} /> {venue.address}</span>
          </div>

          <h3 className="serif" style={{ fontSize: 20, fontWeight: 400, marginTop: 32, marginBottom: 12 }}>Courts</h3>
          <div className="grid-2">
            {venue.courtList.map(c => (
              <div key={c.id} className="card card-pad-sm" style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <div style={{ width: 48, height: 48, background: "var(--bg-sunken)", borderRadius: 10, display: "grid", placeItems: "center", fontFamily: "var(--serif)", fontSize: 20 }}>
                  {c.name.replace(/[^0-9A-Z]/gi, "").slice(-2)}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 500 }}>{c.name}</div>
                  <div className="text-dim" style={{ fontSize: 12 }}>{c.type} · {c.surface}</div>
                </div>
              </div>
            ))}
          </div>

          <h3 className="serif" style={{ fontSize: 20, fontWeight: 400, marginTop: 32, marginBottom: 12 }}>Amenities</h3>
          <div className="row gap-6 flex-wrap">
            {venue.amenities.map(a => <span key={a} className="chip chip-outline chip-static">{a}</span>)}
          </div>
        </div>

        <div>
          <div className="card">
            <div className="tiny mb-8">Pricing per session</div>
            <div className="stack gap-8">
              {[30, 60, 90, 120].map(d => (
                <div key={d} className="row justify-between" style={{ padding: "8px 0", borderBottom: "1px solid var(--line-2)" }}>
                  <div><span className="num">{d}</span> min</div>
                  <div className="num" style={{ fontWeight: 500 }}>{formatPriceKM(venue.prices[d])}</div>
                </div>
              ))}
            </div>
            <button className="btn btn-primary btn-lg btn-block" style={{ marginTop: 16 }} onClick={() => onStartReservation(venue.id)}>
              Reserve a court <Icon name="chevronRight" size={16} />
            </button>
            <div className="text-dim" style={{ fontSize: 12, marginTop: 10, textAlign: "center" }}>
              Free cancellation up to 6 hours before
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
