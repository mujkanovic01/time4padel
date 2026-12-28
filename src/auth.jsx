import { useRef, useState } from 'react';
import { api } from './api.js';
import { useApp, useAction } from './hooks.js';
import { rankTierColor, readPhoto, PHOTO_ACCEPT, PASSWORD_HINT, checkNewPassword } from './data.js';
import { Icon, Avatar, Modal, BrandMark, CourtArt, CourtLines, FormError } from './components.jsx';

const OnboardingShell = ({ step, totalSteps, title, subtitle, children, onBack, onNext, nextLabel, nextDisabled, error }) => (
  <div className="full-canvas">
    <div className="full-canvas-art">
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <BrandMark />
        <div style={{ fontFamily: "var(--display)", fontWeight: 700, lineHeight: 1.1, fontSize: 28 }}>Time4Padel</div>
      </div>

      <div style={{ position: "relative", zIndex: 2, paddingTop: 24, paddingBottom: 24 }}>
        <div className="tiny" style={{ color: "var(--slab-dim)", marginBottom: 20 }}>
          Step {step} of {totalSteps}
        </div>
        <h1 style={{ fontFamily: "var(--display)", fontWeight: 700, fontSize: 60, lineHeight: 1.1, margin: 0 }}>
          {title}
        </h1>
        <p style={{ color: "var(--slab-dim)", fontSize: 17, lineHeight: 1.5, maxWidth: 440, marginTop: 24 }}>
          {subtitle}
        </p>
      </div>

      <div className="stepper" style={{ position: "relative", zIndex: 2 }}>
        {Array.from({ length: totalSteps }).map((_, i) => (
          <span key={i} data-active={i + 1 <= step} />
        ))}
      </div>

      <CourtLines />
    </div>

    <div className="full-canvas-form">
      <div className="full-canvas-form-inner">
        {children}
        <FormError>{error}</FormError>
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

const ResetPasswordModal = ({ initialEmail, onClose }) => {
  const { setNotice } = useApp();
  const { busy, error, run } = useAction();
  const [email, setEmail] = useState(initialEmail);
  const [codeSent, setCodeSent] = useState(false);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (!codeSent) {
      if (await run(() => api.forgotPassword(email.trim()))) setCodeSent(true);
    } else if (await run(() => { checkNewPassword(password); return api.resetPassword(email.trim(), code.trim(), password); })) {
      setNotice("Password changed. You can sign in now.");
      onClose();
    }
  };

  return (
    <Modal open onClose={onClose}>
      <form onSubmit={submit}>
        <div className="modal-header">
          <h2>Reset password</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="x" /></button>
        </div>
        <div className="modal-body stack gap-16">
          {codeSent ? (
            <>
              <div className="text-dim">If {email} has an account, we've emailed it a code.</div>
              <div className="field">
                <label htmlFor="reset-code">Code</label>
                <input id="reset-code" className="input" autoComplete="one-time-code" inputMode="numeric" required value={code} onChange={e => setCode(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="reset-password">New password</label>
                <input id="reset-password" className="input" type="password" autoComplete="new-password" required value={password} onChange={e => setPassword(e.target.value)} />
                <div className="text-dim" style={{ fontSize: 13 }}>{PASSWORD_HINT}</div>
              </div>
            </>
          ) : (
            <div className="field">
              <label htmlFor="reset-email">Email</label>
              <input id="reset-email" className="input" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} />
            </div>
          )}
          <FormError>{error}</FormError>
        </div>
        <div className="modal-footer">
          <button className="btn btn-primary" disabled={busy}>{codeSent ? "Change password" : "Email me a code"}</button>
        </div>
      </form>
    </Modal>
  );
};

export const AuthScreen = () => {
  const { venues, ranks, signIn, signUp } = useApp();
  const [mode, setMode] = useState("signin");
  const [remember, setRemember] = useState(true);
  const [resetting, setResetting] = useState(false);
  const { busy, error, setError, run } = useAction();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const isSignup = mode === "signup";
  const courts = venues.reduce((n, v) => n + v.courts, 0);

  const submit = (e) => {
    e.preventDefault();
    run(() => {
      if (!isSignup) return signIn(email.trim(), password, remember);
      checkNewPassword(password);
      return signUp(email.trim(), password);
    });
  };

  return (
    <div className="full-canvas">
      <div className="full-canvas-art">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <BrandMark />
          <div style={{ fontFamily: "var(--display)", fontWeight: 700, lineHeight: 1.1, fontSize: 28 }}>Time4Padel</div>
        </div>

        <div style={{ position: "relative", zIndex: 2, paddingTop: 32, paddingBottom: 32 }}>
          <div className="tiny" style={{ color: "var(--slab-dim)", marginBottom: 16 }}>Sarajevo, Bosnia & Herzegovina</div>
          <h1 style={{ fontFamily: "var(--display)", fontWeight: 700, fontSize: 70, lineHeight: 1.08, margin: 0, maxWidth: 520 }}>
            Book a court. Find your match.
          </h1>
          <p style={{ color: "var(--slab-dim)", fontSize: 17, lineHeight: 1.5, maxWidth: 460, marginTop: 24 }}>
            The simplest way to reserve padel courts, meet players at your rank, and keep track of every match across the city.
          </p>
          <div style={{ marginTop: 40 }}>
            <div className="art-court"><CourtArt /></div>
          </div>
        </div>

        <div style={{ visibility: venues.length ? "visible" : "hidden", display: "flex", gap: 24, fontSize: 13, color: "var(--slab-dim)", position: "relative", zIndex: 2 }}>
          <div><span className="num" style={{ color: "var(--slab-fg)", fontWeight: 600, fontSize: 18, marginRight: 6 }}>{venues.length}</span> venues</div>
          <div><span className="num" style={{ color: "var(--slab-fg)", fontWeight: 600, fontSize: 18, marginRight: 6 }}>{courts}</span> courts</div>
          <div><span className="num" style={{ color: "var(--slab-fg)", fontWeight: 600, fontSize: 18, marginRight: 6 }}>{ranks.length}</span> rank levels</div>
        </div>

        <CourtLines />
      </div>

      <div className="full-canvas-form">
        <div className="full-canvas-form-inner">
          <div className="page-kicker">{isSignup ? "Create account" : "Welcome back"}</div>
          <h2 style={{ fontFamily: "var(--display)", fontWeight: 700, lineHeight: 1.1, fontSize: 44, margin: "0 0 8px" }}>
            {isSignup ? "Join Time4Padel" : "Sign in"}
          </h2>
          <p className="text-dim" style={{ margin: "0 0 28px", fontSize: 15 }}>
            {isSignup ? "A free account unlocks every court in Sarajevo." : "Glad to see you again."}
          </p>

          <form className="stack gap-16" onSubmit={submit}>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" autoComplete="email" required className="input" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <div style={{ position: "relative" }}>
                <input id="password" autoComplete={isSignup ? "new-password" : "current-password"} required className="input" type={showPw ? "text" : "password"} placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} style={{ paddingRight: 44 }} />
                <button type="button" aria-label={showPw ? "Hide password" : "Show password"} onClick={() => setShowPw(s => !s)} style={{ position: "absolute", right: 6, top: 6, width: 36, height: 36, display: "grid", placeItems: "center", borderRadius: "var(--r)", color: "var(--ink-3)" }}>
                  <Icon name={showPw ? "eyeOff" : "eye"} size={18} />
                </button>
              </div>
              {isSignup && <div className="text-dim" style={{ fontSize: 13 }}>{PASSWORD_HINT}</div>}
            </div>

            {!isSignup && (
              <div className="row justify-between">
                <label className="row gap-8" style={{ fontSize: 13, color: "var(--ink-2)", cursor: "pointer" }}>
                  <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} /> Remember me
                </label>
                <button type="button" className="text-dim" style={{ fontSize: 13 }} onClick={() => setResetting(true)}>Forgot password?</button>
              </div>
            )}

            <FormError>{error}</FormError>
            <button className="btn btn-primary btn-lg btn-block" disabled={busy}>
              {busy ? "One moment…" : isSignup ? "Create account" : "Sign in"} <Icon name="chevronRight" size={16} />
            </button>

            <div className="row gap-12" style={{ margin: "6px 0", color: "var(--ink-3)", fontSize: 14 }}>
              <div style={{ flex: 1, height: 1, background: "var(--line)" }} />
              <span>or continue with</span>
              <div style={{ flex: 1, height: 1, background: "var(--line)" }} />
            </div>
            <div className="grid-2" style={{ gap: 10 }}>
              <button type="button" className="btn btn-outline" disabled title="Not available yet">Google</button>
              <button type="button" className="btn btn-outline" disabled title="Not available yet">Apple</button>
            </div>

            <div className="text-dim" style={{ fontSize: 13, textAlign: "center", marginTop: 14 }}>
              {isSignup ? "Already a player?" : "New here?"}{" "}
              <button type="button" onClick={() => { setMode(isSignup ? "signin" : "signup"); setError(""); }} style={{ color: "var(--ink)", fontWeight: 500, textDecoration: "underline" }}>
                {isSignup ? "Sign in" : "Create account"}
              </button>
            </div>
          </form>
        </div>
      </div>
      {resetting && <ResetPasswordModal initialEmail={email} onClose={() => setResetting(false)} />}
    </div>
  );
};

