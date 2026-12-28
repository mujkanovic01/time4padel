import { rankTierColor } from './data.js';
import { useApp } from './hooks.js';

export const Icon = ({ name, size = 18, stroke = 2.2 }) => {
  const p = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: stroke, strokeLinecap: "square", strokeLinejoin: "miter" };
  const paths = {
    home: <><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V20h14V9.5" /></>,
    compass: <><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 9h18M8 3v4M16 3v4" /></>,
    users: <><circle cx="9" cy="8" r="3" /><path d="M3 20c0-3 3-5 6-5s6 2 6 5" /><circle cx="17" cy="9" r="2.5" /><path d="M15 20c0-2.5 2-4 4-4s2 0 2 0" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-7 8-7s8 3 8 7" /></>,
    settings: <><path d="M4 7h9M19 7h1M4 17h1M11 17h9" /><circle cx="16" cy="7" r="3" /><circle cx="8" cy="17" r="3" /></>,
    board: <><path d="M3 5h18v14H3zM12 5v14M7 5v14M17 5v14M7 12h10" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
    bell: <><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" /><path d="M10 20a2 2 0 0 0 4 0" /></>,
    chevronRight: <path d="m9 6 6 6-6 6" />,
    chevronLeft: <path d="m15 6-6 6 6 6" />,
    chevronDown: <path d="m6 9 6 6 6-6" />,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    x: <><path d="M6 6l12 12M6 18 18 6" /></>,
    check: <path d="m5 12 5 5L20 6" />,
    mapPin: <><path d="M12 22s-7-7.5-7-13a7 7 0 0 1 14 0c0 5.5-7 13-7 13Z" /><circle cx="12" cy="9" r="2.5" /></>,
    star: <path d="m12 3 2.6 5.6 6.1.6-4.6 4.2 1.3 6.1L12 16.7 6.6 19.5l1.3-6.1L3.3 9.2l6.1-.6L12 3Z" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    lock: <><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
    eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 6 9 7 9-7" /></>,
    camera: <><path d="M4 8h3l2-2h6l2 2h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" /><circle cx="12" cy="13" r="3.5" /></>,
    filter: <path d="M3 5h18l-7 9v6l-4-2v-4Z" />,
    logout: <><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><path d="M10 17 15 12l-5-5M15 12H3" /></>,
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 8v.01M11 12h1v5h1" /></>,
    trophy: <><path d="M8 4h8v4a4 4 0 0 1-8 0V4Z" /><path d="M4 5h4v3a2 2 0 0 1-4 0V5ZM16 5h4v3a2 2 0 0 1-4 0V5Z" /><path d="M9 14h6v2H9zM8 20h8" /><path d="M12 16v4" /></>,
    wallet: <><rect x="3" y="6" width="18" height="14" rx="2" /><path d="M3 10h18M17 14h.01" /></>,
    shield: <path d="M12 3 4 6v6c0 4 3 7 8 9 5-2 8-5 8-9V6l-8-3Z" />,
    edit: <><path d="M4 20h4l10-10-4-4L4 16v4Z" /><path d="m14 6 4 4" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    upload: <><path d="M12 4v12M6 10l6-6 6 6" /><path d="M4 20h16" /></>,
    globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
    eyeOff: <><path d="M3 3l18 18" /><path d="M10.6 6.1A10 10 0 0 1 12 6c6.5 0 10 6 10 6a17 17 0 0 1-3.3 4M6.4 6.4A17 17 0 0 0 2 12s3.5 6 10 6c1.5 0 2.9-.3 4.1-.8" /><path d="M14.1 14.1a3 3 0 0 1-4.2-4.2" /></>,
  };
  return <svg {...p}>{paths[name] || null}</svg>;
};

export const RankBadge = ({ rank, size }) => {
  const { ranks } = useApp();
  if (!rank) return null;
  const r = ranks.find(r => r.v === rank);
  const tier = r?.tier || 1;
  return (
    <span className="rank-badge" style={size === "sm" ? { padding: "2px 8px", fontSize: 11 } : {}}>
      <span className="rank-dot" style={{ background: rankTierColor(tier) }} />
      <span>{rank}</span>
    </span>
  );
};

