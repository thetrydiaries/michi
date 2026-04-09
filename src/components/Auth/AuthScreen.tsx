import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import {
  AUTH_HEADING,
  AUTH_SUBHEADING,
  AUTH_EMAIL_PLACEHOLDER,
  AUTH_CTA,
  AUTH_SENT_HEADING,
  AUTH_SENT_BODY,
  AUTH_ERROR_GENERIC,
} from '../../lib/copy'

type Stage = 'idle' | 'loading' | 'sent' | 'error'

export default function AuthScreen() {
  const [email, setEmail] = useState('')
  const [stage, setStage] = useState<Stage>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) return

    setStage('loading')
    setErrorMsg('')

    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        // Supabase redirects here after the user clicks the magic link.
        // In production, set Site URL in Supabase dashboard to your Vercel domain.
        emailRedirectTo: window.location.origin,
      },
    })

    if (error) {
      setErrorMsg(AUTH_ERROR_GENERIC)
      setStage('error')
    } else {
      setStage('sent')
    }
  }

  if (stage === 'sent') {
    return (
      <div style={styles.root}>
        <div style={styles.card}>
          <div style={styles.sentIconWrap}>
            <span style={styles.sentIcon}>✉</span>
          </div>
          <h1 style={styles.sentHeading}>{AUTH_SENT_HEADING}</h1>
          <p style={styles.sentBody}>{AUTH_SENT_BODY(email)}</p>
          <button
            style={styles.backLink}
            onClick={() => { setStage('idle'); setEmail('') }}
          >
            Use a different email
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={styles.root}>
      <div style={styles.card}>
        <h1 style={styles.wordmark}>{AUTH_HEADING}</h1>
        <p style={styles.tagline}>{AUTH_SUBHEADING}</p>

        <form onSubmit={handleSubmit} style={styles.form} noValidate>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder={AUTH_EMAIL_PLACEHOLDER}
            autoComplete="email"
            autoCapitalize="none"
            inputMode="email"
            required
            disabled={stage === 'loading'}
            style={styles.input}
          />

          {stage === 'error' && (
            <p style={styles.error}>{errorMsg}</p>
          )}

          <button
            type="submit"
            disabled={stage === 'loading' || !email.trim()}
            style={{
              ...styles.button,
              opacity: stage === 'loading' || !email.trim() ? 0.6 : 1,
            }}
          >
            {stage === 'loading' ? 'Sending…' : AUTH_CTA}
          </button>
        </form>
      </div>
    </div>
  )
}

// Inline styles here keep the auth screen fully self-contained and visually
// correct before Tailwind's CSS is fully parsed on cold load.
const styles = {
  root: {
    minHeight: '100dvh',
    backgroundColor: '#FAF6EE',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px 16px',
  } as React.CSSProperties,

  card: {
    width: '100%',
    maxWidth: '360px',
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    gap: '8px',
  } as React.CSSProperties,

  wordmark: {
    fontFamily: '"Playfair Display", serif',
    fontSize: '42px',
    fontWeight: 500,
    color: '#1C1C1A',
    margin: 0,
    letterSpacing: '-0.5px',
  } as React.CSSProperties,

  tagline: {
    fontFamily: '"DM Sans", sans-serif',
    fontSize: '15px',
    color: '#8A8A84',
    margin: '0 0 32px',
    textAlign: 'center' as const,
  } as React.CSSProperties,

  form: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '12px',
  } as React.CSSProperties,

  input: {
    width: '100%',
    padding: '14px 16px',
    borderRadius: '10px',
    border: '1px solid #F0E9D8',
    backgroundColor: '#F5F1E8',
    fontFamily: '"DM Sans", sans-serif',
    fontSize: '16px',
    color: '#1C1C1A',
    outline: 'none',
    boxSizing: 'border-box' as const,
  } as React.CSSProperties,

  error: {
    fontFamily: '"DM Sans", sans-serif',
    fontSize: '13px',
    color: '#5C2018',
    margin: 0,
    textAlign: 'center' as const,
  } as React.CSSProperties,

  button: {
    width: '100%',
    padding: '15px',
    borderRadius: '10px',
    border: 'none',
    backgroundColor: '#2C4A3E',
    color: '#FAF6EE',
    fontFamily: '"DM Sans", sans-serif',
    fontSize: '15px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'opacity 0.15s',
  } as React.CSSProperties,

  sentIconWrap: {
    width: '64px',
    height: '64px',
    borderRadius: '50%',
    backgroundColor: '#F5ECD9',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '8px',
    fontSize: '28px',
  } as React.CSSProperties,

  sentIcon: {
    lineHeight: 1,
  } as React.CSSProperties,

  sentHeading: {
    fontFamily: '"Playfair Display", serif',
    fontSize: '24px',
    fontWeight: 500,
    color: '#1C1C1A',
    margin: '0 0 8px',
    textAlign: 'center' as const,
  } as React.CSSProperties,

  sentBody: {
    fontFamily: '"DM Sans", sans-serif',
    fontSize: '15px',
    color: '#4A4A46',
    textAlign: 'center' as const,
    lineHeight: 1.6,
    margin: '0 0 24px',
  } as React.CSSProperties,

  backLink: {
    background: 'none',
    border: 'none',
    fontFamily: '"DM Sans", sans-serif',
    fontSize: '14px',
    color: '#2C4A3E',
    cursor: 'pointer',
    padding: 0,
    textDecoration: 'underline',
  } as React.CSSProperties,
} as const
