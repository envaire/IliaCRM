import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Filter, Users, Clock, TrendingUp, Target, User, Phone, Mail, Building, Calendar as CalendarIcon, Edit, Trash2, X, Save, AlertTriangle, CheckCircle, XCircle, Eye, EyeOff, Globe } from 'lucide-react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { supabase, Lead, LeadStatusUpdate } from '../lib/supabase';
import NotificationSystem from '../components/notifications/NotificationSystem';
import { statusColors, priorityColors } from '../components/leads/leadConstants';
import CountdownTimer from '../components/leads/CountdownTimer';
import Calendar from '../components/ui/Calendar';

function Leads() {
  const { user } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [filteredLeads, setFilteredLeads] = useState<Lead[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [showAvailableOnly, setShowAvailableOnly] = useState(false);
  const [showMyLeadsOnly, setShowMyLeadsOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [formData, setFormData] = useState<Partial<Lead>>({});
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [statusUpdates, setStatusUpdates] = useState<LeadStatusUpdate[]>([]);
  const [newStatusUpdate, setNewStatusUpdate] = useState('');

  // Load leads from Supabase on component mount
  useEffect(() => {
    loadLeads();
  }, []);

  // Filter leads based on search and filters
  useEffect(() => {
    let filtered = leads;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(lead =>
        lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.company.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(lead => lead.status === statusFilter);
    }

    // Priority filter
    if (priorityFilter !== 'all') {
      filtered = filtered.filter(lead => lead.priority === priorityFilter);
    }

    // Available only filter
    if (showAvailableOnly) {
      filtered = filtered.filter(lead => lead.is_available);
    }

    // My leads only filter
    if (showMyLeadsOnly) {
      filtered = filtered.filter(lead => lead.assigned_to === user?.username && !lead.is_available);
    }

    setFilteredLeads(filtered);
  }, [leads, searchTerm, statusFilter, priorityFilter, showAvailableOnly, showMyLeadsOnly, user]);

  const loadLeads = async () => {
    try {
      // First, check for expired leads and make them available
      await checkAndReleaseExpiredLeads();
      
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setLeads(data || []);
    } catch (error) {
      console.error('Error loading leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkAndReleaseExpiredLeads = async () => {
    try {
      const { data: assignedLeads, error } = await supabase
        .from('leads')
        .select('*')
        .eq('is_available', false)
        .not('assigned_at', 'is', null);

      if (error) throw error;

      const now = new Date();
      const expiredLeads = assignedLeads?.filter(lead => {
        const assignedDate = new Date(lead.assigned_at);
        const daysSinceAssigned = (now.getTime() - assignedDate.getTime()) / (1000 * 60 * 60 * 24);
        return daysSinceAssigned >= 14;
      }) || [];

      // Release expired leads
      for (const lead of expiredLeads) {
        await supabase
          .from('leads')
          .update({
            is_available: true,
            assigned_to: '',
            assigned_at: null,
            last_activity: now.toISOString()
          })
          .eq('id', lead.id);
      }
    } catch (error) {
      console.error('Error checking expired leads:', error);
    }
  };

  const totalLeads = leads.length;
  const availableLeads = leads.filter(lead => lead.is_available).length;
  const myLeads = leads.filter(lead => lead.assigned_to === user?.username && !lead.is_available).length;
  const wonLeads = leads.filter(lead => lead.status === 'won').length;
  const conversionRate = totalLeads > 0 ? (wonLeads / totalLeads) * 100 : 0;

  const openModal = (lead?: Lead) => {
    if (lead) {
      setEditingLead(lead);
      setFormData(lead);
    } else {
      setEditingLead(null);
      setFormData({
        name: '',
        email: '',
        phone: '',
        company: '',
        website: '',
        status: 'reserve',
        source: '',
        last_contact: new Date().toISOString().split('T')[0],
        priority: 'medium',
        assigned_to: user?.username || '',
        assigned_at: new Date().toISOString(),
        is_available: false,
        next_call_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingLead(null);
    setFormData({});
  };

  const handleSave = async () => {
    try {
      if (editingLead) {
        // Update existing lead
        const { error } = await supabase
          .from('leads')
          .update({
            ...formData,
            last_activity: new Date().toISOString()
          })
          .eq('id', editingLead.id);

        if (error) throw error;
      } else {
        // Create new lead - automatically assign to creator
        const { error } = await supabase
          .from('leads')
          .insert([{
            ...formData,
            assigned_to: user?.username || '',
            assigned_at: new Date().toISOString(),
            is_available: false,
            user_id: user?.id || '',
            last_activity: new Date().toISOString()
          }]);

        if (error) throw error;
      }

      // Reload leads from database
      await loadLeads();
      closeModal();
    } catch (error) {
      console.error('Error saving lead:', error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from('leads')
        .delete()
        .eq('id', id);

      if (error) throw error;
      await loadLeads();
    } catch (error) {
      console.error('Error deleting lead:', error);
    }
  };

  const handleAssignLead = async (leadId: string) => {
    try {
      const { error } = await supabase
        .from('leads')
        .update({
          assigned_to: user?.username || '',
          assigned_at: new Date().toISOString(),
          is_available: false,
          last_activity: new Date().toISOString()
        })
        .eq('id', leadId);

      if (error) throw error;
      await loadLeads();
    } catch (error) {
      console.error('Error assigning lead:', error);
    }
  };

  const handleReleaseLead = async (leadId: string) => {
    try {
      const { error } = await supabase
        .from('leads')
        .update({
          is_available: true,
          assigned_to: '',
          assigned_at: null,
          last_activity: new Date().toISOString()
        })
        .eq('id', leadId);

      if (error) throw error;
      await loadLeads();
    } catch (error) {
      console.error('Error releasing lead:', error);
    }
  };

  const openStatusModal = async (lead: Lead) => {
    setSelectedLead(lead);
    setShowStatusModal(true);
    
    // Load status updates for this lead
    try {
      const { data, error } = await supabase
        .from('lead_status_updates')
        .select('*')
        .eq('lead_id', lead.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setStatusUpdates(data || []);
    } catch (error) {
      console.error('Error loading status updates:', error);
    }
  };

  const handleStatusUpdate = async () => {
    if (!selectedLead || !newStatusUpdate.trim()) return;

    try {
      const { error } = await supabase
        .from('lead_status_updates')
        .insert([{
          lead_id: selectedLead.id,
          user_id: user?.id || '',
          username: user?.username || '',
          update_text: newStatusUpdate.trim()
        }]);

      if (error) throw error;

      // Update lead's last activity
      await supabase
        .from('leads')
        .update({ last_activity: new Date().toISOString() })
        .eq('id', selectedLead.id);

      setNewStatusUpdate('');
      
      // Reload status updates
      const { data } = await supabase
        .from('lead_status_updates')
        .select('*')
        .eq('lead_id', selectedLead.id)
        .order('created_at', { ascending: false });

      setStatusUpdates(data || []);
      await loadLeads();
    } catch (error) {
      console.error('Error adding status update:', error);
    }
  };

  const getDaysUntilExpiration = (assignedAt: string | null) => {
    if (!assignedAt) return null;
    const assignedDate = new Date(assignedAt);
    const expirationDate = new Date(assignedDate.getTime() + 14 * 24 * 60 * 60 * 1000);
    const now = new Date();
    const daysLeft = Math.ceil((expirationDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return daysLeft;
  };

  if (loading) {
    return (
      <Layout title="Leads" subtitle="Prospect Management System">
        <div className="flex items-center justify-center h-64">
          <div className="text-white">Loading leads...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Leads" subtitle="Prospect Management System">
      <div className="space-y-6">
        {/* Notification System */}
        <div className="flex justify-end">
          <NotificationSystem />
        </div>

        {/* Lead Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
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

        {/* Search and Filters */}
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-4 flex-1">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search leads..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-gray-800 border-2 border-green-400 rounded-xl text-white placeholder-gray-400 focus:border-green-300 focus:ring-2 focus:ring-green-400/20 transition-all duration-300"
              />
            </div>

            {/* Filters */}
            <div className="flex gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-3 bg-gray-800 border-2 border-green-400 rounded-xl text-white focus:border-green-300 focus:ring-2 focus:ring-green-400/20 transition-all duration-300"
              >
                <option value="all">All Status</option>
                <option value="reserve">Reserve</option>
                <option value="qualified">Qualified</option>
                <option value="discovery-call">Discovery Call</option>
                <option value="negotiation">Negotiation</option>
                <option value="proposal">Proposal</option>
                <option value="won">Won</option>
                <option value="lost">Lost</option>
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="px-4 py-3 bg-gray-800 border-2 border-green-400 rounded-xl text-white focus:border-green-300 focus:ring-2 focus:ring-green-400/20 transition-all duration-300"
              >
                <option value="all">All Priority</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                setShowAvailableOnly(!showAvailableOnly);
                setShowMyLeadsOnly(false);
              }}
              className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                showAvailableOnly
                  ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30'
                  : 'bg-blue-500/20 border border-blue-400/30 text-blue-300 hover:bg-blue-500/30'
              }`}
            >
              Available ({availableLeads})
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                setShowMyLeadsOnly(!showMyLeadsOnly);
                setShowAvailableOnly(false);
              }}
              className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                showMyLeadsOnly
                  ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/30'
                  : 'bg-purple-500/20 border border-purple-400/30 text-purple-300 hover:bg-purple-500/30'
              }`}
            >
              My Leads ({myLeads})
            </motion.button>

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
              <span className="relative z-10">Add Lead</span>
            </motion.button>
          </div>
        </div>

        {/* Leads Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredLeads.map((lead, index) => {
            const daysLeft = getDaysUntilExpiration(lead.assigned_at);
            const isExpiringSoon = daysLeft !== null && daysLeft <= 2 && daysLeft > 0;
            const isExpired = daysLeft !== null && daysLeft <= 0;
            
            return (
              <motion.div
                key={lead.id}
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
                  {/* Lead Header */}
                  <div className="relative flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-white font-semibold text-lg group-hover:text-green-400 transition-colors duration-300">
                        {lead.name}
                      </h3>
                      <p className="text-gray-400">{lead.company}</p>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <div className={`inline-block px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r ${statusColors[lead.status]} text-white`}>
                        {lead.status.charAt(0).toUpperCase() + lead.status.slice(1).replace('-', ' ')}
                      </div>
                      
                      {/* Live Countdown Timer */}
                      <CountdownTimer assignedAt={lead.assigned_at} />
                      
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => openModal(lead)}
                        className="p-2 bg-blue-500/20 border border-blue-500/30 rounded-lg text-blue-300 hover:bg-blue-500/30 transition-all duration-300"
                      >
                        <Edit className="w-4 h-4" />
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleDelete(lead.id)}
                        className="p-2 bg-red-500/20 border border-red-500/30 rounded-lg text-red-300 hover:bg-red-500/30 transition-all duration-300"
                      >
                        <Trash2 className="w-4 h-4" />
                      </motion.button>
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    <div className="flex items-center text-gray-300">
                      <Mail className="w-4 h-4 mr-2 text-gray-500" />
                      <span className="truncate">{lead.email}</span>
                    </div>
                    
                    <div className="flex items-center text-gray-300">
                      <Phone className="w-4 h-4 mr-2 text-gray-500" />
                      <span>{lead.phone}</span>
                    </div>
                    
                    <div className="flex items-center text-gray-300">
                      <Globe className="w-4 h-4 mr-2 text-gray-500" />
                      <span className="truncate">{lead.website || 'No website'}</span>
                    </div>
                    
                    <div className="flex items-center text-gray-300">
                      <Building className="w-4 h-4 mr-2 text-gray-500" />
                      <span className="truncate">{lead.source}</span>
                    </div>
                  </div>
                  
                  {/* Priority */}
                  <div className="flex items-center text-gray-300">
                    <User className="w-4 h-4 mr-2 text-gray-500" />
                    <span className={`font-medium ${priorityColors[lead.priority]}`}>
                      {lead.priority.charAt(0).toUpperCase() + lead.priority.slice(1)} Priority
                    </span>
                  </div>

                  {/* Assignment Status */}
                  <div className="flex justify-between items-center pt-4 border-t border-gray-700">
                    <div>
                      <p className="text-gray-400 text-xs">
                        {lead.is_available ? 'Available' : `Assigned to ${lead.assigned_to}`}
                      </p>
                      <div className="flex items-center text-gray-300">
                        <CalendarIcon className="w-4 h-4 mr-2 text-gray-500" />
                        <span className="text-gray-500 text-xs">Last contact: {lead.last_contact}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {lead.is_available ? (
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleAssignLead(lead.id)}
                          className="px-4 py-2 bg-green-500/20 border border-green-400/30 rounded-lg text-green-300 hover:bg-green-500/30 transition-all duration-300 text-sm font-medium"
                        >
                          Assign to Me
                        </motion.button>
                      ) : lead.assigned_to === user?.username ? (
                        <>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => openStatusModal(lead)}
                            className="px-3 py-2 bg-blue-500/20 border border-blue-400/30 rounded-lg text-blue-300 hover:bg-blue-500/30 transition-all duration-300 text-sm"
                          >
                            <Eye className="w-4 h-4" />
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleReleaseLead(lead.id)}
                            className="px-4 py-2 bg-red-500/20 border border-red-400/30 rounded-lg text-red-300 hover:bg-red-500/30 transition-all duration-300 text-sm font-medium"
                          >
                            Release
                          </motion.button>
                        </>
                      ) : (
                        <div className="px-4 py-2 bg-gray-500/20 border border-gray-400/30 rounded-lg text-gray-400 text-sm">
                          Assigned
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Lead Form Modal */}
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
                className="relative backdrop-blur-xl bg-black/40 border-2 border-emerald-400/60 rounded-2xl p-6 w-full max-w-md shadow-2xl shadow-emerald-500/40 max-h-[90vh] overflow-y-auto"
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
                <div className="flex justify-between items-center mb-6">
                  <h2 className="relative z-10 text-xl font-bold text-emerald-300">
                    {editingLead ? 'Edit Lead' : 'Add New Lead'}
                  </h2>
                  <button
                    onClick={closeModal}
                    className="relative z-10 p-2 hover:bg-emerald-400/20 rounded-lg transition-colors duration-300"
                  >
                    <X className="w-5 h-5 text-emerald-400" />
                  </button>
                </div>

                <div className="relative z-10 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-emerald-300 mb-2">Name</label>
                    <input
                      type="text"
                      value={formData.name || ''}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-3 bg-black/30 border border-emerald-400/40 rounded-xl text-white placeholder-gray-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition-all duration-300"
                      placeholder="Enter lead name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-emerald-300 mb-2">Email</label>
                    <input
                      type="email"
                      value={formData.email || ''}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-3 bg-black/30 border border-emerald-400/40 rounded-xl text-white placeholder-gray-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition-all duration-300"
                      placeholder="Enter email address"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-emerald-300 mb-2">Phone</label>
                    <input
                      type="tel"
                      value={formData.phone || ''}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-3 bg-black/30 border border-emerald-400/40 rounded-xl text-white placeholder-gray-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition-all duration-300"
                      placeholder="Enter phone number"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-emerald-300 mb-2">Company</label>
                    <input
                      type="text"
                      value={formData.company || ''}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                      className="w-full px-4 py-3 bg-black/30 border border-emerald-400/40 rounded-xl text-white placeholder-gray-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition-all duration-300"
                      placeholder="Enter company name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-emerald-300 mb-2">Website</label>
                    <input
                      type="url"
                      value={formData.website || ''}
                      onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                      className="w-full px-4 py-3 bg-black/30 border border-emerald-400/40 rounded-xl text-white placeholder-gray-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition-all duration-300"
                      placeholder="Enter website URL"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-emerald-300 mb-2">Status</label>
                      <select
                        value={formData.status || 'reserve'}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value as Lead['status'] })}
                        className="w-full px-4 py-3 bg-black/30 border border-emerald-400/40 rounded-xl text-white focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition-all duration-300"
                      >
                        <option value="reserve">Reserve</option>
                        <option value="qualified">Qualified</option>
                        <option value="discovery-call">Discovery Call</option>
                        <option value="negotiation">Negotiation</option>
                        <option value="proposal">Proposal</option>
                        <option value="won">Won</option>
                        <option value="lost">Lost</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-emerald-300 mb-2">Priority</label>
                      <select
                        value={formData.priority || 'medium'}
                        onChange={(e) => setFormData({ ...formData, priority: e.target.value as Lead['priority'] })}
                        className="w-full px-4 py-3 bg-black/30 border border-emerald-400/40 rounded-xl text-white focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition-all duration-300"
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-emerald-300 mb-2">Source</label>
                    <input
                      type="text"
                      value={formData.source || ''}
                      onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                      className="w-full px-4 py-3 bg-black/30 border border-emerald-400/40 rounded-xl text-white placeholder-gray-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition-all duration-300"
                      placeholder="Enter lead source"
                    />
                  </div>

                  <div>
                    <Calendar
                      selectedDate={formData.next_call_date || ''}
                      onDateSelect={(date) => setFormData({ ...formData, next_call_date: date })}
                      label="Next Call Date"
                    />
                  </div>
                </div>

                <div className="relative z-10 flex space-x-3 mt-6">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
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
                    
                    <Save className="w-5 h-5" />
                    <span className="relative z-10">{editingLead ? 'Update' : 'Save'}</span>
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

        {/* Status Updates Modal */}
        <AnimatePresence>
          {showStatusModal && selectedLead && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
              onClick={() => setShowStatusModal(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 w-full max-w-2xl max-h-[80vh] overflow-hidden shadow-2xl"
              >
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-white">
                    Status Updates - {selectedLead.name}
                  </h3>
                  <button
                    onClick={() => setShowStatusModal(false)}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors duration-300"
                  >
                    <X className="w-5 h-5 text-gray-400" />
                  </button>
                </div>

                {/* Add Status Update */}
                <div className="mb-6">
                  <div className="flex space-x-3">
                    <input
                      type="text"
                      value={newStatusUpdate}
                      onChange={(e) => setNewStatusUpdate(e.target.value)}
                      placeholder="Add a status update..."
                      className="flex-1 px-4 py-3 bg-gray-800 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:border-green-400 focus:ring-2 focus:ring-green-400/20 transition-all duration-300"
                      onKeyPress={(e) => e.key === 'Enter' && handleStatusUpdate()}
                    />
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleStatusUpdate}
                      disabled={!newStatusUpdate.trim()}
                      className="px-6 py-3 bg-green-500 text-white rounded-xl font-semibold hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
                    >
                      Add
                    </motion.button>
                  </div>
                </div>

                {/* Status Updates List */}
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {statusUpdates.map((update, index) => (
                    <motion.div
                      key={update.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="bg-gray-800/50 border border-gray-700 rounded-xl p-4"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-green-400 font-semibold">{update.username}</span>
                        <span className="text-gray-400 text-sm">
                          {new Date(update.created_at).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-white">{update.update_text}</p>
                    </motion.div>
                  ))}
                  
                  {statusUpdates.length === 0 && (
                    <div className="text-center py-8">
                      <div className="text-gray-400 mb-2">No status updates yet</div>
                      <div className="text-gray-500 text-sm">Add the first update above</div>
                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}

export default Leads;