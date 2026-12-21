import { useEffect, useRef } from "react"
import { Routes, Route, Navigate, useLocation, useNavigationType } from "react-router-dom"
import Landing from "./pages/Landing"
import Login from "./pages/Login"
import Signup from "./pages/Signup"
import Dashboard from "./pages/Dashboard"
import NewAnalysis from "./pages/NewAnalysis"
import JobFinder from "./pages/JobFinder"
import ApiKeys from "./pages/ApiKeys"
import ApiDocs from "./pages/ApiDocs"

/* Scroll + history manager.
   - Section links push { pathname:"/", hash:"#features" } entries; we
     smooth-scroll to the section (scroll-padding-top clears the nav).
   - Browser Back/Forward (POP) restores the exact scroll position saved
     for that history entry, or the section named by its hash.
   - Fresh page navigations start at the top. */
function ScrollManager() {
  const location = useLocation()
  const navType = useNavigationType()
  const positions = useRef(new Map())
  const currentKey = useRef(location.key)

  useEffect(() => {
    if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual"
    let ticking = false
    function onScroll() {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        positions.current.set(currentKey.current, window.scrollY)
        ticking = false
      })
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    currentKey.current = location.key
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    const behavior = reduce ? "auto" : "smooth"
    if (location.hash) {
      const id = location.hash.slice(1)
      // Wait a frame so the landing sections exist after a route change.
      const t = setTimeout(() => {
        const el = document.getElementById(id)
        if (el) el.scrollIntoView({ behavior, block: "start" })
        else window.scrollTo({ top: 0, behavior: "auto" })
      }, 60)
      return () => clearTimeout(t)
    }
    if (navType === "POP" && positions.current.has(location.key)) {
      window.scrollTo({ top: positions.current.get(location.key), behavior: "auto" })
    } else {
      window.scrollTo({ top: 0, behavior: "auto" })
    }
  }, [location.key, location.pathname, location.hash, navType])

  return null
}

function App() {
  return (
    <>
      <ScrollManager />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/analysis/new" element={<NewAnalysis />} />
        <Route path="/jobs" element={<JobFinder />} />
        <Route path="/api" element={<ApiKeys />} />
        <Route path="/api-docs" element={<ApiDocs />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default App
