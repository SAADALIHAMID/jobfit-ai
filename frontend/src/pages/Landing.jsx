import { Link } from "react-router-dom"
import { CountUp, Footer, PublicNav, Reveal, ScoreRing, SectionLink } from "../components/ui"

const SKILLS = [
  "Python", "FastAPI", "React", "Machine Learning", "LangChain", "RAG", "PostgreSQL",
  "scikit-learn", "Data Analysis", "REST APIs", "TensorFlow", "SQL", "Docker", "Git",
  "Natural Language Processing", "Pandas",
]

const STEPS = [
  {
    n: "1",
    title: "Upload your resume",
    text: "Add your resume as a PDF. JobFit extracts the text and identifies your skills, experience and education in seconds.",
    icon: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" /><path d="M14 3v5h5" /><path d="M12 18v-6" /><path d="m9.5 14.5 2.5-2.5 2.5 2.5" /></>,
  },
  {
    n: "2",
    title: "Paste the job description",
    text: "Drop in the full posting for the role you want. The model compares it against your resume, signal by signal.",
    icon: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></>,
  },
  {
    n: "3",
    title: "Get your match score",
    text: "See a 0–100 score, a Strong, Medium or Weak rating, and the exact skills you match, miss, or bring as a bonus.",
    icon: <><path d="M4 20V10" /><path d="M10 20V4" /><path d="M16 20v-7" /><path d="M22 20H2" /></>,
  },
]

const MODELS = [
  { name: "Logistic Regression", score: 95.7, note: "Linear baseline" },
  { name: "Random Forest", score: 95.7, note: "Ensemble of decision trees" },
  { name: "Gradient Boosting", score: 97.0, note: "Selected — best test accuracy", winner: true },
]

function Icon({ children, className = "h-6 w-6" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  )
}

function Arrow() {
  return <Icon className="relative z-[2] h-5 w-5"><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></Icon>
}

