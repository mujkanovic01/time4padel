import { useState, useRef } from 'react';
import {
  RANKS, VENUES, SAMPLE_PLAYERS, rankTierColor,
  venueById, playerById, dayLabel, hours, compareRanks, formatPriceKM
} from './data.js';
import { Icon, RankBadge, Avatar, Switch, Segmented, Placeholder, Modal } from './components.jsx';

export const MatchCard = ({ match, onOpen }) => {
  const venue = venueById(match.venueId);
  const court = venue.courtList.find(c => c.id === match.courtId);
  const d = dayLabel(match.dayOffset);
  const slotsFilled = match.players.length;
  const spotsLeft = 4 - slotsFilled;

  return (
    <button className="match-card" onClick={() => onOpen(match.id)} style={{ textAlign: "left", width: "100%" }}>
      <div className="row justify-between" style={{ alignItems: "flex-start", gap: 12 }}>
        <div>
          <div className="tiny mb-4">{d.today ? "Today" : d.full}</div>
          <div className="row gap-10" style={{ alignItems: "baseline" }}>
            <span className="match-time">{hours(match.start)}</span>
            <span className="text-dim num" style={{ fontSize: 13 }}>{match.durationMin}m</span>
          </div>
        </div>
        <span className="chip chip-outline chip-static num">{match.minRank}–{match.maxRank}</span>
      </div>

      <div style={{ fontFamily: "var(--serif)", fontSize: 18, marginTop: 12, letterSpacing: "-0.01em" }}>{venue.name}</div>
      <div className="text-dim" style={{ fontSize: 13 }}>{court.name} · {venue.neighborhood}</div>

      {match.note && <div className="text-dim" style={{ fontSize: 13, marginTop: 10, fontStyle: "italic" }}>"{match.note}"</div>}

      <div className="row justify-between mt-16">
        <div className="match-slots">
          {Array.from({ length: 4 }).map((_, i) => {
            const p = match.players[i] ? playerById(match.players[i]) : null;
            return (
              <div key={i} className="slot-dot" data-filled={!!p} title={p?.name || "Open"}>
                {p ? p.avatar : <Icon name="plus" size={11} />}
              </div>
            );
          })}
        </div>
        <div className="text-dim" style={{ fontSize: 13 }}>
          {spotsLeft > 0 ? <><span className="num" style={{ color: "var(--ink)", fontWeight: 500 }}>{spotsLeft}</span> spot{spotsLeft > 1 ? "s" : ""} left</> : "Full"}
        </div>
      </div>
    </button>
  );
};

export const MatchBoardPage = ({ onOpenMatch, publicMatches }) => {
  const [day, setDay] = useState("all");
  const [venue, setVenue] = useState("all");
  const [rankMin, setRankMin] = useState("1.0");
  const [rankMax, setRankMax] = useState("7.0");

  const dayOpts = [{ value: "all", label: "Any day" }, ...Array.from({ length: 11 }, (_, i) => {
    const d = dayLabel(i);
    return { value: String(i), label: d.today ? "Today" : `${d.dow} ${d.dom}` };
  })];

  const filtered = publicMatches.filter(m => {
    if (day !== "all" && String(m.dayOffset) !== day) return false;
    if (venue !== "all" && m.venueId !== venue) return false;
    if (compareRanks(m.maxRank, rankMin) < 0) return false;
    if (compareRanks(m.minRank, rankMax) > 0) return false;
    return true;
  });

  return (
    <div className="screen-anim">
      <div className="page-header">
        <div>
          <div className="page-kicker">Open matches</div>
          <h1 className="page-title">Match board</h1>
          <p className="page-sub">Jump into a match posted by someone else in your rank range. Filter by day, venue, or rank.</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div className="row gap-16 flex-wrap">
          <div className="field" style={{ flex: 1, minWidth: 160 }}>
            <label>Day</label>
            <select className="select" value={day} onChange={e => setDay(e.target.value)}>
              {dayOpts.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <div className="field" style={{ flex: 1, minWidth: 180 }}>
            <label>Venue</label>
            <select className="select" value={venue} onChange={e => setVenue(e.target.value)}>
              <option value="all">Any venue</option>
              {VENUES.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
            </select>
          </div>
          <div className="field" style={{ flex: 1, minWidth: 140 }}>
            <label>Rank (min)</label>
            <select className="select" value={rankMin} onChange={e => setRankMin(e.target.value)}>
              {RANKS.map(r => <option key={r.v} value={r.v}>{r.v}</option>)}
            </select>
          </div>
          <div className="field" style={{ flex: 1, minWidth: 140 }}>
            <label>Rank (max)</label>
            <select className="select" value={rankMax} onChange={e => setRankMax(e.target.value)}>
              {RANKS.map(r => <option key={r.v} value={r.v}>{r.v}</option>)}
            </select>
          </div>
        </div>
        <div className="text-dim mt-12" style={{ fontSize: 13 }}>
          Showing <span className="num" style={{ color: "var(--ink)" }}>{filtered.length}</span> of {publicMatches.length} open matches
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty">No matches match these filters. Try widening the rank range or picking another day.</div>
      ) : (
        <div className="grid-3">
          {filtered.map(m => <MatchCard key={m.id} match={m} onOpen={onOpenMatch} />)}
        </div>
      )}
    </div>
  );
};

