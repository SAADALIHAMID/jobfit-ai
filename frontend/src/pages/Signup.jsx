import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { apiRequest } from "../api"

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
      setError("Password kam se kam 6 characters ka hona chahiye")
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
    <div className="min-h-screen bg-bg flex">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-accent via-primary to-primary-dark justify-center items-center">
        {/* Decorative circles */}
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white/10 animate-float"></div>
        <div className="absolute bottom-10 -left-20 w-80 h-80 rounded-full bg-white/10 animate-float delay-200"></div>
        <div className="absolute top-1/3 right-1/3 w-40 h-40 rounded-full bg-emerald-300/20 animate-pulse-soft"></div>

        <div className="relative z-10 text-white px-16 max-w-lg">
          <div className="animate-fade-up">
            <div className="inline-flex items-center gap-3 bg-white/15 backdrop-blur px-4 py-2 rounded-full text-sm font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse"></span>
              Free Account
            </div>
          </div>

          <h1 className="font-display text-5xl font-extrabold mt-8 leading-tight animate-fade-up delay-100">
            Career ko{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-teal-200">
              Level Up
            </span>{" "}
            karo
          </h1>

          <p className="mt-6 text-white/80 text-lg leading-relaxed animate-fade-up delay-200">
            Ek minute me account banao aur apne resume ko har job ke
            against test karo — bilkul free.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-4 animate-fade-up delay-300">
            {[
              { stat: "30 sec", label: "Setup time" },
              { stat: "100%", label: "Free forever" },
              { stat: "AI", label: "Powered matching" },
              { stat: "Secure", label: "Data protected" },
            ].map((item) => (
              <div key={item.label} className="bg-white/10 backdrop-blur rounded-2xl px-5 py-4 border border-white/10">
                <div className="font-display text-2xl font-extrabold">{item.stat}</div>
                <div className="text-white/70 text-sm mt-1">{item.label}</div>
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
              Account banao 🚀
            </h2>
            <p className="text-muted mt-2">Naya account banate ho, chalo shuru karein</p>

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
                <label className="block text-sm font-semibold text-ink">Naam</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field mt-2 w-full border border-gray-200 bg-white rounded-xl px-4 py-3.5 focus:outline-none placeholder:text-gray-400"
                  placeholder="Tumhara naam"
                  required
                  minLength={2}
                />
              </div>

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
                  placeholder="Kam se kam 6 characters"
                  required
                  minLength={6}
                />
                <p className="text-xs text-muted mt-2">Password me kam se kam 6 characters hone chahiye</p>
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
                    Account ban raha hai...
                  </span>
                ) : (
                  "Signup"
                )}
              </button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-sm text-muted">
                Account pehle se hai?{" "}
                <Link to="/login" className="text-primary font-semibold hover:text-accent transition-colors">
                  Login karo
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Signup
