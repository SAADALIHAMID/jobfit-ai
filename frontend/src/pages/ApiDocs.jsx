import { useState } from "react"
import { Link } from "react-router-dom"
import { Footer, PublicNav } from "../components/ui"

const BASE = "https://jobfit-ai-backend-33tj.onrender.com"

const JOBS_CURL = `curl -X POST ${BASE}/api/v1/jobs \\
  -H "X-API-Key: jf_live_your_key_here" \\
  -H "Content-Type: application/json" \\
  -d '{
    "keywords": "AI Engineer",
    "location": "Lahore, Pakistan",
    "limit": 10,
    "skills": ["python", "fastapi", "langchain"]
  }'`

const JOBS_PYTHON = `import requests

response = requests.post(
    "${BASE}/api/v1/jobs",
    headers={"X-API-Key": "jf_live_your_key_here"},
    json={
        "keywords": "AI Engineer",
        "location": "Lahore, Pakistan",
        "limit": 10,
        "skills": ["python", "fastapi", "langchain"],
    },
)
data = response.json()
for job in data["jobs"]:
    print(job["score"], job["title"], job["company"], job["apply_url"])`

const JOBS_JS = `const response = await fetch("${BASE}/api/v1/jobs", {
  method: "POST",
  headers: {
    "X-API-Key": "jf_live_your_key_here",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    keywords: "AI Engineer",
    location: "Lahore, Pakistan",
    limit: 10,
    skills: ["python", "fastapi", "langchain"],
  }),
});
const data = await response.json();
console.log(data.jobs);`

const JOBS_RESPONSE = `{
  "searched_for": ["AI Engineer"],
  "location": "Lahore, Pakistan",
  "remote": false,
  "count": 14,
  "cached": false,
  "jobs": [
    {
      "title": "AI Engineer (Generative AI & LLMs)",
      "company": "Example Labs",
      "location": "Lahore, PK",
      "remote": false,
      "description": "Build LLM applications with Python...",
      "apply_url": "https://original-listing.example/apply",
      "posted_at": "2026-12-20T00:00:00Z",
      "source": "Jooble",
      "score": 78,
      "label": "Strong",
      "matched_skills": ["fastapi", "langchain", "python"],
      "missing_skills": ["docker"]
    }
  ]
}`

const ANALYZE_CURL = `curl -X POST ${BASE}/api/v1/analyze \\
  -H "X-API-Key: jf_live_your_key_here" \\
  -H "Content-Type: application/json" \\
  -d '{
    "skills": ["python", "fastapi", "langchain"],
    "job_description": "We need a Python developer with FastAPI, LangChain and Docker experience. 2 years."
  }'`

const ANALYZE_RESPONSE = `{
  "score": 64,
  "label": "Strong",
  "matched_skills": ["fastapi", "langchain", "python"],
  "missing_skills": ["docker"],
  "extra_skills": []
}`

const USAGE_CURL = `curl ${BASE}/api/v1/usage \\
  -H "X-API-Key: jf_live_your_key_here"`

const USAGE_RESPONSE = `{
  "plan": "free",
  "daily_limit": 50,
  "requests_today": 3,
  "requests_remaining_today": 47,
  "limit_per_minute": 60,
  "expires_at": null,
  "key_prefix": "jf_live_a1b2c3d4"
}`

function CodeBlock({ code, label }) {
  const [copied, setCopied] = useState(false)
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#050B24]">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
        <span className="text-xs font-extrabold uppercase tracking-widest text-teal-300">{label}</span>
        <button
          onClick={async () => { await navigator.clipboard.writeText(code); setCopied(true) }}
          className="rounded-lg px-2.5 py-1 text-xs font-extrabold text-slate-200 transition hover:bg-white/10">
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 text-[13px] leading-6 text-slate-100"><code>{code}</code></pre>
    </div>
  )
}

function Endpoint({ method, path, title, children }) {
  return (
    <section className="mt-10 rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-center gap-3">
        <span className={`rounded-lg px-2.5 py-1 font-mono text-xs font-extrabold text-white ${method === "GET" ? "bg-teal-600" : "bg-primary"}`}>{method}</span>
        <code className="break-all font-mono text-sm font-bold text-ink">{path}</code>
      </div>
      <h2 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-ink">{title}</h2>
      <div className="mt-3 space-y-5 leading-7 text-slate-600">{children}</div>
    </section>
  )
}

