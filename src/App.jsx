import { useState, useEffect } from 'react';
import './styles.css';

import { AppProvider } from './session.jsx';
import { useApp } from './hooks.js';
import { BrandMark } from './components.jsx';
import { AuthScreen, Onboarding } from './auth.jsx';
import { Sidebar, Header } from './shell.jsx';
import { VenuesPage, VenueDetail } from './venues.jsx';
import { ReservationFlow } from './reservation.jsx';
import {
  HomePage, MatchBoardPage, MatchDetail, MyMatchesPage,
  ProfilePage, FriendsPage, SettingsPage
} from './pages.jsx';

const stored = (key, fallback) => {
  try { return localStorage.getItem(key) || fallback; } catch { return fallback; }
};
const store = (key, value) => {
  try { localStorage.setItem(key, value); } catch { /* storage is blocked */ }
};

const Splash = ({ failed, onRetry }) => (
  <div className="splash" role="status">
    <BrandMark />
    {failed ? (
      <>
        <div>Can't load Time4Padel right now.</div>
        <button className="btn btn-primary" onClick={onRetry}>Try again</button>
      </>
    ) : <div>Loading…</div>}
  </div>
);

const SignedInApp = () => {
  const { refreshBookings, signOut } = useApp();
  const [current, setCurrent] = useState(() => stored("t4p.current", "home"));
  const [view, setView] = useState({ kind: null });
  const [navOpen, setNavOpen] = useState(false);
  const [theme, setTheme] = useState(() => stored("t4p.theme", "light"));

  useEffect(() => store("t4p.current", current), [current]);
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    store("t4p.theme", theme);
  }, [theme]);
  // Other players' changes show up whenever you move to another page.
  useEffect(() => { refreshBookings().catch(() => {}); }, [current, refreshBookings]);

  const goTo = (page) => { setCurrent(page); setView({ kind: null }); };
  const openVenue = (venueId) => setView({ kind: "venue", venueId });
  const openReservation = (venueId) => setView({ kind: "reserve", venueId, startedAt: Date.now() });
  const openMatch = (matchId) => setView({ kind: "match", matchId });
  const closeView = () => setView({ kind: null });

  let page = null;
  if (view.kind === "venue") {
    page = <VenueDetail venueId={view.venueId} onBack={closeView} onStartReservation={openReservation} />;
  } else if (view.kind === "reserve") {
    page = <ReservationFlow key={view.startedAt} startVenueId={view.venueId} onCancel={closeView} onDone={(id) => { setCurrent("matches"); openMatch(id); }} />;
  } else if (view.kind === "match") {
    page = <MatchDetail matchId={view.matchId} onBack={closeView} />;
  } else if (current === "venues") {
    page = <VenuesPage onOpenVenue={openVenue} />;
  } else if (current === "board") {
    page = <MatchBoardPage onOpenMatch={openMatch} />;
  } else if (current === "matches") {
    page = <MyMatchesPage onOpenMatch={openMatch} onOpenReserve={() => openReservation()} />;
  } else if (current === "profile") {
    page = <ProfilePage onEdit={() => goTo("settings")} />;
  } else if (current === "friends") {
    page = <FriendsPage />;
  } else if (current === "settings") {
    page = <SettingsPage onLogout={signOut} theme={theme} setTheme={setTheme} />;
  } else {
    page = <HomePage setCurrent={goTo} onOpenVenue={openVenue} onOpenMatch={openMatch} onOpenReserve={() => openReservation()} />;
  }

  return (
    <div className="app-layout">
      <Sidebar current={view.kind ? "" : current} setCurrent={goTo} onLogout={signOut} open={navOpen} setOpen={setNavOpen} />
      <div className="app-main">
        <Header onReserve={() => openReservation()} onOpenNav={() => setNavOpen(o => !o)} />
        <main className="app-page">{page}</main>
      </div>
    </div>
  );
};

const Screens = () => {
  const { status, load, notice } = useApp();
  return (
    <>
      {status === "loading" && <Splash />}
      {status === "failed" && <Splash failed onRetry={load} />}
      {status === "signedOut" && <AuthScreen />}
      {status === "onboarding" && <Onboarding />}
      {status === "ready" && <SignedInApp />}
      {notice && <div className="notice" role="alert">{notice}</div>}
    </>
  );
};

const App = () => <AppProvider><Screens /></AppProvider>;

export default App;
