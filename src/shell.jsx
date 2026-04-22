import { Icon, Avatar } from './components.jsx';

const NavItem = ({ icon, label, active, onClick }) => (
  <div className="nav-item" data-active={active} onClick={onClick}>
    <Icon name={icon} size={18} />
    <span>{label}</span>
  </div>
);

export const Sidebar = ({ current, setCurrent, profile, onLogout, open, setOpen }) => (
  <aside className="app-sidebar" data-open={open}>
    <div className="brand">
      <div className="brand-mark">T</div>
      <div>Time4Padel</div>
    </div>

    <div className="nav-group-label">Play</div>
    <NavItem icon="home" label="Home" active={current === "home"} onClick={() => { setCurrent("home"); setOpen(false); }} />
    <NavItem icon="compass" label="Venues" active={current === "venues"} onClick={() => { setCurrent("venues"); setOpen(false); }} />
    <NavItem icon="users" label="Match board" active={current === "board"} onClick={() => { setCurrent("board"); setOpen(false); }} />
    <NavItem icon="calendar" label="My matches" active={current === "matches"} onClick={() => { setCurrent("matches"); setOpen(false); }} />

    <div className="nav-group-label">You</div>
    <NavItem icon="user" label="Profile" active={current === "profile"} onClick={() => { setCurrent("profile"); setOpen(false); }} />
    <NavItem icon="users" label="Friends" active={current === "friends"} onClick={() => { setCurrent("friends"); setOpen(false); }} />
    <NavItem icon="settings" label="Settings" active={current === "settings"} onClick={() => { setCurrent("settings"); setOpen(false); }} />

    <div className="nav-spacer" />

    <div className="card card-pad-sm" style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <Avatar name={profile.firstName} src={profile.photo} />
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {profile.firstName} {profile.lastName}
        </div>
        <div className="text-dim" style={{ fontSize: 11 }}>@{profile.nickname || "you"}</div>
      </div>
      <button className="icon-btn" onClick={onLogout} title="Sign out"><Icon name="logout" size={16} /></button>
    </div>
  </aside>
);

export const Header = ({ onReserve, onOpenNav }) => (
  <header className="app-header">
    <button className="icon-btn" onClick={onOpenNav} style={{ marginRight: -8 }}>
      <Icon name="menu" />
    </button>
    <div className="search-bar">
      <Icon name="search" size={16} />
      <input placeholder="Search venues, players, matches…" />
      <span className="tiny" style={{ border: "1px solid var(--line)", padding: "2px 6px", borderRadius: 4, letterSpacing: 0 }}>⌘K</span>
    </div>
    <div className="header-actions">
      <button className="btn btn-ghost btn-sm" onClick={onReserve}>
        <Icon name="plus" size={14} /> New reservation
      </button>
      <button className="icon-btn outlined"><Icon name="bell" size={16} /></button>
    </div>
  </header>
);
