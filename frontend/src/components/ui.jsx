import { useEffect, useRef, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"

/* Section links push a real React Router history entry with a hash instead
   of plain <a href="#...">, so browser Back returns correctly.
   ScrollManager in App.jsx performs the scroll for the hash. */
export function SectionLink({ section, className = "", children }) {
  const navigate = useNavigate()
  const location = useLocation()
  const hash = `#${section}`
  function handleClick(e) {
    e.preventDefault()
    e.currentTarget.blur()
    if (location.pathname === "/" && location.hash === hash) {
      document.getElementById(section)?.scrollIntoView({ behavior: "smooth", block: "start" })
      return
    }
    navigate({ pathname: "/", hash })
  }
  return <a href={`/${hash}`} onClick={handleClick} className={className}>{children}</a>
}

export function Logo({ light = false }) {
  return (
    <Link to="/" className="inline-flex shrink-0 items-center gap-2.5" aria-label="JobFit AI — back to home">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-blue-600 via-primary to-accent shadow-lg shadow-teal-500/30 ring-1 ring-white/25">
        <svg className="h-5 w-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 20V10" /><path d="M10 20V4" /><path d="M16 20v-7" /><path d="M22 20H2" />
        </svg>
      </span>
      <span className={`font-display text-xl font-extrabold tracking-tight ${light ? "text-white" : "text-ink"}`}>
        JobFit<span className="text-teal-400"> AI</span>
      </span>
    </Link>
  )
}

const SECTIONS = [["how-it-works", "How it works"], ["features", "Features"], ["model", "The model"]]

export function PublicNav() {
  const signedIn = Boolean(localStorage.getItem("token"))
  const location = useLocation()
  const activeSection = location.pathname === "/" && location.hash ? location.hash.slice(1) : "" 
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#050B24]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Logo light />
        <nav className="hidden items-center gap-8 text-sm font-semibold text-slate-200 md:flex" aria-label="Primary">
          {SECTIONS.map(([id, label]) => (
            <SectionLink key={id} section={id} className={`nav-link transition hover:text-white ${activeSection === id ? "nav-link-active text-white" : ""}`}>{label}</SectionLink>
          ))}
          <Link to="/api-docs" className={`nav-link transition hover:text-white ${location.pathname === "/api-docs" ? "nav-link-active text-white" : ""}`}>For developers</Link>
          {signedIn && <Link to="/dashboard" className="nav-link transition hover:text-white">Home</Link>}
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          {signedIn ? (
            <Link to="/dashboard" className="btn-primary rounded-xl px-4 py-2.5 text-sm font-bold text-white sm:px-5"><span className="relative z-[2]">Open JobFit</span></Link>
          ) : (
            <>
              <Link to="/login" className="hidden rounded-xl px-3 py-2.5 text-sm font-bold text-slate-100 transition hover:bg-white/10 min-[420px]:block sm:px-4">Sign in</Link>
              <Link to="/signup" className="btn-primary rounded-xl px-4 py-2.5 text-sm font-bold text-white sm:px-5"><span className="relative z-[2]">Get started</span></Link>
            </>
          )}
        </div>
      </div>
      <nav className="flex items-center gap-1 overflow-x-auto border-t border-white/5 px-3 py-1.5 text-[13px] font-semibold text-slate-300 md:hidden" aria-label="Sections">
        {SECTIONS.map(([id, label]) => (
          <SectionLink key={id} section={id} className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 transition hover:bg-white/10 hover:text-white ${activeSection === id ? "bg-white/10 text-white" : ""}`}>{label}</SectionLink>
        ))}
        <Link to="/api-docs" className="whitespace-nowrap rounded-lg px-2.5 py-1.5 transition hover:bg-white/10 hover:text-white">For developers</Link>
        <Link to={signedIn ? "/dashboard" : "/login"} className="whitespace-nowrap rounded-lg px-2.5 py-1.5 transition hover:bg-white/10 hover:text-white">
          {signedIn ? "Home" : "Sign in"}
        </Link>
      </nav>
    </header>
  )
}

export function BackLink({ to, children, dark = false, className = "" }) {
  return (
    <Link to={to} className={`group inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold transition ${dark ? "text-slate-200 hover:bg-white/10 hover:text-white" : "text-primary hover:bg-blue-50"} ${className}`}>
      <svg className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M19 12H5" /><path d="m11 18-6-6 6-6" />
      </svg>
      {children}
    </Link>
  )
}

export function CreditsPill({ credits }) {
  if (credits === null || credits === undefined) return null
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-sm font-extrabold text-amber-800"
      aria-label={`${credits} credits left`}>
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M13 2 4.5 13.5H11L9.5 22 19 10h-6.5L13 2Z" />
      </svg>
      {credits} {credits === 1 ? "credit" : "credits"}
    </span>
  )
}

export function AppNav({ userName, onLogout, credits }) {
  const location = useLocation()
  const links = [
    ["/dashboard", "Home"],
    ["/jobs", "Find Jobs"],
    ["/analysis/new", "Check a Job"],
    ["/api", "API Keys"],
  ]
  const linkClass = (to) =>
    `whitespace-nowrap rounded-xl px-3 py-2 text-sm font-bold transition ${
      location.pathname === to
        ? "bg-blue-50 text-primary ring-1 ring-blue-100"
        : "text-slate-600 hover:bg-slate-100 hover:text-primary"
    }`
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
        <Logo />
        <nav className="hidden min-w-0 items-center gap-1 md:flex" aria-label="App">
          {links.map(([to, label]) => (
            <Link key={to} to={to} aria-current={location.pathname === to ? "page" : undefined} className={linkClass(to)}>{label}</Link>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <CreditsPill credits={credits} />
          {userName && <span className="hidden max-w-40 truncate px-1 text-sm font-semibold text-slate-600 xl:block">{userName}</span>}
          {onLogout && (
            <button onClick={onLogout} className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-weak">Sign out</button>
          )}
        </div>
      </div>
      <nav className="flex items-center gap-1 overflow-x-auto border-t border-slate-100 px-3 py-1.5 md:hidden" aria-label="App sections">
        {links.map(([to, label]) => (
          <Link key={to} to={to} aria-current={location.pathname === to ? "page" : undefined} className={linkClass(to)}>{label}</Link>
        ))}
      </nav>
    </header>
  )
}

export function Footer() {
  const signedIn = Boolean(localStorage.getItem("token"))
  return (
    <footer className="bg-[#050B24] text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div className="min-w-0">
          <Logo light />
          <p className="mt-4 max-w-md text-sm leading-6 text-slate-400">
            Upload your CV, find jobs that fit you, and see exactly which skills you have and which ones you are missing — before you apply.
          </p>
          <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-bold text-teal-300">
            <span className="h-2 w-2 rounded-full bg-teal-400 animate-pulse" aria-hidden="true" />
            Trained ML model · Live product
          </p>
        </div>
        <nav aria-label="Explore">
          <h3 className="font-display text-sm font-extrabold uppercase tracking-widest text-white">Explore</h3>
          <ul className="mt-4 space-y-3 text-sm font-semibold">
            {SECTIONS.map(([id, label]) => (
              <li key={id}><SectionLink section={id} className="transition hover:text-teal-300">{label}</SectionLink></li>
            ))}
            <li><Link to="/api-docs" className="transition hover:text-teal-300">API for developers</Link></li>
            <li><Link to="/" className="transition hover:text-teal-300">Back to top</Link></li>
          </ul>
        </nav>
        <nav aria-label="Account">
          <h3 className="font-display text-sm font-extrabold uppercase tracking-widest text-white">Account</h3>
          <ul className="mt-4 space-y-3 text-sm font-semibold">
            {signedIn ? (
              <>
                <li><Link to="/dashboard" className="transition hover:text-teal-300">Home</Link></li>
                <li><Link to="/jobs" className="transition hover:text-teal-300">Find Jobs</Link></li>
                <li><Link to="/analysis/new" className="transition hover:text-teal-300">Check a Job</Link></li>
                <li><Link to="/api" className="transition hover:text-teal-300">API Keys</Link></li>
              </>
            ) : (
              <>
                <li><Link to="/signup" className="transition hover:text-teal-300">Create free account</Link></li>
                <li><Link to="/jobs" className="transition hover:text-teal-300">Find Jobs</Link></li>
                <li><Link to="/login" className="transition hover:text-teal-300">Sign in</Link></li>
              </>
            )}
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/10 px-4 py-5 text-center text-xs text-slate-500">
        JobFit AI · Built by Saad Ali Hamid · FastAPI, React and scikit-learn
      </div>
    </footer>
  )
}

export function Reveal({ children, className = "", delay = "" }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === "undefined") { setShown(true); return }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { setShown(true); io.disconnect() } }),
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return <div ref={ref} className={`reveal ${delay} ${shown ? "revealed" : ""} ${className}`}>{children}</div>
}

export function CountUp({ end, decimals = 0, suffix = "", prefix = "", duration = 1600, className = "" }) {
  const ref = useRef(null)
  const [value, setValue] = useState(0)
  const started = useRef(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    function run() {
      if (started.current) return
      started.current = true
      if (reduce) { setValue(end); return }
      const t0 = performance.now()
      function tick(now) {
        const p = Math.min(1, (now - t0) / duration)
        setValue(end * (1 - Math.pow(1 - p, 3)))
        if (p < 1) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    }
    if (typeof IntersectionObserver === "undefined") { run(); return }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { run(); io.disconnect() } }),
      { threshold: 0.4 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [end, duration])
  const text = value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
  return <span ref={ref} className={className}>{prefix}{text}{suffix}</span>
}

export function Spinner({ className = "h-5 w-5" }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
      <path d="M22 12a10 10 0 0 0-10-10v3a7 7 0 0 1 7 7h3Z" fill="currentColor" className="opacity-90" />
    </svg>
  )
}

export function ScoreRing({ score, label, size = "h-40 w-40", animate = true, compact = false }) {
  const radius = 52
  const circumference = 2 * Math.PI * radius
  const color = score >= 70 ? "#16A34A" : score >= 45 ? "#D97706" : "#DC2626"
  const textColor = score >= 70 ? "text-strong" : score >= 45 ? "text-medium" : "text-weak"
  const [shown, setShown] = useState(animate ? 0 : score)
  useEffect(() => {
    if (!animate || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { setShown(score); return }
    let raf
    const t0 = performance.now()
    function tick(now) {
      const p = Math.min(1, (now - t0) / 1400)
      setShown(Math.round(score * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [score, animate])
  return (
    <div className={`relative shrink-0 ${size}`} role="img" aria-label={`Match score ${score} percent, ${label}`}>
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="#E2E8F0" strokeWidth="10" />
        <circle cx="60" cy="60" r={radius} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - Math.max(0, Math.min(100, shown)) / 100)}
          className="score-ring-progress" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`font-display font-extrabold tabular-nums ${compact ? "text-2xl" : "text-4xl"} ${textColor}`}>{shown}%</span>
        <span className={`mt-0.5 max-w-full whitespace-nowrap px-2 font-bold uppercase text-muted ${compact ? "text-[9px] tracking-[0.1em]" : "text-[10px] tracking-[0.14em]"}`}>{label} match</span>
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
            <span key={skill} className={`max-w-full break-words rounded-full border px-3 py-1.5 text-xs font-bold ${tones[tone]}`}>{marks[tone]} {skill}</span>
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
    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-extrabold uppercase tracking-wide ${styles[label] || styles.Weak}`}>{label}</span>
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

export function PasswordInput({ id, value, onChange, placeholder, autoComplete, className = "" }) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="relative">
      <input id={id} type={visible ? "text" : "password"} required autoComplete={autoComplete} value={value}
        onChange={onChange} placeholder={placeholder} className={`${className} pr-12`} />
      <button type="button" onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Hide password" : "Show password"} aria-pressed={visible}
        className="absolute right-2 top-1/2 mt-1 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-primary">
        {visible ? (
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9.9 4.24A9.5 9.5 0 0 1 12 4c7 0 10 8 10 8a13.2 13.2 0 0 1-1.67 2.68" /><path d="M6.61 6.61A13.5 13.5 0 0 0 2 12s3 8 10 8a9.7 9.7 0 0 0 5.39-1.61" /><path d="m2 2 20 20" /><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" /></svg>
        ) : (
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12s3-8 10-8 10 8 10 8-3 8-10 8-10-8-10-8Z" /><circle cx="12" cy="12" r="3" /></svg>
        )}
      </button>
    </div>
  )
}
