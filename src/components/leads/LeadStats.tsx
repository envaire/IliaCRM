import React from 'react';
import { motion } from 'framer-motion';
import { Users, Clock, TrendingUp, Target } from 'lucide-react';

interface LeadStatsProps {
  totalLeads: number;
  availableLeads: number;
  myLeads: number;
  conversionRate: number;
}

function LeadStats({ totalLeads, availableLeads, myLeads, conversionRate }: LeadStatsProps) {
  const stats = [
    { 
      label: 'Total Leads', 
      value: totalLeads.toString(), 
      color: 'from-green-400 to-emerald-500', 
      icon: Users 
    },
    { 
      label: 'Available', 
      value: availableLeads.toString(), 
      color: 'from-blue-400 to-cyan-500', 
      icon: Clock 
    },
    { 
      label: 'My Leads', 
      value: myLeads.toString(), 
      color: 'from-purple-400 to-pink-500', 
      icon: Target 
    },
    { 
      label: 'Conversion Rate', 
      value: `${conversionRate.toFixed(1)}%`, 
      color: 'from-yellow-400 to-orange-500', 
      icon: TrendingUp 
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">{stat.label}</p>
              <p className={`text-2xl font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>
                {stat.value}
              </p>
            </div>
            <stat.icon className="w-8 h-8 text-gray-500" />
          </div>
        </motion.div>
      ))}
    </div>
  );
}

export default LeadStats;