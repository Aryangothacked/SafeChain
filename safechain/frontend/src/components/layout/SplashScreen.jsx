import { motion, AnimatePresence } from "framer-motion";
import { Shield, Lock, Terminal } from "lucide-react";

export default function SplashScreen({ finishLoading }) {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ 
        opacity: 0,
        transition: { duration: 1.2, ease: [0.43, 0.13, 0.23, 0.96] } 
      }}
      className="fixed inset-0 z-[9999] bg-[#02050e] flex flex-col items-center justify-center overflow-hidden"
    >
      {/* Background Cyber-Grid Effect */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
           style={{ backgroundImage: 'radial-gradient(circle, #00D4AA 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      
      {/* Floating Particles Mockup */}
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          animate={{ 
            y: [0, -100, 0],
            x: [0, Math.random() * 50 - 25, 0],
            opacity: [0, 0.3, 0]
          }}
          transition={{ 
            duration: 4 + Math.random() * 4, 
            repeat: Infinity, 
            delay: Math.random() * 2 
          }}
          className="absolute w-1 h-1 bg-teal-400 rounded-full blur-[1px]"
          style={{ 
            top: `${Math.random() * 100}%`, 
            left: `${Math.random() * 100}%` 
          }}
        />
      ))}

      <div className="relative flex flex-col items-center">
        {/* Dynamic Multi-layered Glow */}
        <motion.div 
          animate={{ 
            scale: [1, 1.4, 1],
            opacity: [0.1, 0.25, 0.1]
          }}
          transition={{ repeat: Infinity, duration: 4 }}
          className="absolute w-80 h-80 bg-teal-500/30 blur-[100px] rounded-full"
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.4, 0.1]
          }}
          transition={{ repeat: Infinity, duration: 3, delay: 0.5 }}
          className="absolute w-60 h-60 bg-blue-500/20 blur-[80px] rounded-full"
        />

        {/* Main Logo Hexagon Container */}
        <motion.div
          initial={{ scale: 0, rotate: -180, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ 
            type: "spring", 
            stiffness: 100, 
            damping: 15 
          }}
          className="relative mb-12 group"
        >
          {/* Hexagon Shape Mockup via CSS */}
          <div className="w-32 h-32 bg-gradient-to-tr from-teal-500 to-blue-600 rounded-3xl flex items-center justify-center shadow-[0_0_50px_rgba(0,212,170,0.3)] relative z-10">
            <Shield className="w-16 h-16 text-[#02050e]" />
            
            {/* Inner Scanning Bar */}
            <motion.div 
              animate={{ top: ["0%", "85%", "0%"] }}
              transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
              className="absolute left-0 w-full h-[3px] bg-white/40 blur-[2px] z-20"
            />
          </div>

          {/* Orbiting Elements */}
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
            className="absolute inset-[-20px] border border-teal-500/20 rounded-full border-dashed"
          />
          <motion.div 
            animate={{ rotate: -360 }}
            transition={{ repeat: Infinity, duration: 12, ease: "linear" }}
            className="absolute inset-[-40px] border border-blue-500/10 rounded-full"
          />
        </motion.div>

        {/* Staggered Branding Reveal */}
        <div className="text-center z-10 overflow-hidden">
          <motion.h1 
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.8, ease: "easeOut" }}
            className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-500 tracking-[0.1em] mb-4 uppercase"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            SafeChain
          </motion.h1>
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="flex items-center justify-center gap-3"
          >
             <span className="h-[1px] w-8 bg-teal-500/50" />
             <p className="text-teal-400 font-medium tracking-[0.3em] text-[10px] uppercase">
                Privacy • Blockchain • Justice
             </p>
             <span className="h-[1px] w-8 bg-teal-500/50" />
          </motion.div>
        </div>
      </div>

      {/* Cyberpunk Status Text */}
      <div className="absolute bottom-24 flex flex-col items-center">
        <motion.div 
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="flex items-center gap-2 text-[10px] font-mono text-teal-500/70 uppercase tracking-widest mb-2"
        >
          <Terminal className="w-3 h-3" />
          <span>Zero-Knowledge Proof Initializing...</span>
        </motion.div>
        
        {/* Advanced Progress Bar */}
        <div className="w-64 h-[3px] bg-white/5 rounded-full overflow-hidden relative border border-white/5">
          <motion.div 
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 3.5, ease: [0.65, 0, 0.35, 1] }}
            onAnimationComplete={finishLoading}
            className="h-full bg-gradient-to-r from-teal-500 via-white to-blue-500 relative"
          >
            {/* Glow Head */}
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white blur-[8px] rounded-full" />
          </motion.div>
        </div>
      </div>

      {/* Corner Tech Accents */}
      <div className="absolute bottom-8 left-8 border-l border-b border-teal-500/20 w-8 h-8 rounded-bl-lg" />
      <div className="absolute top-8 right-8 border-r border-t border-teal-500/20 w-8 h-8 rounded-tr-lg" />
    </motion.div>
  );
}
