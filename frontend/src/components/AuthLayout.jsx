import { Link } from "react-router-dom"
import { Logo } from "./ui"

export default function AuthLayout({ eyebrow, title, subtitle, panelTitle, panelText, children, footer }) {
  return (
    <div className="grid min-h-screen bg-bg lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-gradient-to-br from-primary-dark via-primary to-accent lg:flex lg:items-center">
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-white/10 animate-float" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-20 bottom-10 h-80 w-80 rounded-full bg-teal-300/20 animate-float" aria-hidden="true" />
        <div className="relative mx-auto max-w-lg px-12 text-white animate-fade-up">
          <Logo light />
          <h1 className="mt-10 font-display text-5xl font-extrabold leading-tight tracking-tight">{panelTitle}</h1>
          <p className="mt-5 text-lg leading-8 text-blue-50/90">{panelText}</p>
          <ul className="mt-8 space-y-4 text-blue-50">
            {["Match scores from a trained ML model", "Exact matched and missing skills", "History across every role you test"].map((item) => (
              <li key={item} className="flex items-center gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white/15">
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 13 4 4L19 7" /></svg>
                </span>
                <span className="font-medium">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <main className="flex items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-md animate-fade-up">
          <div className="mb-8 lg:hidden"><Logo /></div>
          <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/60 sm:p-9">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-accent">{eyebrow}</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink">{title}</h2>
            <p className="mt-2 leading-7 text-muted">{subtitle}</p>
            {children}
            <p className="mt-7 text-center text-sm text-muted">{footer}</p>
          </div>
          <p className="mt-6 text-center text-sm text-muted">
            <Link to="/" className="font-semibold hover:text-primary">← Back to home</Link>
          </p>
        </div>
      </main>
    </div>
  )
}

export const inputClass =
  "input-field mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3.5 text-ink placeholder:text-slate-400 focus:outline-none"
