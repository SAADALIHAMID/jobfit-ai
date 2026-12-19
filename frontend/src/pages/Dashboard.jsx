import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { apiRequest } from "../api"

function labelStyle(label) {
  if (label === "Strong") return "bg-green-50 text-strong border-green-100"
  if (label === "Medium") return "bg-amber-50 text-medium border-amber-100"
  return "bg-red-50 text-weak border-red-100"
}

function scoreColor(score) {
  if (score >= 70) return "text-strong"
  if (score >= 45) return "text-medium"
  return "text-weak"
}

function Dashboard() {
  const [user, setUser] = useState(null)
  const [analyses, setAnalyses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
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
      } catch (err) {
        // Token expire ya galat ho to wapis login par bhejo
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
  const average = total
    ? Math.round(analyses.reduce((sum, a) => sum + a.score, 0) / total)
    : 0
  const best = total ? Math.max(...analyses.map((a) => a.score)) : 0
  const strongCount = analyses.filter((a) => a.label === "Strong").length

  if (loading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <p className="text-muted font-medium">Dashboard load ho raha hai...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg">
      {/* Top bar */}
      <header className="bg-white/90 backdrop-blur border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="font-display text-2xl font-extrabold gradient-text">
            JobFit AI
          </h1>
          <div className="flex items-center gap-4">
            <span className="hidden sm:block text-sm text-muted">
              {user?.name}
            </span>
            <button
              onClick={handleLogout}
              className="text-sm font-semibold text-primary hover:text-accent transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="animate-fade-up flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-extrabold text-ink">
              Salam, {user?.name} 👋
            </h2>
            <p className="text-muted mt-2">
              Tumhari resume-job match history yahan hai.
            </p>
          </div>
          <button
            onClick={() =>
              setNotice("New Analysis screen agla step hai — pehle Dashboard check kar lo.")
            }
            className="btn-primary text-white font-semibold px-6 py-3 rounded-xl"
          >
            + New Analysis
          </button>
        </div>

        {notice && (
          <div className="mt-6 bg-amber-50 border border-amber-100 text-medium text-sm rounded-2xl px-4 py-3 animate-fade-in">
            {notice}
          </div>
        )}

        {error && (
          <div className="mt-6 bg-red-50 border border-red-100 text-weak text-sm rounded-2xl px-4 py-3">
            {error}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8 animate-fade-up delay-100">
          {[
            { title: "Total Analyses", value: total },
            { title: "Average Score", value: total ? average + "%" : "—" },
            { title: "Best Score", value: total ? best + "%" : "—" },
            { title: "Strong Matches", value: strongCount },
          ].map((stat) => (
            <div
              key={stat.title}
              className="glass-card rounded-3xl shadow-lg shadow-slate-200/50 p-6"
            >
              <p className="text-sm text-muted font-medium">{stat.title}</p>
              <p className="font-display text-3xl font-extrabold text-ink mt-2">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* History */}
        <h3 className="font-display text-xl font-bold text-ink mt-10 animate-fade-up delay-200">
          Recent Analyses
        </h3>

        {total === 0 ? (
          <div className="glass-card rounded-3xl shadow-lg shadow-slate-200/50 p-10 mt-4 text-center animate-fade-up delay-200">
            <p className="font-display text-lg font-bold text-ink">
              Abhi koi analysis nahi hai
            </p>
            <p className="text-muted mt-2">
              Pehli analysis ke baad tumhara score aur skill gap yahan nazar
              aayega.
            </p>
          </div>
        ) : (
          <div className="space-y-4 mt-4 animate-fade-up delay-200">
            {analyses.map((a) => (
              <div
                key={a.id}
                className="glass-card rounded-3xl shadow-lg shadow-slate-200/50 p-6 flex flex-wrap items-center gap-6"
              >
                <div className="text-center min-w-20">
                  <p
                    className={
                      "font-display text-4xl font-extrabold " +
                      scoreColor(a.score)
                    }
                  >
                    {a.score}%
                  </p>
                  <span
                    className={
                      "inline-block mt-2 text-xs font-bold px-3 py-1 rounded-full border " +
                      labelStyle(a.label)
                    }
                  >
                    {a.label}
                  </span>
                </div>

                <div className="flex-1 min-w-56">
                  <p className="text-sm text-muted">
                    {new Date(a.created_at).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {a.matched_skills.map((skill) => (
                      <span
                        key={"m-" + skill}
                        className="text-xs font-semibold bg-green-50 text-strong px-3 py-1 rounded-full"
                      >
                        ✓ {skill}
                      </span>
                    ))}
                    {a.missing_skills.map((skill) => (
                      <span
                        key={"x-" + skill}
                        className="text-xs font-semibold bg-red-50 text-weak px-3 py-1 rounded-full"
                      >
                        ✕ {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

export default Dashboard
