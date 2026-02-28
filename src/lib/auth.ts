import { auth } from './firebase'
import { signInAnonymously, onAuthStateChanged } from 'firebase/auth'

export function ensureAnonymousSignIn() {
  // Try to sign in anonymously if there's no user yet.
  onAuthStateChanged(auth, (user) => {
    if (!user) {
      signInAnonymously(auth).catch((err) => {
        // don't throw; log so developer can see permission or config issues
        // e.g., if Anonymous sign-in is not enabled in Firebase Console
        // or rules block access.
        // Caller can handle UI feedback.
        // eslint-disable-next-line no-console
        console.error('Anonymous sign-in failed:', err)
      })
    }
  })
}
