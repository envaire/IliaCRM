import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, TrendingUp, DollarSign, Calendar as CalendarIcon, User, Target, Zap, Edit, Trash2, X, Save } from 'lucide-react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { supabase, Deal } from '../lib/supabase';
import Calendar from '../components/ui/Calendar';

function Deals() {
  const { user } = useAuth();
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingDeal, setEditingDeal] = useState<Deal | null>(null);
  const [formData, setFormData] = useState<Partial<Deal>>({});

  // Load deals from Supabase on component mount
  useEffect(() => {
    loadDeals();
  }, []);

  const loadDeals = async () => {
    try {
      const { data, error } = await supabase
        .from('deals')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDeals(data || []);
    } catch (error) {
      console.error('Error loading deals:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalMonthlyRevenue = deals.reduce((sum, deal) => sum + deal.monthly_revenue, 0);
  const totalOneTimeRevenue = deals.reduce((sum, deal) => sum + deal.one_time_payment, 0);
  const totalRevenue = totalMonthlyRevenue * 12 + totalOneTimeRevenue; // Annualized monthly + one-time

  const avgMonthlyRevenue = deals.length > 0 ? totalMonthlyRevenue / deals.length : 0;

  const openModal = (deal?: Deal) => {
    if (deal) {
      setEditingDeal(deal);
      setFormData(deal);
    } else {
      setEditingDeal(null);
      setFormData({
        title: '',
        client: '',
        monthly_revenue: 0,
        one_time_payment: 0,
        close_date: new Date().toISOString().split('T')[0],
        owner: user?.username || 'Unknown User',
        last_activity: new Date().toISOString().split('T')[0]
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingDeal(null);
    setFormData({});
  };

  const handleSave = async () => {
    try {
      if (editingDeal) {
        // Update existing deal
        const { error } = await supabase
          .from('deals')
          .update(formData)
          .eq('id', editingDeal.id);

        if (error) throw error;
      } else {
        // Create new deal
        const { error } = await supabase
          .from('deals')
          .insert([formData]);

        if (error) throw error;
      }

      // Reload deals from database
      await loadDeals();
      closeModal();
    } catch (error) {
      console.error('Error saving deal:', error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from('deals')
        .delete()
        .eq('id', id);

      if (error) throw error;
      await loadDeals();
    } catch (error) {
      console.error('Error deleting deal:', error);
    }
  };

  if (loading) {
    return (
      <Layout title="Deals" subtitle="Closed Client Revenue Management">
        <div className="flex items-center justify-center h-64">
          <div className="text-white">Loading deals...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Deals" subtitle="Closed Client Revenue Management">
      <div className="space-y-6">
        {/* Revenue Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { 
              label: 'Total Revenue', 
              value: `$${(totalRevenue / 1000).toFixed(0)}K`, 
              color: 'from-green-400 to-emerald-500', 
              icon: TrendingUp 
            },
            { 
              label: 'Monthly Revenue', 
              value: `$${(totalMonthlyRevenue / 1000).toFixed(0)}K`, 
              color: 'from-blue-400 to-cyan-500', 
              icon: Target 
            },
            { 
              label: 'One-Time Revenue', 
              value: `$${(totalOneTimeRevenue / 1000).toFixed(0)}K`, 
              color: 'from-purple-400 to-pink-500', 
              icon: Zap 
            },
            { 
              label: 'Avg Monthly/Client', 
              value: `$${(avgMonthlyRevenue / 1000).toFixed(1)}K`, 
              color: 'from-yellow-400 to-orange-500', 
              icon: DollarSign 
            }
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
          <div className="text-white">
            <h3 className="text-lg font-semibold">Closed Clients ({deals.length})</h3>
            <p className="text-gray-400 text-sm">Revenue from completed deals</p>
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
            <span className="relative z-10">Add Client</span>
          </motion.button>
        </div>

        {/* Clients Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {deals.map((deal, index) => (
            <motion.div
              key={deal.id}
              initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              className="group backdrop-blur-xl bg-black/40 border border-emerald-400/30 rounded-2xl p-6 shadow-xl hover:shadow-2xl hover:border-emerald-400/50 hover:shadow-emerald-500/20 transition-all duration-300 overflow-hidden"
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
              <div className="absolute top-2 left-2 w-2 h-2 border-l-2 border-t-2 border-emerald-400/60" />
              <div className="absolute top-2 right-2 w-2 h-2 border-r-2 border-t-2 border-emerald-400/60" />
              <div className="absolute bottom-2 left-2 w-2 h-2 border-l-2 border-b-2 border-emerald-400/60" />
              <div className="absolute bottom-2 right-2 w-2 h-2 border-r-2 border-b-2 border-emerald-400/60" />
              
              <div className="space-y-4">
                {/* Client Header */}
                <div className="relative flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-white font-semibold text-lg group-hover:text-green-400 transition-colors duration-300">
                      {deal.title}
                    </h3>
                    <p className="text-gray-400">{deal.client}</p>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <div className="px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-green-400 to-emerald-500 text-white">
                      Closed
                    </div>
                    
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => openModal(deal)}
                      className="p-2 bg-blue-500/20 border border-blue-500/30 rounded-lg text-blue-300 hover:bg-blue-500/30 transition-all duration-300"
                    >
                      <Edit className="w-4 h-4" />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleDelete(deal.id)}
                      className="p-2 bg-red-500/20 border border-red-500/30 rounded-lg text-red-300 hover:bg-red-500/30 transition-all duration-300"
                    >
                      <Trash2 className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>

                {/* Revenue Breakdown */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Monthly Revenue</p>
                    <p className="text-green-400 text-2xl font-bold">
                      ${deal.monthly_revenue.toLocaleString()}
                    </p>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-gray-400 text-sm">One-Time Payment</p>
                    <p className="text-blue-400 text-xl font-bold">
                      ${deal.one_time_payment.toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Revenue Visualization */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-300 text-sm">Annual Value</span>
                    <span className="text-white font-semibold">
                      ${((deal.monthly_revenue * 12) + deal.one_time_payment).toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: '100%' }}
                      transition={{ delay: 0.5 + index * 0.1, duration: 1 }}
                      className="h-full bg-gradient-to-r from-green-400 to-emerald-500 rounded-full"
                    />
                  </div>
                </div>

                {/* Client Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center text-gray-300">
                    <CalendarIcon className="w-4 h-4 mr-2 text-gray-500" />
                    <div>
                      <p className="text-gray-400">Closed Date</p>
                      <p className="text-white">{deal.close_date}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center text-gray-300">
                    <User className="w-4 h-4 mr-2 text-gray-500" />
                    <div>
                      <p className="text-gray-400">Closed By</p>
                      <p className="text-blue-400">{deal.owner}</p>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex justify-between items-center pt-4 border-t border-gray-700">
                  <div>
                    <p className="text-gray-400 text-xs">Last activity: {deal.last_activity}</p>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-gray-400 text-xs">Total Value</p>
                    <p className="text-green-400 font-bold">
                      ${((deal.monthly_revenue * 12) + deal.one_time_payment).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Modal */}
        <AnimatePresence>
          {showModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
              onClick={closeModal}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="relative backdrop-blur-xl bg-black/40 border-2 border-yellow-400/60 rounded-2xl p-6 w-full max-w-md shadow-2xl shadow-yellow-500/40 max-h-[90vh] overflow-y-auto"
              >
                {/* Tech grid background */}
                <div 
                  className="absolute inset-0 opacity-10 rounded-2xl"
                  style={{
                    backgroundImage: `
                      linear-gradient(rgba(234, 179, 8, 0.3) 1px, transparent 1px),
                      linear-gradient(90deg, rgba(234, 179, 8, 0.3) 1px, transparent 1px)
                    `,
                    backgroundSize: '12px 12px'
                  }}
                />
                
                {/* Holographic inner glow */}
                <div className="absolute inset-0 bg-gradient-to-b from-yellow-400/20 via-orange-400/10 to-transparent rounded-2xl" />
                
                {/* Corner tech brackets */}
                <div className="absolute top-2 left-2 w-4 h-4 border-l-2 border-t-2 border-yellow-400/60" />
                <div className="absolute top-2 right-2 w-4 h-4 border-r-2 border-t-2 border-yellow-400/60" />
                <div className="absolute bottom-2 left-2 w-4 h-4 border-l-2 border-b-2 border-yellow-400/60" />
                <div className="absolute bottom-2 right-2 w-4 h-4 border-r-2 border-b-2 border-yellow-400/60" />
                
                {/* Rotating scanner */}
                <div className="flex justify-between items-center mb-6">
                  <h2 className="relative z-10 text-xl font-bold text-yellow-300">
                    {editingDeal ? 'Edit Client' : 'Add New Client'}
                  </h2>
                  <button
                    onClick={closeModal}
                    className="relative z-10 p-2 hover:bg-yellow-400/20 rounded-lg transition-colors duration-300"
                  >
                    <X className="w-5 h-5 text-yellow-400" />
                  </button>
                </div>

                <div className="relative z-10 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-yellow-300 mb-2">Service/Product Title</label>
                    <input
                      type="text"
                      value={formData.title || ''}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full px-4 py-3 bg-black/30 border border-yellow-400/40 rounded-xl text-white placeholder-gray-400 focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/20 transition-all duration-300"
                      placeholder="Enter service or product title"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-yellow-300 mb-2">Client</label>
                    <input
                      type="text"
                      value={formData.client || ''}
                      onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                      className="w-full px-4 py-3 bg-black/30 border border-yellow-400/40 rounded-xl text-white placeholder-gray-400 focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/20 transition-all duration-300"
                      placeholder="Enter client name"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-yellow-300 mb-2">Monthly Revenue</label>
                      <input
                        type="number"
                        value={formData.monthly_revenue || 0}
                        onChange={(e) => setFormData({ ...formData, monthly_revenue: parseInt(e.target.value) || 0 })}
                        className="w-full px-4 py-3 bg-black/30 border border-yellow-400/40 rounded-xl text-white focus:border-yellow-400 transition-all duration-300"
                        placeholder="Monthly amount"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-yellow-300 mb-2">One-Time Payment</label>
                      <input
                        type="number"
                        value={formData.one_time_payment || 0}
                        onChange={(e) => setFormData({ ...formData, one_time_payment: parseInt(e.target.value) || 0 })}
                        className="w-full px-4 py-3 bg-black/30 border border-yellow-400/40 rounded-xl text-white focus:border-yellow-400 transition-all duration-300"
                        placeholder="One-time amount"
                      />
                    </div>
                  </div>

                  <div>
                    <Calendar
                      selectedDate={formData.close_date || ''}
                      onDateSelect={(date) => setFormData({ ...formData, close_date: date })}
                      label="Closed Date"
                    />
                  </div>
                </div>

                <div className="relative z-10 flex space-x-3 mt-6">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleSave}
                    className="relative flex-1 flex items-center justify-center space-x-2 px-6 py-3 bg-black/40 border border-yellow-400/30 text-yellow-300 font-semibold shadow-lg hover:border-yellow-400/50 hover:shadow-yellow-500/20 transition-all duration-300 backdrop-blur-xl overflow-hidden"
                    style={{
                      clipPath: 'polygon(8px 0%, calc(100% - 8px) 0%, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0% calc(100% - 8px), 0% 8px)'
                    }}
                  >
                    {/* Subtle tech grid */}
                    <div 
                      className="absolute inset-0 opacity-10"
                      style={{
                        backgroundImage: `
                          linear-gradient(rgba(234, 179, 8, 0.3) 1px, transparent 1px),
                          linear-gradient(90deg, rgba(234, 179, 8, 0.3) 1px, transparent 1px)
                        `,
                        backgroundSize: '12px 12px'
                      }}
                    />
                    
                    {/* Rotating scanner */}
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-yellow-400/40 to-transparent"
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
                    <div className="absolute top-2 left-2 w-2 h-2 border-l-2 border-t-2 border-yellow-400/60" />
                    <div className="absolute top-2 right-2 w-2 h-2 border-r-2 border-t-2 border-yellow-400/60" />
                    <div className="absolute bottom-2 left-2 w-2 h-2 border-l-2 border-b-2 border-yellow-400/60" />
                    <div className="absolute bottom-2 right-2 w-2 h-2 border-r-2 border-b-2 border-yellow-400/60" />
                    
                    <Save className="w-5 h-5" />
                    <span className="relative z-10">{editingDeal ? 'Update' : 'Save'}</span>
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={closeModal}
                    className="px-6 py-3 bg-red-600/20 border border-red-600/50 rounded-xl text-red-300 hover:bg-red-600/30 hover:border-red-500 transition-all duration-300"
                  >
                    Cancel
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

export default Deals;