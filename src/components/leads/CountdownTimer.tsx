import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, AlertTriangle } from 'lucide-react';

interface CountdownTimerProps {
  assignedAt: string | null;
  className?: string;
}

function CountdownTimer({ assignedAt, className = '' }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    isExpired: boolean;
    isExpiringSoon: boolean;
  }>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isExpired: false,
    isExpiringSoon: false
  });

  useEffect(() => {
    if (!assignedAt) return;

    const updateTimer = () => {
      const assignedDate = new Date(assignedAt);
      const expirationDate = new Date(assignedDate.getTime() + 14 * 24 * 60 * 60 * 1000);
      const now = new Date();
      const timeDiff = expirationDate.getTime() - now.getTime();

      if (timeDiff <= 0) {
        setTimeLeft({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          isExpired: true,
          isExpiringSoon: false
        });
        return;
      }

      const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((timeDiff % (1000 * 60)) / 1000);

      const isExpiringSoon = days <= 2;

      setTimeLeft({
        days,
        hours,
        minutes,
        seconds,
        isExpired: false,
        isExpiringSoon
      });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [assignedAt]);

  if (!assignedAt) return null;

  const { days, hours, minutes, seconds, isExpired, isExpiringSoon } = timeLeft;

  if (isExpired) {
    return (
      <motion.div
        className={`flex items-center space-x-1 px-2 py-1 bg-red-500/20 border border-red-400/30 rounded-full text-red-400 text-xs font-bold ${className}`}
        animate={{ opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 1, repeat: Infinity }}
      >
        <AlertTriangle className="w-3 h-3" />
        <span>EXPIRED</span>
      </motion.div>
    );
  }

  return (
    <motion.div
      className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-mono ${
        isExpiringSoon 
          ? 'bg-orange-500/20 border border-orange-400/30 text-orange-400 font-bold' 
          : 'bg-gray-500/20 border border-gray-400/30 text-gray-400'
      } ${className}`}
      animate={isExpiringSoon ? { 
        scale: [1, 1.05, 1],
        opacity: [0.8, 1, 0.8]
      } : {}}
      transition={isExpiringSoon ? { 
        duration: 2, 
        repeat: Infinity 
      } : {}}
    >
      <Clock className="w-3 h-3" />
      <span>
        {days}d {hours.toString().padStart(2, '0')}:{minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
      </span>
    </motion.div>
  );
}

export default CountdownTimer;