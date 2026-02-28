'use client'
import React from 'react'

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary'
}

export const Button: React.FC<Props> = ({ variant = 'primary', className = '', children, ...props }) => {
  const base = 'px-4 py-2 rounded-md font-medium '
  const colors =
    variant === 'primary'
      ? 'bg-teal-600 text-white hover:bg-teal-700'
      : 'bg-white border border-teal-200 text-teal-700 hover:bg-teal-50'
  return (
    <button className={base + colors + ' ' + className} {...props}>
      {children}
    </button>
  )
}

export default Button
