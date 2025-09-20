import React from 'react';
import { motion } from 'framer-motion';
import { Building, Users, Calendar, Phone, Mail, Edit, Trash2 } from 'lucide-react';
import Layout from '../components/Layout';

function AdminClients() {
  const clients = [
    { 
      id: 1, 
      name: 'TechCorp Solutions', 
      contact: 'Sarah Johnson', 
      email: 'sarah@techcorp.com',
      phone: '+1 (555) 123-4567',
      status: 'active',
      lastContact: '2024-01-15',
      projects: 3
    },
    { 
      id: 2, 
      name: 'Global Dynamics', 
      contact: 'Mike Chen', 
      email: 'mike@globaldynamics.com',
      phone: '+1 (555) 987-6543',
      status: 'active',
      lastContact: '2024-01-14',
      projects: 1
    },
    { 
      id: 3, 
      name: 'Innovation Labs', 
      contact: 'Lisa Wang', 
      email: 'lisa@innovationlabs.com',
      phone: '+1 (555) 456-7890',
      status: 'prospect',
      lastContact: '2024-01-13',
      projects: 0
    }
  ];

  return (
    <Layout title="Clients" subtitle="Client Relationship Management">
      <div className="space-y-6">
        {/* Client Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Clients', value: clients.length.toString(), color: 'from-green-400 to-emerald-500', icon: Building },
            { label: 'Active Clients', value: clients.filter(c => c.status === 'active').length.toString(), color: 'from-blue-400 to-cyan-500', icon: Users },
            { label: 'Active Projects', value: clients.reduce((sum, c) => sum + c.projects, 0).toString(), color: 'from-purple-400 to-pink-500', icon: Calendar },
            { label: 'Prospects', value: clients.filter(c => c.status === 'prospect').length.toString(), color: 'from-yellow-400 to-orange-500', icon: Users }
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

        {/* Clients Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {clients.map((client, index) => (
            <motion.div
              key={client.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-green-400/30 transition-all duration-300"
            >
              <div className="space-y-4">
                {/* Client Header */}
                <div className="flex justify-between items-start">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg">
                      {client.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-white font-semibold text-lg">{client.name}</h3>
                      <p className="text-gray-400">{client.contact}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                      client.status === 'active' 
                        ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
                        : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                    }`}>
                      {client.status.charAt(0).toUpperCase() + client.status.slice(1)}
                    </div>
                    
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

                {/* Contact Info */}
                <div className="space-y-2">
                  <div className="flex items-center text-gray-300 text-sm">
                    <Mail className="w-4 h-4 mr-2 text-gray-500" />
                    {client.email}
                  </div>
                  <div className="flex items-center text-gray-300 text-sm">
                    <Phone className="w-4 h-4 mr-2 text-gray-500" />
                    {client.phone}
                  </div>
                  <div className="flex items-center text-gray-300 text-sm">
                    <Calendar className="w-4 h-4 mr-2 text-gray-500" />
                    Last contact: {client.lastContact}
                  </div>
                </div>

                {/* Projects */}
                <div className="flex justify-between items-center pt-4 border-t border-gray-700">
                  <div>
                    <p className="text-gray-400 text-sm">Active Projects</p>
                    <p className="text-blue-400 font-bold text-lg">{client.projects}</p>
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

export default AdminClients;