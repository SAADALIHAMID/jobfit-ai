import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { apiRequest } from "../api"
import { AppNav, BackLink, ErrorBanner, Footer, Spinner } from "../components/ui"

const PLANS = [
  { name: "Free", limit: "50 requests / day", validity: "No expiry", note: "Every new key starts here." },
  { name: "Weekly", limit: "500 requests / day", validity: "7 days", note: "Coming soon." },
  { name: "Monthly", limit: "2,000 requests / day", validity: "30 days", note: "Coming soon." },
]

export default function ApiKeys() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [keys, setKeys] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [name, setName] = useState("")
  const [creating, setCreating] = useState(false)
  const [newKey, setNewKey] = useState("")
  const [copied, setCopied] = useState(false)

  async function load() {
    const [me, data] = await Promise.all([
      apiRequest("/auth/me"),
      apiRequest("/api-keys"),
    ])
    setUser(me)
    setKeys(data.keys || [])
  }

  useEffect(() => {
    if (!localStorage.getItem("token")) { navigate("/login"); return }
    load().catch(() => setError("We could not load your API keys. Please try again."))
      .finally(() => setLoading(false))
  }, [])

  async function createKey(e) {
    e.preventDefault()
    setCreating(true); setError(""); setCopied(false)
    try {
      const data = await apiRequest("/api-keys", {
        method: "POST",
        body: JSON.stringify({ name: name.trim() || "My API key" }),
      })
      setNewKey(data.api_key)
      setName("")
      await load()
    } catch (err) {
      setError(err.message || "Could not create the key. Please try again.")
    } finally { setCreating(false) }
  }

  async function revoke(id) {
    if (!window.confirm("Revoke this API key? Apps using it will stop working immediately.")) return
    try {
      await apiRequest(`/api-keys/${id}`, { method: "DELETE" })
      await load()
    } catch {
      setError("Could not revoke that key. Please try again.")
    }
  }

  function logout() {
    localStorage.removeItem("token")
    navigate("/login")
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <AppNav userName={user?.name} onLogout={logout} credits={user?.credits} />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <BackLink to="/dashboard">Back to home</BackLink>
        <div className="mt-4 overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#050B24] via-primary to-accent p-7 text-white shadow-xl sm:p-10">
          <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-teal-300">For developers</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Your API keys</h1>
          <p className="mt-3 max-w-2xl leading-7 text-slate-200">
            An API key is like a password for your own app or website. With it, your app can
            ask JobFit for scored jobs with apply links, or check a CV against a job.
            Not a developer? You do not need this page — Find Jobs is for you.
          </p>
          <Link to="/api-docs" className="mt-5 inline-flex rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-primary transition hover:bg-teal-50">
            See how to use the API (with code examples)
          </Link>
        </div>

        {error && <div className="mt-6"><ErrorBanner message={error} /></div>}

        {newKey && (
          <section className="mt-6 rounded-[1.75rem] border border-teal-200 bg-teal-50 p-6" aria-live="polite">
            <h2 className="font-display text-lg font-extrabold text-ink">Your new API key</h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Copy it now and keep it secret. For security, it will not be shown again.
            </p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <code className="min-w-0 flex-1 break-all rounded-xl border border-teal-200 bg-white px-4 py-3 font-mono text-sm text-ink">{newKey}</code>
              <button
                onClick={async () => { await navigator.clipboard.writeText(newKey); setCopied(true) }}
                className="btn-primary shrink-0 rounded-xl px-5 py-3 text-sm font-extrabold text-white">
                <span className="relative z-[2]">{copied ? "Copied" : "Copy key"}</span>
              </button>
            </div>
          </section>
        )}

        <section className="mt-6 rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
          <h2 className="font-display text-xl font-extrabold text-ink">Create a new key</h2>
          <form onSubmit={createKey} className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Give it a name, e.g. My job website"
              maxLength={80}
              className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-blue-100"
            />
            <button disabled={creating} className="btn-primary shrink-0 rounded-xl px-6 py-3 text-sm font-extrabold text-white disabled:opacity-60">
              <span className="relative z-[2]">{creating ? "Creating..." : "Create API key"}</span>
            </button>
          </form>
          <p className="mt-3 text-sm text-muted">Every new key is free: you can ask JobFit 50 times a day, up to 60 times in one minute.</p>
        </section>

        <section className="mt-6 rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
          <h2 className="font-display text-xl font-extrabold text-ink">Your keys</h2>
          {loading ? (
            <div className="mt-6 flex items-center gap-3 text-sm font-semibold text-muted"><Spinner /> Loading your keys...</div>
          ) : keys.length === 0 ? (
            <p className="mt-4 text-sm leading-6 text-muted">You have no keys yet. Create your first key above — it takes one second.</p>
          ) : (
            <ul className="mt-5 space-y-4">
              {keys.map((k) => (
                <li key={k.id} className="rounded-2xl border border-slate-200 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-display font-extrabold text-ink">{k.name}</p>
                      <code className="mt-1 block break-all font-mono text-sm text-muted">{k.key_prefix}…</code>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${k.revoked ? "bg-red-50 text-weak" : "bg-green-50 text-green-700"}`}>
                      {k.revoked ? "Turned off" : "Working"}
                    </span>
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                    <div><dt className="font-bold text-muted">Plan</dt><dd className="mt-0.5 font-semibold capitalize text-ink">{k.plan}</dd></div>
                    <div><dt className="font-bold text-muted">Used today</dt><dd className="mt-0.5 font-semibold text-ink">{k.requests_today} / {k.daily_limit}</dd></div>
                    <div><dt className="font-bold text-muted">Expires</dt><dd className="mt-0.5 font-semibold text-ink">{k.expires_at ? new Date(k.expires_at).toLocaleDateString("en-GB") : "Never"}</dd></div>
                    <div><dt className="font-bold text-muted">Created</dt><dd className="mt-0.5 font-semibold text-ink">{k.created_at ? new Date(k.created_at).toLocaleDateString("en-GB") : "—"}</dd></div>
                  </dl>
                  {!k.revoked && (
                    <button onClick={() => revoke(k.id)}
                      className="mt-4 rounded-xl border border-red-200 px-4 py-2 text-sm font-extrabold text-weak transition hover:bg-red-50">
                      Turn off this key
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-6 grid gap-4 sm:grid-cols-3">
          {PLANS.map((p) => (
            <article key={p.name} className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="font-display text-lg font-extrabold text-ink">{p.name}</h3>
              <p className="mt-2 text-sm font-bold text-primary">{p.limit}</p>
              <p className="mt-1 text-sm text-muted">Validity: {p.validity}</p>
              <p className="mt-3 text-sm leading-6 text-muted">{p.note}</p>
            </article>
          ))}
        </section>
      </main>
      <Footer />
    </div>
  )
}
