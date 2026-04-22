import { useState, useMemo } from 'react';
import {
  venueById, playerById, dayLabel, hours, buildSlots, rangeIsFree,
  compareRanks, ranksInRange, formatPriceKM, RANKS
} from './data.js';
import { Icon, Avatar, RankBadge, Segmented, Modal } from './components.jsx';

export const ReservationFlow = ({ venueId, onCancel, onConfirm, friends }) => {
  const venue = venueById(venueId);
  const [courtId, setCourtId] = useState(venue.courtList[0].id);
  const [dayOffset, setDayOffset] = useState(0);
  const [duration, setDuration] = useState(90);
  const [startH, setStartH] = useState(null);
  const [visibility, setVisibility] = useState("private");
  const [invited, setInvited] = useState([]);
  const [minRank, setMinRank] = useState("3.0");
  const [maxRank, setMaxRank] = useState("4.0");
  const [note, setNote] = useState("");
  const [showFriends, setShowFriends] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const slots = useMemo(() => buildSlots(venue, courtId, dayOffset), [venue, courtId, dayOffset]);
  const dayLabels = useMemo(() => Array.from({ length: 11 }, (_, i) => dayLabel(i)), []);

  const selectedValid = startH !== null && rangeIsFree(slots, startH, duration);
  const endH = startH !== null ? startH + duration / 60 : null;
  const price = venue.prices[duration];

  const canConfirm = selectedValid && (visibility === "private" || compareRanks(minRank, maxRank) <= 0);

  const toggleFriend = (id) => {
    setInvited(v => v.includes(id) ? v.filter(x => x !== id) : [...v, id]);
  };

  return (
    <div className="screen-anim">
      <button className="btn btn-ghost btn-sm" onClick={onCancel} style={{ marginBottom: 16 }}>
        <Icon name="chevronLeft" size={14} /> Back
      </button>

      <div className="page-header" style={{ alignItems: "flex-start" }}>
        <div>
          <div className="page-kicker">New reservation</div>
          <h1 className="page-title">{venue.name}</h1>
          <p className="page-sub">Choose a court, day, and time. Invite friends or open the match to the public board.</p>
        </div>
      </div>

      <div className="split">
        <div className="stack gap-20">
          <div className="card">
            <div className="row justify-between mb-12">
              <h3 className="serif" style={{ fontSize: 18, fontWeight: 400, margin: 0 }}>Court</h3>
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
                  {c.name} · <span className="text-dim" style={{ fontSize: 11, color: courtId === c.id ? "oklch(1 0 0 / 0.6)" : "var(--ink-3)" }}>{c.type}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="row justify-between mb-12">
              <h3 className="serif" style={{ fontSize: 18, fontWeight: 400, margin: 0 }}>Date</h3>
              <span className="text-dim" style={{ fontSize: 13 }}>Next 11 days</span>
            </div>
            <div className="day-strip">
              {dayLabels.map((d, i) => (
                <button key={i} className="day-pill" data-active={dayOffset === i} onClick={() => { setDayOffset(i); setStartH(null); }}>
                  <span className="dow">{d.today ? "TODAY" : d.dow}</span>
                  <span className="dom">{d.dom}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="row justify-between mb-12 flex-wrap gap-10">
              <h3 className="serif" style={{ fontSize: 18, fontWeight: 400, margin: 0 }}>Time slot</h3>
              <Segmented value={duration} onChange={(v) => { setDuration(v); setStartH(null); }} options={[
                { value: 30, label: "30m" }, { value: 60, label: "60m" },
                { value: 90, label: "90m" }, { value: 120, label: "120m" },
              ]} />
            </div>

            <div className="slot-grid">
              {slots.map((s, i) => {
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
              <span className="row gap-6"><span style={{ width: 10, height: 10, borderRadius: 3, background: "var(--ink)" }} /> Selected</span>
              <span className="row gap-6"><span style={{ width: 10, height: 10, borderRadius: 3, background: "var(--accent-soft)", border: "1px solid var(--accent)" }} /> In range</span>
              <span className="row gap-6"><span style={{ width: 10, height: 10, borderRadius: 3, background: "var(--bg-sunken)", border: "1px solid var(--line)" }} /> Free</span>
              <span className="row gap-6"><span style={{ width: 10, height: 10, borderRadius: 3, background: "var(--bg-sunken)" }} /> Booked</span>
            </div>
          </div>

          <div className="card">
            <div className="row justify-between mb-12">
              <h3 className="serif" style={{ fontSize: 18, fontWeight: 400, margin: 0 }}>Visibility</h3>
            </div>
            <div className="grid-2">
              <button
                className="card card-pad-sm"
                onClick={() => setVisibility("private")}
                style={{ textAlign: "left", border: visibility === "private" ? "2px solid var(--ink)" : "1px solid var(--line)", padding: 14, cursor: "pointer" }}
              >
                <div className="row gap-8 mb-8"><Icon name="lock" size={16} /><span style={{ fontWeight: 500 }}>Private match</span></div>
                <div className="text-dim" style={{ fontSize: 13 }}>Just you and friends you invite. Hidden from the match board.</div>
              </button>
              <button
                className="card card-pad-sm"
                onClick={() => setVisibility("public")}
                style={{ textAlign: "left", border: visibility === "public" ? "2px solid var(--ink)" : "1px solid var(--line)", padding: 14, cursor: "pointer" }}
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
                      {RANKS.map(r => <option key={r.v} value={r.v}>{r.v} — {r.name}</option>)}
                    </select>
                    <span className="text-dim">to</span>
                    <select className="select" value={maxRank} onChange={e => setMaxRank(e.target.value)} style={{ flex: 1, minWidth: 120 }}>
                      {RANKS.map(r => <option key={r.v} value={r.v}>{r.v} — {r.name}</option>)}
                    </select>
                  </div>
                  <div className="text-dim" style={{ fontSize: 12, marginTop: 6 }}>
                    {compareRanks(minRank, maxRank) > 0
                      ? <span style={{ color: "var(--danger)" }}>Minimum rank must be ≤ maximum rank.</span>
                      : `${ranksInRange(minRank, maxRank).length} rank tiers can join.`}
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
              <h3 className="serif" style={{ fontSize: 18, fontWeight: 400, margin: 0 }}>Invite friends</h3>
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
                      <Avatar name={p.name} size="xs" />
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
            <div className="serif" style={{ fontSize: 22, letterSpacing: "-0.01em" }}>{venue.name}</div>
            <div className="text-dim" style={{ fontSize: 13, marginTop: 2 }}>{venue.courtList.find(c => c.id === courtId)?.name}</div>

            <div className="hr" />

            <div className="stack gap-10" style={{ fontSize: 14 }}>
              <div className="row justify-between">
                <span className="text-dim">Date</span>
                <span>{dayLabels[dayOffset].full}</span>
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
              <span className="serif" style={{ fontSize: 28 }}>{formatPriceKM(price)}</span>
            </div>

            <button
              className="btn btn-primary btn-lg btn-block"
              disabled={!canConfirm}
              onClick={() => setConfirmOpen(true)}
              style={{ marginTop: 16 }}
            >
              Confirm reservation
            </button>
            {!selectedValid && <div className="text-dim" style={{ fontSize: 12, marginTop: 8, textAlign: "center" }}>Pick a time slot to continue</div>}
          </div>
        </div>
      </div>

      <Modal open={showFriends} onClose={() => setShowFriends(false)}>
        <div className="modal-header">
          <h2>Invite friends</h2>
          <button className="icon-btn" onClick={() => setShowFriends(false)}><Icon name="x" /></button>
        </div>
        <div className="modal-body">
          <div className="stack gap-8">
            {friends.map(id => {
              const p = playerById(id);
              if (!p) return null;
              const on = invited.includes(id);
              return (
                <div key={id} className="card card-pad-sm row gap-12" style={{ alignItems: "center" }}>
                  <Avatar name={p.name} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 500, fontSize: 14 }}>{p.name}</div>
                    <div className="text-dim" style={{ fontSize: 12 }}>@{p.nick}</div>
                  </div>
                  <RankBadge rank={p.rank} />
                  <button className={"btn btn-sm " + (on ? "btn-ghost" : "btn-outline")} onClick={() => toggleFriend(id)}>
                    {on ? <><Icon name="check" size={14} /> Added</> : <><Icon name="plus" size={14} /> Invite</>}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-primary" onClick={() => setShowFriends(false)}>Done</button>
        </div>
      </Modal>

      <Modal open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <div className="modal-header">
          <h2>Reservation confirmed</h2>
          <button className="icon-btn" onClick={() => setConfirmOpen(false)}><Icon name="x" /></button>
        </div>
        <div className="modal-body">
          <div className="center" style={{ width: 72, height: 72, borderRadius: 999, background: "var(--accent-soft)", color: "var(--accent-ink)", margin: "0 auto 16px" }}>
            <Icon name="check" size={32} />
          </div>
          <p style={{ textAlign: "center", marginTop: 0 }}>
            Your {duration}-min slot at {venue.name} on {dayLabels[dayOffset].full} at {startH !== null ? hours(startH) : ""} is locked in.
          </p>
          <div className="card card-pad-sm" style={{ marginTop: 16 }}>
            <div className="row justify-between"><span className="text-dim">Court</span><span>{venue.courtList.find(c => c.id === courtId)?.name}</span></div>
            <div className="row justify-between mt-8"><span className="text-dim">Total charged</span><span className="num">{formatPriceKM(price)}</span></div>
            {visibility === "public" && <div className="row justify-between mt-8"><span className="text-dim">Visibility</span><span>Public (ranks {minRank}–{maxRank})</span></div>}
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-primary" onClick={() => {
            onConfirm({
              venueId: venue.id, courtId, dayOffset, start: startH, durationMin: duration,
              visibility, minRank, maxRank, invited, note, price
            });
            setConfirmOpen(false);
          }}>View in My Matches <Icon name="chevronRight" size={14} /></button>
        </div>
      </Modal>
    </div>
  );
};
