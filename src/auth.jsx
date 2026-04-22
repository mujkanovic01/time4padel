import { useRef, useState } from 'react';
import { RANKS, rankTierColor } from './data.js';
import { Icon, Avatar, Modal } from './components.jsx';

const OnboardingShell = ({ step, totalSteps, title, subtitle, children, onBack, onNext, nextLabel, nextDisabled }) => (
  <div className="full-canvas">
    <div className="full-canvas-art">
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div className="brand-mark" style={{ background: "var(--accent)", color: "var(--ink)" }}>T</div>
        <div style={{ fontFamily: "var(--serif)", fontSize: 24 }}>Time4Padel</div>
      </div>

      <div style={{ position: "relative", zIndex: 2, paddingTop: 24, paddingBottom: 24 }}>
        <div className="tiny" style={{ color: "oklch(1 0 0 / 0.6)", marginBottom: 20 }}>
          Step {step} of {totalSteps}
        </div>
        <h1 style={{ fontFamily: "var(--serif)", fontSize: 48, lineHeight: 1.1, letterSpacing: "-0.02em", margin: 0, fontWeight: 400 }}>
          {title}
        </h1>
        <p style={{ color: "oklch(1 0 0 / 0.7)", fontSize: 17, lineHeight: 1.5, maxWidth: 440, marginTop: 24 }}>
          {subtitle}
        </p>
      </div>

      <div className="stepper" style={{ position: "relative", zIndex: 2 }}>
        {Array.from({ length: totalSteps }).map((_, i) => (
          <span key={i} data-active={i + 1 <= step} style={{ background: i + 1 <= step ? "var(--bg)" : "oklch(1 0 0 / 0.2)" }} />
        ))}
      </div>

      <div className="art-rings" aria-hidden="true" />
    </div>

    <div className="full-canvas-form">
      <div className="full-canvas-form-inner">
        {children}
        <div className="row gap-10" style={{ marginTop: 32 }}>
          {onBack && <button className="btn btn-outline" onClick={onBack}><Icon name="chevronLeft" size={16} /> Back</button>}
          <div style={{ flex: 1 }} />
          <button className="btn btn-primary btn-lg" onClick={onNext} disabled={nextDisabled}>
            {nextLabel || "Continue"} <Icon name="chevronRight" size={16} />
          </button>
        </div>
      </div>
    </div>
  </div>
);