export const Avatar = ({ name, src, size = "" }) => {
  const initial = (name || "?").trim().charAt(0).toUpperCase();
  const cls = "avatar" + (size ? ` avatar-${size}` : "");
  return (
    <div className={cls}>
      {src ? <img src={src} alt={name} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : initial}
    </div>
  );
};

export const Switch = ({ on, onChange, label, disabled }) => (
  <button className="switch" data-on={on} onClick={() => onChange(!on)} aria-pressed={on} aria-label={label} disabled={disabled} />
);

export const Segmented = ({ value, onChange, options }) => (
  <div className="seg">
    {options.map(o => (
      <button key={o.value} data-active={value === o.value} onClick={() => onChange(o.value)}>
        {o.label}
      </button>
    ))}
  </div>
);

export const BrandMark = () => (
  <svg className="brand-mark" viewBox="0 0 28 28" aria-hidden="true">
    <circle cx="14" cy="14" r="12" fill="var(--accent)" />
    <path d="M5 6c5 4 5 12 0 16M23 6c-5 4-5 12 0 16" fill="none" stroke="var(--slab)" strokeWidth="2.5" />
  </svg>
);

export const CourtLines = () => (
  <svg className="court-lines" viewBox="0 0 300 220" aria-hidden="true">
    <path d="M3 3h294v214H3zM90 3v214M210 3v214M90 110h120" />
  </svg>
);

// Draws one of the venue's own courts: its surface colour, and hills outside or lamps inside.
export const CourtArt = ({ venue }) => {
  const court = venue?.courtList[venue.courtList.length - 1];
  const surface = (court?.surface || "blue").split(" ")[0].toLowerCase();
  return (
    <div className="court-art">
      <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path className="wall" d="M0 0h320v200H0z" />
        {court?.type === "Outdoor"
          ? <path className="hill" d="M0 92 60 52l44 26 58-44 70 50 38-22 50 30v40H0z" />
          : <path className="lamp" d="M58 22h54v7H58zM133 22h54v7h-54zM208 22h54v7h-54z" />}
        <path className="glass" d="M70 58h180v52H70zM70 58 6 34v136l64-60zM250 58l64-24v136l-64-60z" />
        <path className="frame" d="M70 58h180v52H70zM115 58v52M160 58v52M205 58v52M70 58 6 34M250 58l64-24M38 46v94M282 46v94" />
        <path className={`turf ${surface}`} d="M70 110h180l74 90H-4z" />
        <path className="paint" d="M61 121h198M160 121v66M18 187h284" />
        <path className="net" d="M39 128h242v22H39z" />
        <path className="tape" d="M39 128h242" />
      </svg>
    </div>
  );
};

export const Modal = ({ open, onClose, children, large }) => {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className={"modal" + (large ? " modal-lg" : "")} onClick={e => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
};

export const FormError = ({ children }) => (children ? <div className="form-error" role="alert">{children}</div> : null);

export const FriendPicker = ({ open, onClose, candidates, selected, onToggle, max, footer }) => {
  const { playerById } = useApp();
  return (
    <Modal open={open} onClose={onClose}>
      <div className="modal-header">
        <h2>Invite friends</h2>
        <button className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="x" /></button>
      </div>
      <div className="modal-body">
        {candidates.length === 0 && <div className="text-dim">No one left to invite. You can add more players on the Friends page.</div>}
        <div className="stack gap-8">
          {candidates.map(id => {
            const p = playerById(id);
            const on = selected.includes(id);
            return (
              <div key={id} className="card card-pad-sm row gap-12" style={{ alignItems: "center" }}>
                <Avatar name={p.name} src={p.avatarUrl} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 500, fontSize: 14 }}>{p.name}</div>
                  <div className="text-dim" style={{ fontSize: 12 }}>@{p.nick}</div>
                </div>
                <RankBadge rank={p.rank} />
                <button className={"btn btn-sm " + (on ? "btn-ghost" : "btn-outline")} onClick={() => onToggle(id)} disabled={!on && selected.length >= max}>
                  {on ? <><Icon name="check" size={14} /> Added</> : <><Icon name="plus" size={14} /> Invite</>}
                </button>
              </div>
            );
          })}
        </div>
      </div>
      <div className="modal-footer">{footer}</div>
    </Modal>
  );
};
