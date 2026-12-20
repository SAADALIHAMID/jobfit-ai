import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { apiRequest } from "../api"
import { ErrorBanner, Spinner } from "../components/ui"
import AuthLayout, { inputClass } from "../components/AuthLayout"

function Signup() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError("")
    if (password.length < 6) {
      setError("Your password must be at least 6 characters long.")
      return
    }
    setLoading(true)
    try {
      await apiRequest("/auth/signup", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
      })
      navigate("/login")
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="Create account"
      title="Start matching smarter"
      subtitle="One account for your resumes, analyses and skill-gap history."
      panelTitle="Turn every application into a measured decision."
      panelText="Create a free account, upload your resume, and see exactly how you match the roles you want."
      footer={<>Already have an account? <Link to="/login" className="font-extrabold text-primary hover:text-accent">Sign in</Link></>}
    >
      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <ErrorBanner message={error} />
        <div>
          <label htmlFor="name" className="text-sm font-bold text-ink">Full name</label>
          <input id="name" type="text" required autoComplete="name" value={name}
            onChange={(e) => setName(e.target.value)} placeholder="Your name" className={inputClass} />
        </div>
        <div>
          <label htmlFor="email" className="text-sm font-bold text-ink">Email address</label>
          <input id="email" type="email" required autoComplete="email" value={email}
            onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={inputClass} />
        </div>
        <div>
          <label htmlFor="password" className="text-sm font-bold text-ink">Password</label>
          <input id="password" type="password" required autoComplete="new-password" value={password}
            onChange={(e) => setPassword(e.target.value)} placeholder="Create a password" className={inputClass} />
          <p className="mt-2 text-xs font-medium text-muted">Use at least 6 characters.</p>
        </div>
        <button type="submit" disabled={loading}
          className="btn-primary flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-3.5 font-display text-base font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-60">
          {loading ? <><Spinner /> Creating account…</> : "Create free account"}
        </button>
      </form>
    </AuthLayout>
  )
}

export default Signup
