import { Link } from "react-router-dom"

export function Logo({ light = false }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5 shrink-0" aria-label="JobFit AI home">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent shadow-lg shadow-teal-600/25">
        <svg className="h-5 w-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 20V10" /><path d="M10 20V4" /><path d="M16 20v-7" /><path d="M22 20H2" />
        </svg>
      </span>
      <span className={`font-display text-xl font-extrabold tracking-tight ${light ? "text-white" : "text-ink"}`}>
        JobFit<span className="text-accent"> AI</span>
      </span>
    </Link>
  )
}

export function PublicNav() {
  const signedIn = Boolean(localStorage.getItem("token"))
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Logo />
        <nav className="hidden items-center gap-8 text-sm font-semibold text-slate-600 md:flex" aria-label="Primary">
          <a href="#how-it-works" className="transition hover:text-primary">How it works</a>
          <a href="#features" className="transition hover:text-primary">Features</a>
          <a href="#model" className="transition hover:text-primary">The model</a>
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          {signedIn ? (
            <Link to="/dashboard" className="btn-primary rounded-xl px-4 py-2.5 text-sm font-bold text-white sm:px-5">Open dashboard</Link>
          ) : (
            <>
              <Link to="/login" className="hidden rounded-xl px-3 py-2.5 text-sm font-bold text-primary transition hover:bg-blue-50 min-[420px]:block sm:px-4">Sign in</Link>
              <Link to="/signup" className="btn-primary rounded-xl px-4 py-2.5 text-sm font-bold text-white sm:px-5">Get started</Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

export function AppNav({ userName, onLogout, backTo }) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Logo />
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          {backTo && (
            <Link to={backTo} className="rounded-xl px-3 py-2 text-sm font-bold text-primary transition hover:bg-blue-50">
              Dashboard
            </Link>
          )}
          {userName && (
            <span className="hidden max-w-40 truncate text-sm font-semibold text-slate-600 sm:block">{userName}</span>
          )}
          {onLogout && (
            <button onClick={onLogout} className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-weak">
              Sign out
            </button>
          )}
        </div>
      </div>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center lg:px-8">
        <div>
          <Logo />
          <p className="mt-3 max-w-md text-sm leading-6 text-muted">
            Measure how well a resume matches a role, see the exact skill gap, and apply with evidence instead of guesswork.
          </p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-slate-600">
          <a href="#how-it-works" className="hover:text-primary">How it works</a>
          <a href="#features" className="hover:text-primary">Features</a>
          <a href="#model" className="hover:text-primary">The model</a>
          <Link to="/login" className="hover:text-primary">Sign in</Link>
        </div>
      </div>
      <div className="border-t border-slate-100 py-5 text-center text-xs text-muted">
        JobFit AI · Built by Saad Ali Hamid · FastAPI, React and scikit-learn
      </div>
    </footer>
  )
}

export function Spinner({ className = "h-5 w-5" }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
      <path d="M22 12a10 10 0 0 0-10-10v3a7 7 0 0 1 7 7h3Z" fill="currentColor" className="opacity-90" />
    </svg>
  )
}

export function ScoreRing({ score, label, size = "h-40 w-40" }) {
  const radius = 52
  const circumference = 2 * Math.PI * radius
  const color = score >= 70 ? "#16A34A" : score >= 45 ? "#D97706" : "#DC2626"
  const textColor = score >= 70 ? "text-strong" : score >= 45 ? "text-medium" : "text-weak"
  return (
    <div className={`relative shrink-0 ${size}`} role="img" aria-label={`Match score ${score} percent, ${label}`}>
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="#E2E8F0" strokeWidth="10" />
        <circle
          cx="60" cy="60" r={radius} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - Math.max(0, Math.min(100, score)) / 100)}
          className="score-ring-progress"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`font-display text-4xl font-extrabold ${textColor}`}>{score}%</span>
        <span className="mt-0.5 text-xs font-bold uppercase tracking-widest text-muted">{label} match</span>
      </div>
    </div>
  )
}

export function SkillChips({ title, description, skills, tone }) {
  const tones = {
    green: "border-green-200 bg-green-50 text-green-800",
    red: "border-red-200 bg-red-50 text-red-800",
    blue: "border-blue-200 bg-blue-50 text-primary-dark",
  }
  const marks = { green: "✓", red: "✕", blue: "★" }
  return (
    <div className="min-w-0">
      <h4 className="font-display text-base font-bold text-ink">{title}</h4>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      {skills.length === 0 ? (
        <p className="mt-3 text-sm italic text-muted">None detected.</p>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          {skills.map((skill) => (
            <span key={skill} className={`max-w-full break-words rounded-full border px-3 py-1.5 text-xs font-bold ${tones[tone]}`}>
              {marks[tone]} {skill}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

export function LabelBadge({ label }) {
  const styles = {
    Strong: "border-green-200 bg-green-50 text-green-800",
    Medium: "border-amber-200 bg-amber-50 text-amber-800",
    Weak: "border-red-200 bg-red-50 text-red-800",
  }
  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-extrabold uppercase tracking-wide ${styles[label] || styles.Weak}`}>
      {label}
    </span>
  )
}

export function ErrorBanner({ message }) {
  if (!message) return null
  return (
    <div role="alert" className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800 animate-fade-in">
      <svg className="mt-0.5 h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <path d="M12 9v4" /><path d="M12 17h.01" />
        <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      </svg>
      <span className="min-w-0 break-words">{message}</span>
    </div>
  )
}
