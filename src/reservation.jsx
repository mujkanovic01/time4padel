import { useState, useEffect, useCallback } from 'react';
import { api } from './api.js';
import { useApp, useAction } from './hooks.js';
import { dayLabel, nextDates, hours, rangeIsFree, compareRanks, ranksInRange, formatPriceKM } from './data.js';
import { Icon, Avatar, Segmented, Modal, FriendPicker, FormError } from './components.jsx';
import { VenuePicker } from './venues.jsx';

const MAX_INVITED = 3;
const DAYS_SHOWN = 11;

// Without a `startVenueId` the player picks the venue first.
export const ReservationFlow = ({ startVenueId, onCancel, onDone }) => {
  const { venueById, playerById, friends, ranks, reserve } = useApp();
  const [venueId, setVenueId] = useState(startVenueId);
  const [changingVenue, setChangingVenue] = useState(false);
  const venue = venueById(venueId);
  const [courtId, setCourtId] = useState(venue?.courtList[0]?.id);
  const [dates] = useState(() => nextDates(DAYS_SHOWN));
  const [date, setDate] = useState(dates[0]);
  const [duration, setDuration] = useState(90);
  const [startH, setStartH] = useState(null);
  const [visibility, setVisibility] = useState("private");
  const [invited, setInvited] = useState([]);
  const [minRank, setMinRank] = useState("3.0");
  const [maxRank, setMaxRank] = useState("4.0");
  const [note, setNote] = useState("");
  const [showFriends, setShowFriends] = useState(false);
  const [created, setCreated] = useState(null);
  const [slots, setSlots] = useState(null);
  const [slotsError, setSlotsError] = useState("");
  const booking = useAction();

  const loadSlots = useCallback(() => {
    if (!venueId) return undefined;
    let stale = false;
    setSlots(null);
    setSlotsError("");
    api.slots(venueId, courtId, date)
      .then(s => { if (!stale) setSlots(s); })
      .catch(err => { if (!stale) setSlotsError(err.message); });
    return () => { stale = true; };
  }, [venueId, courtId, date]);
  useEffect(loadSlots, [loadSlots]);

  // Courts and free times belong to a venue; the other choices carry over.
  const pickVenue = (id) => {
    if (id !== venueId) {
      setVenueId(id);
      setCourtId(venueById(id).courtList[0]?.id);
      setStartH(null);
      booking.setError("");
    }
    setChangingVenue(false);
    window.scrollTo(0, 0);
  };

  if (!venue || changingVenue) {
    return (
      <VenuePicker
        currentId={venueId} onPick={pickVenue}
        onBack={() => (venue ? setChangingVenue(false) : onCancel())}
      />
    );
  }

  const goBack = () => {
    if (startVenueId) return onCancel();
    setVenueId(undefined);
    setStartH(null);
  };

  const selectedValid = startH !== null && slots !== null && rangeIsFree(slots, startH, duration);
  const endH = startH !== null ? startH + duration / 60 : null;
  const price = venue.prices[duration];

  const canConfirm = !booking.busy && selectedValid && (visibility === "private" || compareRanks(minRank, maxRank) <= 0);

  const confirm = async () => {
    const isPublic = visibility === "public";
    const ok = await booking.run(async () => {
      setCreated(await reserve({
        venueId, courtId, date, start: startH, durationMin: duration, visibility, invited,
        minRank: isPublic ? minRank : null,
        maxRank: isPublic ? maxRank : null,
        note: isPublic ? note : "",
      }));
    });
    if (!ok) {
      // Someone may have taken the slot in the meantime.
      setStartH(null);
      loadSlots();
    }
  };

  const toggleFriend = (id) => {
    setInvited(v => v.includes(id) ? v.filter(x => x !== id) : [...v, id].slice(0, MAX_INVITED));
  };

  return (
    <div className="screen-anim">
      <button className="btn btn-ghost btn-sm" onClick={goBack} style={{ marginBottom: 16 }}>
        <Icon name="chevronLeft" size={14} /> Back
      </button>

      <div className="page-header" style={{ alignItems: "flex-start" }}>
        <div>
          <div className="page-kicker">New reservation</div>
          <h1 className="page-title">{venue.name}</h1>
          <p className="page-sub">Choose a court, day, and time. Invite friends or open the match to the public board.</p>
        </div>
        <button className="btn btn-outline" onClick={() => setChangingVenue(true)}>Change venue</button>
      </div>

      <div className="split">
        <div className="stack gap-20">
          <div className="card">
            <div className="row justify-between mb-12">
              <h3 className="display" style={{ fontSize: 24, margin: 0 }}>Court</h3>
              <span className="text-dim" style={{ fontSize: 13 }}>{venue.courtList.length} available</span>
            </div>
            <div className="row gap-8 flex-wrap">
              {venue.courtList.map(c => (
                <button
                  key={c.id}
                  className="chip"
                  aria-pressed={courtId === c.id}
                  onClick={() => { setCourtId(c.id); setStartH(null); }}
                  style={{ padding: "8px 14px", fontSize: 13 }}
                >
                  {c.name} <span style={{ fontWeight: 400 }}>{c.type}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="row justify-between mb-12">
              <h3 className="display" style={{ fontSize: 24, margin: 0 }}>Date</h3>
              <span className="text-dim" style={{ fontSize: 13 }}>Next 11 days</span>
            </div>
            <div className="day-strip">
              {dates.map(day => {
                const d = dayLabel(day);
                return (
                  <button key={day} className="day-pill" data-active={date === day} onClick={() => { setDate(day); setStartH(null); }}>
                    <span className="dow">{d.today ? "Today" : d.dow}</span>
                    <span className="dom">{d.dom}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="card">
            <div className="row justify-between mb-12 flex-wrap gap-10">
              <h3 className="display" style={{ fontSize: 24, margin: 0 }}>Time slot</h3>
              <Segmented value={duration} onChange={(v) => { setDuration(v); setStartH(null); }} options={[
                { value: 30, label: "30m" }, { value: 60, label: "60m" },
                { value: 90, label: "90m" }, { value: 120, label: "120m" },
              ]} />
            </div>

            <FormError>{slotsError}</FormError>
            {slotsError && <button className="btn btn-outline btn-sm mt-8" onClick={loadSlots}>Try again</button>}
            {!slots && !slotsError && <div className="text-dim">Loading times…</div>}
            <div className="slot-grid">
              {(slots || []).map((s, i) => {
                let state = "free";
                const isSelected = startH === s.h;
                const inRange = startH !== null && s.h > startH && s.h < (startH + duration / 60);
                const rangeOk = rangeIsFree(slots, s.h, duration);
                if (s.state === "taken") state = "taken";
                else if (s.state === "closed") state = "closed";
                else if (isSelected) state = "selected";
                else if (inRange) state = "in-range";
                return (
                  <button
                    key={i}
                    className="slot"
                    data-state={state}
                    disabled={s.state !== "free" || !rangeOk}
                    onClick={() => rangeOk && setStartH(s.h)}
                    title={!rangeOk && s.state === "free" ? "Not enough consecutive time" : ""}
                  >
                    {hours(s.h)}
                  </button>
                );
              })}
            </div>

            <div className="row gap-16 flex-wrap" style={{ marginTop: 14, fontSize: 12, color: "var(--ink-3)" }}>
              <span className="row gap-6"><span style={{ width: 10, height: 10, borderRadius: "var(--r)", background: "var(--accent)" }} /> Selected</span>
              <span className="row gap-6"><span style={{ width: 10, height: 10, borderRadius: "var(--r)", background: "var(--accent-soft)" }} /> In range</span>
              <span className="row gap-6"><span style={{ width: 10, height: 10, borderRadius: "var(--r)", background: "var(--line-2)" }} /> Free</span>
              <span className="row gap-6"><span style={{ width: 10, height: 10, borderRadius: "var(--r)", border: "1px solid var(--ink-4)" }} /> Booked</span>
            </div>
          </div>

          <div className="card">
            <div className="row justify-between mb-12">
              <h3 className="display" style={{ fontSize: 24, margin: 0 }}>Visibility</h3>
            </div>
            <div className="grid-2">
              <button
                className="card card-pad-sm"
                onClick={() => setVisibility("private")}
                style={{ textAlign: "left", border: visibility === "private" ? "3px solid var(--accent)" : "3px solid var(--line-2)", padding: 14, cursor: "pointer" }}
              >
                <div className="row gap-8 mb-8"><Icon name="lock" size={16} /><span style={{ fontWeight: 500 }}>Private match</span></div>
                <div className="text-dim" style={{ fontSize: 13 }}>Just you and friends you invite. Hidden from the match board.</div>
              </button>
              <button
                className="card card-pad-sm"
                onClick={() => setVisibility("public")}
                style={{ textAlign: "left", border: visibility === "public" ? "3px solid var(--accent)" : "3px solid var(--line-2)", padding: 14, cursor: "pointer" }}
              >
                <div className="row gap-8 mb-8"><Icon name="globe" size={16} /><span style={{ fontWeight: 500 }}>Public match</span></div>
                <div className="text-dim" style={{ fontSize: 13 }}>Open seats join the board. Players in your rank range can request in.</div>
              </button>
            </div>

            {visibility === "public" && (
              <div className="stack gap-16" style={{ marginTop: 16 }}>
                <div className="field">
                  <label>Allowed rank range</label>
                  <div className="row gap-10 flex-wrap">
                    <select className="select" value={minRank} onChange={e => setMinRank(e.target.value)} style={{ flex: 1, minWidth: 120 }}>
                      {ranks.map(r => <option key={r.v} value={r.v}>{r.v} {r.name}</option>)}
                    </select>
                    <span className="text-dim">to</span>
                    <select className="select" value={maxRank} onChange={e => setMaxRank(e.target.value)} style={{ flex: 1, minWidth: 120 }}>
                      {ranks.map(r => <option key={r.v} value={r.v}>{r.v} {r.name}</option>)}
                    </select>
                  </div>
                  <div className="text-dim" style={{ fontSize: 12, marginTop: 6 }}>
                    {compareRanks(minRank, maxRank) > 0
                      ? <span style={{ color: "var(--danger)" }}>Minimum rank must be ≤ maximum rank.</span>
                      : `${ranksInRange(ranks, minRank, maxRank).length} rank tiers can join.`}
                  </div>
                </div>

                <div className="field">
                  <label>Note for the board (optional)</label>
                  <textarea className="textarea" value={note} onChange={e => setNote(e.target.value)} placeholder="e.g. Friendly intensity, looking for 2 more" />
                </div>
              </div>
            )}
          </div>

          <div className="card">
            <div className="row justify-between mb-12">
              <h3 className="display" style={{ fontSize: 24, margin: 0 }}>Invite friends</h3>
              <button className="btn btn-outline btn-sm" onClick={() => setShowFriends(true)}>
                <Icon name="plus" size={14} /> Add
              </button>
            </div>
            {invited.length === 0 ? (
              <div className="text-dim" style={{ fontSize: 13 }}>No one invited yet. You can invite up to 3 friends.</div>
            ) : (
              <div className="row gap-8 flex-wrap">
                {invited.map(id => {
                  const p = playerById(id);
                  return (
                    <div key={id} className="chip" style={{ padding: "4px 10px 4px 4px", background: "var(--bg-sunken)", color: "var(--ink)" }}>
                      <Avatar name={p.name} src={p.avatarUrl} size="xs" />
                      <span>{p.nick}</span>
                      <button onClick={() => toggleFriend(id)} style={{ padding: 2 }}><Icon name="x" size={12} /></button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="card" style={{ position: "sticky", top: 88 }}>
            <div className="tiny mb-8">Summary</div>
            <div className="display" style={{ fontSize: 30 }}>{venue.name}</div>
            <div className="text-dim" style={{ fontSize: 13, marginTop: 2 }}>{venue.courtList.find(c => c.id === courtId)?.name}</div>

            <div className="hr" />

            <div className="stack gap-10" style={{ fontSize: 14 }}>
              <div className="row justify-between">
                <span className="text-dim">Date</span>
                <span>{dayLabel(date).full}</span>
              </div>
              <div className="row justify-between">
                <span className="text-dim">Time</span>
                <span className="num">
                  {startH !== null ? `${hours(startH)}–${hours(endH)}` : "—"}
                </span>
              </div>
              <div className="row justify-between">
                <span className="text-dim">Duration</span>
                <span className="num">{duration} min</span>
              </div>
              <div className="row justify-between">
                <span className="text-dim">Visibility</span>
                <span style={{ textTransform: "capitalize" }}>{visibility}</span>
              </div>
              {visibility === "public" && (
                <div className="row justify-between">
                  <span className="text-dim">Ranks</span>
                  <span className="num">{minRank} – {maxRank}</span>
                </div>
              )}
              <div className="row justify-between">
                <span className="text-dim">Friends invited</span>
                <span className="num">{invited.length}</span>
              </div>
            </div>

            <div className="hr" />

            <div className="row justify-between" style={{ alignItems: "baseline" }}>
              <span className="text-dim" style={{ fontSize: 13 }}>Total</span>
              <span className="display" style={{ fontSize: 36 }}>{formatPriceKM(price)}</span>
            </div>

            <button
              className="btn btn-primary btn-lg btn-block"
              disabled={!canConfirm}
              onClick={confirm}
              style={{ marginTop: 16 }}
            >
              {booking.busy ? "Reserving…" : "Confirm reservation"}
            </button>
            <FormError>{booking.error}</FormError>
            {!selectedValid && <div className="text-dim" style={{ fontSize: 12, marginTop: 8, textAlign: "center" }}>Pick a time slot to continue</div>}
          </div>
        </div>
      </div>

      <FriendPicker
        open={showFriends} onClose={() => setShowFriends(false)}
        candidates={friends} selected={invited} onToggle={toggleFriend} max={MAX_INVITED}
        footer={<button className="btn btn-primary" onClick={() => setShowFriends(false)}>Done</button>}
      />

      <Modal open={created !== null} onClose={() => onDone(created.id)}>
        <div className="modal-header">
          <h2>Reservation confirmed</h2>
          <button className="icon-btn" onClick={() => onDone(created.id)} aria-label="Close"><Icon name="x" /></button>
        </div>
        <div className="modal-body">
          <div className="center" style={{ width: 72, height: 72, borderRadius: "var(--r)", background: "var(--accent-soft)", color: "var(--accent-ink)", margin: "0 auto 16px" }}>
            <Icon name="check" size={32} />
          </div>
          <p style={{ textAlign: "center", marginTop: 0 }}>
            Your {duration}-min slot at {venue.name} on {dayLabel(date).full} at {startH !== null ? hours(startH) : ""} is locked in.
          </p>
          <div className="card card-pad-sm" style={{ marginTop: 16 }}>
            <div className="row justify-between"><span className="text-dim">Court</span><span>{venue.courtList.find(c => c.id === courtId)?.name}</span></div>
            <div className="row justify-between mt-8"><span className="text-dim">Total</span><span className="num">{formatPriceKM(created?.price ?? price)}</span></div>
            {visibility === "public" && <div className="row justify-between mt-8"><span className="text-dim">Visibility</span><span>Public (ranks {minRank}–{maxRank})</span></div>}
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-primary" onClick={() => onDone(created.id)}>View in My Matches <Icon name="chevronRight" size={14} /></button>
        </div>
      </Modal>
    </div>
  );
};
