import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { apiRequest } from "../api"

function Chips({ title, skills, classes, mark }) {
  return (
    <div>
      <h4 className="font-display font-bold text-ink">{title}</h4>
      {skills.length === 0 ? (
        <p className="text-sm text-muted mt-2">Koi nahi</p>
      ) : (
        <div className="flex flex-wrap gap-2 mt-3">
          {skills.map((skill) => (
            <span key={skill} className={"text-xs font-semibold px-3 py-1 rounded-full " + classes}>
              {mark} {skill}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

function NewAnalysis() {
  const [file, setFile] = useState(null)
  const [jobDescription, setJobDescription] = useState("")
  const [result, setResult] = useState(null)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    if (!localStorage.getItem("token")) navigate("/login")
  }, [navigate])

  async function handleSubmit(e) {
    e.preventDefault()
    setError("")
    setResult(null)
    if (!file) return setError("Pehle resume PDF choose karo")
    if (jobDescription.trim().length < 30)
      return setError("Job description thodi tafseel se likho (kam se kam 30 characters)")
    setLoading(true)
    try {
      const form = new FormData()
      form.append("file", file)
      const resume = await apiRequest("/resumes/upload", { method: "POST", body: form })
      const analysis = await apiRequest("/analysis", {
        method: "POST",
        body: JSON.stringify({ resume_id: resume.id, job_description: jobDescription }),
      })
      setResult(analysis)
    } catch (err) {
      if (err.message.includes("401") || err.message.toLowerCase().includes("token")) {
        localStorage.removeItem("token")
        navigate("/login")
      } else setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const scoreColor = !result ? "" : result.score >= 70 ? "text-strong" : result.score >= 45 ? "text-medium" : "text-weak"
  const ring = !result ? "#CBD5E1" : result.score >= 70 ? "#16A34A" : result.score >= 45 ? "#D97706" : "#DC2626"

  return (
    <div className="min-h-screen bg-bg">
      <header className="bg-white/90 backdrop-blur border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <Link to="/dashboard" className="font-display text-xl sm:text-2xl font-extrabold gradient-text">JobFit AI</Link>
          <Link to="/dashboard" className="text-sm font-semibold text-primary hover:text-accent">← Dashboard</Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <div className="animate-fade-up">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-ink">New Analysis</h2>
          <p className="text-muted mt-2">Resume upload karo, job description paste karo, match score aur skill gap dekho.</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mt-8 items-start">
          <form onSubmit={handleSubmit} className="glass-card rounded-3xl shadow-lg shadow-slate-200/50 p-5 sm:p-8 animate-fade-up delay-100">
            {error && <div className="mb-5 bg-red-50 border border-red-100 text-weak text-sm rounded-2xl px-4 py-3">{error}</div>}

            <label className="block text-sm font-semibold text-ink">Resume PDF (max 5 MB)</label>
            <label className="mt-2 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 hover:border-accent rounded-2xl px-4 py-8 cursor-pointer transition-colors text-center">
              <span className="font-display font-bold text-primary">{file ? file.name : "PDF choose karo"}</span>
              <span className="text-sm text-muted mt-1">{file ? "Badalna hai to dobara click karo" : "Sirf PDF file chalegi"}</span>
              <input type="file" accept="application/pdf,.pdf" className="hidden"
                onChange={(e) => setFile(e.target.files[0] || null)} />
            </label>

            <label className="block mt-6 text-sm font-semibold text-ink">Job Description</label>
            <textarea value={jobDescription} onChange={(e) => setJobDescription(e.target.value)}
              rows={10} placeholder="Poori job description yahan paste karo..."
              className="input-field mt-2 w-full border border-gray-300 rounded-2xl px-4 py-3 focus:outline-none resize-y" />

            <button type="submit" disabled={loading}
              className="btn-primary mt-6 w-full text-white font-semibold py-3 rounded-xl disabled:opacity-50">
              {loading ? "Analysis ho rahi hai..." : "Analyze Karo"}
            </button>
          </form>

          <section className="glass-card rounded-3xl shadow-lg shadow-slate-200/50 p-5 sm:p-8 animate-fade-up delay-200">
            {!result ? (
              <div className="text-center py-10">
                <p className="font-display text-lg font-bold text-ink">Result yahan aayega</p>
                <p className="text-muted mt-2">Score, category, matched aur missing skills — sab ek jagah.</p>
              </div>
            ) : (
              <div className="animate-fade-in">
                <div className="flex flex-col sm:flex-row items-center gap-6">
                  <div className="relative w-36 h-36 shrink-0">
                    <svg viewBox="0 0 120 120" className="w-36 h-36 -rotate-90">
                      <circle cx="60" cy="60" r="52" fill="none" stroke="#E2E8F0" strokeWidth="10" />
                      <circle cx="60" cy="60" r="52" fill="none" stroke={ring} strokeWidth="10" strokeLinecap="round"
                        strokeDasharray={2 * Math.PI * 52}
                        strokeDashoffset={2 * Math.PI * 52 * (1 - result.score / 100)} />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className={"font-display text-4xl font-extrabold " + scoreColor}>{result.score}%</span>
                      <span className="text-sm font-bold text-muted">{result.label}</span>
                    </div>
                  </div>
                  <div className="text-center sm:text-left">
                    <h3 className="font-display text-xl font-bold text-ink">Match Result</h3>
                    <p className="text-muted mt-2">
                      {result.label === "Strong" && "Zabardast match hai — apply karne ke qabil ho."}
                      {result.label === "Medium" && "Acha match hai — missing skills seekh lo to aur behtar hoga."}
                      {result.label === "Weak" && "Match kam hai — pehle missing skills par kaam karo."}
                    </p>
                  </div>
                </div>

                <div className="space-y-6 mt-8">
                  <Chips title="Matched Skills" skills={result.matched_skills} classes="bg-green-50 text-strong" mark="✓" />
                  <Chips title="Missing Skills" skills={result.missing_skills} classes="bg-red-50 text-weak" mark="✕" />
                  <Chips title="Extra Skills (tumhari taqat)" skills={result.extra_skills} classes="bg-blue-50 text-primary" mark="★" />
                </div>

                {result.missing_skills.length > 0 && (
                  <div className="mt-8 bg-amber-50 border border-amber-100 rounded-2xl px-4 py-3 text-sm text-ink">
                    <span className="font-bold">Agla step:</span> {result.missing_skills.join(", ")} seekhna shuru karo — yehi skills is job ke liye chahiyein.
                  </div>
                )}

                <Link to="/dashboard" className="inline-block mt-6 text-sm font-semibold text-primary hover:text-accent">
                  Dashboard par history dekho →
                </Link>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  )
}

export default NewAnalysis
