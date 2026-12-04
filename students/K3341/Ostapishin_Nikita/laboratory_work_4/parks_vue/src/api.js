const API = 'http://127.0.0.1:8003'

export async function request(path, method = 'GET', data = null) {
  const headers = {}
  const token = sessionStorage.getItem('token')
  if (token) headers.Authorization = 'Token ' + token
  if (data !== null) headers['Content-Type'] = 'application/json'
  const response = await fetch(API + path, {
    method,
    headers,
    body: data === null ? null : JSON.stringify(data)
  })
  if (response.status === 204) return null
  const result = await response.json()
  if (!response.ok) throw new Error(JSON.stringify(result))
  return result
}
