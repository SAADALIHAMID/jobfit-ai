import { Link } from "react-router-dom"
import { BackLink, Logo } from "./ui"

export default function AuthLayout({ eyebrow, title, subtitle, panelTitle, panelText, children, footer }) {
  const signedIn = Boolean(localStorage.getItem("token"))
  return (
    <div className="grid min-h-screen bg-bg lg:grid-cols-2">
      <section className="hero-mesh relative hidden overflow-hidden text-white lg:flex lg:items-center">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="mesh-orb absolute -left-24 -top-24 h-96 w-96 rounded-full bg-blue-500/25 blur-3xl" />
          <div className="mesh-orb-slow absolute -right-20 bottom-10 h-80 w-80 rounded-full bg-teal-400/20 blur-3xl" />
        </div>
        <div className="relative mx-auto w-full max-w-lg px-12 py-14 animate-fade-up">
          <Logo light />
          <h1 className="mt-12 font-display text-5xl font-extrabold leading-[1.08] tracking-tight">{panelTitle}</h1>
          <p className="mt-5 text-lg leading-8 text-slate-300">{panelText}</p>
          <ul className="mt-9 space-y-4 text-slate-200">
            {["Match scores from a trained ML model", "Exact matched and missing skills", "History across every role you test"].map((item) => (
              <li key={item} className="flex items-center gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-teal-400/15 text-teal-300">
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 13 4 4L19 7" /></svg>
                </span>
                <span className="font-medium">{item}</span>
              </li>
            ))}
          </ul>
          <div className="glass-dark mt-12 flex items-center gap-5 rounded-3xl px-6 py-5">
            <p className="font-display text-4xl font-extrabold tabular-nums">97%</p>
            <p className="text-sm leading-6 text-slate-300">
              Test accuracy of the selected Gradient Boosting model on our labelled dataset.
            </p>
          </div>
        </div>
      </section>

      <main className="relative flex items-center justify-center overflow-hidden px-4 py-8 sm:px-6 sm:py-10">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -right-28 -top-28 h-72 w-72 rounded-full bg-teal-200/40 blur-3xl" />
          <div className="absolute -bottom-32 -left-24 h-72 w-72 rounded-full bg-blue-200/40 blur-3xl" />
        </div>
        <div className="relative w-full max-w-md animate-fade-up">
          {/* Always-visible way back */}
          <div className="mb-6 flex items-center justify-between gap-3">
            <BackLink to="/" className="-ml-3">Back to home</BackLink>
            {signedIn && (
              <Link to="/dashboard" className="rounded-xl px-3 py-2 text-sm font-bold text-primary transition hover:bg-blue-50">
                Dashboard
              </Link>
            )}
          </div>
          <div className="mb-7 lg:hidden"><Logo /></div>
          <div className="rounded-[2rem] border border-slate-200 bg-white/95 p-6 shadow-2xl shadow-slate-300/50 backdrop-blur sm:p-9">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-accent">{eyebrow}</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink">{title}</h2>
            <p className="mt-2 leading-7 text-muted">{subtitle}</p>
            {children}
            <p className="mt-7 text-center text-sm text-muted">{footer}</p>
          </div>
          <p className="mt-6 text-center text-sm text-muted">
            <BackLink to="/">Back to home</BackLink>
          </p>
        </div>
      </main>
    </div>
  )
}

export const inputClass =
  "input-field mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3.5 text-ink placeholder:text-slate-400 focus:outline-none"
