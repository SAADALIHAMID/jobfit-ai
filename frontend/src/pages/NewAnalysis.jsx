import { useEffect, useRef, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { apiRequest } from "../api"
import { AppNav, BackLink, ErrorBanner, Footer, ScoreRing, SkillChips, Spinner } from "../components/ui"

const MIN_JD_LENGTH = 30

function NewAnalysis() {
  const [file, setFile] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [jobDescription, setJobDescription] = useState("")
  const [result, setResult] = useState(null)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [stage, setStage] = useState("")
  const fileInputRef = useRef(null)
  const navigate = useNavigate()

  const [user, setUser] = useState(null)
  useEffect(() => {
    if (!localStorage.getItem("token")) { navigate("/login"); return }
    apiRequest("/auth/me").then(setUser).catch(() => {})
  }, [navigate])

  function handleLogout() {
    localStorage.removeItem("token")
    navigate("/login")
  }

  function chooseFile(selected) {
    if (!selected) return
    setError("")
    if (!selected.name.toLowerCase().endsWith(".pdf")) {
      setFile(null)
      setError("Please choose a PDF file. Other formats are not supported yet.")
      return
    }
    if (selected.size > 5 * 1024 * 1024) {
      setFile(null)
      setError("That file is larger than 5 MB. Please upload a smaller PDF.")
      return
    }
    setFile(selected)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError("")
    setResult(null)
    if (!file) return setError("Please upload your CV first (Step 1).")
    if (jobDescription.trim().length < MIN_JD_LENGTH)
      return setError("Please paste more of the job details (Step 2) so we can check properly.")
    setLoading(true)
    try {
      setStage("Reading your CV…")
      const form = new FormData()
      form.append("file", file)
      const resume = await apiRequest("/resumes/upload", { method: "POST", body: form })
      setStage("Checking how well you fit this job…")
      const analysis = await apiRequest("/analysis", {
        method: "POST",
        body: JSON.stringify({ resume_id: resume.id, job_description: jobDescription }),
      })
      setResult(analysis)
    } catch (err) {
      if (err.message.includes("401") || err.message.toLowerCase().includes("token") || err.message.toLowerCase().includes("session")) {
        localStorage.removeItem("token")
        navigate("/login")
      } else setError(err.message)
    } finally {
      setLoading(false)
      setStage("")
    }
  }

  const jdLength = jobDescription.trim().length
  const jdReady = jdLength >= MIN_JD_LENGTH

  return (
    <div className="min-h-screen overflow-x-clip bg-bg">
      <AppNav userName={user?.name} onLogout={handleLogout} credits={user?.credits} />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-4 flex flex-wrap items-center gap-1 animate-fade-up">
          <BackLink to="/dashboard" className="-ml-3">Back to home</BackLink>
          <span className="text-sm font-semibold text-slate-400" aria-hidden="true">/</span>
          <span className="px-2 text-sm font-bold text-ink" aria-current="page">Check a Job</span>
        </div>
        <div className="max-w-2xl animate-fade-up">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-accent">Check a Job</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Is this job right for you?
          </h1>
          <p className="mt-3 leading-7 text-muted">
            Two easy steps: upload your CV, then paste the details of one job you like. We will tell you how well you fit it and which skills are missing.
          </p>
        </div>

        <div className="mt-10 grid items-start gap-6 lg:grid-cols-2">
          <form onSubmit={handleSubmit} className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm animate-fade-up delay-100 sm:p-8">
            <ErrorBanner message={error} />

            <div className={error ? "mt-6" : ""}>
              <span className="text-sm font-bold text-ink">Step 1: Upload your CV</span>
              <div
                role="button" tabIndex={0}
                aria-label={file ? `Selected resume: ${file.name}. Activate to choose a different file.` : "Choose your resume PDF"}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fileInputRef.current?.click() } }}
                onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => { e.preventDefault(); setDragging(false); chooseFile(e.dataTransfer.files[0]) }}
                className={`mt-3 flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed px-4 py-9 text-center transition ${
                  dragging ? "border-accent bg-teal-50" : file ? "border-teal-300 bg-teal-50/60" : "border-slate-300 bg-slate-50 hover:border-accent hover:bg-teal-50/50"
                }`}
              >
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white text-primary shadow-sm">
                  <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 16V4" /><path d="m6 10 6-6 6 6" /><path d="M4 20h16" />
                  </svg>
                </span>
                <span className="mt-4 max-w-full break-words font-display text-base font-extrabold text-ink">
                  {file ? file.name : "Tap here to choose your CV, or drop it here"}
                </span>
                <span className="mt-1.5 text-sm text-muted">
                  {file ? `${(file.size / 1024).toFixed(0)} KB · Click to choose a different file` : "PDF file only · Up to 5 MB"}
                </span>
                <input ref={fileInputRef} type="file" accept="application/pdf,.pdf" className="hidden"
                  onChange={(e) => chooseFile(e.target.files[0])} />
              </div>
            </div>

            <div className="mt-7">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <label htmlFor="job-description" className="text-sm font-bold text-ink">Step 2: Paste the job details</label>
                <span className={`text-xs font-bold ${jdReady ? "text-strong" : "text-muted"}`}>
                  {jdLength} characters{jdReady ? " · Ready" : ` · ${MIN_JD_LENGTH} minimum`}
                </span>
              </div>
              <textarea
                id="job-description" value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                rows={10} placeholder="Copy the job details from the job ad and paste them here — the work, the skills they want, everything…"
                className="input-field mt-3 w-full resize-y rounded-3xl border border-slate-300 bg-white px-4 py-3.5 leading-7 text-ink placeholder:text-slate-400 focus:outline-none"
              />
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
                <div className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-300"
                  style={{ width: `${Math.min(100, (jdLength / 600) * 100)}%` }} />
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary mt-7 flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-4 font-display text-base font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-60">
              {loading ? <><Spinner /> {stage || "Checking…"}</> : "Check my match"}
            </button>
            <p className="mt-4 text-center text-xs leading-5 text-muted">
              Your CV stays private in your account. We never share it with employers.
            </p>
          </form>

          <section aria-live="polite" className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm animate-fade-up delay-200 sm:p-8">
            {loading ? (
              <div className="py-8 text-center" aria-busy="true">
                <div className="skeleton mx-auto h-40 w-40 rounded-full" />
                <div className="skeleton mx-auto mt-8 h-6 w-48 max-w-full rounded-lg" />
                <div className="skeleton mx-auto mt-3 h-4 w-72 max-w-full rounded-lg" />
                <p className="mt-6 flex items-center justify-center gap-2 text-sm font-bold text-muted">
                  <Spinner className="h-4 w-4" /> {stage || "Analyzing your match…"}
                </p>
              </div>
            ) : !result ? (
              <div className="py-10 text-center">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-gradient-to-br from-blue-50 to-teal-50 text-primary">
                  <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 3v18h18" /><path d="m7 14 4-4 3 3 5-6" />
                  </svg>
                </span>
                <h2 className="mt-6 font-display text-xl font-extrabold text-ink">Your result will show here</h2>
                <p className="mx-auto mt-2 max-w-sm leading-7 text-muted">
                  You will see a simple score out of 100, whether the match is Strong, Medium or Weak, and the skills you have and the skills you are missing.
                </p>
                <div className="mx-auto mt-8 grid max-w-sm grid-cols-3 gap-3 text-center">
                  {[["70%+", "Strong"], ["45–69%", "Medium"], ["Below 45%", "Weak"]].map(([range, label]) => (
                    <div key={label} className="rounded-2xl bg-bg px-2 py-4">
                      <p className="font-display text-sm font-extrabold text-ink">{range}</p>
                      <p className="mt-1 text-xs font-bold uppercase tracking-wide text-muted">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="animate-fade-in">
                <div className="flex flex-col items-center gap-6 sm:flex-row">
                  <ScoreRing score={result.score} label={result.label} />
                  <div className="min-w-0 text-center sm:text-left">
                    <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-accent">Your result</p>
                    <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink">
                      {result.label === "Strong" && "Great match — this job suits you"}
                      {result.label === "Medium" && "Good match, with a few skills to learn"}
                      {result.label === "Weak" && "This job may be hard right now"}
                    </h2>
                    <p className="mt-2 leading-7 text-muted">
                      {result.label === "Strong" && "Your CV already covers most of what this job asks for. You can apply with confidence."}
                      {result.label === "Medium" && "You cover a good part of what this job needs. Learning the missing skills below will make your application much stronger."}
                      {result.label === "Weak" && "Some important skills for this job are missing from your CV. Learn those first, or try jobs closer to your skills — Find Jobs can show you some."}
                    </p>
                  </div>
                </div>

                <div className="mt-9 space-y-7 border-t border-slate-100 pt-8">
                  <SkillChips title="Skills you have" description="This job wants these, and your CV has them." skills={result.matched_skills} tone="green" />
                  <SkillChips title="Skills you are missing" description="This job wants these, but they are not in your CV." skills={result.missing_skills} tone="red" />
                  <SkillChips title="Extra skills you have" description="Good skills in your CV that this job did not ask for." skills={result.extra_skills} tone="blue" />
                </div>

                {result.missing_skills.length > 0 ? (
                  <div className="mt-8 rounded-3xl border border-amber-200 bg-amber-50 px-5 py-4 leading-7 text-amber-900">
                    <span className="font-display font-extrabold">What to do next: </span>
                    learn <span className="font-bold">{result.missing_skills.slice(0, 3).join(", ")}</span>
                    {result.missing_skills.length > 3 ? ` and ${result.missing_skills.length - 3} more` : ""} first — these skills will help you most for this job.
                  </div>
                ) : (
                  <div className="mt-8 rounded-3xl border border-green-200 bg-green-50 px-5 py-4 leading-7 text-green-900">
                    <span className="font-display font-extrabold">What to do next: </span>
                    you are not missing any skills for this job. Apply now.
                  </div>
                )}

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link to="/dashboard" className="btn-primary inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-extrabold text-white">
                    <span className="relative z-[2]">Back to home</span>
                  </Link>
                  <button type="button" onClick={() => { setResult(null); setJobDescription(""); window.scrollTo({ top: 0, behavior: "smooth" }) }}
                    className="rounded-2xl border border-slate-300 px-5 py-3 text-sm font-extrabold text-primary transition hover:border-primary hover:bg-blue-50">
                    Check another job
                  </button>
                  <BackLink to="/jobs">Find Jobs for me instead</BackLink>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default NewAnalysis
