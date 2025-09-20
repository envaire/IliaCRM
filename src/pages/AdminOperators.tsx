import React from 'react';
import { motion } from 'framer-motion';
import { Users, Shield, Settings, UserPlus, Edit, Trash2 } from 'lucide-react';
import Layout from '../components/Layout';

function AdminOperators() {
  const operators = [
    { id: 1, name: 'I', role: 'System Administrator', status: 'active', lastLogin: '2 hours ago' },
    { id: 2, name: 'Mr J', role: 'System Administrator', status: 'active', lastLogin: '1 day ago' },
    { id: 3, name: 'Tommy', role: 'Sales Manager', status: 'active', lastLogin: '30 min ago' },
    { id: 4, name: 'Jesse', role: 'Demo Specialist', status: 'active', lastLogin: '1 hour ago' }
  ];

  return (
    <Layout title="Operators" subtitle="System User Management">
      <div className="space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Operators', value: '4', color: 'from-green-400 to-emerald-500', icon: Users },
            { label: 'Active Sessions', value: '3', color: 'from-blue-400 to-cyan-500', icon: Shield },
            { label: 'Admin Users', value: '2', color: 'from-purple-400 to-pink-500', icon: Settings },
            { label: 'Online Now', value: '2', color: 'from-yellow-400 to-orange-500', icon: UserPlus }
          ].map((stat, index) => (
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

        {/* Operators List */}
        <div className="space-y-4">
          {operators.map((operator, index) => (
            <motion.div
              key={operator.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-6 hover:border-green-400/30 transition-all duration-300"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-emerald-400 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold shadow-lg">
                    {operator.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-white font-semibold text-lg">{operator.name}</h3>
                    <p className="text-gray-400">{operator.role}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                      <span className="text-green-400 text-sm font-medium">{operator.status}</span>
                    </div>
                    <p className="text-gray-400 text-xs">Last login: {operator.lastLogin}</p>
                  </div>

                  <div className="flex items-center space-x-2">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      className="p-2 bg-blue-500/20 border border-blue-500/30 rounded-lg text-blue-300 hover:bg-blue-500/30 transition-all duration-300"
                    >
                      <Edit className="w-4 h-4" />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      className="p-2 bg-red-500/20 border border-red-500/30 rounded-lg text-red-300 hover:bg-red-500/30 transition-all duration-300"
                    >
                      <Trash2 className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </Layout>
  );
}

export default AdminOperators;