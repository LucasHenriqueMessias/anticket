'use client'
import React from 'react'

type Props = {
  children: React.ReactNode
  className?: string
}

export const Card: React.FC<Props> = ({ children, className = '' }) => {
  return (
    <div className={`bg-white shadow rounded-md p-4 border-l-4 border-teal-100 ${className}`}>
      {children}
    </div>
  )
}

export default Card
