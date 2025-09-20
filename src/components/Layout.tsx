import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Home } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface LayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}

function Layout({ children, title, subtitle }: LayoutProps) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  
  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-gray-900 to-black overflow-hidden relative">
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

      {/* Navigation Header */}
      <div className="relative z-20 p-6 pb-0">
        <div className="flex justify-between items-center">
          <motion.button
            whileHover={{ scale: 1.05, x: -5 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/')}
            className="flex items-center space-x-3 px-6 py-3 bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 border border-emerald-400/30 rounded-xl text-emerald-300 hover:border-emerald-400/50 transition-all duration-300 backdrop-blur-xl"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Back to Neural Hub</span>
            <Home className="w-4 h-4 opacity-60" />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleLogout}
            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-red-500/20 to-pink-500/20 border border-red-400/30 rounded-xl text-red-300 hover:border-red-400/50 transition-all duration-300 backdrop-blur-xl"
          >
            <span className="font-medium">Disconnect</span>
          </motion.button>
        </div>
      </div>

      {/* Main content */}
      <main className="relative z-10 p-6">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent mb-2">
            {title}
          </h1>
          {subtitle && (
            <p className="text-gray-400 text-lg font-medium">{subtitle}</p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {children}
        </motion.div>
      </main>

    </div>
  );
}

export default Layout;