export const AuthScreen = ({ mode, setMode, onSignIn, onSignUp }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const isSignup = mode === "signup";

  return (
    <div className="full-canvas">
      <div className="full-canvas-art">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div className="brand-mark" style={{ background: "var(--accent)", color: "var(--ink)" }}>T</div>
          <div style={{ fontFamily: "var(--serif)", fontSize: 24 }}>Time4Padel</div>
        </div>

        <div style={{ position: "relative", zIndex: 2, paddingTop: 32, paddingBottom: 32 }}>
          <div className="tiny" style={{ color: "oklch(1 0 0 / 0.6)", marginBottom: 16 }}>Sarajevo · Bosnia & Herzegovina</div>
          <h1 style={{ fontFamily: "var(--serif)", fontSize: 56, lineHeight: 1.08, letterSpacing: "-0.02em", margin: 0, fontWeight: 400, maxWidth: 520 }}>
            Book a court. Find your match.
          </h1>
          <p style={{ color: "oklch(1 0 0 / 0.7)", fontSize: 17, lineHeight: 1.5, maxWidth: 460, marginTop: 24 }}>
            The simplest way to reserve padel courts, meet players at your rank, and keep track of every match across the city.
          </p>
          <div style={{ marginTop: 40 }}>
            <div className="art-court" />
          </div>
        </div>

        <div style={{ display: "flex", gap: 24, fontSize: 13, color: "oklch(1 0 0 / 0.6)", position: "relative", zIndex: 2 }}>
          <div><span className="num" style={{ color: "var(--bg)", fontSize: 18, marginRight: 6 }}>14</span> venues</div>
          <div><span className="num" style={{ color: "var(--bg)", fontSize: 18, marginRight: 6 }}>2.1k</span> players</div>
          <div><span className="num" style={{ color: "var(--bg)", fontSize: 18, marginRight: 6 }}>8.3k</span> matches played</div>
        </div>

        <div className="art-rings" aria-hidden="true" />
      </div>

      <div className="full-canvas-form">
        <div className="full-canvas-form-inner">
          <div className="page-kicker">{isSignup ? "Create account" : "Welcome back"}</div>
          <h2 style={{ fontFamily: "var(--serif)", fontSize: 36, fontWeight: 400, margin: "0 0 8px", letterSpacing: "-0.01em" }}>
            {isSignup ? "Join Time4Padel" : "Sign in"}
          </h2>
          <p className="text-dim" style={{ margin: "0 0 28px", fontSize: 15 }}>
            {isSignup ? "A free account unlocks every court in Sarajevo." : "Glad to see you again."}
          </p>

          <div className="stack gap-16">
            <div className="field">
              <label>Email</label>
              <input className="input" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
            </div>
            <div className="field">
              <label>Password</label>
              <div style={{ position: "relative" }}>
                <input className="input" type={showPw ? "text" : "password"} placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} style={{ paddingRight: 44 }} />
                <button onClick={() => setShowPw(s => !s)} style={{ position: "absolute", right: 6, top: 6, width: 36, height: 36, display: "grid", placeItems: "center", borderRadius: 8, color: "var(--ink-3)" }}>
                  <Icon name={showPw ? "eyeOff" : "eye"} size={18} />
                </button>
              </div>
            </div>

            {!isSignup && (
              <div className="row justify-between">
                <label className="row gap-8" style={{ fontSize: 13, color: "var(--ink-2)", cursor: "pointer" }}>
                  <input type="checkbox" /> Remember me
                </label>
                <a className="text-dim" style={{ fontSize: 13 }}>Forgot password?</a>
              </div>
            )}

            <button className="btn btn-primary btn-lg btn-block" onClick={() => isSignup ? onSignUp(email) : onSignIn(email)}>
              {isSignup ? "Create account" : "Sign in"} <Icon name="chevronRight" size={16} />
            </button>

            <div className="row gap-12" style={{ margin: "6px 0", color: "var(--ink-4)", fontSize: 12 }}>
              <div style={{ flex: 1, height: 1, background: "var(--line)" }} />
              <span>OR CONTINUE WITH</span>
              <div style={{ flex: 1, height: 1, background: "var(--line)" }} />
            </div>
            <div className="grid-2" style={{ gap: 10 }}>
              <button className="btn btn-outline">Google</button>
              <button className="btn btn-outline">Apple</button>
            </div>

            <div className="text-dim" style={{ fontSize: 13, textAlign: "center", marginTop: 14 }}>
              {isSignup ? "Already a player?" : "New here?"}{" "}
              <button onClick={() => setMode(isSignup ? "signin" : "signup")} style={{ color: "var(--ink)", fontWeight: 500, textDecoration: "underline" }}>
                {isSignup ? "Sign in" : "Create account"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const OnboardStep1 = ({ data, update, next }) => (
  <OnboardingShell
    step={1} totalSteps={3}
    title="Let's start with your name."
    subtitle="This is how other players will see you on the court. You can refine it later in settings."
    onNext={next}
    nextDisabled={!data.firstName.trim() || !data.lastName.trim()}
  >
    <div className="stack gap-16">
      <div className="field">
        <label>First name</label>
        <input className="input" value={data.firstName} onChange={e => update({ firstName: e.target.value })} placeholder="e.g. Amar" />
      </div>
      <div className="field">
        <label>Last name</label>
        <input className="input" value={data.lastName} onChange={e => update({ lastName: e.target.value })} placeholder="e.g. Kadić" />
      </div>
    </div>
  </OnboardingShell>
);

export const OnboardStep2 = ({ data, update, next, back }) => {
  const fileInput = useRef(null);

  const onFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => update({ photo: reader.result });
    reader.readAsDataURL(file);
  };

  return (
    <OnboardingShell
      step={2} totalSteps={3}
      title="Pick a nickname. Add a photo."
      subtitle="A friendly handle helps friends find you. The photo is optional but makes matches feel more personal."
      onBack={back} onNext={next}
      nextDisabled={!data.nickname.trim()}
    >
      <div className="upload" style={{ marginBottom: 20 }}>
        <div style={{ position: "relative" }}>
          <Avatar name={data.firstName || "?"} src={data.photo} size="lg" />
          {data.photo && (
            <button onClick={() => update({ photo: null })} title="Remove"
              style={{ position: "absolute", top: -6, right: -6, width: 22, height: 22, borderRadius: 999, background: "var(--bg-raised)", border: "1px solid var(--line)", display: "grid", placeItems: "center" }}>
              <Icon name="x" size={12} />
            </button>
          )}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 500, marginBottom: 2 }}>Profile photo</div>
          <div className="text-dim" style={{ fontSize: 13 }}>PNG or JPG, up to 5MB</div>
        </div>
        <input ref={fileInput} type="file" accept="image/*" onChange={onFile} hidden />
        <button className="btn btn-outline btn-sm" onClick={() => fileInput.current.click()}>
          <Icon name="upload" size={14} /> {data.photo ? "Replace" : "Upload"}
        </button>
      </div>

      <div className="field">
        <label>Nickname</label>
        <input className="input" value={data.nickname} onChange={e => update({ nickname: e.target.value })} placeholder="e.g. Amo" />
        <div className="text-dim" style={{ fontSize: 12, marginTop: 4 }}>Shown publicly next to your real name.</div>
      </div>
    </OnboardingShell>
  );
};

