const API_URL = import.meta.env.VITE_API_URL

interface ApiError {
  message?: string
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  const data = await response.json()

  if (!response.ok) {
    const errorData = data as ApiError
    throw new Error(errorData.message || 'Something went wrong.')
  }

  return data as T
}