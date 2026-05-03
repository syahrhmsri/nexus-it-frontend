// frontend/composables/useApi.js
export const useApi = () => {
  const config = useRuntimeConfig()
  const baseURL = config.public.apiBase

  const getHeaders = () => {
    const token = useCookie('auth_token').value
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    }
  }

  const get = async (endpoint) => {
    const response = await fetch(`${baseURL}${endpoint}`, {
      method: 'GET',
      headers: getHeaders()
    })
    return response.json()
  }

  const post = async (endpoint, body) => {
    const response = await fetch(`${baseURL}${endpoint}`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(body)
    })
    return response.json()
  }

  const put = async (endpoint, body) => {
    const response = await fetch(`${baseURL}${endpoint}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(body)
    })
    return response.json()
  }

  const del = async (endpoint) => {
    const response = await fetch(`${baseURL}${endpoint}`, {
      method: 'DELETE',
      headers: getHeaders()
    })
    return response.json()
  }

  return { get, post, put, del }
}