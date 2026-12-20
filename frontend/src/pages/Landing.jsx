import { Link } from "react-router-dom"
import { Footer, PublicNav, ScoreRing } from "../components/ui"

const steps = [
  {
    number: "01",
    title: "Upload your resume",
    text: "Add your resume as a PDF. JobFit extracts the text and identifies your skills, experience and education.",
  },
  {
    number: "02",
    title: "Paste the job description",
    text: "Drop in the full posting for the role you want. The model compares it against your resume, signal by signal.",
  },
  {
    number: "03",
    title: "Get your match score",
    text: "See a 0–100 score, a Strong, Medium or Weak rating, and the exact skills you match, miss, or bring as a bonus.",
  },
]

const features = [
  {
    title: "Evidence-based scoring",
    text: "Skill overlap, text similarity, experience and education are combined into one transparent score — not a black-box guess.",
    icon: <path d="M3 3v18h18" />,
    icon2: <path d="m7 14 4-4 3 3 5-6" />,
  },
  {
    title: "Precise skill-gap analysis",
    text: "Matched, missing and extra skills are listed individually, so you know exactly what to learn or highlight next.",
    icon: <circle cx="11" cy="11" r="7" />,
    icon2: <path d="m21 21-4.3-4.3" />,
  },
  {
    title: "Saved analysis history",
    text: "Every analysis is stored on your dashboard. Compare roles side by side and track how your match improves over time.",
    icon: <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />,
    icon2: <path d="M3 3v5h5M12 7v5l3 2" />,
  },
  {
    title: "Private by design",
    text: "Your account is protected with JWT authentication, and your resumes and analyses are visible only to you.",
    icon: <rect x="4" y="11" width="16" height="10" rx="2" />,
    icon2: <path d="M8 11V7a4 4 0 0 1 8 0v4" />,
  },
]

const stats = [
  { value: "3,000", label: "Resume–job pairs in the training dataset" },
  { value: "Gradient Boosting", label: "Selected model, benchmarked against Logistic Regression and Random Forest" },
  { value: "97%", label: "Test accuracy on our labelled dataset" },
  { value: "15", label: "Skill categories covered, from AI and software to finance and healthcare" },
]