export const OnboardStep3 = ({ data, update, next, back }) => {
  const [openRankInfo, setOpenRankInfo] = useState(false);
  return (
    <OnboardingShell
      step={3} totalSteps={3}
      title="Set your padel rank & a short bio."
      subtitle="Rank is how the app matches you with other players. Be honest — you can always adjust it after a few matches."
      onBack={back} onNext={next}
      nextLabel="Finish setup"
      nextDisabled={!data.rank || !data.bio.trim()}
    >
      <div className="field" style={{ marginBottom: 20 }}>
        <label>Bio</label>
        <textarea className="textarea" value={data.bio} onChange={e => update({ bio: e.target.value })}
          placeholder="A line or two about your game, availability, or what you're working on." />
      </div>

      <div className="field">
        <div className="row justify-between" style={{ marginBottom: 6 }}>
          <label>Your rank</label>
          <button onClick={() => setOpenRankInfo(true)} className="text-dim" style={{ fontSize: 12, display: "inline-flex", alignItems: "center", gap: 4 }}>
            <Icon name="info" size={14} /> About ranks
          </button>
        </div>
        <div className="stack gap-8" style={{ maxHeight: 380, overflowY: "auto", padding: 2, marginTop: 4 }}>
          {RANKS.map(r => (
            <button
              key={r.v}
              className="rank-row"
              data-active={data.rank === r.v}
              onClick={() => update({ rank: r.v })}
            >
              <div className="rank-row-v" style={{ color: rankTierColor(r.tier) }}>{r.v}</div>
              <div>
                <div className="rank-row-name">{r.name}</div>
                <div className="rank-row-desc">{r.desc}</div>
              </div>
              <div style={{ width: 20, display: "grid", placeItems: "center", color: "var(--ink)" }}>
                {data.rank === r.v && <Icon name="check" size={16} />}
              </div>
            </button>
          ))}
        </div>
      </div>

      <Modal open={openRankInfo} onClose={() => setOpenRankInfo(false)} large>
        <div className="modal-header">
          <h2>Padel Rank Guide</h2>
          <button className="icon-btn" onClick={() => setOpenRankInfo(false)}><Icon name="x" /></button>
        </div>
        <div className="modal-body">
          <p className="text-dim" style={{ marginTop: 0 }}>
            Ranks run from 1.0 (just starting) to 7.0 (world-class pro). Players usually match best within ±0.5 of each other.
          </p>
          <div className="stack gap-8">
            {RANKS.map(r => (
              <div key={r.v} className="rank-row" style={{ cursor: "default" }}>
                <div className="rank-row-v" style={{ color: rankTierColor(r.tier) }}>{r.v}</div>
                <div>
                  <div className="rank-row-name">{r.name}</div>
                  <div className="rank-row-desc">{r.desc}</div>
                </div>
                <div />
              </div>
            ))}
          </div>
        </div>
      </Modal>
    </OnboardingShell>
  );
};