export const MatchDetail = ({ matchId, publicMatches, myReservations, onBack, onJoin }) => {
  const match = publicMatches.find(m => m.id === matchId) || myReservations.find(r => r.id === matchId);
  if (!match) return null;
  const venue = venueById(match.venueId);
  const court = venue.courtList.find(c => c.id === match.courtId);
  const d = dayLabel(match.dayOffset);
  const players = (match.players || []).map(id => playerById(id)).filter(Boolean);
  const iAmHost = match.host === "me";
  const iAmIn = (match.players || []).includes("me");
  const spotsLeft = 4 - players.length;

  return (
    <div className="screen-anim">
      <button className="btn btn-ghost btn-sm" onClick={onBack} style={{ marginBottom: 16 }}>
        <Icon name="chevronLeft" size={14} /> Back
      </button>

      <div className="split">
        <div>
          <div className="page-kicker">{d.today ? "Today" : d.full} · {hours(match.start)}–{hours(match.start + match.durationMin / 60)}</div>
          <h1 className="page-title">{venue.name}</h1>
          <div className="text-dim" style={{ fontSize: 15, marginTop: 4 }}>{court.name} · {venue.neighborhood} · {match.durationMin} min session</div>

          {match.note && (
            <div className="card" style={{ marginTop: 20, fontStyle: "italic", color: "var(--ink-2)" }}>"{match.note}"</div>
          )}

          <h3 className="serif" style={{ fontSize: 20, fontWeight: 400, marginTop: 32, marginBottom: 12 }}>Players ({players.length}/4)</h3>
          <div className="stack gap-8">
            {players.map((p) => (
              <div key={p.id} className="card card-pad-sm row gap-12" style={{ alignItems: "center" }}>
                <Avatar name={p.name} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 500 }}>{p.name} {match.host === p.id && <span className="text-dim" style={{ fontSize: 12, fontWeight: 400 }}>· Host</span>}</div>
                  <div className="text-dim" style={{ fontSize: 12 }}>@{p.nick}</div>
                </div>
                <RankBadge rank={p.rank} />
              </div>
            ))}
            {Array.from({ length: 4 - players.length }).map((_, i) => (
              <div key={"empty" + i} className="card card-pad-sm row gap-12" style={{ alignItems: "center", borderStyle: "dashed" }}>
                <div className="avatar" style={{ borderStyle: "dashed", color: "var(--ink-4)" }}><Icon name="plus" size={16} /></div>
                <div style={{ flex: 1 }} className="text-dim">Open spot · ranks {match.minRank}–{match.maxRank}</div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="card" style={{ position: "sticky", top: 88 }}>
            <div className="tiny mb-8">Match details</div>
            <div className="stack gap-10" style={{ fontSize: 14 }}>
              <div className="row justify-between"><span className="text-dim">Date</span><span>{d.full}</span></div>
              <div className="row justify-between"><span className="text-dim">Time</span><span className="num">{hours(match.start)}–{hours(match.start + match.durationMin / 60)}</span></div>
              <div className="row justify-between"><span className="text-dim">Court</span><span>{court.name}</span></div>
              <div className="row justify-between"><span className="text-dim">Rank range</span><span className="num">{match.minRank}–{match.maxRank}</span></div>
              {match.price && <div className="row justify-between"><span className="text-dim">Price split</span><span className="num">{formatPriceKM(Math.ceil(match.price / 4))}/person</span></div>}
            </div>

            <div className="hr" />

            {iAmHost ? (
              <div className="stack gap-10">
                <div className="text-dim" style={{ fontSize: 13, textAlign: "center" }}>You're hosting this match.</div>
                <button className="btn btn-outline btn-block">Invite more friends</button>
                <button className="btn btn-danger btn-block">Cancel reservation</button>
              </div>
            ) : iAmIn ? (
              <div className="stack gap-10">
                <div className="text-dim" style={{ fontSize: 13, textAlign: "center" }}>You're in this match.</div>
                <button className="btn btn-outline btn-block">Leave match</button>
              </div>
            ) : spotsLeft > 0 ? (
              <button className="btn btn-primary btn-lg btn-block" onClick={() => onJoin(match.id)}>Request to join</button>
            ) : (
              <button className="btn" disabled>Match full</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const ProfilePage = ({ profile, myReservations, joinedMatches, onEdit }) => {
  const totalPlayed = myReservations.length + joinedMatches.length;
  const hosted = myReservations.length;
  const joined = joinedMatches.length;
  const rankInfo = RANKS.find(r => r.v === profile.rank);

  return (
    <div className="screen-anim">
      <div className="card card-pad-lg" style={{ padding: "32px", marginBottom: 24 }}>
        <div className="row gap-24 flex-wrap" style={{ alignItems: "center" }}>
          <Avatar name={profile.firstName} src={profile.photo} size="xl" />
          <div style={{ flex: 1, minWidth: 240 }}>
            <div className="page-kicker">@{profile.nickname}</div>
            <h1 className="page-title" style={{ marginTop: 4 }}>{profile.firstName} {profile.lastName}</h1>
            <div className="row gap-10 mt-12 flex-wrap">
              <RankBadge rank={profile.rank} />
              <span className="text-dim" style={{ fontSize: 13 }}>{rankInfo?.name}</span>
            </div>
            {profile.bio && <p className="text-dim2" style={{ maxWidth: "60ch", marginTop: 16, lineHeight: 1.55 }}>{profile.bio}</p>}
          </div>
          <button className="btn btn-outline" onClick={onEdit}><Icon name="edit" size={14} /> Edit profile</button>
        </div>
      </div>

      <div className="grid-3" style={{ marginBottom: 32 }}>
        <div className="stat">
          <div className="stat-label">Matches played</div>
          <div className="stat-value">{totalPlayed}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Hosted</div>
          <div className="stat-value">{hosted}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Joined</div>
          <div className="stat-value">{joined}</div>
        </div>
      </div>

      <h3 className="serif" style={{ fontSize: 22, fontWeight: 400, margin: "0 0 12px" }}>Match history</h3>
      {totalPlayed === 0 ? (
        <div className="empty">No matches yet. Reserve a court or join one from the match board.</div>
      ) : (
        <div className="stack gap-10">
          {[...myReservations.map(r => ({ ...r, _kind: "Hosted" })), ...joinedMatches.map(r => ({ ...r, _kind: "Joined" }))]
            .sort((a, b) => (a.dayOffset - b.dayOffset) || (a.start - b.start))
            .map(r => {
              const v = venueById(r.venueId);
              const c = v.courtList.find(x => x.id === r.courtId);
              const d = dayLabel(r.dayOffset);
              return (
                <div key={r.id + r._kind} className="card card-pad-sm row gap-16" style={{ alignItems: "center" }}>
                  <div className="center" style={{ width: 56, height: 56, borderRadius: 10, background: "var(--bg-sunken)", flexDirection: "column", gap: 2 }}>
                    <span className="tiny" style={{ letterSpacing: 0 }}>{d.dow.toUpperCase()}</span>
                    <span className="serif" style={{ fontSize: 22, lineHeight: 1 }}>{d.dom}</span>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 500 }}>{v.name}</div>
                    <div className="text-dim" style={{ fontSize: 12 }}>{c.name} · <span className="num">{hours(r.start)}–{hours(r.start + r.durationMin / 60)}</span></div>
                  </div>
                  <span className="chip chip-outline chip-static">{r._kind}</span>
                  <span className="chip chip-outline chip-static num">{r.durationMin}m</span>
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
};

export const MyMatchesPage = ({ myReservations, joinedMatches, onOpenMatch, onOpenReserve }) => {
  const [filter, setFilter] = useState("upcoming");
  const all = [...myReservations.map(r => ({ ...r, _kind: "Hosted" })), ...joinedMatches.map(r => ({ ...r, _kind: "Joined" }))];

  return (
    <div className="screen-anim">
      <div className="page-header">
        <div>
          <div className="page-kicker">Your schedule</div>
          <h1 className="page-title">My matches</h1>
          <p className="page-sub">Everything you've booked or joined, in one place.</p>
        </div>
        <button className="btn btn-primary" onClick={onOpenReserve}><Icon name="plus" size={14} /> New reservation</button>
      </div>

      <Segmented value={filter} onChange={setFilter} options={[
        { value: "upcoming", label: `Upcoming (${all.length})` },
        { value: "past", label: "Past (0)" },
      ]} />

      <div className="mt-20">
        {all.length === 0 ? (
          <div className="empty">
            <div style={{ fontFamily: "var(--serif)", fontSize: 22, color: "var(--ink-2)", marginBottom: 8 }}>No matches yet</div>
            <div style={{ fontSize: 14 }}>Book your first court to see it here.</div>
            <button className="btn btn-primary btn-lg" onClick={onOpenReserve} style={{ marginTop: 20 }}>Reserve a court</button>
          </div>
        ) : (
          <div className="grid-2">
            {all.map(r => {
              const v = venueById(r.venueId);
              const c = v.courtList.find(x => x.id === r.courtId);
              const d = dayLabel(r.dayOffset);
              return (
                <button key={r.id + r._kind} className="match-card" onClick={() => onOpenMatch(r.id)} style={{ textAlign: "left" }}>
                  <div className="row justify-between">
                    <div>
                      <div className="tiny mb-4">{d.today ? "Today" : d.full}</div>
                      <div className="match-time">{hours(r.start)}</div>
                    </div>
                    <div className="row gap-6">
                      <span className="chip chip-outline chip-static">{r._kind}</span>
                      <span className="chip chip-outline chip-static">{r.visibility || "private"}</span>
                    </div>
                  </div>
                  <div style={{ fontFamily: "var(--serif)", fontSize: 18, marginTop: 12 }}>{v.name}</div>
                  <div className="text-dim" style={{ fontSize: 13 }}>{c.name} · <span className="num">{r.durationMin} min</span></div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export const HomePage = ({ profile, myReservations, joinedMatches, publicMatches, setCurrent, onOpenVenue, onOpenMatch, onOpenReserve }) => {
  const next = [...myReservations, ...joinedMatches]
    .sort((a, b) => (a.dayOffset - b.dayOffset) || (a.start - b.start))[0];
  const nextPublic = publicMatches.slice(0, 3);
  const nearVenues = [...VENUES].sort((a, b) => a.distance - b.distance).slice(0, 3);

  return (
    <div className="screen-anim">
      <div className="page-header">
        <div>
          <div className="page-kicker">Welcome back</div>
          <h1 className="page-title">Dobro jutro, {profile.firstName}.</h1>
          <p className="page-sub">Here's what's on your court this week.</p>
        </div>
        <button className="btn btn-primary btn-lg" onClick={onOpenReserve}><Icon name="plus" size={14} /> Reserve a court</button>
      </div>

      <div className="split" style={{ marginBottom: 32 }}>
        <div className="card" style={{ minHeight: 200, background: "var(--ink)", color: "var(--bg)", border: "none", position: "relative", overflow: "hidden" }}>
          <div className="tiny" style={{ color: "oklch(1 0 0 / 0.5)", letterSpacing: 0.1 }}>NEXT MATCH</div>
          {next ? (
            <>
              <div style={{ fontFamily: "var(--serif)", fontSize: 36, letterSpacing: "-0.015em", margin: "8px 0 6px" }}>
                {venueById(next.venueId).name}
              </div>
              <div style={{ color: "oklch(1 0 0 / 0.75)", fontSize: 14 }}>
                {dayLabel(next.dayOffset).full} · <span className="num">{hours(next.start)}–{hours(next.start + next.durationMin / 60)}</span>
              </div>
              <div className="row gap-8 mt-16">
                <button className="btn btn-accent btn-sm" onClick={() => onOpenMatch(next.id)}>View details</button>
                <button className="btn btn-sm" style={{ background: "oklch(1 0 0 / 0.1)", color: "var(--bg)" }}>Get directions</button>
              </div>
            </>
          ) : (
            <>
              <div style={{ fontFamily: "var(--serif)", fontSize: 32, margin: "8px 0 6px", letterSpacing: "-0.015em" }}>No upcoming matches</div>
              <div style={{ color: "oklch(1 0 0 / 0.75)", fontSize: 14 }}>Reserve your first court to get started.</div>
              <button className="btn btn-accent btn-sm mt-16" onClick={onOpenReserve}>Reserve now</button>
            </>
          )}
          <div className="art-rings" aria-hidden="true" style={{ right: -200, bottom: -200, width: 360, height: 360 }} />
        </div>

        <div className="stack gap-16">
          <div className="stat">
            <div className="stat-label">Matches played</div>
            <div className="stat-value">{myReservations.length + joinedMatches.length}</div>
          </div>
          <div className="stat">
            <div className="stat-label">Your rank</div>
            <div className="row gap-10" style={{ alignItems: "baseline" }}>
              <div className="stat-value">{profile.rank}</div>
              <div className="text-dim" style={{ fontSize: 13 }}>{RANKS.find(r => r.v === profile.rank)?.name}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="row justify-between mb-16">
        <h3 className="serif" style={{ fontSize: 22, fontWeight: 400, margin: 0 }}>Open matches near you</h3>
        <button className="text-dim" style={{ fontSize: 13 }} onClick={() => setCurrent("board")}>See all →</button>
      </div>
      <div className="grid-3" style={{ marginBottom: 32 }}>
        {nextPublic.map(m => <MatchCard key={m.id} match={m} onOpen={onOpenMatch} />)}
      </div>

      <div className="row justify-between mb-16">
        <h3 className="serif" style={{ fontSize: 22, fontWeight: 400, margin: 0 }}>Venues nearby</h3>
        <button className="text-dim" style={{ fontSize: 13 }} onClick={() => setCurrent("venues")}>See all →</button>
      </div>
      <div className="grid-3">
        {nearVenues.map(v => (
          <button key={v.id} className="card" onClick={() => onOpenVenue(v.id)} style={{ textAlign: "left", cursor: "pointer" }}>
            <div style={{ aspectRatio: "16/10", borderRadius: 10, position: "relative", overflow: "hidden", marginBottom: 12 }}>
              <Placeholder label={v.neighborhood.toUpperCase()} />
            </div>
            <div style={{ fontFamily: "var(--serif)", fontSize: 18, letterSpacing: "-0.01em" }}>{v.name}</div>
            <div className="row justify-between mt-4">
              <span className="text-dim" style={{ fontSize: 13 }}>{v.neighborhood} · <span className="num">{v.distance} km</span></span>
              <span className="num" style={{ fontSize: 13 }}>{formatPriceKM(v.prices[60])}/h</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export const FriendsPage = ({ friends, setFriends }) => {
  const [query, setQuery] = useState("");
  const friendsList = SAMPLE_PLAYERS.filter(p => friends.includes(p.id));
  const others = SAMPLE_PLAYERS.filter(p => !friends.includes(p.id) && (query === "" || p.name.toLowerCase().includes(query.toLowerCase()) || p.nick.toLowerCase().includes(query.toLowerCase())));

  const toggle = (id) => setFriends(f => f.includes(id) ? f.filter(x => x !== id) : [...f, id]);

  return (
    <div className="screen-anim">
      <div className="page-header">
        <div>
          <div className="page-kicker">Your network</div>
          <h1 className="page-title">Friends</h1>
          <p className="page-sub">Invite players you've met to get rematches faster.</p>
        </div>
      </div>

      <h3 className="serif" style={{ fontSize: 20, fontWeight: 400, margin: "0 0 12px" }}>Your friends ({friendsList.length})</h3>
      {friendsList.length === 0 ? (
        <div className="empty">No friends yet. Add someone from the suggestions below.</div>
      ) : (
        <div className="grid-2">
          {friendsList.map(p => (
            <div key={p.id} className="card card-pad-sm row gap-12" style={{ alignItems: "center" }}>
              <Avatar name={p.name} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 500 }}>{p.name}</div>
                <div className="text-dim" style={{ fontSize: 12 }}>@{p.nick}</div>
              </div>
              <RankBadge rank={p.rank} />
              <button className="btn btn-ghost btn-sm" onClick={() => toggle(p.id)}>Remove</button>
            </div>
          ))}
        </div>
      )}

      <div className="row justify-between" style={{ margin: "32px 0 12px" }}>
        <h3 className="serif" style={{ fontSize: 20, fontWeight: 400, margin: 0 }}>Suggestions</h3>
        <div className="search-bar" style={{ background: "var(--bg-raised)", maxWidth: 280 }}>
          <Icon name="search" size={16} />
          <input placeholder="Find players" value={query} onChange={e => setQuery(e.target.value)} />
        </div>
      </div>
      <div className="grid-2">
        {others.map(p => (
          <div key={p.id} className="card card-pad-sm row gap-12" style={{ alignItems: "center" }}>
            <Avatar name={p.name} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 500 }}>{p.name}</div>
              <div className="text-dim" style={{ fontSize: 12 }}>@{p.nick}</div>
            </div>
            <RankBadge rank={p.rank} />
            <button className="btn btn-outline btn-sm" onClick={() => toggle(p.id)}><Icon name="plus" size={14} /> Add</button>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SettingsPage = ({ profile, setProfile, onLogout, theme, setTheme }) => {
  const [localProfile, setLocalProfile] = useState(profile);
  const [saved, setSaved] = useState(false);
  const [openRankPicker, setOpenRankPicker] = useState(false);
  const fileInput = useRef(null);

  const update = (patch) => setLocalProfile(p => ({ ...p, ...patch }));

  const onFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => update({ photo: reader.result });
    reader.readAsDataURL(file);
  };

  const save = () => {
    setProfile(localProfile);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const rankInfo = RANKS.find(r => r.v === localProfile.rank);

  return (
    <div className="screen-anim" style={{ maxWidth: 820 }}>
      <div className="page-header">
        <div>
          <div className="page-kicker">Account</div>
          <h1 className="page-title">Settings</h1>
          <p className="page-sub">Update your profile, rank, and preferences.</p>
        </div>
        <div className="row gap-10">
          {saved && <span className="text-dim" style={{ fontSize: 13, color: "var(--accent-ink)" }}>Saved ✓</span>}
          <button className="btn btn-primary" onClick={save}>Save changes</button>
        </div>
      </div>

      <div className="stack gap-20">
        <div className="card">
          <h3 className="serif" style={{ fontSize: 18, fontWeight: 400, margin: "0 0 16px" }}>Profile photo</h3>
          <div className="row gap-16" style={{ alignItems: "center" }}>
            <Avatar name={localProfile.firstName} src={localProfile.photo} size="lg" />
            <input ref={fileInput} type="file" accept="image/*" onChange={onFile} hidden />
            <button className="btn btn-outline btn-sm" onClick={() => fileInput.current.click()}>
              <Icon name="upload" size={14} /> Upload new
            </button>
            {localProfile.photo && <button className="btn btn-ghost btn-sm" onClick={() => update({ photo: null })}>Remove</button>}
          </div>
        </div>

        <div className="card">
          <h3 className="serif" style={{ fontSize: 18, fontWeight: 400, margin: "0 0 16px" }}>Identity</h3>
          <div className="grid-2">
            <div className="field">
              <label>First name</label>
              <input className="input" value={localProfile.firstName} onChange={e => update({ firstName: e.target.value })} />
            </div>
            <div className="field">
              <label>Last name</label>
              <input className="input" value={localProfile.lastName} onChange={e => update({ lastName: e.target.value })} />
            </div>
            <div className="field">
              <label>Nickname</label>
              <input className="input" value={localProfile.nickname} onChange={e => update({ nickname: e.target.value })} />
            </div>
            <div className="field">
              <label>Email</label>
              <input className="input" value={localProfile.email} onChange={e => update({ email: e.target.value })} />
            </div>
          </div>
          <div className="field" style={{ marginTop: 16 }}>
            <label>Bio</label>
            <textarea className="textarea" value={localProfile.bio} onChange={e => update({ bio: e.target.value })} />
          </div>
        </div>

        <div className="card">
          <div className="row justify-between">
            <div>
              <h3 className="serif" style={{ fontSize: 18, fontWeight: 400, margin: "0 0 4px" }}>Padel rank</h3>
              <div className="text-dim" style={{ fontSize: 13 }}>{rankInfo?.name} — {rankInfo?.desc}</div>
            </div>
            <button className="btn btn-outline" onClick={() => setOpenRankPicker(true)}>
              <RankBadge rank={localProfile.rank} /> Change
            </button>
          </div>
        </div>

        <div className="card">
          <h3 className="serif" style={{ fontSize: 18, fontWeight: 400, margin: "0 0 16px" }}>Security</h3>
          <div className="stack gap-12">
            <div className="row justify-between">
              <div>
                <div style={{ fontWeight: 500, fontSize: 14 }}>Password</div>
                <div className="text-dim" style={{ fontSize: 13 }}>Last changed 2 months ago</div>
              </div>
              <button className="btn btn-outline btn-sm">Change password</button>
            </div>
            <div className="hr" />
            <div className="row justify-between">
              <div>
                <div style={{ fontWeight: 500, fontSize: 14 }}>Two-factor auth</div>
                <div className="text-dim" style={{ fontSize: 13 }}>Protect your account with a second step</div>
              </div>
              <Switch on={localProfile.mfa || false} onChange={(v) => update({ mfa: v })} />
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="serif" style={{ fontSize: 18, fontWeight: 400, margin: "0 0 16px" }}>Preferences</h3>
          <div className="stack gap-14">
            <div className="row justify-between">
              <div>
                <div style={{ fontWeight: 500, fontSize: 14 }}>Dark mode</div>
                <div className="text-dim" style={{ fontSize: 13 }}>Easier on the eyes after late matches</div>
              </div>
              <Switch on={theme === "dark"} onChange={(v) => setTheme(v ? "dark" : "light")} />
            </div>
            <div className="hr" />
            <div className="row justify-between">
              <div>
                <div style={{ fontWeight: 500, fontSize: 14 }}>Match notifications</div>
                <div className="text-dim" style={{ fontSize: 13 }}>When someone joins your public match</div>
              </div>
              <Switch on={localProfile.notifMatches !== false} onChange={(v) => update({ notifMatches: v })} />
            </div>
            <div className="hr" />
            <div className="row justify-between">
              <div>
                <div style={{ fontWeight: 500, fontSize: 14 }}>Friend activity</div>
                <div className="text-dim" style={{ fontSize: 13 }}>When friends book a public match</div>
              </div>
              <Switch on={localProfile.notifFriends !== false} onChange={(v) => update({ notifFriends: v })} />
            </div>
          </div>
        </div>

        <div className="card" style={{ borderColor: "var(--danger-soft)" }}>
          <h3 className="serif" style={{ fontSize: 18, fontWeight: 400, margin: "0 0 8px", color: "var(--danger)" }}>Danger zone</h3>
          <div className="row justify-between">
            <div className="text-dim" style={{ fontSize: 13 }}>Sign out of this device or delete your account.</div>
            <div className="row gap-8">
              <button className="btn btn-outline" onClick={onLogout}>Sign out</button>
              <button className="btn btn-danger">Delete account</button>
            </div>
          </div>
        </div>
      </div>

      <Modal open={openRankPicker} onClose={() => setOpenRankPicker(false)} large>
        <div className="modal-header">
          <h2>Set your rank</h2>
          <button className="icon-btn" onClick={() => setOpenRankPicker(false)}><Icon name="x" /></button>
        </div>
        <div className="modal-body">
          <div className="stack gap-8">
            {RANKS.map(r => (
              <button key={r.v} className="rank-row" data-active={localProfile.rank === r.v}
                onClick={() => { update({ rank: r.v }); setOpenRankPicker(false); }}>
                <div className="rank-row-v" style={{ color: rankTierColor(r.tier) }}>{r.v}</div>
                <div>
                  <div className="rank-row-name">{r.name}</div>
                  <div className="rank-row-desc">{r.desc}</div>
                </div>
                <div style={{ width: 20, display: "grid", placeItems: "center", color: "var(--ink)" }}>
                  {localProfile.rank === r.v && <Icon name="check" size={16} />}
                </div>
              </button>
            ))}
          </div>
        </div>
      </Modal>
    </div>
  );
};