function ProductPreview() {
  return (
    <div className="relative mx-auto w-full max-w-xl animate-fade-up delay-200 lg:max-w-none">
      <div className="absolute -inset-6 rounded-[2.5rem] bg-gradient-to-br from-blue-500/20 via-teal-400/20 to-transparent blur-2xl" aria-hidden="true" />
      <div className="glass-card relative rounded-[2rem] p-5 shadow-2xl shadow-slate-900/10 sm:p-7">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="min-w-0">
            <p className="truncate font-display text-base font-extrabold text-ink">AI Engineer</p>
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
                {["Python", "FastAPI", "LangChain", "RAG"].map((skill) => (
                  <span key={skill} className="rounded-full border border-green-200 bg-green-50 px-3 py-1.5 text-xs font-bold text-green-800">✓ {skill}</span>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-muted">Missing skills</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <span className="rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-800">✕ TensorFlow</span>
              </div>
            </div>
            <div className="rounded-2xl bg-blue-50 px-4 py-3 text-sm leading-6 text-primary-dark">
              <span className="font-extrabold">Next step:</span> close the TensorFlow gap, then apply with confidence.
            </div>
          </div>
        </div>
      </div>
      <p className="relative mt-4 text-center text-xs font-medium text-muted">Illustrative result preview</p>
    </div>
  )
}

function Landing() {
  return (
    <div className="min-h-screen overflow-x-clip bg-bg">
      <PublicNav />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="absolute -top-40 right-[-10%] h-[28rem] w-[28rem] rounded-full bg-teal-300/25 blur-3xl animate-pulse-soft" />
            <div className="absolute left-[-12%] top-40 h-[24rem] w-[24rem] rounded-full bg-blue-400/20 blur-3xl animate-pulse-soft" />
            <div className="hero-grid absolute inset-0" />
          </div>
          <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 pb-20 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-2 lg:gap-10 lg:px-8 lg:pb-28">
            <div className="min-w-0 animate-fade-up">
              <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-teal-200 bg-white/80 px-4 py-2 text-xs font-extrabold uppercase tracking-widest text-accent shadow-sm">
                <span className="h-2 w-2 shrink-0 rounded-full bg-accent animate-pulse" />
                Machine-learning resume matching
              </span>
              <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-6xl">
                Know your fit before you <span className="gradient-text">apply.</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
                JobFit AI compares your resume with any job description and returns a clear match score,
                the skills you already have, and the gaps worth closing — in seconds.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link to="/signup" className="btn-primary inline-flex items-center justify-center gap-2 rounded-2xl px-7 py-3.5 font-display text-base font-extrabold text-white">
                  Analyze my resume
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>
                </Link>
                <a href="#how-it-works" className="inline-flex items-center justify-center rounded-2xl border border-slate-300 bg-white/80 px-7 py-3.5 font-display text-base font-extrabold text-ink transition hover:border-primary hover:text-primary">
                  See how it works
                </a>
              </div>
              <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-slate-200 pt-6">
                {[
                  ["0–100", "Match score"],
                  ["3 lists", "Skill breakdown"],
                  ["Seconds", "Per analysis"],
                ].map(([value, label]) => (
                  <div key={label} className="min-w-0">
                    <dt className="sr-only">{label}</dt>
                    <dd className="font-display text-xl font-extrabold text-ink sm:text-2xl">{value}</dd>
                    <dd className="mt-1 text-xs font-semibold uppercase tracking-wide text-muted">{label}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <ProductPreview />
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-20 bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-accent">How it works</p>
              <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                From resume to decision in three steps
              </h2>
              <p className="mt-4 leading-7 text-slate-600">
                No guesswork and no generic advice. Every result is computed from your document and the
                specific role you are targeting.
              </p>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {steps.map((step) => (
                <article key={step.number} className="card-hover group rounded-[1.75rem] border border-slate-200 bg-bg p-7">
                  <span className="font-display text-sm font-extrabold tracking-widest text-accent">{step.number}</span>
                  <h3 className="mt-4 font-display text-xl font-extrabold text-ink">{step.title}</h3>
                  <p className="mt-3 leading-7 text-slate-600">{step.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="scroll-mt-20 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-accent">Features</p>
              <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                Built like a product, explained like a report
              </h2>
            </div>
            <div className="mt-12 grid gap-6 sm:grid-cols-2">
              {features.map((feature) => (
                <article key={feature.title} className="card-hover rounded-[1.75rem] border border-slate-200 bg-white p-7 shadow-sm">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-blue-50 to-teal-50 text-primary">
                    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      {feature.icon}{feature.icon2}
                    </svg>
                  </span>
                  <h3 className="mt-5 font-display text-xl font-extrabold text-ink">{feature.title}</h3>
                  <p className="mt-3 leading-7 text-slate-600">{feature.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Model */}
        <section id="model" className="scroll-mt-20 px-4 pb-20 sm:px-6 sm:pb-24 lg:px-8">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary-dark via-primary to-accent px-6 py-14 text-white shadow-2xl shadow-blue-900/20 sm:px-10 lg:px-14">
            <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
            <div className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-teal-300/20 blur-3xl" aria-hidden="true" />
            <div className="relative grid items-start gap-12 lg:grid-cols-[1fr_1.2fr]">
              <div className="min-w-0">
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-teal-200">Under the hood</p>
                <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                  A trained ML model, not a prompt
                </h2>
                <p className="mt-5 leading-8 text-blue-50/90">
                  JobFit extracts structured signals from both documents — skill overlap, TF-IDF text
                  similarity, experience difference and education match — and scores them with a Gradient
                  Boosting model selected through cross-validated benchmarking.
                </p>
                <p className="mt-4 text-sm leading-7 text-blue-100/80">
                  Accuracy is reported on our labelled dataset, whose labels follow a transparent scoring
                  rule. We state that openly: the model has learned that rule with high fidelity.
                </p>
                <Link to="/signup" className="mt-8 inline-flex items-center justify-center rounded-2xl bg-white px-7 py-3.5 font-display text-base font-extrabold text-primary-dark shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl">
                  Try it on your resume
                </Link>
              </div>
              <dl className="grid gap-4 sm:grid-cols-2">
                {stats.map((stat) => (
                  <div key={stat.label} className="min-w-0 rounded-3xl border border-white/20 bg-white/10 p-6 backdrop-blur">
                    <dd className="break-words font-display text-3xl font-extrabold">{stat.value}</dd>
                    <dt className="mt-2 text-sm leading-6 text-blue-50/90">{stat.label}</dt>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default Landing
