const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"

// Present every API error in professional English, mapped by endpoint and
// status so raw server wording never reaches the UI.
function friendlyError(path, status) {
  if (path === "/auth/signup" && status === 400)
    return "An account with this email already exists. Try signing in instead."
  if (path === "/auth/login" && status === 401)
    return "The email or password you entered is incorrect."
  if (status === 401)
    return "Your session has expired. Please sign in again."
  if (path === "/resumes/upload" && status === 400)
    return "We could not accept that file. Please upload a readable PDF under 5 MB with selectable text."
  if (path === "/jobs/search" && status === 402)
    return "You are out of credits. Paid plans with more credits are coming soon."
  if (path === "/jobs/search" && status === 429)
    return "Too many searches. Please wait a minute and try again."
  if (path === "/jobs/search" && status === 400)
    return "Upload your CV first, or tell us which job you are looking for."
  if (path === "/analysis" && status === 404)
    return "That resume could not be found. Please upload it again."
  if (status === 422)
    return "Please check the details you entered and try again."
  return "Something went wrong. Please try again in a moment."
}

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("token")
  const headers = { ...(options.headers || {}) }
  if (token) {
    headers["Authorization"] = "Bearer " + token
  }
  if (options.body && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json"
  }
  let response
  try {
    response = await fetch(API_URL + path, { ...options, headers })
  } catch {
    throw new Error("We could not reach the server. It may be waking up — please wait a few seconds and try again.")
  }
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const err = new Error(friendlyError(path, response.status))
    err.status = response.status
    throw err
  }
  return data
}
