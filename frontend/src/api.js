const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("token")
  const headers = { ...(options.headers || {}) }
  if (token) {
    headers["Authorization"] = "Bearer " + token
  }
  if (options.body && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json"
  }
  const response = await fetch(API_URL + path, { ...options, headers })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.detail || "Kuch galat ho gaya")
  }
  return data
}
