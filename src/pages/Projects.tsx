import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Calendar as CalendarIcon, Users, BarChart3, Clock, CheckCircle2, AlertTriangle, Edit, Trash2, X, Save } from 'lucide-react';
import Layout from '../components/Layout';
import { supabase, Project } from '../lib/supabase';
import Calendar from '../components/ui/Calendar';

const statusColors = {
  planning: 'from-yellow-400 to-orange-500',
  active: 'from-green-400 to-emerald-500',
  review: 'from-blue-400 to-cyan-500',
  completed: 'from-purple-400 to-pink-500',
  'on-hold': 'from-red-400 to-pink-500'
};

const priorityIcons = {
  low: { icon: Clock, color: 'text-gray-400' },
  medium: { icon: AlertTriangle, color: 'text-yellow-400' },
  high: { icon: AlertTriangle, color: 'text-orange-400' },
  critical: { icon: AlertTriangle, color: 'text-red-400' }
};

function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [formData, setFormData] = useState<Partial<Project>>({});

  // Load projects from Supabase on component mount
  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProjects(data || []);
    } catch (error) {
      console.error('Error loading projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProjects = projects.filter(project =>
    selectedStatus === 'all' || project.status === selectedStatus
  );

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return 'from-green-400 to-emerald-500';
    if (progress >= 50) return 'from-yellow-400 to-orange-500';
    return 'from-red-400 to-pink-500';
  };

  const openModal = (project?: Project) => {
    if (project) {
      setEditingProject(project);
      setFormData(project);
    } else {
      setEditingProject(null);
      setFormData({
        name: '',
        client: '',
        status: 'planning',
        progress: 0,
        start_date: new Date().toISOString().split('T')[0],
        end_date: null,
        team: [],
        priority: 'medium'
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingProject(null);
    setFormData({});
  };

  const handleSave = async () => {
    try {
      // Clean up form data - convert empty strings to null for date fields
      const cleanedData = {
        ...formData,
        end_date: formData.end_date === '' ? null : formData.end_date,
        start_date: formData.start_date === '' ? null : formData.start_date
      };

      if (editingProject) {
        // Update existing project
        const { error } = await supabase
          .from('projects')
          .update(cleanedData)
          .eq('id', editingProject.id);

        if (error) throw error;
      } else {
        // Create new project
        const { error } = await supabase
          .from('projects')
          .insert([cleanedData]);

        if (error) throw error;
      }

      // Reload projects from database
      await loadProjects();
      closeModal();
    } catch (error) {
      console.error('Error saving project:', error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', id);

      if (error) throw error;
      await loadProjects();
    } catch (error) {
      console.error('Error deleting project:', error);
    }
  };

  const handleTeamChange = (teamString: string) => {
    const team = teamString.split(',').map(member => member.trim()).filter(member => member);
    setFormData({ ...formData, team });
  };

  if (loading) {
    return (
      <Layout title="Projects" subtitle="Active Workstream Management">
        <div className="flex items-center justify-center h-64">
          <div className="text-white">Loading projects...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Projects" subtitle="Active Workstream Management">
      <div className="space-y-6">
        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: 'Active Projects', value: projects.filter(p => p.status === 'active').length.toString(), color: 'from-green-400 to-emerald-500', icon: BarChart3 },
            { label: 'Avg Progress', value: projects.length > 0 ? `${Math.round(projects.reduce((sum, p) => sum + p.progress, 0) / projects.length)}%` : '0%', color: 'from-yellow-400 to-orange-500', icon: CheckCircle2 }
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
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-4 py-3 bg-gray-800 border-2 border-green-400 rounded-xl text-white focus:border-green-300 focus:ring-2 focus:ring-green-400/20 transition-all duration-300 hover:border-green-300"
          >
            <option value="all">All Projects</option>
            <option value="planning">Planning</option>
            <option value="active">Active</option>
            <option value="review">In Review</option>
            <option value="completed">Completed</option>
            <option value="on-hold">On Hold</option>
          </select>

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
            <span className="relative z-10">New Project</span>
          </motion.button>
        </div>

        {/* Projects List */}
        <div className="space-y-4">
          {filteredProjects.map((project, index) => {
            const PriorityIcon = priorityIcons[project.priority].icon;
            
            return (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -2 }}
                className="group backdrop-blur-xl bg-black/40 border border-emerald-400/30 rounded-2xl p-6 hover:border-emerald-400/50 hover:shadow-emerald-500/20 transition-all duration-300 overflow-hidden"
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
                  {/* Header */}
                  <div className="relative flex flex-col lg:flex-row lg:items-center justify-between space-y-2 lg:space-y-0">
                    <div className="flex items-center space-x-4">
                      <div>
                        <h3 className="text-white font-semibold text-lg group-hover:text-green-400 transition-colors duration-300">
                          {project.name}
                        </h3>
                        <p className="text-gray-400">{project.client}</p>
                      </div>
                      
                      <PriorityIcon className={`w-5 h-5 ${priorityIcons[project.priority].color}`} />
                    </div>

                    <div className="flex items-center space-x-2">
                      <div className={`inline-block px-4 py-2 rounded-full text-sm font-medium bg-gradient-to-r ${statusColors[project.status]} text-white`}>
                        {project.status.charAt(0).toUpperCase() + project.status.slice(1)}
                      </div>
                      
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => openModal(project)}
                        className="p-2 bg-blue-500/20 border border-blue-500/30 rounded-lg text-blue-300 hover:bg-blue-500/30 transition-all duration-300"
                      >
                        <Edit className="w-4 h-4" />
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleDelete(project.id)}
                        className="p-2 bg-red-500/20 border border-red-500/30 rounded-lg text-red-300 hover:bg-red-500/30 transition-all duration-300"
                      >
                        <Trash2 className="w-4 h-4" />
                      </motion.button>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-gray-300 text-sm">Progress</span>
                      <span className="text-white font-semibold">{project.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${project.progress}%` }}
                        transition={{ delay: 0.5 + index * 0.1, duration: 1 }}
                        className={`h-full bg-gradient-to-r ${getProgressColor(project.progress)} rounded-full shadow-lg`}
                      />
                    </div>
                  </div>

                  {/* Project Details */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                    <div className="flex items-center text-gray-300">
                      <CalendarIcon className="w-4 h-4 mr-2 text-gray-500" />
                      <div>
                        <p className="text-gray-400">Start: {project.start_date}</p>
                        <p className="text-gray-400">End: {project.end_date}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center text-gray-300">
                      <Users className="w-4 h-4 mr-2 text-gray-500" />
                      <div>
                        <p className="text-gray-400">Team Size</p>
                        <p className="text-blue-400 font-semibold">{project.team.length} members</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-end">
                      <div className="flex -space-x-2">
                        {project.team.slice(0, 3).map((member, i) => (
                          <div
                            key={i}
                            className="w-8 h-8 bg-gradient-to-r from-gray-600 to-gray-700 rounded-full border-2 border-gray-800 flex items-center justify-center text-xs text-white"
                          >
                            {member.charAt(0)}
                          </div>
                        ))}
                        {project.team.length > 3 && (
                          <div className="w-8 h-8 bg-gray-700 rounded-full border-2 border-gray-800 flex items-center justify-center text-xs text-gray-300">
                            +{project.team.length - 3}
                          </div>
                        )}
                      </div>
                    </div>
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
                    {editingProject ? 'Edit Project' : 'Create New Project'}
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
                    <label className="block text-sm font-medium text-emerald-300 mb-2">Project Name</label>
                    <input
                      type="text"
                      value={formData.name || ''}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-3 bg-black/30 border border-emerald-400/40 rounded-xl text-white placeholder-gray-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition-all duration-300"
                      placeholder="Enter project name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-emerald-300 mb-2">Client</label>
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
                        selectedDate={formData.start_date || ''}
                        onDateSelect={(date) => setFormData({ ...formData, start_date: date })}
                        label="Start Date"
                      />
                    </div>

                    <div>
                      <Calendar
                        selectedDate={formData.end_date || ''}
                        onDateSelect={(date) => setFormData({ ...formData, end_date: date })}
                        label="End Date"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-emerald-300 mb-2">Status</label>
                      <select
                        value={formData.status || 'planning'}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value as Project['status'] })}
                        className="w-full px-4 py-3 bg-black/30 border border-emerald-400/40 rounded-xl text-white focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition-all duration-300"
                      >
                        <option value="planning">Planning</option>
                        <option value="active">Active</option>
                        <option value="review">In Review</option>
                        <option value="completed">Completed</option>
                        <option value="on-hold">On Hold</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-emerald-300 mb-2">Priority</label>
                      <select
                        value={formData.priority || 'medium'}
                        onChange={(e) => setFormData({ ...formData, priority: e.target.value as Project['priority'] })}
                        className="w-full px-4 py-3 bg-black/30 border border-emerald-400/40 rounded-xl text-white focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition-all duration-300"
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="critical">Critical</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-emerald-300 mb-2">Progress (%)</label>
                    <input
                      type="number"
                      value={formData.progress || 0}
                      onChange={(e) => setFormData({ ...formData, progress: Math.min(100, Math.max(0, parseInt(e.target.value) || 0)) })}
                      className="w-full px-4 py-3 bg-black/30 border border-emerald-400/40 rounded-xl text-white focus:border-emerald-400 transition-all duration-300"
                      min="0"
                      max="100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-emerald-300 mb-2">Team Members (comma separated)</label>
                    <input
                      type="text"
                      value={formData.team?.join(', ') || ''}
                      onChange={(e) => handleTeamChange(e.target.value)}
                      className="w-full px-4 py-3 bg-black/30 border border-emerald-400/40 rounded-xl text-white placeholder-gray-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition-all duration-300"
                      placeholder="Enter team member names"
                    />
                  </div>
                </div>

                <div className="relative z-10 flex space-x-4 mt-6">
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
                    
                    <Save className="w-5 h-5" />
                    <span className="relative z-10">{editingProject ? 'Update' : 'Create'}</span>
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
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

export default Projects;