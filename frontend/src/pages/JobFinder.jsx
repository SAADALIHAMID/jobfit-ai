import { useEffect, useRef, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { apiRequest } from "../api"
import { AppNav, BackLink, CreditsPill, ErrorBanner, Footer, LabelBadge, ScoreRing, Spinner } from "../components/ui"

const LOCATIONS = [
  { value: "remote", label: "Remote", payload: { remote: true, location: null } },
  { value: "lahore", label: "Lahore", payload: { remote: false, location: "Lahore, Pakistan" } },
  { value: "islamabad", label: "Islamabad", payload: { remote: false, location: "Islamabad, Pakistan" } },
  { value: "rawalpindi", label: "Rawalpindi", payload: { remote: false, location: "Rawalpindi, Pakistan" } },
  { value: "pakistan", label: "Pakistan (all)", payload: { remote: false, location: "Pakistan" } },
  { value: "worldwide", label: "Worldwide", payload: { remote: false, location: null } },
]

function SkillRow({ skills, tone }) {
  if (!skills || skills.length === 0) return null
  const styles = tone === "green"
    ? "border-green-200 bg-green-50 text-green-800"
    : "border-red-200 bg-red-50 text-red-800"
  const mark = tone === "green" ? "✓" : "✕"
  const shown = skills.slice(0, 8)
  return (
    <div className="flex flex-wrap gap-1.5">
      {shown.map((skill) => (
        <span key={skill} className={`max-w-full break-words rounded-full border px-2.5 py-1 text-xs font-bold ${styles}`}>
          {mark} {skill}
        </span>
      ))}
      {skills.length > shown.length && (
        <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-muted">
          +{skills.length - shown.length} more
        </span>
      )}
    </div>
  )
}

function JobCard({ job }) {
  const posted = job.posted_at
    ? new Date(job.posted_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : null
  return (
    <article className="card-hover rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-5 sm:flex-row">
        <div className="flex shrink-0 items-center gap-4 sm:w-32 sm:flex-col sm:justify-center sm:gap-2 sm:text-center">
          {job.score !== null && job.score !== undefined ? (
            <>
              <ScoreRing score={job.score} label={job.label || ""} size="h-24 w-24" compact />
              <LabelBadge label={job.label} />
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 px-4 py-5 text-center">
              <p className="text-sm font-bold text-ink">No score yet</p>
              <p className="mt-1 text-xs leading-5 text-muted">Upload your CV to see your match score for every job.</p>
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 border-slate-100 sm:border-l sm:pl-6">
          <h3 className="break-words font-display text-xl font-extrabold tracking-tight text-ink">{job.title}</h3>
          <p className="mt-1 break-words text-sm font-semibold text-muted">
            {job.company}
            {job.location ? ` · ${job.location}` : ""}
            {job.remote ? " · Remote" : ""}
            {posted ? ` · ${posted}` : ""}
          </p>

          {(job.matched_skills?.length > 0 || job.missing_skills?.length > 0) && (
            <div className="mt-4 space-y-2">
              <SkillRow skills={job.matched_skills} tone="green" />
              <SkillRow skills={job.missing_skills} tone="red" />
            </div>
          )}

          {job.second_opinion && (
            <div className="mt-4 rounded-2xl border border-blue-100 bg-blue-50/70 px-4 py-3">
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-primary">
                AI second opinion
              </p>
              <p className="mt-1 break-words text-sm leading-6 text-slate-700">{job.second_opinion}</p>
            </div>
          )}

          {job.description && (
            <p className="mt-4 line-clamp-3 break-words text-sm leading-6 text-slate-600">{job.description}</p>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold text-slate-400">
              {job.source ? `via ${job.source}` : ""}
            </p>
            <a href={job.apply_url} target="_blank" rel="noopener noreferrer"
              className="btn-primary inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 font-display text-sm font-extrabold text-white">
              <span className="relative z-[2]">Apply</span>
              <svg className="relative z-[2] h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M7 17 17 7" /><path d="M8 7h9v9" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </article>
  )
}

function SearchSkeleton() {
  return (
    <div className="mt-8 space-y-4" aria-busy="true" aria-label="Searching for jobs">
      {[0, 1, 2].map((i) => (
        <div key={i} className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-5 sm:flex-row">
            <div className="skeleton h-24 w-24 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1">
              <div className="skeleton h-6 w-2/3 max-w-full rounded-lg" />
              <div className="skeleton mt-3 h-4 w-1/2 max-w-full rounded-lg" />
              <div className="skeleton mt-5 h-4 w-full rounded-lg" />
              <div className="skeleton mt-2 h-4 w-4/5 rounded-lg" />
            </div>
          </div>
        </div>
      ))}
      <p className="pt-2 text-center text-sm font-semibold text-muted">
        Finding jobs and scoring them against your CV…
      </p>
    </div>
  )
}

function JobFinder() {
  const [user, setUser] = useState(null)
  const [credits, setCredits] = useState(null)
  const [keywords, setKeywords] = useState("")
  const [locationValue, setLocationValue] = useState("remote")
  const [searching, setSearching] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState("")
  const [outOfCredits, setOutOfCredits] = useState(false)
  const [cv, setCv] = useState(undefined) // undefined = loading, null = no CV yet
  const [uploading, setUploading] = useState(false)
  const [cvError, setCvError] = useState("")
  const [dragging, setDragging] = useState(false)
  const fileInputRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    async function load() {
      if (!localStorage.getItem("token")) {
        navigate("/login")
        return
      }
      try {
        const me = await apiRequest("/auth/me")
        setUser(me)
        setCredits(me.credits)
        if (me.credits <= 0) setOutOfCredits(true)
        try {
          const latest = await apiRequest("/resumes/latest")
          setCv(latest.resume)
        } catch {
          setCv(null)
        }
      } catch {
        localStorage.removeItem("token")
        navigate("/login")
      }
    }
    load()
  }, [navigate])

  async function handleCvFile(file) {
    if (!file || uploading) return
    setCvError("")
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setCvError("Please choose a PDF file for your CV.")
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setCvError("That PDF is over 5 MB. Please upload a smaller file.")
      return
    }
    setUploading(true)
    try {
      const form = new FormData()
      form.append("file", file)
      const resume = await apiRequest("/resumes/upload", { method: "POST", body: form })
      setCv(resume)
      setResult(null)
    } catch (err) {
      if (err.status === 401) {
        localStorage.removeItem("token")
        navigate("/login")
        return
      }
      setCvError(err.message)
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }

  function handleLogout() {
    localStorage.removeItem("token")
    navigate("/login")
  }

  async function handleSearch(e) {
    e.preventDefault()
    if (searching) return
    setSearching(true)
    setError("")
    setResult(null)
    const place = LOCATIONS.find((l) => l.value === locationValue) || LOCATIONS[0]
    try {
      const data = await apiRequest("/jobs/search", {
        method: "POST",
        body: JSON.stringify({
          query: keywords.trim() || null,
          location: place.payload.location,
          remote: place.payload.remote,
          limit: 30,
        }),
      })
      setResult(data)
      setCredits(data.credits_balance)
      setOutOfCredits(data.credits_balance <= 0)
    } catch (err) {
      if (err.status === 402) {
        setOutOfCredits(true)
        setCredits(0)
      } else if (err.status === 401) {
        localStorage.removeItem("token")
        navigate("/login")
        return
      }
      setError(err.message)
    } finally {
      setSearching(false)
    }
  }

  return (
    <div className="min-h-screen overflow-x-clip bg-bg">
      <AppNav userName={user?.name} onLogout={handleLogout} credits={credits} />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-4 flex items-center gap-1 animate-fade-up">
          <BackLink to="/dashboard" className="-ml-3">Back to home</BackLink>
          <span className="text-sm font-semibold text-slate-400" aria-hidden="true">/</span>
          <span className="px-2 text-sm font-bold text-ink" aria-current="page">Find Jobs</span>
        </div>

        <div className="hero-mesh relative overflow-hidden rounded-[2rem] px-6 py-9 text-white shadow-xl shadow-blue-950/20 animate-fade-up sm:px-9">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="mesh-orb absolute -right-16 -top-24 h-64 w-64 rounded-full bg-teal-400/25 blur-3xl" />
            <div className="mesh-orb-slow absolute -bottom-28 left-1/3 h-56 w-56 rounded-full bg-blue-500/25 blur-3xl" />
          </div>
          <div className="relative">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-teal-300">Find Jobs</p>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Jobs that fit your CV
            </h1>
            <p className="mt-2 max-w-xl leading-7 text-slate-300">
              Upload your CV, pick your city, and press the button. We find real jobs,
              check every one against your CV, and show your best match first.
              One search uses 1 credit — the same search again is free.
            </p>
            <div className="mt-5">
              <CreditsPill credits={credits} />
            </div>
          </div>
        </div>

        <form onSubmit={handleSearch}
          className="mt-6 rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm animate-fade-up delay-100 sm:p-6">
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); handleCvFile(e.dataTransfer.files?.[0]) }}
            className={`mb-5 rounded-3xl border-2 border-dashed px-5 py-5 transition ${dragging ? "border-primary bg-blue-50" : cv ? "border-teal-200 bg-teal-50/60" : "border-blue-200 bg-blue-50/60"}`}>
            <input ref={fileInputRef} type="file" accept="application/pdf,.pdf" className="hidden"
              aria-label="Upload your CV as a PDF"
              onChange={(e) => handleCvFile(e.target.files?.[0])} />
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="font-display text-base font-extrabold text-ink">
                  {cv === undefined ? "Checking your CV…" : cv ? "Step 1 done: Your CV is uploaded" : "Step 1: Upload your CV"}
                </p>
                <p className="mt-1 break-words text-sm leading-6 text-muted">
                  {cv === undefined
                    ? "One moment while we look for your saved CV."
                    : cv
                      ? <>Jobs will be matched to <strong className="text-ink">{cv.filename}</strong>{cv.created_at ? ` · uploaded ${new Date(cv.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}` : ""}. Upload a new PDF any time to replace it.</>
                      : "Tap the Upload CV button and choose your CV file (PDF). Then pick your city below and press Find Jobs."}
                </p>
                {cvError && <p className="mt-2 text-sm font-bold text-red-700" role="alert">{cvError}</p>}
              </div>
              <button type="button" disabled={uploading} onClick={() => fileInputRef.current?.click()}
                className="btn-primary inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl px-6 py-3 font-display text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-60">
                {uploading ? <Spinner className="relative z-[2] h-5 w-5" /> : (
                  <svg className="relative z-[2] h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 16V4" /><path d="m6 10 6-6 6 6" /><path d="M4 20h16" />
                  </svg>
                )}
                <span className="relative z-[2]">{uploading ? "Uploading…" : cv ? "Replace CV" : "Upload CV"}</span>
              </button>
            </div>
            {!cv && cv !== undefined && (
              <p className="mt-3 text-xs font-semibold text-slate-500">Drag and drop your PDF here, or use the Upload CV button. PDF only, up to 5 MB.</p>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-[1fr_220px_auto] md:items-end">
            <div className="min-w-0">
              <label htmlFor="job-keywords" className="text-sm font-extrabold text-ink">
                Step 2: Job name <span className="font-semibold text-muted">(you can leave this empty)</span>
              </label>
              <input id="job-keywords" type="text" value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="Leave empty — we will use the job titles in your CV"
                maxLength={200}
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base text-ink outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-4 focus:ring-blue-100" />
            </div>
            <div className="min-w-0">
              <label htmlFor="job-location" className="text-sm font-extrabold text-ink">Step 3: Choose your city</label>
              <select id="job-location" value={locationValue}
                onChange={(e) => setLocationValue(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base font-semibold text-ink outline-none transition focus:border-primary focus:ring-4 focus:ring-blue-100">
                {LOCATIONS.map((l) => (
                  <option key={l.value} value={l.value}>{l.label}</option>
                ))}
              </select>
            </div>
            <button type="submit" disabled={searching || outOfCredits || !cv || uploading}
              className="btn-primary inline-flex items-center justify-center gap-2 rounded-2xl px-7 py-3.5 font-display text-base font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-60">
              {searching ? <Spinner className="relative z-[2] h-5 w-5" /> : (
                <svg className="relative z-[2] h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
                </svg>
              )}
              <span className="relative z-[2]">{searching ? "Finding jobs…" : "Find Jobs"}</span>
            </button>
          </div>
          <p className="mt-3 text-sm text-muted">
            {credits === null
              ? "Loading your credits…"
              : outOfCredits
                ? "You have used all your free credits."
                : `You have ${credits} ${credits === 1 ? "credit" : "credits"} left. Credits are like tokens: one new search uses 1 credit, the same search again is free.`}
          </p>
        </form>

        {outOfCredits && (
          <div className="mt-6 rounded-[1.75rem] border border-amber-200 bg-amber-50 px-6 py-8 text-center animate-fade-in" role="status">
            <h2 className="font-display text-xl font-extrabold text-ink">Your free credits are finished</h2>
            <p className="mx-auto mt-2 max-w-md leading-7 text-slate-600">
              Paid plans with more credits are coming soon. Your CV and your past results stay safe in your account, and Check a Job still works.
            </p>
            <Link to="/dashboard" className="btn-primary mt-6 inline-flex rounded-2xl px-6 py-3 font-display text-sm font-extrabold text-white">
              <span className="relative z-[2]">Back to home</span>
            </Link>
          </div>
        )}

        <div className="mt-6"><ErrorBanner message={error} /></div>

        {searching && <SearchSkeleton />}

        {!searching && result && (
          <section aria-label="Job results" className="mt-8 animate-fade-up">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">
                {result.count} {result.count === 1 ? "job" : "jobs"} for “{result.query}”
              </h2>
              <p className="text-sm font-semibold text-muted">Best match for you is first</p>
            </div>
            {result.derived_from_cv && result.searched_for?.length > 0 && (
              <p className="mt-2 text-sm font-semibold text-muted">
                We searched for: {result.searched_for.join(", ")} — taken from your CV
              </p>
            )}
            {result.message && (
              <p className="mt-3 inline-flex rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1.5 text-sm font-bold text-teal-800" role="status">
                {result.message}
              </p>
            )}
            {result.count === 0 ? (
              <div className="mt-5 rounded-[2rem] border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
                <h3 className="font-display text-xl font-extrabold text-ink">No jobs found this time</h3>
                <p className="mx-auto mt-2 max-w-md leading-7 text-muted">
                  Try a different job name, or choose a bigger city or Remote. Do not worry — no credit was used for this search.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {result.jobs.map((job, i) => (
                  <JobCard key={`${job.title}-${job.company}-${i}`} job={job} />
                ))}
              </div>
            )}
          </section>
        )}

        {!searching && !result && !error && !outOfCredits && (
          <div className="mt-8 rounded-[2rem] border border-dashed border-slate-300 bg-white px-6 py-12 text-center animate-fade-up delay-200">
            <h2 className="font-display text-xl font-extrabold text-ink">Ready? It takes three easy steps</h2>
            <p className="mx-auto mt-2 max-w-md leading-7 text-muted">
              1. Upload your CV. 2. Leave the job name empty, or type one. 3. Pick your city and press <strong>Find Jobs</strong>.
              If the job name is empty, we use the job titles written in your CV.
            </p>
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}

export default JobFinder
