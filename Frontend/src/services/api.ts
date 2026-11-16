const API_URL = import.meta.env.VITE_API_URL

interface ApiError {
  message?: string
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const isFormData = options.body instanceof FormData

  const headers = new Headers(options.headers)

  // Let the browser set the multipart boundary for FormData.
  if (isFormData) {
    headers.delete('Content-Type')
  } else if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers,
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    const errorData = data as ApiError | null

    throw new Error(
      errorData?.message || 'Something went wrong.',
    )
  }

  return data as T
}