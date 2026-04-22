import { useState, useEffect } from 'react';
import './styles.css';

import { VENUES, PUBLIC_MATCHES } from './data.js';
import { Segmented, Icon } from './components.jsx';
import { AuthScreen, OnboardStep1, OnboardStep2, OnboardStep3 } from './auth.jsx';
import { Sidebar, Header } from './shell.jsx';
import { VenuesPage, VenueDetail } from './venues.jsx';
import { ReservationFlow } from './reservation.jsx';
import {
  HomePage, MatchBoardPage, MatchDetail, MyMatchesPage,
  ProfilePage, FriendsPage, SettingsPage
} from './pages.jsx';

const DEFAULT_PROFILE = {
  firstName: "",
  lastName: "",
  nickname: "",
  photo: null,
  bio: "",
  rank: "",
  email: "",
  mfa: false,
  notifMatches: true,
  notifFriends: true,
};

function App() {
  const [stage, setStage] = useState(() => {
    try { return localStorage.getItem("t4p.stage") || "signin"; } catch { return "signin"; }
  });
  const [authMode, setAuthMode] = useState("signup");
  const [onboardStep, setOnboardStep] = useState(1);

  const [profile, setProfile] = useState(() => {
    try {
      const raw = localStorage.getItem("t4p.profile");
      return raw ? JSON.parse(raw) : DEFAULT_PROFILE;
    } catch { return DEFAULT_PROFILE; }
  });

  const [current, setCurrent] = useState(() => {
    try { return localStorage.getItem("t4p.current") || "home"; } catch { return "home"; }
  });
  const [view, setView] = useState({ kind: null });
  const [navOpen, setNavOpen] = useState(false);

  const [myReservations, setMyReservations] = useState(() => {
    try { return JSON.parse(localStorage.getItem("t4p.reservations") || "[]"); } catch { return []; }
  });
  const [joinedMatches, setJoinedMatches] = useState(() => {
    try { return JSON.parse(localStorage.getItem("t4p.joined") || "[]"); } catch { return []; }
  });
  const [friends, setFriends] = useState(() => {
    try { return JSON.parse(localStorage.getItem("t4p.friends") || '["p1","p2","p5","p6"]'); } catch { return ["p1","p2","p5","p6"]; }
  });
  const [publicMatchesLocal, setPublicMatchesLocal] = useState(() => {
    try {
      const raw = localStorage.getItem("t4p.publicMatches");
      return raw ? JSON.parse(raw) : PUBLIC_MATCHES;
    } catch { return PUBLIC_MATCHES; }
  });

  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem("t4p.theme") || "light"; } catch { return "light"; }
  });
  const [displayFont, setDisplayFont] = useState(() => {
    try { return localStorage.getItem("t4p.displayFont") || "space-grotesk"; } catch { return "space-grotesk"; }
  });

  const [tweaksOpen, setTweaksOpen] = useState(false);

  useEffect(() => { try { localStorage.setItem("t4p.stage", stage); } catch {} }, [stage]);
  useEffect(() => { try { localStorage.setItem("t4p.current", current); } catch {} }, [current]);
  useEffect(() => { try { localStorage.setItem("t4p.profile", JSON.stringify(profile)); } catch {} }, [profile]);
  useEffect(() => { try { localStorage.setItem("t4p.reservations", JSON.stringify(myReservations)); } catch {} }, [myReservations]);
  useEffect(() => { try { localStorage.setItem("t4p.joined", JSON.stringify(joinedMatches)); } catch {} }, [joinedMatches]);
  useEffect(() => { try { localStorage.setItem("t4p.friends", JSON.stringify(friends)); } catch {} }, [friends]);
  useEffect(() => { try { localStorage.setItem("t4p.publicMatches", JSON.stringify(publicMatchesLocal)); } catch {} }, [publicMatchesLocal]);
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem("t4p.theme", theme); } catch {}
  }, [theme]);
  useEffect(() => {
    document.documentElement.setAttribute("data-display-font", displayFont);
    try { localStorage.setItem("t4p.displayFont", displayFont); } catch {}
  }, [displayFont]);

  const signUp = (email) => {
    setProfile(p => ({ ...p, email: email || "you@example.com" }));
    setStage("onboard");
    setOnboardStep(1);
  };

  const signIn = (email) => {
    if (!profile.firstName) {
      setProfile(p => ({ ...p, email: email || "you@example.com" }));
      setStage("onboard");
      setOnboardStep(1);
    } else {
      setStage("app");
    }
  };

  const logout = () => {
    setStage("signin");
    setAuthMode("signin");
    setView({ kind: null });
  };

  const resetOnboardingDemo = () => {
    setProfile(DEFAULT_PROFILE);
    setMyReservations([]);
    setJoinedMatches([]);
    setStage("signup");
    setAuthMode("signup");
    setOnboardStep(1);
  };

  const openVenue = (venueId) => setView({ kind: "venue", venueId });
  const openReservation = (venueId) => setView({ kind: "reserve", venueId: venueId || VENUES[0].id });
  const openMatch = (matchId) => setView({ kind: "match", matchId });
  const closeView = () => setView({ kind: null });

  const confirmReservation = (data) => {
    const id = "r" + Date.now();
    const res = { id, host: "me", players: ["me", ...data.invited], ...data };
    setMyReservations(list => [...list, res]);
    if (data.visibility === "public") {
      setPublicMatchesLocal(list => [
        { id, host: "me", players: ["me", ...data.invited], ...data },
        ...list
      ]);
    }
    setCurrent("matches");
    setView({ kind: "match", matchId: id });
  };

  const joinMatch = (matchId) => {
    const m = publicMatchesLocal.find(x => x.id === matchId);
    if (!m || m.players.includes("me") || m.players.length >= 4) return;
    setPublicMatchesLocal(list => list.map(x => x.id === matchId ? { ...x, players: [...x.players, "me"] } : x));
    setJoinedMatches(list => [...list, { ...m, players: [...m.players, "me"] }]);
  };

  if (stage === "signin" || stage === "signup") {
    return (
      <AuthScreen
        mode={stage === "signup" ? "signup" : (authMode || "signin")}
        setMode={(m) => { setAuthMode(m); setStage(m === "signup" ? "signup" : "signin"); }}
        onSignIn={signIn}
        onSignUp={signUp}
      />
    );
  }

  if (stage === "onboard") {
    const updateProfile = (patch) => setProfile(p => ({ ...p, ...patch }));
    if (onboardStep === 1) return <OnboardStep1 data={profile} update={updateProfile} next={() => setOnboardStep(2)} />;
    if (onboardStep === 2) return <OnboardStep2 data={profile} update={updateProfile} next={() => setOnboardStep(3)} back={() => setOnboardStep(1)} />;
    if (onboardStep === 3) return <OnboardStep3 data={profile} update={updateProfile} next={() => setStage("app")} back={() => setOnboardStep(2)} />;
  }

  let page = null;
  if (view.kind === "venue") {
    page = <VenueDetail venueId={view.venueId} onBack={closeView} onStartReservation={(vid) => setView({ kind: "reserve", venueId: vid })} />;
  } else if (view.kind === "reserve") {
    page = <ReservationFlow venueId={view.venueId} friends={friends} currentProfile={profile} onCancel={closeView} onConfirm={confirmReservation} />;
  } else if (view.kind === "match") {
    page = <MatchDetail matchId={view.matchId} publicMatches={publicMatchesLocal} myReservations={myReservations} onBack={closeView} currentUser="me" onJoin={joinMatch} />;
  } else if (current === "home") {
    page = <HomePage
      profile={profile} myReservations={myReservations} joinedMatches={joinedMatches}
      publicMatches={publicMatchesLocal} setCurrent={setCurrent}
      onOpenVenue={openVenue} onOpenMatch={openMatch} onOpenReserve={() => openReservation()}
    />;
  } else if (current === "venues") {
    page = <VenuesPage onOpenVenue={openVenue} />;
  } else if (current === "board") {
    page = <MatchBoardPage onOpenMatch={openMatch} publicMatches={publicMatchesLocal} currentUser="me" />;
  } else if (current === "matches") {
    page = <MyMatchesPage myReservations={myReservations} joinedMatches={joinedMatches} onOpenMatch={openMatch} onOpenReserve={() => openReservation()} />;
  } else if (current === "profile") {
    page = <ProfilePage profile={profile} myReservations={myReservations} joinedMatches={joinedMatches} onEdit={() => setCurrent("settings")} />;
  } else if (current === "friends") {
    page = <FriendsPage friends={friends} setFriends={setFriends} />;
  } else if (current === "settings") {
    page = <SettingsPage profile={profile} setProfile={setProfile} onLogout={logout} theme={theme} setTheme={setTheme} />;
  }

  return (
    <div className="app-layout">
      <Sidebar
        current={view.kind ? "" : current}
        setCurrent={(c) => { setCurrent(c); setView({ kind: null }); }}
        profile={profile}
        onLogout={logout}
        open={navOpen}
        setOpen={setNavOpen}
      />
      <div className="app-main">
        <Header onReserve={() => openReservation()} onOpenNav={() => setNavOpen(o => !o)} />
        <main className="app-page">{page}</main>
      </div>

      <button
        onClick={() => setTweaksOpen(o => !o)}
        style={{
          position: "fixed", right: 24, bottom: tweaksOpen ? 316 : 24,
          width: 40, height: 40, borderRadius: 999,
          background: "var(--ink)", color: "var(--bg)",
          display: "grid", placeItems: "center",
          boxShadow: "var(--shadow-lg)", zIndex: 201,
          transition: "bottom .2s"
        }}
        title="Tweaks"
      >
        <Icon name="settings" size={18} stroke={1.6} />
      </button>

      {tweaksOpen && (
        <div className="tweaks">
          <div className="tweaks-header">
            <span>Tweaks</span>
            <button className="icon-btn" onClick={() => setTweaksOpen(false)}><Icon name="x" size={16} /></button>
          </div>
          <div className="tweaks-body">
            <div className="tweaks-row">
              <span className="label">Theme</span>
              <Segmented value={theme} onChange={setTheme} options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }]} />
            </div>
            <div className="tweaks-row">
              <span className="label">Display font</span>
              <select className="select" style={{ padding: "6px 10px", fontSize: 13 }} value={displayFont} onChange={e => setDisplayFont(e.target.value)}>
                <option value="space-grotesk">Space Grotesk</option>
                <option value="schibsted">Schibsted Grotesk</option>
                <option value="inter">Inter</option>
                <option value="fraunces">Fraunces (serif)</option>
              </select>
            </div>
            <div className="tweaks-row">
              <span className="label">User state</span>
              <Segmented value={stage} onChange={(v) => {
                if (v === "signin") { setStage("signin"); setAuthMode("signin"); }
                else if (v === "signup") { resetOnboardingDemo(); }
                else if (v === "app") {
                  if (!profile.firstName) setProfile({ ...DEFAULT_PROFILE, firstName: "Amar", lastName: "Kadić", nickname: "Amo", bio: "Weekend player, working on my Vibora.", rank: "3.5", email: "amar@example.com" });
                  setStage("app");
                }
              }} options={[{ value: "signin", label: "Auth" }, { value: "signup", label: "Onboard" }, { value: "app", label: "App" }]} />
            </div>
            <div className="tweaks-row">
              <span className="label">Jump to</span>
              <select className="select" style={{ padding: "6px 10px", fontSize: 13 }} value={current} onChange={e => { setCurrent(e.target.value); setView({ kind: null }); }}>
                <option value="home">Home</option>
                <option value="venues">Venues</option>
                <option value="board">Match board</option>
                <option value="matches">My matches</option>
                <option value="profile">Profile</option>
                <option value="friends">Friends</option>
                <option value="settings">Settings</option>
              </select>
            </div>
            <div className="text-dim" style={{ fontSize: 12 }}>Use "User state" to jump between auth → onboarding → app.</div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