export default function ApiDocs() {
  const signedIn = Boolean(localStorage.getItem("token"))
  return (
    <div className="min-h-screen bg-slate-50">
      <PublicNav />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#050B24] via-primary to-accent p-7 text-white shadow-xl sm:p-10">
          <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-teal-300">For developers</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Use JobFit in your own app</h1>
          <p className="mt-3 max-w-2xl leading-7 text-slate-200">
            With one API key, your app or website can ask JobFit for real jobs with scores
            and apply links, or check how well a CV fits a job. Copy-paste code examples are below.
            Just looking for a job yourself? Use Find Jobs instead — no code needed.
          </p>
          <Link to={signedIn ? "/api" : "/signup"}
            className="mt-6 inline-flex rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-primary transition hover:bg-teal-50">
            {signedIn ? "Get your API key" : "Create a free account and get a key"}
          </Link>
        </div>

        <section className="mt-10 rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Step 1: Get your key</h2>
          <p className="mt-3 leading-7 text-slate-600">
            Every request needs your personal API key in the <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-sm font-bold text-ink">X-API-Key</code> header.
            Create and manage keys on the <Link to="/api" className="font-bold text-primary hover:underline">API keys page</Link>.
            Keys are shown once at creation and stored hashed — keep yours secret, and revoke it instantly if it leaks.
          </p>
          <p className="mt-3 leading-7 text-slate-600">
            Base URL: <code className="break-all rounded bg-slate-100 px-1.5 py-0.5 font-mono text-sm font-bold text-ink">{BASE}</code>
          </p>

          <h3 className="mt-8 font-display text-lg font-extrabold text-ink">Plans and limits</h3>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-muted">
                  <th className="py-2 pr-4 font-extrabold">Plan</th>
                  <th className="py-2 pr-4 font-extrabold">Requests / day</th>
                  <th className="py-2 pr-4 font-extrabold">Requests / minute</th>
                  <th className="py-2 font-extrabold">Validity</th>
                </tr>
              </thead>
              <tbody className="font-semibold text-slate-700">
                <tr className="border-b border-slate-100"><td className="py-3 pr-4">Free</td><td className="py-3 pr-4">50</td><td className="py-3 pr-4">60</td><td className="py-3">No expiry</td></tr>
                <tr className="border-b border-slate-100"><td className="py-3 pr-4">Weekly <span className="text-muted">(coming soon)</span></td><td className="py-3 pr-4">500</td><td className="py-3 pr-4">60</td><td className="py-3">7 days</td></tr>
                <tr><td className="py-3 pr-4">Monthly <span className="text-muted">(coming soon)</span></td><td className="py-3 pr-4">2,000</td><td className="py-3 pr-4">60</td><td className="py-3">30 days</td></tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm leading-6 text-muted">
            Daily limits reset at midnight UTC. Check your remaining requests any time with
            <code className="mx-1 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[13px] font-bold text-ink">GET /api/v1/usage</code>.
          </p>
        </section>

        <Endpoint method="POST" path="/api/v1/jobs" title="Search scored jobs">
          <p>
            Find live jobs by <strong>keywords</strong>, <strong>titles</strong> (up to 3), or <strong>skills</strong>,
            in a <strong>location</strong> or <strong>remote</strong>. Send <strong>cv_text</strong> or <strong>skills</strong> and
            every job comes back with an ML match score, label, and matched/missing skills, best match first.
            Each job includes the original <strong>apply_url</strong> so your users can apply directly, plus a small
            <strong> source</strong> credit — please keep both when you display jobs.
          </p>
          <CodeBlock label="curl" code={JOBS_CURL} />
          <CodeBlock label="Python" code={JOBS_PYTHON} />
          <CodeBlock label="JavaScript" code={JOBS_JS} />
          <h3 className="font-display text-lg font-extrabold text-ink">Response</h3>
          <CodeBlock label="JSON" code={JOBS_RESPONSE} />
        </Endpoint>

        <Endpoint method="POST" path="/api/v1/analyze" title="Analyze a CV against a job">
          <p>
            Send <strong>cv_text</strong> (or a <strong>skills</strong> list) plus the <strong>job_description</strong>.
            You get the ML score out of 100, a Strong / Medium / Weak label, and the exact skill gap.
          </p>
          <CodeBlock label="curl" code={ANALYZE_CURL} />
          <h3 className="font-display text-lg font-extrabold text-ink">Response</h3>
          <CodeBlock label="JSON" code={ANALYZE_RESPONSE} />
        </Endpoint>

        <Endpoint method="GET" path="/api/v1/usage" title="Check your usage">
          <p>Your plan, requests used today, requests remaining, and key expiry.</p>
          <CodeBlock label="curl" code={USAGE_CURL} />
          <h3 className="font-display text-lg font-extrabold text-ink">Response</h3>
          <CodeBlock label="JSON" code={USAGE_RESPONSE} />
        </Endpoint>

        <section className="mt-10 rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Errors</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-muted">
                  <th className="py-2 pr-4 font-extrabold">Status</th>
                  <th className="py-2 pr-4 font-extrabold">Error</th>
                  <th className="py-2 font-extrabold">Meaning</th>
                </tr>
              </thead>
              <tbody className="font-semibold text-slate-700">
                <tr className="border-b border-slate-100"><td className="py-3 pr-4">400</td><td className="py-3 pr-4 font-mono">missing_query / missing_cv</td><td className="py-3">Required fields were not sent.</td></tr>
                <tr className="border-b border-slate-100"><td className="py-3 pr-4">401</td><td className="py-3 pr-4 font-mono">missing_api_key / invalid_api_key</td><td className="py-3">No key sent, or the key is wrong or revoked.</td></tr>
                <tr className="border-b border-slate-100"><td className="py-3 pr-4">403</td><td className="py-3 pr-4 font-mono">api_key_expired</td><td className="py-3">A weekly/monthly key passed its validity.</td></tr>
                <tr><td className="py-3 pr-4">429</td><td className="py-3 pr-4 font-mono">rate_limit_exceeded / daily_limit_exceeded</td><td className="py-3">Per-minute or daily plan limit reached. The response includes your limit.</td></tr>
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm leading-6 text-muted">
            Error responses look like <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[13px] font-bold text-ink">{"{\"detail\": {\"error\": \"daily_limit_exceeded\", \"message\": \"...\", \"daily_limit\": 50}}"}</code>.
          </p>
        </section>
      </main>
      <Footer />
    </div>
  )
}
