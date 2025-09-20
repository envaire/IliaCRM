import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, User, Eye, EyeOff, Shield, Cpu, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { signIn } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    const result = await signIn(email, password);
    if (result.error) {
      setError(result.error);
    }
    
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-gray-900 to-black overflow-hidden relative">

      {/* Realistic Green Sci-Fi Background */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Base gradient atmosphere */}
        <div 
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(ellipse at 30% 20%, rgba(34, 197, 94, 0.15) 0%, transparent 50%),
              radial-gradient(ellipse at 70% 80%, rgba(16, 185, 129, 0.12) 0%, transparent 50%),
              radial-gradient(ellipse at 50% 50%, rgba(5, 150, 105, 0.08) 0%, transparent 70%),
              linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(0, 0, 0, 1) 100%)
            `
          }}
        />

        {/* Subtle circuit board pattern */}
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `
              linear-gradient(90deg, rgba(34, 197, 94, 0.3) 1px, transparent 1px),
              linear-gradient(rgba(34, 197, 94, 0.3) 1px, transparent 1px),
              linear-gradient(45deg, rgba(16, 185, 129, 0.2) 1px, transparent 1px),
              linear-gradient(-45deg, rgba(16, 185, 129, 0.2) 1px, transparent 1px)
            `,
            backgroundSize: '80px 80px, 80px 80px, 40px 40px, 40px 40px'
          }}
        />



        {/* Subtle scanning lines */}
        <motion.div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(90deg, 
              transparent 0%,
              rgba(34, 197, 94, 0.1) 50%,
              transparent 100%
            )`,
            width: '200%',
            height: '100%'
          }}
          animate={{
            x: ['-100%', '100%']
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "linear"
          }}
        />

        {/* Ambient glow zones */}
        <motion.div
          className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full"
          style={{
            background: `radial-gradient(circle, 
              rgba(34, 197, 94, 0.08) 0%,
              rgba(34, 197, 94, 0.04) 50%,
              transparent 100%
            )`,
            filter: 'blur(40px)'
          }}
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.6, 1, 0.6]
          }}
          transition={{
            duration: 8,
            repeat: Infinity
          }}
        />

        <motion.div
          className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full"
          style={{
            background: `radial-gradient(circle, 
              rgba(16, 185, 129, 0.06) 0%,
              rgba(16, 185, 129, 0.03) 50%,
              transparent 100%
            )`,
            filter: 'blur(30px)'
          }}
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.4, 0.8, 0.4]
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            delay: 2
          }}
        />
      </div>

      {/* Animated Matrix Background */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0" style={{
          backgroundImage: `
            linear-gradient(rgba(34, 197, 94, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(34, 197, 94, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px'
        }} />
      </div>

      {/* Main Login Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8, y: 50 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, type: "spring", stiffness: 100 }}
        className="relative z-10 w-full max-w-md px-6"
      >
        {/* Holographic Logo */}
        <motion.div 
          className="text-center mb-8"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1, delay: 0.3 }}
        >
          <motion.div 
            className="relative inline-flex items-center justify-center w-24 h-24 mb-6"
            animate={{
              filter: [
                'drop-shadow(0 0 20px rgba(34, 197, 94, 0.8))',
                'drop-shadow(0 0 40px rgba(34, 197, 94, 1))',
                'drop-shadow(0 0 20px rgba(34, 197, 94, 0.8))'
              ]
            }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-cyan-400 rounded-full opacity-20 blur-xl" />
            <div className="relative w-24 h-24 bg-gradient-to-b from-gray-900/95 to-black/90 border-2 border-emerald-400/60 rounded-full shadow-2xl relative overflow-hidden">
              {/* Tech grid pattern */}
              <div 
                className="absolute inset-0 opacity-30"
                style={{
                  backgroundImage: `
                    linear-gradient(rgba(52, 211, 153, 0.4) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(52, 211, 153, 0.4) 1px, transparent 1px)
                  `,
                  backgroundSize: '8px 8px'
                }}
              />
              
              {/* Inner glow */}
              <div className="absolute inset-0 bg-gradient-to-b from-emerald-400/40 via-cyan-400/30 to-transparent" />
              
              {/* Corner tech brackets */}
              <div className="absolute top-2 left-2 w-4 h-4 border-l-2 border-t-2 border-emerald-400/60" />
              <div className="absolute top-2 right-2 w-4 h-4 border-r-2 border-t-2 border-emerald-400/60" />
              <div className="absolute bottom-2 left-2 w-4 h-4 border-l-2 border-b-2 border-emerald-400/60" />
              <div className="absolute bottom-2 right-2 w-4 h-4 border-r-2 border-b-2 border-emerald-400/60" />
              
              {/* Rotating scanner */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent"
                animate={{
                  x: ['-100%', '100%']
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "linear"
                }}
              />
              
              {/* Status indicators */}
              <div className="absolute top-2 left-1/2 transform -translate-x-1/2 flex space-x-1">
                <motion.div 
                  className="w-1 h-1 bg-emerald-400 rounded-full"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1, repeat: Infinity }}
                />
                <motion.div 
                  className="w-1 h-1 bg-cyan-400 rounded-full"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1.2, repeat: Infinity, delay: 0.2 }}
                />
                <motion.div 
                  className="w-1 h-1 bg-blue-400 rounded-full"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 0.8, repeat: Infinity, delay: 0.4 }}
                />
              </div>
              
              {/* Logo in center */}
              <div className="absolute inset-0 flex items-center justify-center">
                <img src="/ENVAIRE LOGO.png" alt="Envaire Logo" className="w-12 h-12 object-contain" />
              </div>
            </div>
            
            {/* Orbital ring */}
            <motion.div
              className="absolute inset-2 rounded-full border border-cyan-400/40"
              animate={{
                rotate: 360,
                scale: [1, 1.1, 1],
                opacity: [0.4, 0.8, 0.4]
              }}
              transition={{
                rotate: { duration: 8, repeat: Infinity, ease: "linear" },
                scale: { duration: 2, repeat: Infinity },
                opacity: { duration: 2, repeat: Infinity }
              }}
            />
          </motion.div>
          
          <motion.div
            className="flex items-center justify-center space-x-2 mt-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
          >
            <Shield className="w-4 h-4 text-emerald-400" />
            <span className="text-emerald-400 text-sm font-medium">Secure Neural Interface</span>
            <Cpu className="w-4 h-4 text-emerald-400" />
          </motion.div>
        </motion.div>

        {/* Login Form */}
        <motion.div
          className="space-y-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Username Field */}
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.7 }}
            >
              <label className="block text-sm font-medium text-slate-300 mb-3 flex items-center">
                <Mail className="w-4 h-4 mr-2 text-emerald-400" />
                Neural Email
              </label>
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-400/20 to-cyan-400/20 rounded-xl blur opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="relative w-full px-6 py-4 bg-gray-900/60 border border-slate-600/50 rounded-xl text-slate-100 placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/30 transition-all duration-300 backdrop-blur-sm"
                  placeholder="Enter your neural email"
                  required
                />
                <motion.div
                  className="absolute right-4 top-1/2 transform -translate-y-1/2"
                  animate={{ opacity: email ? 1 : 0 }}
                >
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                </motion.div>
              </div>
            </motion.div>

            {/* Password Field */}
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.8 }}
            >
              <label className="block text-sm font-medium text-slate-300 mb-3 flex items-center">
                <Lock className="w-4 h-4 mr-2 text-emerald-400" />
                Security Key
              </label>
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-400/20 to-cyan-400/20 rounded-xl blur opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="relative w-full px-6 py-4 pr-14 bg-gray-900/60 border border-slate-600/50 rounded-xl text-slate-100 placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/30 transition-all duration-300 backdrop-blur-sm"
                  placeholder="Enter your security key"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-emerald-400 transition-colors duration-300"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </motion.div>

            {/* Error Message */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  className="relative"
                >
                  <div className="absolute inset-0 bg-red-500/20 rounded-xl blur" />
                  <div className="relative text-red-400 text-sm bg-red-900/40 border border-red-400/40 rounded-xl p-4 backdrop-blur-sm">
                    <div className="flex items-center">
                      <Shield className="w-4 h-4 mr-2" />
                      {error}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Submit Button */}
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isLoading}
              className="relative w-full py-4 bg-gradient-to-b from-gray-900/95 to-black/90 border-2 border-emerald-400/60 text-white rounded-xl font-semibold text-lg shadow-2xl shadow-emerald-500/40 hover:shadow-emerald-500/60 transition-all duration-300 disabled:opacity-50 overflow-hidden group"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.9 }}
            >
              {/* Tech grid pattern */}
              <div 
                className="absolute inset-0 opacity-30"
                style={{
                  backgroundImage: `
                    linear-gradient(rgba(52, 211, 153, 0.4) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(52, 211, 153, 0.4) 1px, transparent 1px)
                  `,
                  backgroundSize: '8px 8px'
                }}
              />
              
              {/* Inner glow */}
              <div className="absolute inset-0 bg-gradient-to-b from-emerald-400/40 via-cyan-400/30 to-transparent" />
              
              {/* Corner tech brackets */}
              <div className="absolute top-2 left-2 w-4 h-4 border-l-2 border-t-2 border-emerald-400/60" />
              <div className="absolute top-2 right-2 w-4 h-4 border-r-2 border-t-2 border-emerald-400/60" />
              <div className="absolute bottom-2 left-2 w-4 h-4 border-l-2 border-b-2 border-emerald-400/60" />
              <div className="absolute bottom-2 right-2 w-4 h-4 border-r-2 border-b-2 border-emerald-400/60" />
              
              {/* Rotating scanner */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent"
                animate={{
                  x: ['-100%', '100%']
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "linear"
                }}
              />
              
              {/* Status indicators */}
              <div className="absolute top-2 left-1/2 transform -translate-x-1/2 flex space-x-1">
                <motion.div 
                  className="w-1 h-1 bg-emerald-400 rounded-full"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1, repeat: Infinity }}
                />
                <motion.div 
                  className="w-1 h-1 bg-cyan-400 rounded-full"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1.2, repeat: Infinity, delay: 0.2 }}
                />
                <motion.div 
                  className="w-1 h-1 bg-blue-400 rounded-full"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 0.8, repeat: Infinity, delay: 0.4 }}
                />
              </div>
              
              <span className="relative z-10 flex items-center justify-center">
                {isLoading ? (
                  <>
                    <motion.div
                      className="w-6 h-6 border-2 border-slate-300/30 border-t-slate-100 rounded-full mr-3"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    />
                    Authenticating Neural Link...
                  </>
                ) : (
                  <>
                    <img src="/ENVAIRE LOGO.png" alt="Envaire" className="w-6 h-6 mr-2 object-contain" />
                    Initialize Connection
                  </>
                )}
              </span>
            </motion.button>
          </form>

          {/* Footer Info */}
          <motion.div
            className="mt-8 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
          >
            <div className="flex items-center justify-center space-x-2 text-sm text-slate-400 mb-2">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              <span>Secure Connection Established</span>
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            </div>
            <p className="text-xs text-slate-500">
              Secure email authentication required for system access
            </p>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Corner Decorations */}
      <motion.div
        className="absolute top-10 left-10 w-20 h-20 border-l-2 border-t-2 border-emerald-400/40"
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.5, duration: 0.8 }}
      />
      <motion.div
        className="absolute top-10 right-10 w-20 h-20 border-r-2 border-t-2 border-cyan-400/40"
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.6, duration: 0.8 }}
      />
      <motion.div
        className="absolute bottom-10 left-10 w-20 h-20 border-l-2 border-b-2 border-slate-400/40"
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.7, duration: 0.8 }}
      />
      <motion.div
        className="absolute bottom-10 right-10 w-20 h-20 border-r-2 border-b-2 border-emerald-400/40"
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.8, duration: 0.8 }}
      />
    </div>
  );
}

export default Login;