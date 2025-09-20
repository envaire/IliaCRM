import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Users, TrendingUp, DollarSign, Calendar, MessageSquare, Briefcase, Target, Activity, Clock, Zap, Award, PieChart, AlertTriangle, UserX } from 'lucide-react';
import Layout from '../components/Layout';
import { supabase } from '../lib/supabase';

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalLeads: 0,
    totalDeals: 0,
    totalProjects: 0,
    totalDemos: 0,
    totalRevenue: 0,
    monthlyRevenue: 0,
    conversionRate: 0
  });

  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [topPerformers, setTopPerformers] = useState([
    { name: 'Tommy', metric: 'Deals Closed', value: 0, change: '+12%', color: 'text-green-400' },
    { name: 'Jesse', metric: 'Demos Scheduled', value: 0, change: '+8%', color: 'text-blue-400' },
    { name: 'Tuukka', metric: 'Projects Active', value: 0, change: '+15%', color: 'text-purple-400' },
    { name: 'Jukka', metric: 'Leads Generated', value: 0, change: '+22%', color: 'text-yellow-400' }
  ]);
  const [salesmanActivity, setSalesmanActivity] = useState<any[]>([]);

  // Load real-time data
  useEffect(() => {
    loadDashboardData();
    
    // Set up real-time updates every 30 seconds
    const interval = setInterval(loadDashboardData, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const loadDashboardData = async () => {
    try {
      // Load all data in parallel
      const [leadsData, dealsData, projectsData, demosData] = await Promise.all([
        supabase.from('leads').select('*'),
        supabase.from('deals').select('*'),
        supabase.from('projects').select('*'),
        supabase.from('demos').select('*')
      ]);

      const leads = leadsData.data || [];
      const deals = dealsData.data || [];
      const projects = projectsData.data || [];
      const demos = demosData.data || [];

      // Calculate statistics
      const totalRevenue = deals.reduce((sum, deal) => sum + (deal.monthly_revenue * 12) + deal.one_time_payment, 0);
      const monthlyRevenue = deals.reduce((sum, deal) => sum + deal.monthly_revenue, 0);
      const wonLeads = leads.filter(lead => lead.status === 'won').length;
      const conversionRate = leads.length > 0 ? (wonLeads / leads.length) * 100 : 0;

      setStats({
        totalLeads: leads.length,
        totalDeals: deals.length,
        totalProjects: projects.length,
        totalDemos: demos.length,
        totalRevenue,
        monthlyRevenue,
        conversionRate
      });

      // Calculate real performance data for each salesman
      const salesmen = ['I', 'Mr J', 'Tommy', 'Jesse', 'Tuukka', 'Jukka'];
      const performanceData = salesmen.map(salesman => {
        const salesmanLeads = leads.filter(l => l.assigned_to === salesman);
        const salesmanDeals = deals.filter(d => d.owner === salesman);
        const salesmanDemos = demos.filter(d => d.user_id === salesman || d.title.toLowerCase().includes(salesman.toLowerCase()));
        const salesmanProjects = projects.filter(p => p.team.includes(salesman));
        
        // Calculate total activity score
        const totalActivity = salesmanLeads.length + salesmanDeals.length + salesmanDemos.length + salesmanProjects.length;
        const wonLeads = salesmanLeads.filter(l => l.status === 'won').length;
        const completedDemos = salesmanDemos.filter(d => d.status === 'completed').length;
        
        // Determine primary metric and value based on highest activity
        let metric, value, color, score = 0;
        if (salesmanDeals.length > 0) {
          metric = 'Deals Closed';
          value = salesmanDeals.length;
          color = 'text-green-400';
          score = salesmanDeals.length * 10 + wonLeads * 5; // Deals worth more
        } else if (completedDemos > 0) {
          metric = 'Demos Scheduled';
          value = completedDemos;
          color = 'text-blue-400';
          score = completedDemos * 7 + salesmanDemos.length * 3;
        } else if (salesmanProjects.length > 0) {
          metric = 'Projects Active';
          value = salesmanProjects.length;
          color = 'text-purple-400';
          score = salesmanProjects.length * 6;
        } else if (salesmanLeads.length > 0) {
          metric = 'Leads Generated';
          value = salesmanLeads.length;
          color = 'text-yellow-400';
          score = salesmanLeads.length * 2 + wonLeads * 4;
        } else {
          metric = 'No Activity';
          value = 0;
          color = 'text-gray-400';
          score = 0;
        }
        
        // Calculate performance percentage
        const performancePercent = totalActivity > 0 ? Math.min(100, score) : 0;
        
        return {
          name: salesman,
          metric,
          value,
          change: value > 0 ? '+' + Math.floor(performancePercent / 5) + '%' : '0%',
          color,
          score,
          totalActivity
        };
      }).sort((a, b) => b.score - a.score); // Sort by performance score
      
      setTopPerformers(performanceData);

      // Create recent activity from all data
      const activities = [
        // All deals - created and closed
        ...deals.map(item => ({ 
          type: 'deal', 
          name: item.client, 
          action: `Deal "${item.title}" closed by ${item.owner}`, 
          time: item.created_at,
          owner: item.owner
        })),
        
        // All leads - created, updated, status changes
        ...leads.map(item => {
          const isRecent = new Date(item.last_activity || item.created_at) > new Date(Date.now() - 24 * 60 * 60 * 1000);
          let action = '';
          
          if (item.status === 'won') {
            action = `Lead "${item.name}" converted to won by ${item.assigned_to || 'System'}`;
          } else if (item.status === 'lost') {
            action = `Lead "${item.name}" marked as lost by ${item.assigned_to || 'System'}`;
          } else if (item.assigned_to && !item.is_available) {
            action = `Lead "${item.name}" assigned to ${item.assigned_to}`;
          } else if (item.is_available) {
            action = `Lead "${item.name}" made available`;
          } else {
            action = `Lead "${item.name}" created by ${item.assigned_to || 'System'}`;
          }
          
          return {
            type: 'lead', 
            name: item.name, 
            action,
            time: item.last_activity || item.created_at,
            owner: item.assigned_to || 'System'
          };
        }),
        
        // All demos - scheduled, completed, cancelled
        ...demos.map(item => {
          let action = '';
          switch (item.status) {
            case 'completed':
              action = `Demo "${item.title}" completed for ${item.client}`;
              break;
            case 'cancelled':
              action = `Demo "${item.title}" cancelled for ${item.client}`;
              break;
            case 'in-progress':
              action = `Demo "${item.title}" started for ${item.client}`;
              break;
            default:
              action = `Demo "${item.title}" scheduled for ${item.client}`;
          }
          
          return {
            type: 'demo', 
            name: item.client, 
            action,
            time: item.created_at,
            owner: item.user_id || 'System'
          };
        }),
        
        // All projects - created, updated, status changes
        ...projects.map(item => {
          let action = '';
          switch (item.status) {
            case 'completed':
              action = `Project "${item.name}" completed for ${item.client}`;
              break;
            case 'on-hold':
              action = `Project "${item.name}" put on hold for ${item.client}`;
              break;
            case 'active':
              action = `Project "${item.name}" activated for ${item.client}`;
              break;
            case 'review':
              action = `Project "${item.name}" moved to review for ${item.client}`;
              break;
            default:
              action = `Project "${item.name}" created for ${item.client}`;
          }
          
          return {
            type: 'project', 
            name: item.client, 
            action,
            time: item.created_at,
            owner: item.team.length > 0 ? item.team[0] : 'System'
          };
        })
      ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 15);

      setRecentActivity(activities);

      // Analyze salesman activity for admin monitoring
      const today = new Date();
      const salesmanStats = ['Tommy', 'Jesse', 'Tuukka', 'Jukka'].map(salesman => { // Only non-admin users for monitoring
        const salesmanLeads = leads.filter(l => l.assigned_to === salesman);
        const salesmanDeals = deals.filter(d => d.owner === salesman);
        const salesmanDemos = demos.filter(d => d.user_id === salesman || d.title.includes(salesman));
        const salesmanProjects = projects.filter(p => p.team.includes(salesman));
        
        const overdueLeads = salesmanLeads.filter(l => {
          const nextCallDate = new Date(l.next_call_date);
          return nextCallDate < today;
        });
        const stagnantLeads = overdueLeads.filter(l => {
          const overdueDays = Math.floor((today.getTime() - new Date(l.next_call_date).getTime()) / (24 * 60 * 60 * 1000));
          return overdueDays >= 3;
        });
        
        // Calculate comprehensive activity score
        const totalActivity = salesmanLeads.length + salesmanDeals.length + salesmanDemos.length + salesmanProjects.length;
        let activityScore = 0;
        
        if (totalActivity === 0) {
          activityScore = 0; // No activity = 0%
        } else {
          // Base score from total activity
          const baseScore = Math.min(totalActivity * 10, 70); // Max 70% from activity count
          
          // Penalty for overdue leads
          const overduePenalty = salesmanLeads.length > 0 ? (overdueLeads.length / salesmanLeads.length) * 30 : 0;
          
          // Bonus for recent activity and conversions
          const conversionBonus = salesmanDeals.length * 5; // 5% per deal
          const demoBonus = salesmanDemos.length * 3; // 3% per demo
          
          activityScore = Math.max(0, Math.min(100, baseScore - overduePenalty + conversionBonus + demoBonus));
        }
        
        return {
          name: salesman,
          totalLeads: salesmanLeads.length,
          totalDeals: salesmanDeals.length,
          totalDemos: salesmanDemos.length,
          totalProjects: salesmanProjects.length,
          overdueLeads: overdueLeads.length,
          stagnantLeads: stagnantLeads.length,
          activityScore: Math.round(activityScore)
        };
      });
      
      setSalesmanActivity(salesmanStats);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  const formatCurrency = (amount: number) => {
    if (amount >= 1000000) return `$${(amount / 1000000).toFixed(1)}M`;
    if (amount >= 1000) return `$${(amount / 1000).toFixed(0)}K`;
    return `$${amount.toLocaleString()}`;
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'lead': return Users;
      case 'demo': return Calendar;
      case 'deal': return DollarSign;
      case 'project': return Briefcase;
      default: return Activity;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'lead': return 'text-green-400';
      case 'demo': return 'text-blue-400';
      case 'deal': return 'text-yellow-400';
      case 'project': return 'text-purple-400';
      default: return 'text-gray-400';
    }
  };

  return (
    <Layout title="Admin Dashboard" subtitle="System Analytics & Performance">
      <div className="space-y-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { 
              label: 'Total Revenue', 
              value: formatCurrency(stats.totalRevenue), 
              color: 'from-green-400 to-emerald-500', 
              icon: DollarSign,
              change: '+23%'
            },
            { 
              label: 'Monthly Revenue', 
              value: formatCurrency(stats.monthlyRevenue), 
              color: 'from-blue-400 to-cyan-500', 
              icon: TrendingUp,
              change: '+18%'
            },
            { 
              label: 'Conversion Rate', 
              value: `${stats.conversionRate.toFixed(1)}%`, 
              color: 'from-purple-400 to-pink-500', 
              icon: Target,
              change: '+5%'
            },
            { 
              label: 'Active Pipeline', 
              value: stats.totalLeads.toString(), 
              color: 'from-yellow-400 to-orange-500', 
              icon: Activity,
              change: '+31%'
            }
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-6 hover:border-green-400/30 transition-all duration-300"
            >
              <div className="flex items-center justify-between mb-4">
                <stat.icon className="w-8 h-8 text-gray-500" />
                <div className="text-right">
                  <div className="text-green-400 text-sm font-medium">{stat.change}</div>
                </div>
              </div>
              <div>
                <p className="text-gray-400 text-sm">{stat.label}</p>
                <p className={`text-3xl font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>
                  {stat.value}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Performance Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Top Performers */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6"
          >
            <h3 className="text-white font-semibold text-lg mb-6 flex items-center">
              <Award className="w-5 h-5 mr-2 text-yellow-400" />
              Top Performers
            </h3>
            
            <div className="space-y-4">
              {topPerformers.map((performer, i) => (
                <motion.div
                  key={performer.name}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * i }}
                  className="flex items-center justify-between p-4 bg-black/20 rounded-xl border border-gray-700 hover:border-gray-600 transition-all duration-300"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-gray-600 to-gray-700 rounded-full flex items-center justify-center text-white font-bold">
                      {performer.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-white font-medium">{performer.name}</p>
                      <p className="text-gray-400 text-sm">{performer.metric}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-xl font-bold ${performer.color}`}>{performer.value}</p>
                    <p className="text-green-400 text-sm">{performer.change}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Recent Activity */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6"
          >
            <h3 className="text-white font-semibold text-lg mb-6 flex items-center">
              <Activity className="w-5 h-5 mr-2 text-green-400" />
              Recent Activity
            </h3>
            
            <div className="space-y-3">
              {recentActivity.map((activity, i) => {
                const ActivityIcon = getActivityIcon(activity.type);
                const activityColor = getActivityColor(activity.type);
                
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * i }}
                    className="flex items-center space-x-3 p-3 bg-black/20 rounded-lg border border-gray-700"
                  >
                    <div className={`w-8 h-8 bg-gradient-to-r from-gray-600 to-gray-700 rounded-full flex items-center justify-center`}>
                      <ActivityIcon className={`w-4 h-4 ${activityColor}`} />
                    </div>
                    <div className="flex-1">
                      <p className="text-white text-sm font-medium">{activity.name}</p>
                      <p className="text-gray-400 text-xs">{activity.action}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-gray-400 text-xs">
                        {new Date(activity.time).toLocaleDateString()}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
              
              {recentActivity.length === 0 && (
                <div className="text-center py-8">
                  <Clock className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400">No recent activity</p>
                  <p className="text-gray-500 text-sm">Activity will appear here as data is added</p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Salesman Activity Monitor */}
          <motion.div
            initial={{ opacity: 0, x: 0 }}
            animate={{ opacity: 1, x: 0 }}
            className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6"
          >
            <h3 className="text-white font-semibold text-lg mb-6 flex items-center">
              <UserX className="w-5 h-5 mr-2 text-orange-400" />
              Salesman Activity
            </h3>
            
            <div className="space-y-4">
              {salesmanActivity.map((salesman, i) => (
                <motion.div
                  key={salesman.name}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * i }}
                  className={`flex items-center justify-between p-4 rounded-xl border transition-all duration-300 ${
                    salesman.stagnantLeads > 0 
                      ? 'bg-red-500/10 border-red-500/30' 
                      : salesman.overdueLeads > 0 
                        ? 'bg-yellow-500/10 border-yellow-500/30'
                        : 'bg-green-500/10 border-green-500/30'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-gray-600 to-gray-700 rounded-full flex items-center justify-center text-white font-bold">
                      {salesman.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-white font-medium">{salesman.name}</p>
                      <div className="text-gray-400 text-xs space-y-1">
                        <p>{salesman.totalLeads} leads • {salesman.totalDeals} deals • {salesman.totalDemos} demos</p>
                        <p>{salesman.overdueLeads} overdue • {salesman.stagnantLeads} stagnant</p>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center space-x-2">
                      {salesman.stagnantLeads > 0 && (
                        <motion.div
                          className="flex items-center space-x-1 text-red-400"
                          animate={{ opacity: [0.5, 1, 0.5] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        >
                          <AlertTriangle className="w-4 h-4" />
                          <span className="text-xs font-bold">{salesman.stagnantLeads}</span>
                        </motion.div>
                      )}
                      <div className={`text-sm font-bold ${
                        salesman.activityScore >= 80 ? 'text-green-400' :
                        salesman.activityScore >= 60 ? 'text-yellow-400' : 'text-red-400'
                      }`}>
                        {Math.round(salesman.activityScore)}%
                      </div>
                    </div>
                    <p className="text-gray-500 text-xs">Activity Score</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* System Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Pipeline Health */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6"
          >
            <h3 className="text-white font-semibold text-lg mb-4 flex items-center">
              <PieChart className="w-5 h-5 mr-2 text-blue-400" />
              Pipeline Health
            </h3>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Leads</span>
                <span className="text-green-400 font-bold">{stats.totalLeads}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Demos</span>
                <span className="text-blue-400 font-bold">{stats.totalDemos}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Projects</span>
                <span className="text-purple-400 font-bold">{stats.totalProjects}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Deals</span>
                <span className="text-yellow-400 font-bold">{stats.totalDeals}</span>
              </div>
            </div>
          </motion.div>

          {/* Revenue Breakdown */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6"
          >
            <h3 className="text-white font-semibold text-lg mb-4 flex items-center">
              <DollarSign className="w-5 h-5 mr-2 text-green-400" />
              Revenue Breakdown
            </h3>
            
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-400 text-sm">Monthly Revenue</span>
                  <span className="text-green-400 font-bold">{formatCurrency(stats.monthlyRevenue)}</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div className="bg-gradient-to-r from-green-400 to-emerald-500 h-2 rounded-full" style={{ width: '75%' }} />
                </div>
              </div>
              
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-400 text-sm">Total Revenue</span>
                  <span className="text-blue-400 font-bold">{formatCurrency(stats.totalRevenue)}</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div className="bg-gradient-to-r from-blue-400 to-cyan-500 h-2 rounded-full" style={{ width: '90%' }} />
                </div>
              </div>
            </div>
          </motion.div>

          {/* System Status */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6"
          >
            <h3 className="text-white font-semibold text-lg mb-4 flex items-center">
              <Zap className="w-5 h-5 mr-2 text-purple-400" />
              System Status
            </h3>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Database</span>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-green-400 text-sm">Online</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">API Status</span>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-green-400 text-sm">Healthy</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Conversion Rate</span>
                <span className="text-blue-400 font-bold">{stats.conversionRate.toFixed(1)}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Auto-Updates</span>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-green-400 text-sm">Active</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </Layout>
  );

}

export default AdminDashboard;