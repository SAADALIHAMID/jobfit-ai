import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { apiRequest } from "../api"
import { ErrorBanner, Spinner } from "../components/ui"
import AuthLayout, { inputClass } from "../components/AuthLayout"

function Login() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      })
      localStorage.setItem("token", data.access_token)
      navigate("/dashboard")
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="Sign in"
      title="Welcome back"
      subtitle="Sign in to view your dashboard and continue analyzing roles."
      panelTitle="Welcome back to smarter applications."
      panelText="Pick up where you left off: your saved analyses, scores and skill gaps are waiting on your dashboard."
      footer={<>New to JobFit AI? <Link to="/signup" className="font-extrabold text-primary hover:text-accent">Create an account</Link></>}
    >
      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <ErrorBanner message={error} />
        <div>
          <label htmlFor="email" className="text-sm font-bold text-ink">Email address</label>
          <input id="email" type="email" required autoComplete="email" value={email}
            onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={inputClass} />
        </div>
        <div>
          <label htmlFor="password" className="text-sm font-bold text-ink">Password</label>
          <input id="password" type="password" required autoComplete="current-password" value={password}
            onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" className={inputClass} />
        </div>
        <button type="submit" disabled={loading}
          className="btn-primary flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-3.5 font-display text-base font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-60">
          {loading ? <><Spinner /> Signing in…</> : "Sign in"}
        </button>
      </form>
    </AuthLayout>
  )
}

export default Login
