import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { apiRequest } from "../api"
import { AppNav, ErrorBanner, Footer, LabelBadge } from "../components/ui"

function scoreColor(score) {
  if (score >= 70) return "text-strong"
  if (score >= 45) return "text-medium"
  return "text-weak"
}

function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-bg" aria-busy="true" aria-label="Loading dashboard">
      <div className="h-16 border-b border-slate-200 bg-white" />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="skeleton h-10 w-72 max-w-full rounded-xl" />
        <div className="skeleton mt-3 h-5 w-96 max-w-full rounded-lg" />
        <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-32 rounded-[1.75rem]" />)}
        </div>
        <div className="skeleton mt-10 h-40 rounded-[1.75rem]" />
        <p className="mt-6 text-center text-sm font-semibold text-muted">Loading your dashboard…</p>
      </main>
      <Footer />
    </div>
  )
}

function Dashboard() {
  const [user, setUser] = useState(null)
  const [analyses, setAnalyses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const navigate = useNavigate()

  useEffect(() => {
    async function loadDashboard() {
      if (!localStorage.getItem("token")) {
        navigate("/login")
        return
      }
      try {
        const [me, history] = await Promise.all([
          apiRequest("/auth/me"),
          apiRequest("/analysis"),
        ])
        setUser(me)
        setAnalyses(history)
      } catch {
        localStorage.removeItem("token")
        navigate("/login")
      } finally {
        setLoading(false)
      }
    }
    loadDashboard()
  }, [navigate])

  function handleLogout() {
    localStorage.removeItem("token")
    navigate("/login")
  }

  const total = analyses.length
  const average = total ? Math.round(analyses.reduce((sum, a) => sum + a.score, 0) / total) : 0
  const best = total ? Math.max(...analyses.map((a) => a.score)) : 0
  const strongCount = analyses.filter((a) => a.label === "Strong").length
  const firstName = user?.name?.trim().split(/\s+/)[0]

  if (loading) return <DashboardSkeleton />

  const stats = [
    { title: "Jobs checked", value: total, hint: "Jobs you tested your CV against" },
    { title: "Average match", value: total ? `${average}%` : "—", hint: "Across all your checks" },
    { title: "Best match", value: total ? `${best}%` : "—", hint: "Your highest score so far" },
    { title: "Strong matches", value: strongCount, hint: "Scored 70% or higher" },
  ]

  return (
    <div className="min-h-screen overflow-x-clip bg-bg">
      <AppNav userName={user?.name} onLogout={handleLogout} credits={user?.credits} />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        <div className="hero-mesh relative overflow-hidden rounded-[2rem] px-6 py-9 text-white shadow-xl shadow-blue-950/20 animate-fade-up sm:px-9">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="mesh-orb absolute -right-16 -top-24 h-64 w-64 rounded-full bg-teal-400/25 blur-3xl" />
            <div className="mesh-orb-slow absolute -bottom-28 left-1/3 h-56 w-56 rounded-full bg-blue-500/25 blur-3xl" />
          </div>
          <div className="relative flex flex-wrap items-end justify-between gap-5">
          <div className="min-w-0">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-teal-300">Your home</p>
            <h1 className="mt-2 break-words font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {firstName ? `Welcome back, ${firstName}` : "Welcome back"}
            </h1>
            <p className="mt-2 max-w-xl leading-7 text-slate-300">
              What would you like to do? Find jobs that fit your CV, or check one specific job before you apply.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/jobs"
              className="btn-primary inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 font-display text-base font-extrabold text-white">
              <svg className="relative z-[2] h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              <span className="relative z-[2]">Find Jobs for me</span>
            </Link>
            <Link to="/analysis/new"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-6 py-3.5 font-display text-base font-extrabold text-white transition hover:bg-white/20">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
              <span>Check a Job</span>
            </Link>
          </div>
          </div>
        </div>

        <div className="mt-6"><ErrorBanner message={error} /></div>

        <section aria-label="Choose what to do" className="mt-6 grid gap-4 animate-fade-up delay-100 md:grid-cols-2">
          <Link to="/jobs" className="card-hover group rounded-[1.75rem] border-2 border-teal-200 bg-gradient-to-br from-teal-50 to-white p-6 shadow-sm sm:p-7">
            <p className="font-display text-xl font-extrabold text-ink">Find Jobs</p>
            <p className="mt-2 leading-7 text-slate-600">Upload your CV, pick your city, and we find live jobs for you — best match first, with a score on every job.</p>
            <span className="mt-4 inline-flex items-center gap-2 font-display text-sm font-extrabold text-primary">Start finding jobs <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span></span>
          </Link>
          <Link to="/analysis/new" className="card-hover group rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
            <p className="font-display text-xl font-extrabold text-ink">Check a Job</p>
            <p className="mt-2 leading-7 text-slate-600">Already have a job in mind? Paste its details and see how well your CV fits it, and which skills are missing.</p>
            <span className="mt-4 inline-flex items-center gap-2 font-display text-sm font-extrabold text-primary">Check a job <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span></span>
          </Link>
        </section>

        <section aria-label="Your statistics" className="mt-8 grid grid-cols-2 gap-4 animate-fade-up delay-100 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.title} className="card-hover min-w-0 rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <p className="text-xs font-extrabold uppercase tracking-widest text-muted">{stat.title}</p>
              <p className="mt-3 font-display text-3xl font-extrabold text-ink sm:text-4xl">{stat.value}</p>
              <p className="mt-2 text-sm text-muted">{stat.hint}</p>
            </div>
          ))}
        </section>

        <section aria-label="Jobs you checked recently" className="mt-12 animate-fade-up delay-200">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Jobs you checked recently</h2>
            {total > 0 && <p className="text-sm font-semibold text-muted">{total} {total === 1 ? "result" : "results"}, newest first</p>}
          </div>

          {total === 0 ? (
            <div className="mt-5 rounded-[2rem] border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-gradient-to-br from-blue-50 to-teal-50 text-primary">
                <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" /><path d="M14 3v5h5" /><path d="m9 15 2 2 4-4" />
                </svg>
              </span>
              <h3 className="mt-6 font-display text-xl font-extrabold text-ink">You have not checked any job yet</h3>
              <p className="mx-auto mt-2 max-w-md leading-7 text-muted">
                Start with Find Jobs: upload your CV, pick your city, and we will show jobs that fit you. Or check one specific job you already have in mind.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Link to="/jobs" className="btn-primary inline-flex rounded-2xl px-6 py-3.5 font-display text-base font-extrabold text-white">
                  <span className="relative z-[2]">Find Jobs for me</span>
                </Link>
                <Link to="/analysis/new" className="inline-flex rounded-2xl border border-slate-300 px-6 py-3.5 font-display text-base font-extrabold text-primary transition hover:border-primary hover:bg-blue-50">
                  Check a Job
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {analyses.map((a) => (
                <article key={a.id} className="card-hover rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                    <div className="flex shrink-0 items-center gap-4 sm:w-36 sm:flex-col sm:gap-2 sm:text-center">
                      <p className={`font-display text-4xl font-extrabold ${scoreColor(a.score)}`}>{a.score}%</p>
                      <LabelBadge label={a.label} />
                    </div>
                    <div className="min-w-0 flex-1 border-slate-100 sm:border-l sm:pl-6">
                      <p className="text-sm font-semibold text-muted">
                        {new Date(a.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {a.matched_skills.map((skill) => (
                          <span key={`m-${skill}`} className="max-w-full break-words rounded-full border border-green-200 bg-green-50 px-3 py-1.5 text-xs font-bold text-green-800">✓ {skill}</span>
                        ))}
                        {a.missing_skills.map((skill) => (
                          <span key={`x-${skill}`} className="max-w-full break-words rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-800">✕ {skill}</span>
                        ))}
                        {a.matched_skills.length === 0 && a.missing_skills.length === 0 && (
                          <span className="text-sm italic text-muted">No skills were recognised in this check.</span>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  )
}

export default Dashboard
