import { useEffect, useRef } from 'react'

interface GoogleCredentialResponse {
  credential: string
}

interface GoogleButtonProps {
  onSuccess: (credential: string) => void
  onError: () => void
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (options: {
            client_id: string
            callback: (response: GoogleCredentialResponse) => void
          }) => void
          renderButton: (
            element: HTMLElement,
            options: {
              theme: string
              size: string
              shape: string
              width: number
              text: string
            }
          ) => void
        }
      }
    }
  }
}

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID

function GoogleSignInButton({
  onSuccess,
  onError,
}: GoogleButtonProps) {
  const buttonRef = useRef<HTMLDivElement>(null)
  const onSuccessRef = useRef(onSuccess)
  const onErrorRef = useRef(onError)

  useEffect(() => {
    onSuccessRef.current = onSuccess
    onErrorRef.current = onError
  }, [onSuccess, onError])

  useEffect(() => {
    if (!CLIENT_ID || !buttonRef.current) {
      console.error('Google Client ID is not configured.')
      onErrorRef.current()
      return
    }

    const initializeGoogle = () => {
      if (!window.google || !buttonRef.current) return

      buttonRef.current.innerHTML = ''

      window.google.accounts.id.initialize({
        client_id: CLIENT_ID,
        callback: (response) => {
          if (response.credential) {
            onSuccessRef.current(response.credential)
          } else {
            onErrorRef.current()
          }
        },
      })

      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: 'outline',
        size: 'large',
        shape: 'rectangular',
        width: 320,
        text: 'continue_with',
      })
    }

    const existingScript = document.querySelector(
      'script[src="https://accounts.google.com/gsi/client"]'
    )

    if (window.google) {
      initializeGoogle()
    } else if (existingScript) {
      existingScript.addEventListener('load', initializeGoogle)
    } else {
      const script = document.createElement('script')
      script.src = 'https://accounts.google.com/gsi/client'
      script.async = true
      script.defer = true
      script.onload = initializeGoogle
      script.onerror = () => onErrorRef.current()

      document.head.appendChild(script)
    }

    return () => {
      existingScript?.removeEventListener('load', initializeGoogle)
    }
  }, [])

  return (
    <div className="flex w-full justify-center">
      <div ref={buttonRef} />
    </div>
  )
}

export default GoogleSignInButton