const OnboardStep1 = ({ data, update, next }) => (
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

const OnboardStep2 = ({ data, update, next, back }) => {
  const fileInput = useRef(null);
  const [photoError, setPhotoError] = useState("");

  const onFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const { error, ...photo } = readPhoto(file);
    setPhotoError(error || "");
    if (!error) update(photo);
  };

  return (
    <OnboardingShell
      step={2} totalSteps={3}
      title="Pick a nickname. Add a photo."
      subtitle="A friendly handle helps friends find you. The photo is optional but makes matches feel more personal."
      onBack={back} onNext={next}
      nextDisabled={!data.nickname.trim()}
      error={photoError}
    >
      <div className="upload" style={{ marginBottom: 20 }}>
        <div style={{ position: "relative" }}>
          <Avatar name={data.firstName || "?"} src={data.photo} size="lg" />
          {data.photo && (
            <button onClick={() => update({ photo: null, photoFile: null })} title="Remove"
              style={{ position: "absolute", top: -6, right: -6, width: 22, height: 22, borderRadius: "var(--r)", background: "var(--bg-raised)", border: "1px solid var(--line)", display: "grid", placeItems: "center" }}>
              <Icon name="x" size={12} />
            </button>
          )}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 500, marginBottom: 2 }}>Profile photo</div>
          <div className="text-dim" style={{ fontSize: 13 }}>JPG, PNG or WebP, up to 5 MB</div>
        </div>
        <input ref={fileInput} type="file" accept={PHOTO_ACCEPT} onChange={onFile} hidden />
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

