import { useState, useRef } from 'react';
import { api } from './api.js';
import { useApp, useAction } from './hooks.js';
import { rankTierColor, dayLabel, nextDates, byTime, hasEnded, hours, compareRanks, formatPriceKM, readPhoto, PHOTO_ACCEPT, PASSWORD_HINT, checkNewPassword } from './data.js';
import { Icon, RankBadge, Avatar, Switch, Segmented, CourtArt, CourtLines, Modal, FriendPicker, FormError } from './components.jsx';

export const MatchCard = ({ match, onOpen }) => {
  const { venueById, playerById } = useApp();
  const venue = venueById(match.venueId);
  const court = venue.courtList.find(c => c.id === match.courtId);
  const d = dayLabel(match.date);
  const slotsFilled = match.players.length;
  const spotsLeft = 4 - slotsFilled;

  return (
    <button className="match-card" onClick={() => onOpen(match.id)} style={{ textAlign: "left", width: "100%" }}>
      <div className="row justify-between" style={{ alignItems: "flex-start", gap: 12 }}>
        <div>
          <div className="tiny mb-4">{d.today ? "Today" : d.full}</div>
          <div className="row gap-10" style={{ alignItems: "baseline" }}>
            <span className="match-time">{hours(match.start)}</span>
            <span className="text-dim num" style={{ fontSize: 13 }}>{match.durationMin} min</span>
          </div>
        </div>
        <span className="chip chip-solid chip-static num">{match.minRank}–{match.maxRank}</span>
      </div>

      <div style={{ fontFamily: "var(--display)", fontWeight: 700, lineHeight: 1.1, fontSize: 24, marginTop: 12 }}>{venue.name}</div>
      <div className="text-dim" style={{ fontSize: 13 }}>{court.name}, {venue.neighborhood}</div>

      {match.note && <div className="text-dim" style={{ fontSize: 13, marginTop: 10 }}>{match.note}</div>}

      <div className="row justify-between mt-16">
        <div className="match-slots">
          {Array.from({ length: 4 }).map((_, i) => {
            const p = match.players[i] ? playerById(match.players[i]) : null;
            return (
              <div key={i} className="slot-dot" data-filled={!!p} title={p?.name || "Open"}>
                {p ? p.name.charAt(0).toUpperCase() : <Icon name="plus" size={11} />}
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

export const MatchBoardPage = ({ onOpenMatch }) => {
  const { venues, ranks, matches: publicMatches } = useApp();
  const [day, setDay] = useState("all");
  const [venue, setVenue] = useState("all");
  const [rankMin, setRankMin] = useState("1.0");
  const [rankMax, setRankMax] = useState("7.0");

  const dayOpts = [{ value: "all", label: "Any day" }, ...nextDates(11).map(date => {
    const d = dayLabel(date);
    return { value: date, label: d.today ? "Today" : `${d.dow} ${d.dom}` };
  })];

  const filtered = [...publicMatches].sort(byTime).filter(m => {
    if (day !== "all" && m.date !== day) return false;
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
              {venues.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
            </select>
          </div>
          <div className="field" style={{ flex: 1, minWidth: 140 }}>
            <label>Rank (min)</label>
            <select className="select" value={rankMin} onChange={e => setRankMin(e.target.value)}>
              {ranks.map(r => <option key={r.v} value={r.v}>{r.v}</option>)}
            </select>
          </div>
          <div className="field" style={{ flex: 1, minWidth: 140 }}>
            <label>Rank (max)</label>
            <select className="select" value={rankMax} onChange={e => setRankMax(e.target.value)}>
              {ranks.map(r => <option key={r.v} value={r.v}>{r.v}</option>)}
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

export const MatchDetail = ({ matchId, onBack }) => {
  const {
    venueById, playerById, myId, profile, friends, matches, myMatches,
    joinMatch, leaveMatch, leaveReservation, cancelReservation, invite,
  } = useApp();
  const action = useAction();
  const [inviting, setInviting] = useState(false);
  const [selected, setSelected] = useState([]);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const match = myMatches.find(r => r.id === matchId) || matches.find(m => m.id === matchId);
  if (!match) {
    return (
      <div className="screen-anim">
        <button className="btn btn-ghost btn-sm" onClick={onBack} style={{ marginBottom: 16 }}>
          <Icon name="chevronLeft" size={14} /> Back
        </button>
        <div className="empty">This match is no longer available.</div>
      </div>
    );
  }
  const venue = venueById(match.venueId);
  const court = venue.courtList.find(c => c.id === match.courtId);
  const d = dayLabel(match.date);
  const players = match.players.map(playerById);
  const iAmHost = match.host === myId;
  const iAmIn = match.players.includes(myId);
  const spotsLeft = 4 - players.length;
  const rankFits = !match.minRank
    || (compareRanks(profile.rank, match.minRank) >= 0 && compareRanks(profile.rank, match.maxRank) <= 0);
  const leave = async () => {
    const isPrivate = match.visibility === "private";
    const left = await action.run(() => (isPrivate ? leaveReservation : leaveMatch)(match.id));
    // A private match is only visible to its players.
    if (left && isPrivate) onBack();
  };

  const closeInvite = () => { setInviting(false); setSelected([]); };
  const sendInvites = async () => {
    if (await action.run(() => invite(match.id, selected))) closeInvite();
  };
  const cancel = async () => {
    if (await action.run(() => cancelReservation(match.id))) onBack();
  };

  return (
    <div className="screen-anim">
      <button className="btn btn-ghost btn-sm" onClick={onBack} style={{ marginBottom: 16 }}>
        <Icon name="chevronLeft" size={14} /> Back
      </button>

      <div className="split">
        <div>
          <div className="page-kicker">{d.today ? "Today" : d.full}, {hours(match.start)}–{hours(match.start + match.durationMin / 60)}</div>
          <h1 className="page-title">{venue.name}</h1>
          <div className="text-dim" style={{ fontSize: 15, marginTop: 4 }}>{court.name}, {venue.neighborhood}, {match.durationMin} min session</div>

          {match.note && (
            <div className="card" style={{ marginTop: 20, color: "var(--ink-2)" }}>{match.note}</div>
          )}

          <h3 className="display" style={{ fontSize: 28, marginTop: 32, marginBottom: 12 }}>Players ({players.length}/4)</h3>
          <div className="stack gap-8">
            {players.map((p) => (
              <div key={p.id} className="card card-pad-sm row gap-12" style={{ alignItems: "center" }}>
                <Avatar name={p.name} src={p.avatarUrl} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 500 }}>{p.name} {match.host === p.id && <span className="text-dim" style={{ fontSize: 12, fontWeight: 400 }}>(host)</span>}</div>
                  <div className="text-dim" style={{ fontSize: 12 }}>@{p.nick}</div>
                </div>
                <RankBadge rank={p.rank} />
              </div>
            ))}
            {Array.from({ length: 4 - players.length }).map((_, i) => (
              <div key={"empty" + i} className="card card-pad-sm card-open row gap-12" style={{ alignItems: "center" }}>
                <div className="avatar"><Icon name="plus" size={16} /></div>
                <div style={{ flex: 1 }} className="text-dim">{match.minRank ? `Open spot, ranks ${match.minRank}–${match.maxRank}` : "Open spot"}</div>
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
              {match.minRank && <div className="row justify-between"><span className="text-dim">Rank range</span><span className="num">{match.minRank}–{match.maxRank}</span></div>}
              {match.price && <div className="row justify-between"><span className="text-dim">Price split</span><span className="num">{formatPriceKM(Math.ceil(match.price / 4))}/person</span></div>}
            </div>

            <div className="hr" />

            {hasEnded(match) ? (
              <div className="text-dim" style={{ fontSize: 13, textAlign: "center" }}>This match is over.</div>
            ) : iAmHost ? (
              <div className="stack gap-10">
                <div className="text-dim" style={{ fontSize: 13, textAlign: "center" }}>You're hosting this match.</div>
                <button className="btn btn-outline btn-block" onClick={() => setInviting(true)} disabled={spotsLeft === 0}>Invite more friends</button>
                <button className="btn btn-danger btn-block" onClick={() => setConfirmCancel(true)}>Cancel reservation</button>
              </div>
            ) : iAmIn ? (
              <div className="stack gap-10">
                <div className="text-dim" style={{ fontSize: 13, textAlign: "center" }}>You're in this match.</div>
                <button className="btn btn-outline btn-block" disabled={action.busy} onClick={leave}>Leave match</button>
              </div>
            ) : spotsLeft > 0 && !rankFits ? (
              <div className="text-dim" style={{ fontSize: 13, textAlign: "center" }}>
                This match is for ranks {match.minRank} to {match.maxRank}. Your rank is {profile.rank}.
              </div>
            ) : spotsLeft > 0 ? (
              <button className="btn btn-primary btn-lg btn-block" disabled={action.busy} onClick={() => action.run(() => joinMatch(match.id))}>Join match</button>
            ) : (
              <button className="btn" disabled>Match full</button>
            )}
            {!inviting && !confirmCancel && <FormError>{action.error}</FormError>}
          </div>
        </div>
      </div>

      <FriendPicker
        open={inviting} onClose={closeInvite}
        candidates={friends.filter(id => !match.players.includes(id))} max={spotsLeft} selected={selected}
        onToggle={(id) => setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id])}
        footer={<>
          <FormError>{action.error}</FormError>
          <button className="btn btn-primary" disabled={action.busy || selected.length === 0} onClick={sendInvites}>Add to match</button>
        </>}
      />

      <Modal open={confirmCancel} onClose={() => setConfirmCancel(false)}>
        <div className="modal-header"><h2>Cancel this reservation?</h2></div>
        <div className="modal-body">
          The court at {venue.name} is released and everyone is removed from the match. This can't be undone.
          <FormError>{action.error}</FormError>
        </div>
        <div className="modal-footer">
          <button className="btn btn-outline" onClick={() => setConfirmCancel(false)}>Keep it</button>
          <button className="btn btn-danger" disabled={action.busy} onClick={cancel}>Cancel reservation</button>
        </div>
      </Modal>
    </div>
  );
};

export const ProfilePage = ({ onEdit }) => {
  const { profile, ranks, venueById, myMatches } = useApp();
  const played = myMatches.filter(hasEnded).reverse();
  const hosted = played.filter(m => m.kind === "Hosted").length;
  const rankInfo = ranks.find(r => r.v === profile.rank);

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
          <div className="stat-value">{played.length}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Hosted</div>
          <div className="stat-value">{hosted}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Joined</div>
          <div className="stat-value">{played.length - hosted}</div>
        </div>
      </div>

      <h3 className="display" style={{ fontSize: 30, margin: "0 0 12px" }}>Match history</h3>
      {played.length === 0 ? (
        <div className="empty">No matches played yet. Reserve a court or join one from the match board.</div>
      ) : (
        <div className="stack gap-10">
          {played.map(r => {
              const v = venueById(r.venueId);
              const c = v.courtList.find(x => x.id === r.courtId);
              const d = dayLabel(r.date);
              return (
                <div key={r.id} className="card card-pad-sm row gap-16" style={{ alignItems: "center" }}>
                  <div className="center" style={{ width: 56, height: 56, borderRadius: "var(--r)", background: "var(--bg-sunken)", flexDirection: "column", gap: 2 }}>
                    <span className="tiny" style={{ letterSpacing: 0 }}>{d.dow}</span>
                    <span className="display" style={{ fontSize: 30, lineHeight: 1 }}>{d.dom}</span>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 500 }}>{v.name}</div>
                    <div className="text-dim" style={{ fontSize: 12 }}>{c.name}, <span className="num">{hours(r.start)}–{hours(r.start + r.durationMin / 60)}</span></div>
                  </div>
                  <span className="chip chip-outline chip-static">{r.kind}</span>
                  <span className="chip chip-outline chip-static num">{r.durationMin} min</span>
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
};

export const MyMatchesPage = ({ onOpenMatch, onOpenReserve }) => {
  const { venueById, myMatches } = useApp();
  const [filter, setFilter] = useState("upcoming");
  const past = myMatches.filter(hasEnded).reverse();
  const upcoming = myMatches.filter(m => !hasEnded(m));
  const shown = filter === "past" ? past : upcoming;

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
        { value: "upcoming", label: `Upcoming (${upcoming.length})` },
        { value: "past", label: `Past (${past.length})` },
      ]} />

      <div className="mt-20">
        {filter === "past" && past.length === 0 ? (
          <div className="empty">No past matches yet.</div>
        ) : shown.length === 0 ? (
          <div className="empty">
            <div style={{ fontFamily: "var(--display)", fontWeight: 700, lineHeight: 1.1, fontSize: 30, color: "var(--ink-2)", marginBottom: 8 }}>No upcoming matches</div>
            <div style={{ fontSize: 14 }}>Book a court to see it here.</div>
            <button className="btn btn-primary btn-lg" onClick={onOpenReserve} style={{ marginTop: 20 }}>Reserve a court</button>
          </div>
        ) : (
          <div className="grid-2">
            {shown.map(r => {
              const v = venueById(r.venueId);
              const c = v.courtList.find(x => x.id === r.courtId);
              const d = dayLabel(r.date);
              return (
                <button key={r.id} className="match-card" onClick={() => onOpenMatch(r.id)} style={{ textAlign: "left" }}>
                  <div className="row justify-between">
                    <div>
                      <div className="tiny mb-4">{d.today ? "Today" : d.full}</div>
                      <div className="match-time">{hours(r.start)}</div>
                    </div>
                    <div className="row gap-6">
                      <span className="chip chip-outline chip-static">{r.kind}</span>
                      <span className="chip chip-outline chip-static">{r.visibility}</span>
                    </div>
                  </div>
                  <div style={{ fontFamily: "var(--display)", fontWeight: 700, lineHeight: 1.1, fontSize: 24, marginTop: 12 }}>{v.name}</div>
                  <div className="text-dim" style={{ fontSize: 13 }}>{c.name}, <span className="num">{r.durationMin} min</span></div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export const HomePage = ({ setCurrent, onOpenVenue, onOpenMatch, onOpenReserve }) => {
  const { profile, venues, ranks, venueById, myMatches, matches } = useApp();
  const next = myMatches.find(m => !hasEnded(m));
  const nextPublic = [...matches]
    .filter(m => m.players.length < 4 && !m.players.includes(profile.id))
    .sort(byTime)
    .slice(0, 3);
  const nearVenues = [...venues].sort((a, b) => a.distance - b.distance).slice(0, 3);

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

      <div className="split split-even" style={{ marginBottom: 32 }}>
        <div className="card next-match">
          <div className="label">Next match</div>
          {next ? (
            <>
              <div className="where">
                {venueById(next.venueId).name}
              </div>
              <div className="when">
                {dayLabel(next.date).full}, <span className="num">{hours(next.start)}–{hours(next.start + next.durationMin / 60)}</span>
              </div>
              <div className="row gap-8 mt-16">
                <button className="btn btn-dark btn-sm" onClick={() => onOpenMatch(next.id)}>View details</button>
                <button className="btn btn-tint btn-sm">Get directions</button>
              </div>
            </>
          ) : (
            <>
              <div className="where">No upcoming matches</div>
              <div className="when">Reserve a court to get started.</div>
              <button className="btn btn-dark btn-sm mt-16" onClick={onOpenReserve}>Reserve now</button>
            </>
          )}
          <CourtLines />
        </div>

        <div className="stack gap-16">
          <div className="stat">
            <div className="stat-label">Matches played</div>
            <div className="stat-value">{myMatches.filter(hasEnded).length}</div>
          </div>
          <div className="stat">
            <div className="stat-label">Your rank</div>
            <div className="row gap-10" style={{ alignItems: "baseline" }}>
              <div className="stat-value">{profile.rank}</div>
              <div className="text-dim" style={{ fontSize: 13 }}>{ranks.find(r => r.v === profile.rank)?.name}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="row justify-between mb-16">
        <h3 className="display" style={{ fontSize: 30, margin: 0 }}>Open matches near you</h3>
        <button className="see-all" onClick={() => setCurrent("board")}>See all</button>
      </div>
      {nextPublic.length === 0 && <div className="empty">No open matches right now.</div>}
      <div className="grid-3" style={{ marginBottom: 32 }}>
        {nextPublic.map(m => <MatchCard key={m.id} match={m} onOpen={onOpenMatch} />)}
      </div>

      <div className="row justify-between mb-16">
        <h3 className="display" style={{ fontSize: 30, margin: 0 }}>Venues nearby</h3>
        <button className="see-all" onClick={() => setCurrent("venues")}>See all</button>
      </div>
      <div className="grid-3">
        {nearVenues.map(v => (
          <button key={v.id} className="card venue-tile" onClick={() => onOpenVenue(v.id)}>
            <div className="venue-tile-img"><CourtArt venue={v} /></div>
            <div className="venue-tile-body">
            <div style={{ fontFamily: "var(--display)", fontWeight: 700, lineHeight: 1.1, fontSize: 24 }}>{v.name}</div>
            <div className="row justify-between mt-4">
              <span className="text-dim" style={{ fontSize: 13 }}>{v.neighborhood}, <span className="num">{v.distance} km</span></span>
              <span className="num" style={{ fontSize: 14, fontWeight: 600 }}>{formatPriceKM(v.prices[60])}/h</span>
            </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export const FriendsPage = () => {
  const { users, friends, myId, setFriend, setNotice } = useApp();
  const [pending, setPending] = useState(null);
  const [query, setQuery] = useState("");
  const friendsList = users.filter(p => friends.includes(p.id));
  const others = users.filter(p => p.id !== myId && !friends.includes(p.id) && (query === "" || p.name.toLowerCase().includes(query.toLowerCase()) || p.nick.toLowerCase().includes(query.toLowerCase())));

  const toggle = async (id) => {
    setPending(id);
    try {
      await setFriend(id, !friends.includes(id));
    } catch (err) {
      setNotice(err.message);
    } finally {
      setPending(null);
    }
  };

  return (
    <div className="screen-anim">
      <div className="page-header">
        <div>
          <div className="page-kicker">Your network</div>
          <h1 className="page-title">Friends</h1>
          <p className="page-sub">Invite players you've met to get rematches faster.</p>
        </div>
      </div>

      <h3 className="display" style={{ fontSize: 28, margin: "0 0 12px" }}>Your friends ({friendsList.length})</h3>
      {friendsList.length === 0 ? (
        <div className="empty">No friends yet. Add someone from the suggestions below.</div>
      ) : (
        <div className="grid-2">
          {friendsList.map(p => (
            <div key={p.id} className="card card-pad-sm row gap-12" style={{ alignItems: "center" }}>
              <Avatar name={p.name} src={p.avatarUrl} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 500 }}>{p.name}</div>
                <div className="text-dim" style={{ fontSize: 12 }}>@{p.nick}</div>
              </div>
              <RankBadge rank={p.rank} />
              <button className="btn btn-ghost btn-sm" disabled={pending === p.id} onClick={() => toggle(p.id)}>Remove</button>
            </div>
          ))}
        </div>
      )}

      <div className="row justify-between" style={{ margin: "32px 0 12px" }}>
        <h3 className="display" style={{ fontSize: 28, margin: 0 }}>Suggestions</h3>
        <div className="search-bar" style={{ background: "var(--bg-raised)", maxWidth: 280 }}>
          <Icon name="search" size={16} />
          <input placeholder="Find players" value={query} onChange={e => setQuery(e.target.value)} />
        </div>
      </div>
      <div className="grid-2">
        {others.map(p => (
          <div key={p.id} className="card card-pad-sm row gap-12" style={{ alignItems: "center" }}>
            <Avatar name={p.name} src={p.avatarUrl} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 500 }}>{p.name}</div>
              <div className="text-dim" style={{ fontSize: 12 }}>@{p.nick}</div>
            </div>
            <RankBadge rank={p.rank} />
            <button className="btn btn-outline btn-sm" disabled={pending === p.id} onClick={() => toggle(p.id)}><Icon name="plus" size={14} /> Add</button>
          </div>
        ))}
      </div>
    </div>
  );
};

const ChangePasswordModal = ({ onClose }) => {
  const { setNotice } = useApp();
  const { busy, error, run } = useAction();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (await run(() => { checkNewPassword(next); return api.changePassword(current, next); })) {
      setNotice("Password changed.");
      onClose();
    }
  };

  return (
    <Modal open onClose={onClose}>
      <form onSubmit={submit}>
        <div className="modal-header">
          <h2>Change password</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="x" /></button>
        </div>
        <div className="modal-body stack gap-16">
          <div className="field">
            <label htmlFor="current-password">Current password</label>
            <input id="current-password" className="input" type="password" autoComplete="current-password" required value={current} onChange={e => setCurrent(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="new-password">New password</label>
            <input id="new-password" className="input" type="password" autoComplete="new-password" required value={next} onChange={e => setNext(e.target.value)} />
            <div className="text-dim" style={{ fontSize: 13 }}>{PASSWORD_HINT}</div>
          </div>
          <FormError>{error}</FormError>
        </div>
        <div className="modal-footer">
          <button className="btn btn-primary" disabled={busy}>Change password</button>
        </div>
      </form>
    </Modal>
  );
};

export const SettingsPage = ({ onLogout, theme, setTheme }) => {
  const { profile, ranks, saveProfile } = useApp();
  const saving = useAction();
  const [changingPassword, setChangingPassword] = useState(false);
  const [localProfile, setLocalProfile] = useState(profile);
  const [saved, setSaved] = useState(false);
  const [openRankPicker, setOpenRankPicker] = useState(false);
  const fileInput = useRef(null);

  const update = (patch) => setLocalProfile(p => ({ ...p, ...patch }));

  const onFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const { error, ...photo } = readPhoto(file);
    saving.setError(error || "");
    if (!error) update(photo);
  };

  const save = async () => {
    const { firstName, lastName, nickname, bio, rank, photo, photoFile } = localProfile;
    const ok = await saving.run(async () => {
      setLocalProfile(await saveProfile({ firstName, lastName, nickname, bio, rank, photo, photoFile }));
    });
    setSaved(ok);
    if (ok) setTimeout(() => setSaved(false), 2000);
  };

  const rankInfo = ranks.find(r => r.v === localProfile.rank);

  return (
    <div className="screen-anim" style={{ maxWidth: 820 }}>
      <div className="page-header">
        <div>
          <div className="page-kicker">Account</div>
          <h1 className="page-title">Settings</h1>
          <p className="page-sub">Update your profile, rank, and preferences.</p>
        </div>
        <div className="row gap-10">
          {saved && <span className="text-dim" style={{ fontSize: 13, color: "var(--accent-ink)" }}>Saved</span>}
          <button className="btn btn-primary" onClick={save} disabled={saving.busy || !localProfile.firstName.trim() || !localProfile.nickname.trim()}>{saving.busy ? "Saving…" : "Save changes"}</button>
        </div>
      </div>

      <FormError>{saving.error}</FormError>

      <div className="stack gap-20">
        <div className="card">
          <h3 className="display" style={{ fontSize: 24, margin: "0 0 16px" }}>Profile photo</h3>
          <div className="row gap-16" style={{ alignItems: "center" }}>
            <Avatar name={localProfile.firstName} src={localProfile.photo} size="lg" />
            <input ref={fileInput} type="file" accept={PHOTO_ACCEPT} onChange={onFile} hidden />
            <button className="btn btn-outline btn-sm" onClick={() => fileInput.current.click()}>
              <Icon name="upload" size={14} /> Upload new
            </button>
            {localProfile.photo && <button className="btn btn-ghost btn-sm" onClick={() => update({ photo: null, photoFile: null })}>Remove</button>}
          </div>
        </div>

        <div className="card">
          <h3 className="display" style={{ fontSize: 24, margin: "0 0 16px" }}>Identity</h3>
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
              <input className="input" value={localProfile.email} readOnly />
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
              <h3 className="display" style={{ fontSize: 24, margin: "0 0 4px" }}>Padel rank</h3>
              <div className="text-dim" style={{ fontSize: 13 }}>{rankInfo?.name}. {rankInfo?.desc}</div>
            </div>
            <button className="btn btn-outline" onClick={() => setOpenRankPicker(true)}>
              <RankBadge rank={localProfile.rank} /> Change
            </button>
          </div>
        </div>

        <div className="card">
          <h3 className="display" style={{ fontSize: 24, margin: "0 0 16px" }}>Security</h3>
          <div className="stack gap-12">
            <div className="row justify-between">
              <div>
                <div style={{ fontWeight: 500, fontSize: 14 }}>Password</div>
                <div className="text-dim" style={{ fontSize: 13 }}>{PASSWORD_HINT}</div>
              </div>
              <button className="btn btn-outline btn-sm" onClick={() => setChangingPassword(true)}>Change password</button>
            </div>
            <div className="hr" />
            <div className="row justify-between">
              <div>
                <div style={{ fontWeight: 500, fontSize: 14 }}>Two-factor auth</div>
                <div className="text-dim" style={{ fontSize: 13 }}>Not available yet</div>
              </div>
              <Switch on={false} label="Two-factor auth" disabled />
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="display" style={{ fontSize: 24, margin: "0 0 16px" }}>Preferences</h3>
          <div className="stack gap-14">
            <div className="row justify-between">
              <div>
                <div style={{ fontWeight: 500, fontSize: 14 }}>Dark mode</div>
                <div className="text-dim" style={{ fontSize: 13 }}>Easier on the eyes after late matches</div>
              </div>
              <Switch label="Dark mode" on={theme === "dark"} onChange={(v) => setTheme(v ? "dark" : "light")} />
            </div>
            <div className="hr" />
            <div className="row justify-between">
              <div>
                <div style={{ fontWeight: 500, fontSize: 14 }}>Match notifications</div>
                <div className="text-dim" style={{ fontSize: 13 }}>Not available yet</div>
              </div>
              <Switch on={false} label="Match notifications" disabled />
            </div>
            <div className="hr" />
            <div className="row justify-between">
              <div>
                <div style={{ fontWeight: 500, fontSize: 14 }}>Friend activity</div>
                <div className="text-dim" style={{ fontSize: 13 }}>Not available yet</div>
              </div>
              <Switch on={false} label="Friend activity" disabled />
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="display" style={{ fontSize: 24, margin: "0 0 8px", color: "var(--danger)" }}>Danger zone</h3>
          <div className="row justify-between">
            <div className="text-dim" style={{ fontSize: 13 }}>Sign out of this device. Deleting your account isn't available yet.</div>
            <div className="row gap-8">
              <button className="btn btn-outline" onClick={onLogout}>Sign out</button>
              <button className="btn btn-danger" disabled>Delete account</button>
            </div>
          </div>
        </div>
      </div>

      {changingPassword && <ChangePasswordModal onClose={() => setChangingPassword(false)} />}

      <Modal open={openRankPicker} onClose={() => setOpenRankPicker(false)} large>
        <div className="modal-header">
          <h2>Set your rank</h2>
          <button className="icon-btn" onClick={() => setOpenRankPicker(false)}><Icon name="x" /></button>
        </div>
        <div className="modal-body">
          <div className="stack gap-8">
            {ranks.map(r => (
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
