import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { apiRequest } from "../api"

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
    <div className="min-h-screen bg-bg flex">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-primary via-primary-dark to-accent justify-center items-center">
        {/* Decorative circles */}
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-white/10 animate-float"></div>
        <div className="absolute bottom-10 -right-20 w-80 h-80 rounded-full bg-white/10 animate-float delay-200"></div>
        <div className="absolute top-1/2 left-1/3 w-40 h-40 rounded-full bg-accent-light/20 animate-pulse-soft"></div>

        <div className="relative z-10 text-white px-16 max-w-lg">
          <div className="animate-fade-up">
            <div className="inline-flex items-center gap-3 bg-white/15 backdrop-blur px-4 py-2 rounded-full text-sm font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse"></span>
              AI-Powered Hiring
            </div>
          </div>

          <h1 className="font-display text-5xl font-extrabold mt-8 leading-tight animate-fade-up delay-100">
            Apne Dream Job ko{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-teal-200">
              Perfect Match
            </span>{" "}
            karo
          </h1>

          <p className="mt-6 text-white/80 text-lg leading-relaxed animate-fade-up delay-200">
            Resume upload karo, job description daalo — aur turant pata karo
            kitne % fit ho. AI-driven insights ke saath.
          </p>

          <div className="mt-10 space-y-4 animate-fade-up delay-300">
            {[
              "Smart resume-job match score",
              "Skill gap analysis in seconds",
              "Personalized improvement tips",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 text-white/90">
                <div className="w-6 h-6 rounded-full bg-emerald-400/30 flex items-center justify-center flex-shrink-0">
                  <svg className="w-3.5 h-3.5 text-emerald-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="text-sm font-medium">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md animate-fade-up">
          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-8">
            <h1 className="font-display text-3xl font-extrabold gradient-text">JobFit AI</h1>
          </div>

          <div className="glass-card rounded-3xl shadow-xl shadow-slate-200/60 p-8 sm:p-10">
            <h2 className="font-display text-3xl font-extrabold text-ink">
              Welcome back 👋
            </h2>
            <p className="text-muted mt-2">Apne account me login karo</p>

            {error && (
              <div className="mt-6 flex items-start gap-3 bg-red-50 border border-red-100 text-weak text-sm rounded-2xl px-4 py-3 animate-fade-in">
                <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M5.07 19h13.86a2 2 0 001.74-3L13.74 4a2 2 0 00-3.48 0L3.33 16a2 2 0 001.74 3z" />
                </svg>
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-ink">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field mt-2 w-full border border-gray-200 bg-white rounded-xl px-4 py-3.5 focus:outline-none placeholder:text-gray-400"
                  placeholder="tumhara@email.com"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-ink">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field mt-2 w-full border border-gray-200 bg-white rounded-xl px-4 py-3.5 focus:outline-none placeholder:text-gray-400"
                  placeholder="••••••••"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full text-white font-semibold py-3.5 rounded-xl disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="inline-flex items-center gap-2">
                    <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                    </svg>
                    Login ho raha hai...
                  </span>
                ) : (
                  "Login"
                )}
              </button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-sm text-muted">
                Account nahi hai?{" "}
                <Link to="/signup" className="text-primary font-semibold hover:text-accent transition-colors">
                  Signup karo
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
