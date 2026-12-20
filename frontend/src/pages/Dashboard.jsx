import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { apiRequest } from "../api"
import { AppNav, ErrorBanner, LabelBadge } from "../components/ui"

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
    { title: "Total analyses", value: total, hint: "Roles you have tested" },
    { title: "Average score", value: total ? `${average}%` : "—", hint: "Across all analyses" },
    { title: "Best score", value: total ? `${best}%` : "—", hint: "Your strongest match" },
    { title: "Strong matches", value: strongCount, hint: "Scored 70% or higher" },
  ]

  return (
    <div className="min-h-screen overflow-x-clip bg-bg">
      <AppNav userName={user?.name} onLogout={handleLogout} />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-5 animate-fade-up">
          <div className="min-w-0">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-accent">Dashboard</p>
            <h1 className="mt-2 break-words font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              {firstName ? `Welcome back, ${firstName}` : "Welcome back"}
            </h1>
            <p className="mt-2 max-w-xl leading-7 text-muted">
              Track your resume–job match scores and see how each role compares.
            </p>
          </div>
          <Link to="/analysis/new"
            className="btn-primary inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 font-display text-base font-extrabold text-white">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
            New analysis
          </Link>
        </div>

        <div className="mt-6"><ErrorBanner message={error} /></div>

        <section aria-label="Your statistics" className="mt-8 grid grid-cols-2 gap-4 animate-fade-up delay-100 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.title} className="card-hover min-w-0 rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <p className="text-xs font-extrabold uppercase tracking-widest text-muted">{stat.title}</p>
              <p className="mt-3 font-display text-3xl font-extrabold text-ink sm:text-4xl">{stat.value}</p>
              <p className="mt-2 text-sm text-muted">{stat.hint}</p>
            </div>
          ))}
        </section>

        <section aria-label="Recent analyses" className="mt-12 animate-fade-up delay-200">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Recent analyses</h2>
            {total > 0 && <p className="text-sm font-semibold text-muted">{total} {total === 1 ? "result" : "results"}, newest first</p>}
          </div>

          {total === 0 ? (
            <div className="mt-5 rounded-[2rem] border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-gradient-to-br from-blue-50 to-teal-50 text-primary">
                <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" /><path d="M14 3v5h5" /><path d="m9 15 2 2 4-4" />
                </svg>
              </span>
              <h3 className="mt-6 font-display text-xl font-extrabold text-ink">No analyses yet</h3>
              <p className="mx-auto mt-2 max-w-md leading-7 text-muted">
                Run your first analysis to see your match score, matched skills and the gaps worth closing.
              </p>
              <Link to="/analysis/new" className="btn-primary mt-7 inline-flex rounded-2xl px-6 py-3.5 font-display text-base font-extrabold text-white">
                Analyze your first role
              </Link>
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
                          <span className="text-sm italic text-muted">No recognised skills in this analysis.</span>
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
    </div>
  )
}

export default Dashboard