function HeroPreview() {
  return (
    <div className="relative mx-auto w-full max-w-xl px-1 pb-2 pt-2 sm:px-6 md:pb-24 md:pt-14 lg:max-w-none">
      {/* Floating job-match card */}
      <div className="float-y-slow absolute right-2 top-0 z-20 hidden items-center gap-3 rounded-2xl border border-white/25 bg-[#0A1638]/95 px-4 py-3 shadow-2xl shadow-black/50 md:flex lg:right-6" aria-hidden="true">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-teal-400/20 text-teal-300">
          <Icon className="h-5 w-5"><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></Icon>
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-extrabold text-white">AI Engineer</span>
          <span className="block text-xs font-semibold text-teal-300">Strong match · 87%</span>
        </span>
      </div>

      {/* Main result card */}
      <div className="glass-light tilt-card relative z-10 rounded-[2rem] p-5 shadow-2xl shadow-black/50 sm:p-7">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="min-w-0">
            <p className="truncate font-display text-base font-extrabold text-ink">Your match result</p>
            <p className="text-sm text-muted">Resume vs. job description</p>
          </div>
          <span className="shrink-0 rounded-full border border-green-200 bg-green-50 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-green-800">
            Strong
          </span>
        </div>
        <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row">
          <ScoreRing score={87} label="Strong" size="h-36 w-36" />
          <div className="w-full min-w-0 space-y-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-muted">Matched skills</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {["Python", "FastAPI", "LangChain", "RAG"].map((s) => (
                  <span key={s} className="rounded-full border border-green-200 bg-green-50 px-3 py-1.5 text-xs font-bold text-green-800">✓ {s}</span>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-muted">Missing skills</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <span className="rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-800">✕ TensorFlow</span>
              </div>
            </div>
            <div className="rounded-2xl bg-gradient-to-r from-blue-50 to-teal-50 px-4 py-3 text-sm leading-6 text-primary-dark">
              <span className="font-extrabold">Next step:</span> close the TensorFlow gap, then apply with confidence.
            </div>
          </div>
        </div>
      </div>

      {/* Floating skill-gap card */}
      <div className="float-y-late absolute bottom-12 left-2 z-20 hidden items-center gap-3 rounded-2xl border border-white/25 bg-[#0A1638]/95 px-4 py-3 shadow-2xl shadow-black/50 md:flex lg:left-6" aria-hidden="true">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-400/20 text-blue-300">
          <Icon className="h-5 w-5"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></Icon>
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-extrabold text-white">Skill gap found</span>
          <span className="block text-xs font-semibold text-slate-200">1 skill to close · TensorFlow</span>
        </span>
      </div>

      <p className="mt-5 text-center text-xs font-medium text-slate-400 md:absolute md:inset-x-0 md:bottom-0 md:mt-0">Illustrative result preview</p>
    </div>
  )
}

function StatsBand() {
  const stats = [
    { node: <CountUp end={3000} />, label: "Resume–job pairs in the training dataset" },
    { node: <CountUp end={97} suffix="%" />, label: "Test accuracy on our labelled dataset" },
    { node: <CountUp end={15} />, label: "Skill categories, AI to healthcare" },
    { node: <><span aria-hidden="true">&lt;</span><CountUp end={30} suffix="s" /></>, label: "From upload to match score" },
  ]
  return (
    <section aria-label="JobFit AI in numbers" className="border-b border-slate-200/80 bg-white">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-8 px-4 py-12 sm:px-6 lg:grid-cols-4 lg:px-8">
        {stats.map((s, i) => (
          <Reveal key={s.label} delay={`reveal-d${Math.min(i, 3)}`} className="min-w-0 text-center lg:text-left">
            <p className="font-display text-4xl font-extrabold tracking-tight text-ink tabular-nums sm:text-5xl">
              <span className="gradient-text">{s.node}</span>
            </p>
            <p className="mx-auto mt-2 max-w-56 text-sm font-medium leading-6 text-muted lg:mx-0">{s.label}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function Landing() {
  const signedIn = Boolean(localStorage.getItem("token"))
  return (
    <div className="min-h-screen overflow-x-clip bg-bg">
      <PublicNav />

      <main>
        {/* ---------- Hero: dark navy gradient mesh ---------- */}
        <section className="hero-mesh relative overflow-hidden text-white">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="mesh-orb absolute -top-32 right-[-6%] h-[26rem] w-[26rem] rounded-full bg-teal-400/25 blur-3xl" />
            <div className="mesh-orb-slow absolute left-[-10%] top-48 h-[22rem] w-[22rem] rounded-full bg-blue-500/30 blur-3xl" />
            <div className="mesh-orb absolute bottom-[-8rem] left-[42%] h-72 w-72 rounded-full bg-violet-500/20 blur-3xl" />
          </div>
          <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 pb-20 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-2 lg:gap-10 lg:px-8 lg:pb-28">
            <div className="min-w-0">
              <span className="rise inline-flex max-w-full items-center gap-2 rounded-full border border-teal-300/30 bg-teal-400/10 px-4 py-2 text-xs font-extrabold uppercase tracking-widest text-teal-200">
                <span className="h-2 w-2 shrink-0 rounded-full bg-teal-300 animate-pulse" aria-hidden="true" />
                Machine-learning resume matching
              </span>
              <h1 className="rise rise-1 mt-6 font-display text-[2.65rem] font-extrabold leading-[1.05] tracking-tight sm:text-6xl lg:text-[4.2rem]">
                Know your fit<br />
                before you <span className="gradient-word">apply.</span>
              </h1>
              <p className="rise rise-2 mt-6 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
                JobFit AI compares your resume with any job description and returns a clear match
                score, the skills you already have, and the gaps worth closing — powered by a
                trained ML model, not a guess.
              </p>
              <div className="rise rise-3 mt-9 flex flex-col gap-3 sm:flex-row">
                <Link to={signedIn ? "/analysis/new" : "/signup"} className="btn-primary inline-flex items-center justify-center gap-2 rounded-2xl px-7 py-4 font-display text-base font-extrabold text-white shadow-xl shadow-teal-500/25">
                  <span className="relative z-[2]">{signedIn ? "Analyze a role" : "Analyze my resume — free"}</span>
                  <Arrow />
                </Link>
                <SectionLink section="how-it-works" className="btn-ghost-dark inline-flex items-center justify-center rounded-2xl border border-white/25 bg-white/5 px-7 py-4 font-display text-base font-extrabold text-white">
                  See how it works
                </SectionLink>
              </div>
              <ul className="rise rise-4 mt-9 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-slate-300">
                {["Free account", "No credit card", "Result in under 30 seconds"].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <svg className="h-4 w-4 shrink-0 text-teal-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 13 4 4L19 7" /></svg>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rise rise-3 min-w-0">
              <HeroPreview />
            </div>
          </div>

          {/* Skills marquee */}
          <div className="relative border-t border-white/10 py-5">
            <p className="mb-3 text-center text-[11px] font-extrabold uppercase tracking-[0.25em] text-slate-400">
              Skills the model recognises across 15 categories
            </p>
            <div className="marquee-wrap marquee-fade overflow-hidden" aria-hidden="true">
              <div className="marquee-track gap-3 pr-3">
                {[...SKILLS, ...SKILLS].map((s, i) => (
                  <span key={`${s}-${i}`} className="whitespace-nowrap rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-bold text-slate-200">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <StatsBand />

        {/* ---------- How it works ---------- */}
        <section id="how-it-works" className="scroll-mt-28 bg-bg pb-12 pt-16 sm:pb-14 sm:pt-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="max-w-2xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-accent">How it works</p>
              <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                From resume to decision in three steps
              </h2>
              <p className="mt-4 leading-7 text-slate-600">
                No generic advice. Every result is computed from your document and the specific
                role you are targeting.
              </p>
            </Reveal>
            <div className="relative mt-10 grid gap-6 md:grid-cols-3">
              {STEPS.map((step, i) => (
                <Reveal key={step.n} delay={`reveal-d${i}`} className="min-w-0">
                  <article className={`card-hover relative h-full rounded-[1.75rem] border border-slate-200 bg-white p-7 shadow-sm ${i < 2 ? "step-line" : ""}`}>
                    <div className="relative z-10 flex items-center gap-4">
                      <span className="grid h-16 w-16 shrink-0 place-items-center rounded-3xl bg-gradient-to-br from-primary to-accent font-display text-2xl font-extrabold text-white shadow-lg shadow-teal-600/25">
                        {step.n}
                      </span>
                      <span className="text-primary"><Icon className="h-7 w-7">{step.icon}</Icon></span>
                    </div>
                    <h3 className="mt-6 font-display text-xl font-extrabold text-ink">{step.title}</h3>
                    <p className="mt-3 leading-7 text-slate-600">{step.text}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Features: bento grid ---------- */}
        <section id="features" className="scroll-mt-28 bg-white pb-16 pt-12 sm:pb-20 sm:pt-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-accent">Features</p>
              <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                Built like a product, explained like a report
              </h2>
              <p className="mt-4 leading-7 text-slate-600">
                Everything you need to decide where to apply — and what to improve before you do.
              </p>
            </Reveal>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {/* Large bento cell */}
              <Reveal className="min-w-0 md:col-span-2">
                <article className="bento-glow card-hover h-full rounded-[1.75rem] border border-slate-200 bg-gradient-to-br from-blue-50 via-white to-teal-50 p-7 shadow-sm sm:p-9">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-primary to-accent text-white shadow-lg shadow-teal-600/25">
                    <Icon><path d="M3 3v18h18" /><path d="m7 14 4-4 3 3 5-6" /></Icon>
                  </span>
                  <h3 className="mt-5 font-display text-2xl font-extrabold text-ink">Evidence-based scoring</h3>
                  <p className="mt-3 max-w-lg leading-7 text-slate-600">
                    Skill overlap, TF-IDF text similarity, experience difference and education match
                    are combined by a trained Gradient Boosting model into one transparent score —
                    with a Strong, Medium or Weak rating you can act on.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-2" aria-hidden="true">
                    {[["70%+", "Strong", "border-green-200 bg-green-50 text-green-800"], ["45–69%", "Medium", "border-amber-200 bg-amber-50 text-amber-800"], ["Below 45%", "Weak", "border-red-200 bg-red-50 text-red-800"]].map(([range, label, cls]) => (
                      <span key={label} className={`rounded-full border px-3.5 py-1.5 text-xs font-extrabold ${cls}`}>{range} · {label}</span>
                    ))}
                  </div>
                </article>
              </Reveal>

              <Reveal delay="reveal-d1" className="min-w-0">
                <article className="card-hover h-full rounded-[1.75rem] border border-slate-200 bg-white p-7 shadow-sm">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-blue-50 to-teal-50 text-primary">
                    <Icon><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></Icon>
                  </span>
                  <h3 className="mt-5 font-display text-xl font-extrabold text-ink">Precise skill-gap analysis</h3>
                  <p className="mt-3 leading-7 text-slate-600">
                    Matched, missing and extra skills are listed individually, so you know exactly
                    what to learn or highlight next.
                  </p>
                  <div className="mt-5 space-y-2.5" aria-hidden="true">
                    {[["Matched", "Python · FastAPI · RAG", "border-green-200 bg-green-50 text-green-800"],
                      ["Missing", "TensorFlow", "border-red-200 bg-red-50 text-red-800"],
                      ["Extra strength", "LangChain · PostgreSQL", "border-blue-200 bg-blue-50 text-primary-dark"]].map(([k, v, cls]) => (
                      <div key={k} className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-bold ${cls}`}>
                        <span className="uppercase tracking-wide">{k}</span><span>{v}</span>
                      </div>
                    ))}
                  </div>
                </article>
              </Reveal>

              <Reveal className="min-w-0">
                <article className="card-hover h-full rounded-[1.75rem] border border-slate-200 bg-white p-7 shadow-sm">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-blue-50 to-teal-50 text-primary">
                    <Icon><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5M12 7v5l3 2" /></Icon>
                  </span>
                  <h3 className="mt-5 font-display text-xl font-extrabold text-ink">Saved analysis history</h3>
                  <p className="mt-3 leading-7 text-slate-600">
                    Every analysis is stored on your dashboard. Compare roles side by side and track
                    how your match improves over time.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2" aria-hidden="true">{["71% · AI Engineer","64% · ML Engineer","82% · Python Developer"].map((s)=>(<span key={s} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700">{s}</span>))}</div>
                </article>
              </Reveal>

              <Reveal delay="reveal-d1" className="min-w-0">
                <article className="card-hover h-full rounded-[1.75rem] border border-slate-200 bg-white p-7 shadow-sm">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-blue-50 to-teal-50 text-primary">
                    <Icon><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></Icon>
                  </span>
                  <h3 className="mt-5 font-display text-xl font-extrabold text-ink">Private by design</h3>
                  <p className="mt-3 leading-7 text-slate-600">
                    JWT authentication protects your account, and your resumes and analyses are
                    visible only to you — never shared with employers.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2" aria-hidden="true">{["JWT secured","Owner-only access","No employer sharing"].map((s)=>(<span key={s} className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-800">{s}</span>))}</div>
                </article>
              </Reveal>

              <Reveal delay="reveal-d2" className="min-w-0">
                <article className="card-hover h-full rounded-[1.75rem] border border-slate-200 bg-white p-7 shadow-sm">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-blue-50 to-teal-50 text-primary">
                    <Icon><path d="M13 2 4.5 13.5H11L9.5 22 19 10h-6.5Z" /></Icon>
                  </span>
                  <h3 className="mt-5 font-display text-xl font-extrabold text-ink">Fast, honest answers</h3>
                  <p className="mt-3 leading-7 text-slate-600">
                    Upload, paste, and read your result in under 30 seconds — including a concrete
                    next step based on your biggest skill gaps.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2" aria-hidden="true">{["Upload PDF","Paste role","Read score"].map((s,i)=>(<span key={s} className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold text-primary-dark">{i+1}. {s}</span>))}</div>
                </article>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ---------- Model ---------- */}
        <section id="model" className="scroll-mt-28 bg-bg px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
          <Reveal className="mx-auto max-w-7xl">
            <div className="hero-mesh relative overflow-hidden rounded-[2rem] px-6 py-14 text-white shadow-2xl shadow-blue-950/30 sm:px-10 lg:px-14">
              <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                <div className="mesh-orb absolute -right-24 -top-24 h-80 w-80 rounded-full bg-teal-400/20 blur-3xl" />
                <div className="mesh-orb-slow absolute -bottom-32 left-1/4 h-80 w-80 rounded-full bg-blue-500/25 blur-3xl" />
              </div>
              <div className="relative grid items-center gap-12 lg:grid-cols-2">
                <div className="min-w-0">
                  <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-teal-300">Under the hood</p>
                  <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                    A trained ML model, <span className="gradient-word">not a prompt</span>
                  </h2>
                  <p className="mt-5 leading-8 text-slate-300">
                    JobFit extracts structured signals from both documents — skill overlap, TF-IDF
                    text similarity, experience difference and education match — and scores them
                    with a model selected through cross-validated benchmarking on 3,000 resume–job pairs.
                  </p>
                  <p className="mt-4 text-sm leading-7 text-slate-400">
                    Accuracy is reported on our labelled dataset, whose labels follow a transparent
                    scoring rule. We state that openly: the model has learned that rule with high fidelity.
                  </p>
                  <Link to={signedIn ? "/analysis/new" : "/signup"} className="mt-8 inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-7 py-3.5 font-display text-base font-extrabold text-primary-dark shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl">
                    Try it on your resume
                    <Icon className="h-5 w-5"><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></Icon>
                  </Link>
                </div>

                <div className="glass-dark min-w-0 rounded-[1.75rem] p-6 sm:p-8">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-lg font-extrabold">Model benchmark</h3>
                    <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Test accuracy</span>
                  </div>
                  <div className="mt-7 space-y-6">
                    {MODELS.map((m) => (
                      <div key={m.name} className="min-w-0">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                          <p className="font-display text-sm font-extrabold">
                            {m.name}
                            {m.winner && (
                              <span className="ml-2 rounded-full bg-teal-400/15 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-teal-300">Selected</span>
                            )}
                          </p>
                          <p className={`font-display text-lg font-extrabold tabular-nums ${m.winner ? "text-teal-300" : "text-white"}`}>
                            <CountUp end={m.score} decimals={1} suffix="%" />
                          </p>
                        </div>
                        <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/10" role="img" aria-label={`${m.name} test accuracy ${m.score} percent`}>
                          <div
                            className={`bar-fill h-full rounded-full ${m.winner ? "bg-gradient-to-r from-sky-400 to-teal-300" : "bg-gradient-to-r from-slate-300 to-sky-400"}`}
                            style={{ "--bar-w": `${m.score}%` }}
                          />
                        </div>
                        <p className="mt-1.5 text-xs font-semibold text-slate-300">{m.note}</p>
                      </div>
                    ))}
                  </div>
                  <p className="mt-7 border-t border-white/10 pt-5 text-xs leading-6 text-slate-400">
                    Measured on a held-out 20% test split of our labelled dataset (600 resume–job pairs),
                    after 5-fold cross-validation during model selection.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* ---------- CTA band ---------- */}
        <section className="bg-bg px-4 pb-20 sm:px-6 sm:pb-24 lg:px-8">
          <Reveal className="mx-auto max-w-7xl">
            <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-primary via-blue-700 to-accent px-6 py-14 text-center text-white shadow-2xl shadow-teal-900/25 sm:px-10">
              <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                <div className="mesh-orb absolute -left-20 -top-28 h-72 w-72 rounded-full bg-white/15 blur-3xl" />
                <div className="mesh-orb-slow absolute -bottom-32 right-0 h-72 w-72 rounded-full bg-teal-200/25 blur-3xl" />
              </div>
              <div className="relative mx-auto max-w-2xl">
                <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Stop guessing. Start matching.
                </h2>
                <p className="mt-4 leading-8 text-blue-50/90">
                  Create a free account, upload your resume, and see exactly how you match the
                  next role you want — before you apply.
                </p>
                <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                  <Link to={signedIn ? "/dashboard" : "/signup"} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-7 py-4 font-display text-base font-extrabold text-primary-dark shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl">
                    {signedIn ? "Open your dashboard" : "Create free account"}
                    <Icon className="h-5 w-5"><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></Icon>
                  </Link>
                  <SectionLink section="features" className="btn-ghost-dark inline-flex items-center justify-center rounded-2xl border border-white/35 bg-white/5 px-7 py-4 font-display text-base font-extrabold text-white">
                    Explore features
                  </SectionLink>
                </div>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default Landing
