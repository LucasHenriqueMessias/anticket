'use client'
import { useEffect } from 'react'
import { ensureAnonymousSignIn } from '../lib/auth'

export default function AuthInit() {
  useEffect(() => {
    ensureAnonymousSignIn()
  }, [])
  return null
}
