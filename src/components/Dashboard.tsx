import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { LogOut, Users, Calendar, Briefcase, DollarSign, MessageSquare, BarChart3, Building, Power } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import DashboardBackground from './dashboard/DashboardBackground';
import { supabase } from '../lib/supabase';

interface MenuItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  path: string;
  color: string;
  description: string;
}

const menuItems: MenuItem[] = [
  {
    id: 'leads',
    label: 'Leads',
    icon: Users,
    path: '/leads',
    color: 'from-green-400 to-emerald-500',
    description: 'Prospect Management'
  },
  {
    id: 'demos',
    label: 'Demos',
    icon: Calendar,
    path: '/demos',
    color: 'from-blue-400 to-cyan-500',
    description: 'Product Demonstrations'
  },
  {
    id: 'projects',
    label: 'Projects',
    icon: Briefcase,
    path: '/projects',
    color: 'from-purple-400 to-pink-500',
    description: 'Active Workstreams'
  },
  {
    id: 'deals',
    label: 'Deals',
    icon: DollarSign,
    path: '/deals',
    color: 'from-yellow-400 to-orange-500',
    description: 'Revenue Pipeline'
  }
];

export default function Dashboard() {
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [modulePositions, setModulePositions] = useState<Record<string, { x: number; y: number }>>({});
  const [isDragging, setIsDragging] = useState<string | null>(null);
  const [notificationCounts, setNotificationCounts] = useState<Record<string, number>>({});
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  // Check if user is admin
  const isAdmin = user?.username === 'I' || user?.username === 'Mr J';

  // Load notification counts
  React.useEffect(() => {
    if (user) {
      loadNotificationCounts();
      // Update notification counts every 30 seconds
      const interval = setInterval(loadNotificationCounts, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const loadNotificationCounts = async () => {
    if (!user) return;

    try {
      // Get leads assigned to current user for notification counting
      const { data: userLeads } = await supabase
        .from('leads')
        .select('*')
        .eq('assigned_to', user.username)
        .eq('is_available', false);

      const today = new Date();
      let leadsNotificationCount = 0;

      if (userLeads) {
        userLeads.forEach(lead => {
          const nextCallDate = new Date(lead.next_call_date);
          const isOverdue = nextCallDate < today;
          
          if (isOverdue) {
            leadsNotificationCount++;
          }
        });
      }

      setNotificationCounts({
        leads: leadsNotificationCount,
        demos: 0, // Can be expanded later
        projects: 0, // Can be expanded later
        deals: 0 // Can be expanded later
      });

    } catch (error) {
      console.error('Error loading notification counts:', error);
    }
  };
  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Initialize default positions for modules
  React.useEffect(() => {
    // Only initialize positions after user is loaded
    if (!user?.username) return;
    
    // Try to load saved positions from localStorage first with user-specific key
    const positionKey = `envaire-module-positions-${user?.username || 'default'}`;
    const savedPositions = localStorage.getItem(positionKey);
    if (savedPositions) {
      try {
        const parsed = JSON.parse(savedPositions);
        // Validate that all required modules have positions
        const hasAllModules = menuItems.every(item => 
          parsed[item.id] && 
          typeof parsed[item.id].x === 'number' && 
          typeof parsed[item.id].y === 'number'
        );
        
        if (hasAllModules) {
          setModulePositions(parsed);
          return;
        }
      } catch (error) {
        console.error('Error parsing saved positions:', error);
      }
    }

    // If no valid saved positions, use consistent default positions
    const defaultPositions: Record<string, { x: number; y: number }> = {};
    
    menuItems.forEach((item, index) => {
      const totalModules = 5;
      const angleStep = 360 / totalModules;
      const startAngle = -90;
      let angle = startAngle + (index * angleStep);
      
      // Apply position adjustments
      if (index === 1) {
        angle = angle - 15; // Communications - move left
      } else if (index === 2) {
        angle = angle - 25; // Demos - move up-left
      }
      
      const angleRad = (angle * Math.PI) / 180;
      
      // Assign to different circles
      let circleRadius, stringLength;
      if (index === 0 || index === 2) {
        circleRadius = 450;
        stringLength = 120;
      } else if (index === 1 || index === 4) {
        circleRadius = 375;
        stringLength = 100;
      } else {
        circleRadius = 300;
        stringLength = 80;
      }
      
      const moduleRadius = circleRadius + stringLength;
      const moduleX = Math.cos(angleRad) * moduleRadius;
      const moduleY = Math.sin(angleRad) * moduleRadius;
      
      defaultPositions[item.id] = { x: moduleX, y: moduleY };
    });
    
    setModulePositions(defaultPositions);
  }, [user?.username]); // Only run when user is available

  // Save positions to localStorage whenever they change
  React.useEffect(() => {
    // Only save if we have positions, a user, and positions are not empty default
    if (Object.keys(modulePositions).length > 0 && user?.username) {
      const positionKey = `envaire-module-positions-${user.username}`;
      localStorage.setItem(positionKey, JSON.stringify(modulePositions));
    }
  }, [modulePositions, user?.username]);

  const handleModuleClick = (path: string) => {
    // Only navigate if we're not currently dragging
    if (!isDragging) {
      navigate(path);
    }
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-gray-900 to-black overflow-hidden relative">
      {/* Disconnect Button */}
      <div className="absolute top-6 right-6 z-20">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleLogout}
          className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-red-500/20 to-pink-500/20 border border-red-400/30 rounded-xl text-red-300 hover:border-red-400/50 transition-all duration-300 backdrop-blur-xl"
        >
          <Power className="w-4 h-4" />
          <span className="font-medium">Disconnect</span>
        </motion.button>
      </div>

      {/* Background Effects Component */}
      <DashboardBackground />


      {/* Main Navigation Area */}
      <div className="relative z-10 flex items-center justify-center min-h-screen">
        <div className="relative">
          {/* Central Holographic Triangle */}
          <motion.div
            initial={{ scale: 0, rotate: -180, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ duration: 1.5, type: "spring", stiffness: 80 }}
            className="relative flex items-center justify-center"
          >
            {/* Outer orbit circle - Main */}
            <motion.div
              className="absolute w-[900px] h-[900px] rounded-full border-2 border-emerald-400/40"
              animate={{ 
                rotate: 360,
                scale: [1, 1.02, 1]
              }}
              transition={{ 
                rotate: { duration: 20, repeat: Infinity, ease: "linear" },
                scale: { duration: 4, repeat: Infinity }
              }}
            />

            {/* Middle orbit circle */}
            <motion.div
              className="absolute w-[750px] h-[750px] rounded-full border-2 border-cyan-400/30"
              animate={{ 
                rotate: -360,
                scale: [1, 1.03, 1]
              }}
              transition={{ 
                rotate: { duration: 25, repeat: Infinity, ease: "linear" },
                scale: { duration: 5, repeat: Infinity }
              }}
            />

            {/* Inner orbit circle */}
            <motion.div
              className="absolute w-[600px] h-[600px] rounded-full border-2 border-blue-400/25"
              animate={{ 
                rotate: 360,
                opacity: [0.4, 0.8, 0.4]
              }}
              transition={{ 
                rotate: { duration: 30, repeat: Infinity, ease: "linear" },
                opacity: { duration: 3, repeat: Infinity }
              }}
            />

            {/* Additional orbital rings */}
            <motion.div
              className="absolute w-[850px] h-[850px] rounded-full border border-emerald-400/20"
              animate={{ 
                rotate: 360,
                scale: [1, 1.01, 1]
              }}
              transition={{ 
                rotate: { duration: 35, repeat: Infinity, ease: "linear" },
                scale: { duration: 6, repeat: Infinity }
              }}
            />

            <motion.div
              className="absolute w-[800px] h-[800px] rounded-full border border-cyan-400/15"
              animate={{ 
                rotate: -360,
                opacity: [0.3, 0.6, 0.3]
              }}
              transition={{ 
                rotate: { duration: 40, repeat: Infinity, ease: "linear" },
                opacity: { duration: 4, repeat: Infinity }
              }}
            />

            <motion.div
              className="absolute w-[700px] h-[700px] rounded-full border border-blue-400/20"
              animate={{ 
                rotate: 360,
                scale: [1, 1.02, 1]
              }}
              transition={{ 
                rotate: { duration: 18, repeat: Infinity, ease: "linear" },
                scale: { duration: 3.5, repeat: Infinity }
              }}
            />

            <motion.div
              className="absolute w-[650px] h-[650px] rounded-full border border-emerald-400/15"
              animate={{ 
                rotate: -360,
                opacity: [0.2, 0.5, 0.2]
              }}
              transition={{ 
                rotate: { duration: 45, repeat: Infinity, ease: "linear" },
                opacity: { duration: 5, repeat: Infinity }
              }}
            />

            <motion.div
              className="absolute w-[550px] h-[550px] rounded-full border border-cyan-400/20"
              animate={{ 
                rotate: 360,
                scale: [1, 1.04, 1]
              }}
              transition={{ 
                rotate: { duration: 22, repeat: Infinity, ease: "linear" },
                scale: { duration: 4.5, repeat: Infinity }
              }}
            />

            <motion.div
              className="absolute w-[500px] h-[500px] rounded-full border border-blue-400/15"
              animate={{ 
                rotate: -360,
                opacity: [0.3, 0.7, 0.3]
              }}
              transition={{ 
                rotate: { duration: 28, repeat: Infinity, ease: "linear" },
                opacity: { duration: 3.5, repeat: Infinity }
              }}
            />

            <motion.div
              className="absolute w-[450px] h-[450px] rounded-full border border-emerald-400/25"
              animate={{ 
                rotate: 360,
                scale: [1, 1.05, 1]
              }}
              transition={{ 
                rotate: { duration: 15, repeat: Infinity, ease: "linear" },
                scale: { duration: 2.5, repeat: Infinity }
              }}
            />

            <motion.div
              className="absolute w-[400px] h-[400px] rounded-full border border-cyan-400/30"
              animate={{ 
                rotate: -360,
                opacity: [0.4, 0.8, 0.4]
              }}
              transition={{ 
                rotate: { duration: 12, repeat: Infinity, ease: "linear" },
                opacity: { duration: 2, repeat: Infinity }
              }}
            />
            {/* Central Logo */}
            {/* Extra wide orbital rings */}
            <motion.div
              className="absolute w-[950px] h-[950px] rounded-full border border-emerald-400/10"
              animate={{ 
                rotate: 360,
                scale: [1, 1.01, 1]
              }}
              transition={{ 
                rotate: { duration: 50, repeat: Infinity, ease: "linear" },
                scale: { duration: 7, repeat: Infinity }
              }}
            />

            <motion.div
              className="absolute w-[1000px] h-[1000px] rounded-full border border-cyan-400/8"
              animate={{ 
                rotate: -360,
                opacity: [0.2, 0.4, 0.2]
              }}
              transition={{ 
                rotate: { duration: 60, repeat: Infinity, ease: "linear" },
                opacity: { duration: 8, repeat: Infinity }
              }}
            />

            <motion.div
              className="absolute w-[1100px] h-[1100px] rounded-full border border-blue-400/6"
              animate={{ 
                rotate: 360,
                scale: [1, 1.005, 1]
              }}
              transition={{ 
                rotate: { duration: 70, repeat: Infinity, ease: "linear" },
                scale: { duration: 10, repeat: Infinity }
              }}
            />
            <motion.div
              className="relative z-10"
              animate={{ 
                filter: [
                  'drop-shadow(0 0 30px rgba(52, 211, 153, 0.8))',
                  'drop-shadow(0 0 50px rgba(52, 211, 153, 1))',
                  'drop-shadow(0 0 30px rgba(52, 211, 153, 0.8))'
                ]
              }}
              transition={{ duration: 2.5, repeat: Infinity }}
            >
              {/* Logo Container - Clickable for Admins */}
              {(user?.username === 'I' || user?.username === 'Mr J') ? (
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowAdminModal(true)}
                  className="relative w-32 h-32 bg-gradient-to-r from-emerald-400/20 to-cyan-400/20 rounded-full flex items-center justify-center backdrop-blur-xl border-2 border-emerald-400/40 hover:border-emerald-400/80 transition-all duration-300 cursor-pointer overflow-hidden"
                >
                  {/* Tech grid background */}
                  <div 
                    className="absolute inset-0 opacity-30"
                    style={{
                      backgroundImage: `
                        linear-gradient(rgba(52, 211, 153, 0.3) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(52, 211, 153, 0.3) 1px, transparent 1px)
                      `,
                      backgroundSize: '8px 8px'
                    }}
                  />
                  
                  {/* Rotating scanner */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent"
                    animate={{
                      rotate: [0, 360]
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: "linear"
                    }}
                  />
                  
                  {/* Corner tech brackets */}
                  <div className="absolute top-2 left-2 w-4 h-4 border-l-2 border-t-2 border-emerald-400/60" />
                  <div className="absolute top-2 right-2 w-4 h-4 border-r-2 border-t-2 border-emerald-400/60" />
                  <div className="absolute bottom-2 left-2 w-4 h-4 border-l-2 border-b-2 border-emerald-400/60" />
                  <div className="absolute bottom-2 right-2 w-4 h-4 border-r-2 border-b-2 border-emerald-400/60" />
                  
                  {/* Pulsing ring */}
                  <motion.div
                    className="absolute inset-2 rounded-full border border-cyan-400/40"
                    animate={{
                      scale: [1, 1.1, 1],
                      opacity: [0.4, 0.8, 0.4]
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity
                    }}
                  />
                  
                  <img 
                    src="/ENVAIRE LOGO.png" 
                    alt="Envaire Logo" 
                    className="relative z-10 w-20 h-20 object-contain"
                  />
                </motion.button>
              ) : (
                <div className="relative w-32 h-32 bg-gradient-to-r from-gray-800/40 to-red-900/20 rounded-full flex items-center justify-center backdrop-blur-xl border-2 border-red-400/40 overflow-hidden">
                  {/* Tech grid background */}
                  <div 
                    className="absolute inset-0 opacity-20"
                    style={{
                      backgroundImage: `
                        linear-gradient(rgba(239, 68, 68, 0.3) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(239, 68, 68, 0.3) 1px, transparent 1px)
                      `,
                      backgroundSize: '8px 8px'
                    }}
                  />
                  
                  {/* Warning scanner */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-red-400/30 to-transparent"
                    animate={{
                      rotate: [0, 360]
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: "linear"
                    }}
                  />
                  
                  {/* Corner tech brackets */}
                  <div className="absolute top-2 left-2 w-4 h-4 border-l-2 border-t-2 border-red-400/60" />
                  <div className="absolute top-2 right-2 w-4 h-4 border-r-2 border-t-2 border-red-400/60" />
                  <div className="absolute bottom-2 left-2 w-4 h-4 border-l-2 border-b-2 border-red-400/60" />
                  <div className="absolute bottom-2 right-2 w-4 h-4 border-r-2 border-b-2 border-red-400/60" />
                  
                  <img 
                    src="/ENVAIRE LOGO.png" 
                    alt="Envaire Logo" 
                    className="relative z-10 w-20 h-20 object-contain opacity-60"
                  />
                </div>
              )}
            </motion.div>
          </motion.div>

          {/* Modules attached to orbit strings */}
          {menuItems.map((item, index) => {
            // Skip deals module for non-admin users
            if (item.id === 'deals' && user?.username !== 'I' && user?.username !== 'Mr J') {
              return null;
            }
            
            // Calculate positions for modules attached to different circles
            // Get current position or use default
            const currentPosition = modulePositions[item.id] || { x: 0, y: 0 };
            
            // Calculate string connection to nearest circle
            const distanceToCenter = Math.sqrt(currentPosition.x * currentPosition.x + currentPosition.y * currentPosition.y);
            const angleToCenter = Math.atan2(currentPosition.y, currentPosition.x);
            
            // Find closest circle for attachment
            let attachmentRadius;
            if (distanceToCenter > 425) {
              attachmentRadius = 450; // Outer circle
            } else if (distanceToCenter > 325) {
              attachmentRadius = 375; // Middle circle
            } else if (distanceToCenter > 275) {
              attachmentRadius = 300; // Inner-middle circle
            } else {
              attachmentRadius = 200; // Inner circle
            }
            
            const attachmentX = Math.cos(angleToCenter) * attachmentRadius;
            const attachmentY = Math.sin(angleToCenter) * attachmentRadius;
            const stringLength = Math.sqrt(
              (currentPosition.x - attachmentX) * (currentPosition.x - attachmentX) + 
              (currentPosition.y - attachmentY) * (currentPosition.y - attachmentY)
            );

            return (
              <motion.div
                key={item.id}
                drag
                dragMomentum={false}
                dragElastic={0.1}
                onDragStart={() => setIsDragging(item.id)}
                onDragEnd={(event, info) => {
                  // Add a small delay before allowing clicks again
                  setTimeout(() => setIsDragging(null), 100);
                  
                  const newX = currentPosition.x + info.offset.x;
                  const newY = currentPosition.y + info.offset.y;
                  setModulePositions(prev => ({
                    ...prev,
                    [item.id]: { x: newX, y: newY }
                  }));
                }}
                initial={{
                  opacity: 0,
                  scale: 0,
                  x: 0,
                  y: 0
                }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  x: currentPosition.x,
                  y: currentPosition.y
                }}
                transition={{ 
                  delay: 1.8 + index * 0.3,
                  type: "spring",
                  stiffness: 80,
                  damping: 20
                }}
                className="absolute"
                style={{
                  top: '50%',
                  left: '50%',
                  transform: `translate(-50%, -50%)`
                }}
              >
                <motion.button
                  whileHover={{ scale: 1.15 }}
                  whileTap={{ scale: 0.95 }}
                  onHoverStart={() => setHoveredItem(item.id)}
                  onHoverEnd={() => setHoveredItem(null)}
                  onClick={() => handleModuleClick(item.path)}
                  className="relative group cursor-pointer"
                  style={{
                    cursor: isDragging === item.id ? 'grabbing' : 'pointer'
                  }}
                >
                  {/* Glowing string from circle to module */}
                  <motion.div
                    className={`absolute origin-left transition-all duration-300 ${
                      hoveredItem === item.id 
                        ? 'bg-gradient-to-r from-emerald-400 to-cyan-400 shadow-lg shadow-emerald-400/50' 
                        : 'bg-gradient-to-r from-emerald-400/30 to-emerald-400/10'
                    }`}
                    style={{
                      top: '50%',
                      left: '50%',
                      height: hoveredItem === item.id ? '3px' : '2px',
                      width: `${stringLength}px`,
                      transform: `translate(-50%, -50%) rotate(${Math.atan2(attachmentY - currentPosition.y, attachmentX - currentPosition.x) * 180 / Math.PI}deg)`,
                    }}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: 2.5 + index * 0.15, duration: 1 }}
                  />

                  {/* Circle attachment point */}
                  <motion.div
                    className={`absolute w-3 h-3 rounded-full transition-all duration-300 ${
                      hoveredItem === item.id 
                        ? 'bg-emerald-400 shadow-lg shadow-emerald-400/80' 
                        : 'bg-emerald-400/60'
                    }`}
                    style={{
                      top: '50%',
                      left: '50%',
                      transform: `translate(calc(-50% + ${attachmentX - currentPosition.x}px), calc(-50% + ${attachmentY - currentPosition.y}px))`
                    }}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 2.8 + index * 0.1, duration: 0.5 }}
                  />

                  {/* Icosahedral module container */}
                  <div className="relative w-20 h-20">
                    {/* Icosahedron */}
                    <motion.div
                      className="absolute inset-0 flex items-center justify-center"
                      style={{
                        backfaceVisibility: 'hidden',
                        clipPath: 'polygon(50% 0%, 93.3% 25%, 93.3% 75%, 50% 100%, 6.7% 75%, 6.7% 25%)'
                      }}
                      animate={{
                        rotateY: hoveredItem === item.id ? 15 : 0,
                        rotateX: hoveredItem === item.id ? 10 : 0,
                        scale: hoveredItem === item.id ? 1.1 : 1,
                        z: hoveredItem === item.id ? 20 : 0
                      }}
                      transition={{ duration: 0.4, type: "spring", stiffness: 200 }}
                    >
                      <div 
                        className="w-full h-full backdrop-blur-xl bg-gradient-to-b from-gray-900/95 to-black/90 border-2 border-emerald-400/60 shadow-2xl relative overflow-hidden"
                        style={{
                          clipPath: 'polygon(50% 0%, 93.3% 25%, 93.3% 75%, 50% 100%, 6.7% 75%, 6.7% 25%)'
                        }}
                      >
                        {/* Icosahedral grid pattern */}
                        <div 
                          className="absolute inset-0 opacity-30"
                          style={{
                            backgroundImage: `
                              linear-gradient(60deg, rgba(52, 211, 153, 0.4) 1px, transparent 1px),
                              linear-gradient(-60deg, rgba(52, 211, 153, 0.4) 1px, transparent 1px),
                              linear-gradient(0deg, rgba(6, 182, 212, 0.3) 1px, transparent 1px)
                            `,
                            backgroundSize: '12px 12px, 12px 12px, 8px 8px'
                          }}
                        />
                        
                        {/* Icosahedral inner glow */}
                        <motion.div 
                          className="absolute inset-0 bg-gradient-to-b from-emerald-400/40 via-cyan-400/30 to-transparent"
                          animate={{
                            opacity: hoveredItem === item.id ? 0.8 : 0.4
                          }}
                          transition={{ duration: 0.3 }}
                        />
                        
                        {/* Geometric face divisions */}
                        <div className="absolute inset-0">
                          {/* Top triangular faces */}
                          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-px h-8 bg-gradient-to-b from-emerald-400/60 to-transparent" />
                          <div className="absolute top-4 left-1/4 w-6 h-px bg-gradient-to-r from-emerald-400/60 to-transparent transform rotate-60" />
                          <div className="absolute top-4 right-1/4 w-6 h-px bg-gradient-to-l from-emerald-400/60 to-transparent transform -rotate-60" />
                          
                          {/* Middle pentagonal belt */}
                          <div className="absolute top-1/2 left-0 w-8 h-px bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent transform -translate-y-1/2" />
                          <div className="absolute top-1/2 right-0 w-8 h-px bg-gradient-to-l from-transparent via-cyan-400/60 to-transparent transform -translate-y-1/2" />
                          
                          {/* Bottom triangular faces */}
                          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-px h-8 bg-gradient-to-t from-emerald-400/60 to-transparent" />
                          <div className="absolute bottom-4 left-1/4 w-6 h-px bg-gradient-to-r from-emerald-400/60 to-transparent transform -rotate-60" />
                          <div className="absolute bottom-4 right-1/4 w-6 h-px bg-gradient-to-l from-emerald-400/60 to-transparent transform rotate-60" />
                        </div>
                        
                        {/* Corner tech details */}
                        <div className="absolute top-1 left-1 w-3 h-3 border-l border-t border-emerald-400/60" />
                        <div className="absolute top-1 right-1 w-3 h-3 border-r border-t border-emerald-400/60" />
                        <div className="absolute bottom-1 left-1 w-3 h-3 border-l border-b border-emerald-400/60" />
                        <div className="absolute bottom-1 right-1 w-3 h-3 border-r border-b border-emerald-400/60" />
                        
                        {/* Scanning lines */}
                        {/* Glowing scanning line */}
                        <motion.div
                          className="absolute top-0 left-0 w-0.5 h-full bg-gradient-to-b from-transparent via-emerald-400 to-transparent opacity-80 shadow-lg shadow-emerald-400/60"
                          style={{
                            filter: 'blur(0.5px)',
                            boxShadow: '0 0 8px rgba(52, 211, 153, 0.8), 0 0 16px rgba(52, 211, 153, 0.4)'
                          }}
                          animate={{
                            x: ['-2px', '82px']
                          }}
                          transition={{
                            duration: hoveredItem === item.id ? 1.5 : 3,
                            repeat: Infinity,
                            ease: "linear"
                          }}
                        />
                        
                        {/* Status indicators */}
                        <div className="absolute top-2 left-2 flex space-x-1">
                          <motion.div 
                            className="w-1 h-1 bg-emerald-400 rounded-full"
                            animate={{ 
                              opacity: [0.3, 1, 0.3],
                              scale: hoveredItem === item.id ? [1, 1.5, 1] : 1
                            }}
                            transition={{ 
                              opacity: { duration: 1, repeat: Infinity },
                              scale: { duration: 0.5, repeat: hoveredItem === item.id ? Infinity : 0 }
                            }}
                          />
                          <motion.div 
                            className="w-1 h-1 bg-cyan-400 rounded-full"
                            animate={{ 
                              opacity: [0.3, 1, 0.3],
                              scale: hoveredItem === item.id ? [1, 1.5, 1] : 1
                            }}
                            transition={{ 
                              opacity: { duration: 1.2, repeat: Infinity, delay: 0.2 },
                              scale: { duration: 0.6, repeat: hoveredItem === item.id ? Infinity : 0, delay: 0.1 }
                            }}
                          />
                          <motion.div 
                            className="w-1 h-1 bg-blue-400 rounded-full"
                            animate={{ 
                              opacity: [0.3, 1, 0.3],
                              scale: hoveredItem === item.id ? [1, 1.5, 1] : 1
                            }}
                            transition={{ 
                              opacity: { duration: 0.8, repeat: Infinity, delay: 0.4 },
                              scale: { duration: 0.4, repeat: hoveredItem === item.id ? Infinity : 0, delay: 0.2 }
                            }}
                          />
                        </div>
                        
                        {/* Icon in center */}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <motion.div
                            animate={{
                              scale: hoveredItem === item.id ? 1.3 : 1,
                              rotate: hoveredItem === item.id ? [0, 360] : 0,
                              filter: hoveredItem === item.id 
                                ? 'drop-shadow(0 0 10px rgba(52, 211, 153, 0.8))' 
                                : 'drop-shadow(0 0 5px rgba(52, 211, 153, 0.4))'
                            }}
                            transition={{ 
                              scale: { duration: 0.4, type: "spring", stiffness: 200 },
                              rotate: { duration: 2, repeat: hoveredItem === item.id ? Infinity : 0, ease: "linear" },
                              filter: { duration: 0.3 }
                            }}
                          >
                             <item.icon className="w-6 h-6 text-emerald-300" />
                          </motion.div>
                        </div>
                        
                      </div>
                    </motion.div>

                  </div>
                  
                  {/* Notification Badge */}
                  {notificationCounts[item.id] > 0 && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-xs text-white font-bold border-2 border-gray-900 shadow-lg"
                    >
                      <motion.span
                        animate={{ 
                          scale: [1, 1.2, 1],
                          opacity: [0.8, 1, 0.8]
                        }}
                        transition={{ 
                          duration: 2, 
                          repeat: Infinity 
                        }}
                      >
                        {notificationCounts[item.id] > 9 ? '9+' : notificationCounts[item.id]}
                      </motion.span>
                    </motion.div>
                  )}

                  {/* Icosahedral energy pulse indicator */}
                  <motion.div
                    className="absolute -top-3 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-emerald-400 shadow-lg shadow-emerald-400/80 border border-emerald-400/40"
                    style={{
                      clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)'
                    }}
                    initial={{ scale: 0 }}
                    animate={{ 
                      scale: hoveredItem === item.id ? [1, 1.5, 1] : 0,
                      opacity: hoveredItem === item.id ? [1, 0.5, 1] : 0
                    }}
                    transition={{ 
                      scale: { duration: 0.8, repeat: Infinity },
                      opacity: { duration: 0.8, repeat: Infinity }
                    }}
                  />
                  
                  {/* Techy futuristic description on hover */}
                  <AnimatePresence>
                    {hoveredItem === item.id && (
                      null
                    )}
                  </AnimatePresence>
                </motion.button>

              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Holographic Website Sign - Outside Sphere */}
      <AnimatePresence>
        {hoveredItem && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ duration: 0.4, type: "spring", stiffness: 200 }}
            className="fixed right-6 z-[9999] pointer-events-none"
            style={{ top: 'calc(50% - 6rem)' }}
          >
            <div className="relative">
              {/* Holographic Website Panel */}
              <div className="relative w-80 h-56 bg-gradient-to-br from-black/95 via-gray-900/90 to-black/95 backdrop-blur-2xl border-2 border-cyan-400/60 rounded-2xl shadow-2xl shadow-cyan-400/40 overflow-hidden">
                {/* Website Grid Pattern */}
                <div 
                  className="absolute inset-0 opacity-20"
                  style={{
                    backgroundImage: `
                      linear-gradient(rgba(52, 211, 153, 0.4) 1px, transparent 1px),
                      linear-gradient(90deg, rgba(52, 211, 153, 0.4) 1px, transparent 1px)
                    `,
                    backgroundSize: '12px 12px'
                  }}
                />
                
                {/* Holographic Scan Lines */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-b from-transparent via-emerald-400/20 to-transparent"
                  animate={{
                    y: ['-100%', '200%']
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "linear"
                  }}
                />
                
                {/* Website Header Bar */}
                <div className="relative flex items-center justify-between p-4 border-b border-cyan-400/30">
                  <div className="flex-1 mx-4 px-4 py-2 bg-black/40 border border-gray-600/50 rounded-lg">
                    <div className="text-emerald-300 text-sm font-mono">
                      system/{hoveredItem}
                    </div>
                  </div>
                  
                  <div className="text-emerald-400 text-sm font-mono">
                    SECURE
                  </div>
                </div>
                
                {/* Website Content */}
                <div className="relative p-4 space-y-3">
                  {/* Page Title */}
                  <div className="flex items-center space-x-3">
                    <div className="w-6 h-6 bg-gradient-to-r from-emerald-400 to-cyan-400 rounded-lg flex items-center justify-center">
                      <div className="w-4 h-4 bg-white rounded-sm" />
                    </div>
                    <div>
                      <div className="text-emerald-300 font-bold text-base">
                        {menuItems.find(m => m.id === hoveredItem)?.label}
                      </div>
                      <div className="text-gray-400 text-sm">
                        {menuItems.find(m => m.id === hoveredItem)?.description}
                      </div>
                    </div>
                  </div>
                  
                  {/* Content Preview */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-24 h-3 bg-gradient-to-r from-emerald-400/60 to-transparent rounded" />
                      <div className="text-emerald-400 text-sm font-mono">
                        {(user?.username === 'I' || user?.username === 'Mr J') || (hoveredItem !== 'deals')
                          ? 'ACCESS GRANTED'
                          : 'ACCESS DENIED'
                        }
                      </div>
                    </div>
                    <div className="w-40 h-3 bg-gradient-to-r from-emerald-400/40 to-transparent rounded" />
                    <div className="w-32 h-3 bg-gradient-to-r from-emerald-400/30 to-transparent rounded" />
                    <div className="w-28 h-3 bg-gradient-to-r from-emerald-400/20 to-transparent rounded" />
                  </div>
                </div>
                
                {/* Holographic Corner Brackets */}
                <div className="absolute top-3 left-3 w-6 h-6 border-l-2 border-t-2 border-emerald-400/80" />
                <div className="absolute top-3 right-3 w-6 h-6 border-r-2 border-t-2 border-emerald-400/80" />
                <div className="absolute bottom-3 left-3 w-6 h-6 border-l-2 border-b-2 border-emerald-400/80" />
                <div className="absolute bottom-3 right-3 w-6 h-6 border-r-2 border-b-2 border-emerald-400/80" />
                
                {/* Pulsing Status Indicator */}
                <motion.div
                  className="absolute top-4 right-4 w-2 h-2 bg-emerald-400 rounded-full"
                  animate={{
                    opacity: [0.5, 1, 0.5],
                    scale: [1, 1.2, 1]
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity
                  }}
                />
              </div>
              
              {/* Holographic Glow Effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-400/20 to-emerald-400/20 rounded-2xl blur-xl -z-10" />
              
              {/* Connection Line to Sphere */}
              <motion.div
                className="absolute top-1/2 left-0 w-32 h-px bg-gradient-to-l from-emerald-400/80 to-transparent"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                style={{ transformOrigin: 'right' }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Admin Modal */}
      <AnimatePresence>
        {showAdminModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowAdminModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 w-full max-w-md shadow-2xl"
            >
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-gradient-to-r from-emerald-400 to-cyan-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-400/30">
                  <img 
                    src="/ENVAIRE LOGO.png" 
                    alt="Envaire Logo" 
                    className="w-10 h-10 object-contain"
                  />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Admin Panel</h3>
                <p className="text-gray-300">System Administration</p>
              </div>
              
              <div className="space-y-4">
                <button
                  onClick={() => {
                    navigate('/admin/dashboard');
                    setShowAdminModal(false);
                  }}
                  className="w-full bg-gradient-to-r from-emerald-500 to-cyan-500 text-white py-3 px-6 rounded-lg font-semibold hover:from-emerald-600 hover:to-cyan-600 transition-all duration-200"
                >
                  Admin Dashboard
                </button>
                
                <button
                  onClick={() => {
                    logout();
                    setShowAdminModal(false);
                  }}
                  className="w-full bg-gradient-to-r from-red-500 to-pink-500 text-white py-3 px-6 rounded-lg font-semibold hover:from-red-600 hover:to-pink-600 transition-all duration-200 flex items-center justify-center space-x-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}