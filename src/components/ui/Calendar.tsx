import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';

interface CalendarProps {
  selectedDate: string;
  onDateSelect: (date: string) => void;
  label?: string;
  className?: string;
}

function Calendar({ selectedDate, onDateSelect, label = "Date", className = "" }: CalendarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const today = new Date();
  const selected = selectedDate ? new Date(selectedDate) : null;

  // Get days in month
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  };

  const formatDate = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  const formatDisplayDate = (dateString: string) => {
    if (!dateString) return 'Select date';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short',
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  };

  const selectDate = (date: Date) => {
    onDateSelect(formatDate(date));
    setIsOpen(false);
  };

  const isToday = (date: Date) => {
    return date.toDateString() === today.toDateString();
  };

  const isSelected = (date: Date) => {
    return selected && date.toDateString() === selected.toDateString();
  };

  const isPast = (date: Date) => {
    return date < today && !isToday(date);
  };

  const days = getDaysInMonth(currentMonth);
  const monthYear = currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className={`relative ${className}`}>
      <label className="block text-sm font-medium text-emerald-300 mb-2">
        {label}
      </label>
      
      {/* Date Input Button */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 bg-black/30 border border-emerald-400/40 rounded-xl text-white placeholder-gray-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition-all duration-300 flex items-center justify-between"
      >
        <span className={selectedDate ? 'text-white' : 'text-gray-400'}>
          {formatDisplayDate(selectedDate)}
        </span>
        <CalendarIcon className="w-5 h-5 text-emerald-400" />
      </motion.button>

      {/* Calendar Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            className="absolute top-full left-0 mt-2 w-full bg-black/90 border border-emerald-400/40 rounded-xl shadow-2xl shadow-emerald-500/20 backdrop-blur-xl z-50 overflow-hidden"
          >
            {/* Calendar Header */}
            <div className="flex items-center justify-between p-4 border-b border-emerald-400/20">
              <motion.button
                type="button"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => navigateMonth('prev')}
                className="p-2 hover:bg-emerald-400/20 rounded-lg transition-colors"
              >
                <ChevronLeft className="w-4 h-4 text-emerald-400" />
              </motion.button>
              
              <h3 className="text-white font-semibold">{monthYear}</h3>
              
              <motion.button
                type="button"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => navigateMonth('next')}
                className="p-2 hover:bg-emerald-400/20 rounded-lg transition-colors"
              >
                <ChevronRight className="w-4 h-4 text-emerald-400" />
              </motion.button>
            </div>

            {/* Calendar Grid */}
            <div className="p-4">
              {/* Day Headers */}
              <div className="grid grid-cols-7 gap-1 mb-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="text-center text-xs text-gray-400 font-medium py-2">
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar Days */}
              <div className="grid grid-cols-7 gap-1">
                {days.map((date, index) => (
                  <div key={index} className="aspect-square">
                    {date ? (
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => selectDate(date)}
                        className={`w-full h-full rounded-lg text-sm font-medium transition-all duration-200 ${
                          isSelected(date)
                            ? 'bg-emerald-400 text-black shadow-lg shadow-emerald-400/50'
                            : isToday(date)
                              ? 'bg-emerald-400/20 text-emerald-300 border border-emerald-400/40'
                              : isPast(date)
                                ? 'text-gray-500 hover:bg-gray-700/50'
                                : 'text-white hover:bg-emerald-400/20 hover:text-emerald-300'
                        }`}
                      >
                        {date.getDate()}
                      </motion.button>
                    ) : (
                      <div />
                    )}
                  </div>
                ))}
              </div>

              {/* Quick Actions */}
              <div className="flex gap-2 mt-4 pt-4 border-t border-emerald-400/20">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => selectDate(today)}
                  className="flex-1 px-3 py-2 bg-emerald-400/20 border border-emerald-400/30 rounded-lg text-emerald-300 text-sm font-medium hover:bg-emerald-400/30 transition-all duration-200"
                >
                  Today
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    const tomorrow = new Date(today);
                    tomorrow.setDate(today.getDate() + 1);
                    selectDate(tomorrow);
                  }}
                  className="flex-1 px-3 py-2 bg-blue-400/20 border border-blue-400/30 rounded-lg text-blue-300 text-sm font-medium hover:bg-blue-400/30 transition-all duration-200"
                >
                  Tomorrow
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    const nextWeek = new Date(today);
                    nextWeek.setDate(today.getDate() + 7);
                    selectDate(nextWeek);
                  }}
                  className="flex-1 px-3 py-2 bg-purple-400/20 border border-purple-400/30 rounded-lg text-purple-300 text-sm font-medium hover:bg-purple-400/30 transition-all duration-200"
                >
                  Next Week
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Backdrop to close calendar */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}

export default Calendar;