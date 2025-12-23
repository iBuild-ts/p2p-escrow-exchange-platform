export function getToken() {
  if (typeof window === 'undefined') return ''
  return localStorage.getItem('token') || ''
}

export function setToken(token) {
  if (typeof window === 'undefined') return
  if (!token) {
    localStorage.removeItem('token')
  } else {
    localStorage.setItem('token', token)
  }
}

export function getAdminToken() {
  if (typeof window === 'undefined') return ''
  return localStorage.getItem('adminToken') || ''
}

export function setAdminToken(token) {
  if (typeof window === 'undefined') return
  if (!token) {
    localStorage.removeItem('adminToken')
  } else {
    localStorage.setItem('adminToken', token)
  }
}

export function decodeJwt(token) {
  try {
    const parts = token.split('.')
    if (parts.length < 2) return null
    const payload = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = payload.padEnd(payload.length + ((4 - (payload.length % 4)) % 4), '=')
    const json = atob(padded)
    return JSON.parse(json)
  } catch {
    return null
  }
}