const OnboardStep3 = ({ data, update, next, back, busy, error }) => {
  const { ranks } = useApp();
  const [openRankInfo, setOpenRankInfo] = useState(false);
  return (
    <OnboardingShell
      step={3} totalSteps={3}
      title="Set your padel rank & a short bio."
      subtitle="Rank is how the app matches you with other players. Be honest — you can always adjust it after a few matches."
      onBack={back} onNext={next}
      nextLabel={busy ? "Saving…" : "Finish setup"}
      error={error}
      nextDisabled={busy || !data.rank || !data.bio.trim()}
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
          {ranks.map(r => (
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
            {ranks.map(r => (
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

export const Onboarding = () => {
  const { finishOnboarding } = useApp();
  const { busy, error, run } = useAction();
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState({ firstName: "", lastName: "", nickname: "", photo: null, photoFile: null, bio: "", rank: "" });
  const update = (patch) => setDraft(d => ({ ...d, ...patch }));
  const back = () => setStep(s => s - 1);
  const next = () => setStep(s => s + 1);

  if (step === 1) return <OnboardStep1 data={draft} update={update} next={next} />;
  if (step === 2) return <OnboardStep2 data={draft} update={update} next={next} back={back} />;
  return <OnboardStep3 data={draft} update={update} back={back} busy={busy} error={error} next={() => run(() => finishOnboarding(draft))} />;
};
