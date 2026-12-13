"use client"

import { motion } from "framer-motion"
import { useEffect } from "react"

export default function SplashScreen({ onFinish }: { onFinish: () => void }) {
  
  useEffect(() => {
    const timer = setTimeout(() => {
      onFinish()
    }, 4000)

    return () => {
      clearTimeout(timer)
    }
  }, [onFinish])

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black overflow-x-hidden"
    >
      <div className="text-center max-w-4xl mx-auto px-4">

        {/* Main Logo */}
        <motion.h1
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1.05, opacity: 1 }}
          transition={{ duration: 1 }}
          className="text-5xl md:text-7xl font-bold tracking-wide bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent drop-shadow-[0_0_25px_rgba(0,200,255,0.9)]"
        >
          Dexter AI
        </motion.h1>

        {/* Sub heading */}
        <p className="text-gray-500 mt-2 text-sm tracking-widest">
          AI Website Builder
        </p>

        {/* Animated Glow Line */}
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: "220px" }}
          transition={{ duration: 1.2, delay: 0.4 }}
          className="h-[2px] mx-auto mt-6 bg-gradient-to-r from-transparent via-cyan-400 to-transparent"
        />

        {/* Inspirational Quote */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 2, delay: 1 }}
          className="mt-8 text-center max-w-md mx-auto text-lg font-light text-cyan-300 italic"
        >
          Your dream website is just a few clicks away.
        </motion.p>

        {/* Loader */}
        <div className="flex justify-center gap-2 mt-6">
          <motion.span
            animate={{ y: [0, -8, 0] }}
            transition={{ repeat: Infinity, duration: 0.6 }}
            className="w-2 h-2 bg-cyan-400 rounded-full"
          />
          <motion.span
            animate={{ y: [0, -8, 0] }}
            transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }}
            className="w-2 h-2 bg-blue-400 rounded-full"
          />
          <motion.span
            animate={{ y: [0, -8, 0] }}
            transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }}
            className="w-2 h-2 bg-purple-400 rounded-full"
          />
        </div>

      </div>
    </motion.div>
  )
}
