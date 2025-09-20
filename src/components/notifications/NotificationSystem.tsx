/**
 * NotificationSystem.tsx
 * 
 * Purpose: Manages notifications for salesmen regarding lead activities
 * - Shows personalized notifications for each salesman
 * - Displays lead availability alerts
 * - Handles lead assignment notifications
 * - Shows time-sensitive lead expiration warnings
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Clock, User, AlertTriangle, CheckCircle, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';

interface Notification {
  id: string;
  type: 'lead_available' | 'lead_assigned' | 'lead_expiring' | 'lead_taken' | 'call_overdue' | 'lead_stagnant';
  title: string;
  message: string;
  leadId?: string;
  leadName?: string;
  assignedTo?: string;
  timestamp: string;
  read: boolean;
  priority: 'low' | 'medium' | 'high';
}

function NotificationSystem() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user) {
      loadNotifications();
      // Check for notifications every 30 seconds
      const interval = setInterval(loadNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const loadNotifications = async () => {
    if (!user) return;

    try {
      // Get leads assigned to current user for expiration checks
      const { data: expiringLeads } = await supabase
        .from('leads')
        .select('*')
        .eq('assigned_to', user.username)
        .eq('is_available', false);

      // Get recently available leads
      const { data: availableLeads } = await supabase
        .from('leads')
        .select('*')
        .eq('is_available', true)
        .neq('assigned_to', user.username);

      // Get all leads for admin monitoring or user's own leads
      const { data: allLeads } = await supabase
        .from('leads')
        .select('*')
        .eq('is_available', false);

      const today = new Date().toISOString().split('T')[0];

      const newNotifications: Notification[] = [];

      // Check for stagnant leads (past next call date without status change)
      if (allLeads) {
        allLeads.forEach(lead => {
          const overdueDays = Math.floor((Date.now() - new Date(lead.next_call_date).getTime()) / (24 * 60 * 60 * 1000));
          
          if (overdueDays > 0) {
            // Check if this is user's own lead or if user is admin
            const isOwnLead = lead.assigned_to === user.username;
            const isAdmin = user.username === 'I' || user.username === 'Mr J';
            
            if (isOwnLead || isAdmin) {
              const notificationType = isOwnLead ? 'call_overdue' : 'lead_stagnant';
              const title = isOwnLead ? 'Overdue Call' : 'Stagnant Lead Alert';
              const message = isOwnLead 
                ? `Call to "${lead.name}" from ${lead.company} is ${overdueDays} day(s) overdue.`
                : `${lead.assigned_to}'s lead "${lead.name}" from ${lead.company} has been stagnant for ${overdueDays} day(s).`;
              
              newNotifications.push({
                id: `${notificationType}-${lead.id}`,
                type: notificationType,
                title,
                message,
                leadId: lead.id,
                leadName: lead.name,
                assignedTo: lead.assigned_to,
                timestamp: new Date().toISOString(),
                read: false,
                priority: overdueDays >= 3 ? 'high' : 'medium'
              });
            }
          }
        });
      }

      // Check for expiring leads (within 2 days of 2-week deadline)
      if (expiringLeads) {
        expiringLeads.forEach(lead => {
          const assignedDate = new Date(lead.assigned_at);
          const expirationDate = new Date(assignedDate.getTime() + 14 * 24 * 60 * 60 * 1000);
          const daysUntilExpiration = Math.ceil((expirationDate.getTime() - Date.now()) / (24 * 60 * 60 * 1000));
          
          if (daysUntilExpiration <= 2 && daysUntilExpiration > 0) {
            newNotifications.push({
              id: `expiring-${lead.id}`,
              type: 'lead_expiring',
              title: 'Lead Expiring Soon',
              message: `Lead "${lead.name}" expires in ${daysUntilExpiration} day(s). Take action to keep it assigned.`,
              leadId: lead.id,
              leadName: lead.name,
              timestamp: new Date().toISOString(),
              read: false,
              priority: daysUntilExpiration === 1 ? 'high' : 'medium'
            });
          }
        });
      }

      // Check for newly available leads (last 24 hours)
      if (availableLeads) {
        availableLeads.forEach(lead => {
          const lastActivity = new Date(lead.last_activity);
          const hoursSinceAvailable = (Date.now() - lastActivity.getTime()) / (60 * 60 * 1000);
          
          if (hoursSinceAvailable <= 24) {
            newNotifications.push({
              id: `available-${lead.id}`,
              type: 'lead_available',
              title: 'New Lead Available',
              message: `Lead "${lead.name}" from ${lead.company} is now available for assignment.`,
              leadId: lead.id,
              leadName: lead.name,
              timestamp: new Date().toISOString(),
              read: false,
              priority: 'medium'
            });
          }
        });
      }

      setNotifications(newNotifications);
      setUnreadCount(newNotifications.filter(n => !n.read).length);

    } catch (error) {
      console.error('Error loading notifications:', error);
    }
  };

  const markAsRead = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'lead_available': return User;
      case 'lead_assigned': return CheckCircle;
      case 'lead_expiring': return AlertTriangle;
      case 'lead_taken': return Clock;
      case 'call_overdue': return AlertTriangle;
      case 'lead_stagnant': return AlertTriangle;
      default: return Bell;
    }
  };

  const getNotificationColor = (priority: Notification['priority']) => {
    switch (priority) {
      case 'high': return 'text-red-400 border-red-400/30 bg-red-400/10';
      case 'medium': return 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10';
      case 'low': return 'text-blue-400 border-blue-400/30 bg-blue-400/10';
      default: return 'text-gray-400 border-gray-400/30 bg-gray-400/10';
    }
  };

  return (
    <div className="relative">
      {/* Notification Bell */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setShowNotifications(!showNotifications)}
        className="relative p-3 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-400/30 rounded-xl text-blue-300 hover:border-blue-400/50 transition-all duration-300 backdrop-blur-xl"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-xs text-white font-bold"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </motion.div>
        )}
      </motion.button>

      {/* Notifications Panel */}
      <AnimatePresence>
        {showNotifications && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -10 }}
            className="absolute top-full right-0 mt-2 w-96 max-h-96 overflow-y-auto backdrop-blur-xl bg-black/90 border border-white/20 rounded-2xl shadow-2xl z-50"
          >
            {/* Header */}
            <div className="p-4 border-b border-gray-700">
              <div className="flex justify-between items-center">
                <h3 className="text-white font-semibold">Notifications</h3>
                <div className="flex items-center space-x-2">
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      Mark all read
                    </button>
                  )}
                  <button
                    onClick={() => setShowNotifications(false)}
                    className="p-1 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <X className="w-4 h-4 text-gray-400" />
                  </button>
                </div>
              </div>
            </div>

            {/* Notifications List */}
            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-6 text-center">
                  <Bell className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400">No notifications</p>
                  <p className="text-gray-500 text-sm">You're all caught up!</p>
                </div>
              ) : (
                <div className="p-2">
                  {notifications.map((notification) => {
                    const NotificationIcon = getNotificationIcon(notification.type);
                    const colorClass = getNotificationColor(notification.priority);
                    
                    return (
                      <motion.div
                        key={notification.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={`p-3 mb-2 rounded-xl border cursor-pointer transition-all duration-300 hover:bg-white/5 ${
                          notification.read ? 'opacity-60' : ''
                        } ${colorClass}`}
                        onClick={() => markAsRead(notification.id)}
                      >
                        <div className="flex items-start space-x-3">
                          <div className="flex-shrink-0 mt-1">
                            <NotificationIcon className="w-5 h-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start">
                              <h4 className="text-white font-medium text-sm">
                                {notification.title}
                              </h4>
                              <span className="text-xs text-gray-400 ml-2">
                                {new Date(notification.timestamp).toLocaleTimeString([], { 
                                  hour: '2-digit', 
                                  minute: '2-digit' 
                                })}
                              </span>
                            </div>
                            <p className="text-gray-300 text-sm mt-1">
                              {notification.message}
                            </p>
                            {!notification.read && (
                              <div className="w-2 h-2 bg-blue-400 rounded-full mt-2" />
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default NotificationSystem;