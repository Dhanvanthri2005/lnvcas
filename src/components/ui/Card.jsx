/**
 * Card.jsx — Glassmorphism card component.
 */
import React from 'react'
import { motion } from 'framer-motion'

export default function Card({ children, className = '', hover = true, padding = true, onClick, style = {} }) {
  return (
    <motion.div
      className={`card ${padding ? 'p-5' : ''} ${hover && onClick ? 'cursor-pointer' : ''} ${className}`}
      whileHover={hover ? { y: -2 } : {}}
      transition={{ duration: 0.2 }}
      onClick={onClick}
      style={style}
    >
      {children}
    </motion.div>
  )
}
