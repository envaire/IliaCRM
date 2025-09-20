import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Calendar as CalendarIcon, Clock, Video, User, CheckCircle2, XCircle, AlertCircle, Edit, Trash2, X, Save } from 'lucide-react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { supabase, Demo } from '../lib/supabase';
import Calendar from '../components/ui/Calendar';

const statusIcons = {
  scheduled: { icon: CalendarIcon, color: 'text-blue-400' },
  completed: { icon: CheckCircle2, color: 'text-green-400' },
  cancelled: { icon: XCircle, color: 'text-red-400' },
  'in-progress': { icon: AlertCircle, color: 'text-yellow-400' }
};

const typeColors = {
  product: 'from-green-400 to-emerald-500',
  technical: 'from-blue-400 to-cyan-500',
  executive: 'from-purple-400 to-pink-500'
};

function Demos() {
  const { user } = useAuth();
  const [demos, setDemos] = useState<Demo[]>([]);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingDemo, setEditingDemo] = useState<Demo | null>(null);
  const [formData, setFormData] = useState<Partial<Demo>>({});

  // Load demos from Supabase on component mount
  useEffect(() => {
    loadDemos();
  }, []);

  const loadDemos = async () => {
    try {
      const { data, error } = await supabase
        .from('demos')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDemos(data || []);
    } catch (error) {
      console.error('Error loading demos:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredDemos = demos.filter(demo => 
    selectedType === 'all' || demo.type === selectedType
  );

  const openModal = (demo?: Demo) => {
    if (demo) {
      setEditingDemo(demo);
      setFormData(demo);
    } else {
      setEditingDemo(null);
      setFormData({
        title: '',
        client: '',
        date: new Date().toISOString().split('T')[0],
        time: '10:00',
        duration: 60,
        status: 'scheduled',
        attendees: 1,
        type: 'product',
        notes: '',
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingDemo(null);
    setFormData({});
  };

  const handleSave = async () => {
    try {
      if (editingDemo) {
        // Update existing demo
        const { error } = await supabase
          .from('demos')
          .update(formData)
          .eq('id', editingDemo.id);

        if (error) throw error;
      } else {
        // Create new demo
        const { error } = await supabase
          .from('demos')
          .insert([formData]);

        if (error) throw error;
      }

      // Reload demos from database
      await loadDemos();
      closeModal();
    } catch (error) {
      console.error('Error saving demo:', error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from('demos')
        .delete()
        .eq('id', id);

      if (error) throw error;
      await loadDemos();
    } catch (error) {
      console.error('Error deleting demo:', error);
    }
  };

  if (loading) {
    return (
      <Layout title="Demos" subtitle="Product Demonstration Schedule">
        <div className="flex items-center justify-center h-64">
          <div className="text-white">Loading demos...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Demos" subtitle="Product Demonstration Schedule">
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: 'This Week', value: demos.filter(d => d.status === 'scheduled').length.toString(), color: 'from-green-400 to-emerald-500', icon: CalendarIcon },
            { label: 'Completed', value: demos.filter(d => d.status === 'completed').length.toString(), color: 'from-blue-400 to-cyan-500', icon: CheckCircle2 },
            { label: 'Conversion Rate', value: '78%', color: 'from-purple-400 to-pink-500', icon: AlertCircle },
            { label: 'Avg Duration', value: `${Math.round(demos.reduce((sum, d) => sum + d.duration, 0) / demos.length)}m`, color: 'from-yellow-400 to-orange-500', icon: Clock }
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

        {/* Action Bar */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
          <div className="flex items-center space-x-4">
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-4 py-3 bg-gray-800 border-2 border-green-400 rounded-xl text-white focus:border-green-300 focus:ring-2 focus:ring-green-400/20 transition-all duration-300 hover:border-green-300"
            >
              <option value="all">All Types</option>
              <option value="product">Product Demos</option>
              <option value="technical">Technical Demos</option>
              <option value="executive">Executive Demos</option>
            </select>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => openModal()}
            className="relative flex items-center space-x-2 px-6 py-3 bg-black/40 border border-emerald-400/30 rounded-xl text-emerald-300 font-semibold shadow-lg hover:border-emerald-400/50 hover:shadow-emerald-500/20 transition-all duration-300 backdrop-blur-xl overflow-hidden"
          >
            {/* Subtle tech grid */}
            <div 
              className="absolute inset-0 opacity-10 rounded-xl"
              style={{
                backgroundImage: `
                  linear-gradient(rgba(52, 211, 153, 0.3) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(52, 211, 153, 0.3) 1px, transparent 1px)
                `,
                backgroundSize: '12px 12px'
              }}
            />
            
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
            
            <Plus className="w-5 h-5" />
            <span className="relative z-10">Schedule Demo</span>
          </motion.button>
        </div>

        {/* Demos List */}
        <div className="space-y-4">
          {filteredDemos.map((demo, index) => {
            const StatusIcon = statusIcons[demo.status].icon;
            
            return (
              <motion.div
                key={demo.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ x: 5 }}
                className="group backdrop-blur-xl bg-black/40 border border-emerald-400/30 rounded-xl p-6 hover:border-emerald-400/50 hover:shadow-emerald-500/20 transition-all duration-300 overflow-hidden"
              >
                {/* Tech grid background */}
                <div 
                  className="absolute inset-0 opacity-10 rounded-xl"
                  style={{
                    backgroundImage: `
                      linear-gradient(rgba(52, 211, 153, 0.3) 1px, transparent 1px),
                      linear-gradient(90deg, rgba(52, 211, 153, 0.3) 1px, transparent 1px)
                    `,
                    backgroundSize: '12px 12px'
                  }}
                />
                
                {/* Holographic inner glow */}
                <div className="absolute inset-0 bg-gradient-to-b from-emerald-400/20 via-cyan-400/10 to-transparent rounded-xl" />
                
                {/* Corner tech brackets */}
                <div className="absolute top-2 left-2 w-2 h-2 border-l-2 border-t-2 border-emerald-400/60" />
                <div className="absolute top-2 right-2 w-2 h-2 border-r-2 border-t-2 border-emerald-400/60" />
                <div className="absolute bottom-2 left-2 w-2 h-2 border-l-2 border-b-2 border-emerald-400/60" />
                <div className="absolute bottom-2 right-2 w-2 h-2 border-r-2 border-b-2 border-emerald-400/60" />
                
                <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
                  <div className="relative flex-1 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-white font-semibold text-lg group-hover:text-green-400 transition-colors duration-300">
                          {demo.title}
                        </h3>
                        <p className="text-gray-400">{demo.client}</p>
                      </div>
                      
                      <div className={`inline-block px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r ${typeColors[demo.type]} text-white`}>
                        {demo.type.charAt(0).toUpperCase() + demo.type.slice(1)}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div className="flex items-center text-gray-300">
                        <CalendarIcon className="w-4 h-4 mr-2 text-emerald-400" />
                        <span>{demo.date}</span>
                      </div>
                      
                      <div className="flex items-center text-gray-300">
                        <Clock className="w-4 h-4 mr-2 text-emerald-400" />
                        <span>{demo.time} ({demo.duration}m)</span>
                      </div>
                      
                      <div className="flex items-center text-gray-300">
                        <User className="w-4 h-4 mr-2 text-emerald-400" />
                        <span>{demo.attendees} attendee{demo.attendees !== 1 ? 's' : ''}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <StatusIcon className={`w-4 h-4 ${statusIcons[demo.status].color}`} />
                        <span className="text-gray-300 capitalize">{demo.status.replace('-', ' ')}</span>
                      </div>
                      
                      {demo.notes && (
                        <p className="text-gray-400 text-sm italic truncate max-w-xs">
                          {demo.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="relative flex items-center space-x-2">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => openModal(demo)}
                      className="p-2 bg-gray-800 border border-gray-600 rounded-lg text-gray-300 hover:text-white hover:border-gray-500 transition-all duration-300"
                    >
                      <Edit className="w-4 h-4" />
                    </motion.button>
                    
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleDelete(demo.id)}
                      className="p-2 bg-gray-800 border border-red-600/50 rounded-lg text-red-400 hover:text-red-300 hover:border-red-500 transition-all duration-300"
                    >
                      <Trash2 className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Modal */}
        <AnimatePresence>
          {showModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
              onClick={closeModal}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="relative backdrop-blur-xl bg-black/40 border-2 border-emerald-400/60 rounded-2xl p-6 w-full max-w-md shadow-2xl shadow-emerald-500/40 space-y-4"
              >
                {/* Tech grid background */}
                <div 
                  className="absolute inset-0 opacity-10 rounded-2xl"
                  style={{
                    backgroundImage: `
                      linear-gradient(rgba(52, 211, 153, 0.3) 1px, transparent 1px),
                      linear-gradient(90deg, rgba(52, 211, 153, 0.3) 1px, transparent 1px)
                    `,
                    backgroundSize: '12px 12px'
                  }}
                />
                
                {/* Holographic inner glow */}
                <div className="absolute inset-0 bg-gradient-to-b from-emerald-400/20 via-cyan-400/10 to-transparent rounded-2xl" />
                
                {/* Corner tech brackets */}
                <div className="absolute top-2 left-2 w-4 h-4 border-l-2 border-t-2 border-emerald-400/60" />
                <div className="absolute top-2 right-2 w-4 h-4 border-r-2 border-t-2 border-emerald-400/60" />
                <div className="absolute bottom-2 left-2 w-4 h-4 border-l-2 border-b-2 border-emerald-400/60" />
                <div className="absolute bottom-2 right-2 w-4 h-4 border-r-2 border-b-2 border-emerald-400/60" />
                
                {/* Rotating scanner */}
                <div className="flex items-center justify-between">
                  <h3 className="relative z-10 text-xl font-semibold text-emerald-300">
                    {editingDemo ? 'Edit Demo' : 'Schedule New Demo'}
                  </h3>
                  <button
                    onClick={closeModal}
                    className="relative z-10 p-2 hover:bg-emerald-400/20 rounded-lg transition-colors duration-300"
                  >
                    <X className="w-5 h-5 text-emerald-400" />
                  </button>
                </div>

                <div className="relative z-10 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-emerald-300 mb-2">
                      Demo Title
                    </label>
                    <input
                      type="text"
                      value={formData.title || ''}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full px-4 py-3 bg-black/30 border border-emerald-400/40 rounded-xl text-white placeholder-gray-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition-all duration-300"
                      placeholder="Enter demo title"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-emerald-300 mb-2">
                      Client
                    </label>
                    <input
                      type="text"
                      value={formData.client || ''}
                      onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                      className="w-full px-4 py-3 bg-black/30 border border-emerald-400/40 rounded-xl text-white placeholder-gray-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition-all duration-300"
                      placeholder="Enter client name"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Calendar
                        selectedDate={formData.date || ''}
                        onDateSelect={(date) => setFormData({ ...formData, date })}
                        label="Date"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-emerald-300 mb-2">
                        Time
                      </label>
                      <input
                        type="time"
                        value={formData.time || ''}
                        onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                        className="w-full px-4 py-3 bg-black/30 border border-emerald-400/40 rounded-xl text-white focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition-all duration-300"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-emerald-300 mb-2">
                        Duration (minutes)
                      </label>
                      <input
                        type="number"
                        value={formData.duration || ''}
                        onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                        className="w-full px-4 py-3 bg-black/30 border border-emerald-400/40 rounded-xl text-white focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition-all duration-300"
                        min="15"
                        step="15"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-emerald-300 mb-2">
                        Attendees
                      </label>
                      <input
                        type="number"
                        value={formData.attendees || ''}
                        onChange={(e) => setFormData({ ...formData, attendees: parseInt(e.target.value) })}
                        className="w-full px-4 py-3 bg-black/30 border border-emerald-400/40 rounded-xl text-white focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition-all duration-300"
                        min="1"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-emerald-300 mb-2">
                        Type
                      </label>
                      <select
                        value={formData.type || 'product'}
                        onChange={(e) => setFormData({ ...formData, type: e.target.value as Demo['type'] })}
                        className="w-full px-4 py-3 bg-black/30 border border-emerald-400/40 rounded-xl text-white focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition-all duration-300"
                      >
                        <option value="product">Product</option>
                        <option value="technical">Technical</option>
                        <option value="executive">Executive</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-emerald-300 mb-2">
                        Status
                      </label>
                      <select
                        value={formData.status || 'scheduled'}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value as Demo['status'] })}
                        className="w-full px-4 py-3 bg-black/30 border border-emerald-400/40 rounded-xl text-white focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition-all duration-300"
                      >
                        <option value="scheduled">Scheduled</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                        <option value="in-progress">In Progress</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-emerald-300 mb-2">
                      Notes
                    </label>
                    <textarea
                      value={formData.notes || ''}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      className="w-full px-4 py-3 bg-black/30 border border-emerald-400/40 rounded-xl text-white placeholder-gray-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition-all duration-300"
                      rows={3}
                      placeholder="Additional notes..."
                    />
                  </div>
                </div>

                <div className="relative z-10 flex justify-end space-x-3 pt-4">
                  <button
                    onClick={closeModal}
                    className="px-6 py-3 bg-red-600/20 border border-red-600/50 rounded-xl text-red-300 hover:bg-red-600/30 hover:border-red-500 transition-all duration-300"
                  >
                    Cancel
                  </button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleSave}
                    className="relative flex-1 flex items-center justify-center space-x-2 px-6 py-3 bg-black/40 border border-emerald-400/30 text-emerald-300 font-semibold shadow-lg hover:border-emerald-400/50 hover:shadow-emerald-500/20 transition-all duration-300 backdrop-blur-xl overflow-hidden"
                    style={{
                      clipPath: 'polygon(8px 0%, calc(100% - 8px) 0%, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0% calc(100% - 8px), 0% 8px)'
                    }}
                  >
                    {/* Subtle tech grid */}
                    <div 
                      className="absolute inset-0 opacity-10"
                      style={{
                        backgroundImage: `
                          linear-gradient(rgba(52, 211, 153, 0.3) 1px, transparent 1px),
                          linear-gradient(90deg, rgba(52, 211, 153, 0.3) 1px, transparent 1px)
                        `,
                        backgroundSize: '12px 12px'
                      }}
                    />
                    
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
                    
                    {/* Corner tech brackets */}
                    <div className="absolute top-2 left-2 w-2 h-2 border-l-2 border-t-2 border-emerald-400/60" />
                    <div className="absolute top-2 right-2 w-2 h-2 border-r-2 border-t-2 border-emerald-400/60" />
                    <div className="absolute bottom-2 left-2 w-2 h-2 border-l-2 border-b-2 border-emerald-400/60" />
                    <div className="absolute bottom-2 right-2 w-2 h-2 border-r-2 border-b-2 border-emerald-400/60" />
                    
                    <Save className="w-4 h-4 inline mr-2" />
                    <span className="relative z-10">{editingDemo ? 'Update' : 'Schedule'}</span>
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}

export default Demos;