import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLeads } from '../contexts/LeadContext';
import { useUsers } from '../contexts/UserContext';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from './Toast';
import { Icons } from '../constants';
import { Lead, Role } from '../types';
import { LineChart, Line, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface AgentDashboardProps {
  currentAgentId?: string;
  onOpenLead?: (lead: Lead) => void;
}

export const AgentDashboard: React.FC<AgentDashboardProps> = ({ currentAgentId, onOpenLead }) => {
  const { t } = useTranslation();
  const { leads } = useLeads();
  const { users, updateUser } = useUsers();
  const { theme } = useTheme();
  const { showToast } = useToast();
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [goalValue, setGoalValue] = useState<string>('');

  // Get current agent (use first sales agent if not provided)
  const currentAgent = useMemo(() => {
    if (currentAgentId) {
      return users.find(u => u.id === currentAgentId);
    }
    return users.find(u => u.role === Role.SALES) || users[0];
  }, [users, currentAgentId]);

  // Filter leads for current agent
  const agentLeads = useMemo(() => {
    if (!currentAgent) return [];
    return leads.filter(l => l.assignedRepId === currentAgent.id);
  }, [leads, currentAgent]);

  // Current month calculations
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  // This month's sales
  const thisMonthSales = useMemo(() => {
    return agentLeads
      .filter(lead => {
        const leadDate = new Date(lead.createdAt);
        return leadDate.getMonth() === currentMonth && leadDate.getFullYear() === currentYear;
      })
      .reduce((sum, lead) => sum + lead.estimatedValue, 0);
  }, [agentLeads, currentMonth, currentYear]);

  // Monthly goal progress
  const monthlyGoal = currentAgent?.performanceGoal || 50000;
  const goalProgress = (thisMonthSales / monthlyGoal) * 100;

  // Conversion rate
  const conversionRate = useMemo(() => {
    const converted = agentLeads.filter(l => 
      l.stage === 'DEPOSIT_RECEIVED' || l.stage === 'AWAITING_SURGERY' || l.stage === 'DISCHARGED'
    ).length;
    return agentLeads.length > 0 ? ((converted / agentLeads.length) * 100).toFixed(1) : '0';
  }, [agentLeads]);

  // Average deal size
  const avgDealSize = useMemo(() => {
    const total = agentLeads.reduce((sum, l) => sum + l.estimatedValue, 0);
    return agentLeads.length > 0 ? (total / agentLeads.length).toFixed(0) : '0';
  }, [agentLeads]);

  // Active customers (leads in active stages)
  const activeCustomers = useMemo(() => {
    return agentLeads.filter(l => 
      l.stage !== 'DISCHARGED' && l.stage !== 'NEW'
    ).length;
  }, [agentLeads]);

  // Today's tasks (leads that need follow-up today)
  const todayTasks = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return agentLeads.filter(lead => {
      const lastUpdate = new Date(lead.updatedAt).toISOString().split('T')[0];
      const daysSinceUpdate = Math.floor((new Date().getTime() - new Date(lead.updatedAt).getTime()) / (1000 * 60 * 60 * 24));
      return daysSinceUpdate >= 3 && lead.stage !== 'DISCHARGED';
    }).slice(0, 5);
  }, [agentLeads]);

  // Leads to follow up
  const followUpLeads = useMemo(() => {
    return agentLeads
      .filter(lead => {
        const daysSinceUpdate = Math.floor((new Date().getTime() - new Date(lead.updatedAt).getTime()) / (1000 * 60 * 60 * 24));
        return daysSinceUpdate >= 2 && lead.stage !== 'DISCHARGED' && lead.stage !== 'NEW';
      })
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 5);
  }, [agentLeads]);

  // Upcoming operations
  const upcomingOperations = useMemo(() => {
    return agentLeads
      .filter(lead => lead.stage === 'AWAITING_SURGERY' || lead.stage === 'DEPOSIT_RECEIVED')
      .sort((a, b) => {
        const dateA = a.surgeryDate ? new Date(a.surgeryDate).getTime() : 0;
        const dateB = b.surgeryDate ? new Date(b.surgeryDate).getTime() : 0;
        return dateA - dateB;
      })
      .slice(0, 5);
  }, [agentLeads]);

  // Pending payments
  const pendingPayments = useMemo(() => {
    return agentLeads.filter(lead => 
      lead.stage === 'QUOTE_SENT' || lead.stage === 'DEPOSIT_RECEIVED'
    ).slice(0, 5);
  }, [agentLeads]);

  // Appointments (mock data for now)
  const appointments = useMemo(() => {
    return agentLeads
      .filter(lead => lead.stage !== 'DISCHARGED')
      .slice(0, 5)
      .map((lead, idx) => ({
        id: lead.id,
        patient: lead.patient.fullName,
        date: new Date(Date.now() + idx * 24 * 60 * 60 * 1000).toISOString(),
        type: 'Consultation'
      }));
  }, [agentLeads]);

  // Recently updated leads
  const recentlyUpdated = useMemo(() => {
    return [...agentLeads]
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 5);
  }, [agentLeads]);

  // Recently added leads
  const recentlyAdded = useMemo(() => {
    return [...agentLeads]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }, [agentLeads]);

  // Recent notes/interactions (mock data based on lead updates)
  const recentInteractions = useMemo(() => {
    return agentLeads
      .filter(lead => lead.updatedAt !== lead.createdAt)
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 5)
      .map(lead => ({
        id: lead.id,
        patient: lead.patient.fullName,
        type: lead.stage === 'QUOTE_SENT' ? 'Quote Sent' : 
              lead.stage === 'DEPOSIT_RECEIVED' ? 'Deposit Received' :
              lead.stage === 'CONTACTED' ? 'Contacted' : 'Updated',
        date: lead.updatedAt,
        lead
      }));
  }, [agentLeads]);

  // Monthly sales trend (last 6 months)
  const monthlyTrend = useMemo(() => {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthName = date.toLocaleString('default', { month: 'short' });
      const monthLeads = agentLeads.filter(lead => {
        const leadDate = new Date(lead.createdAt);
        return leadDate.getMonth() === date.getMonth() && leadDate.getFullYear() === date.getFullYear();
      });
      const revenue = monthLeads.reduce((sum, l) => sum + l.estimatedValue, 0);
      months.push({ month: monthName, revenue });
    }
    return months;
  }, [agentLeads]);

  // Stage distribution
  const stageDistribution = useMemo(() => {
    const stages: Record<string, number> = {};
    agentLeads.forEach(lead => {
      stages[lead.stage] = (stages[lead.stage] || 0) + 1;
    });
    return Object.entries(stages).map(([name, value]) => ({
      name: name.replace(/_/g, ' '),
      value
    }));
  }, [agentLeads]);

  // Weekly performance (last 4 weeks)
  const weeklyPerformance = useMemo(() => {
    const weeks = [];
    for (let i = 3; i >= 0; i--) {
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - (i * 7));
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 6);
      
      const weekLeads = agentLeads.filter(lead => {
        const leadDate = new Date(lead.createdAt);
        return leadDate >= weekStart && leadDate <= weekEnd;
      });
      
      const converted = weekLeads.filter(l => 
        l.stage === 'DEPOSIT_RECEIVED' || l.stage === 'AWAITING_SURGERY' || l.stage === 'DISCHARGED'
      ).length;
      
      weeks.push({
        week: `Week ${4 - i}`,
        leads: weekLeads.length,
        converted,
        revenue: weekLeads.reduce((sum, l) => sum + l.estimatedValue, 0)
      });
    }
    return weeks;
  }, [agentLeads]);

  const COLORS = ['#6366f1', '#0ea5e9', '#a855f7', '#f59e0b', '#10b981', '#f43f5e', '#64748b'];

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-300">
      {/* Performance Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-6">
        <div className="bg-white dark:bg-slate-900 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{t('agentDashboard.thisMonthSales')}</p>
          <h3 className="text-xl md:text-2xl font-black text-slate-900 dark:text-slate-100">€{thisMonthSales.toLocaleString()}</h3>
        </div>
        
        <div className="bg-white dark:bg-slate-900 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{t('agentDashboard.conversionRate')}</p>
          <h3 className="text-xl md:text-2xl font-black text-primary-600 dark:text-primary-400">{conversionRate}%</h3>
        </div>
        
        <div className="bg-white dark:bg-slate-900 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{t('agentDashboard.avgDealSize')}</p>
          <h3 className="text-xl md:text-2xl font-black text-slate-900 dark:text-slate-100">€{avgDealSize}</h3>
        </div>
        
        <div className="bg-white dark:bg-slate-900 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{t('agentDashboard.activeCustomers')}</p>
          <h3 className="text-xl md:text-2xl font-black text-emerald-600 dark:text-emerald-400">{activeCustomers}</h3>
        </div>
        
        <div className="bg-white dark:bg-slate-900 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm relative">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('agentDashboard.monthlyGoal')}</p>
            <button
              onClick={() => {
                setGoalValue(monthlyGoal.toString());
                setIsGoalModalOpen(true);
              }}
              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              title="Edit Goal"
            >
              <Icons.Settings className="w-4 h-4 text-slate-400 hover:text-primary-600 dark:hover:text-primary-400" />
            </button>
          </div>
          <div className="mt-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-lg md:text-xl font-black text-slate-900 dark:text-slate-100">{Math.min(goalProgress, 100).toFixed(0)}%</span>
              <span className="text-xs text-slate-400">€{thisMonthSales.toLocaleString()} / €{monthlyGoal.toLocaleString()}</span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
              <div 
                className={`h-2 rounded-full transition-all ${
                  goalProgress >= 100 ? 'bg-emerald-500' : goalProgress >= 75 ? 'bg-primary-600' : 'bg-amber-500'
                }`}
                style={{ width: `${Math.min(goalProgress, 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {/* Monthly Sales Trend */}
        <div className="bg-white dark:bg-slate-900 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest mb-4">{t('agentDashboard.monthlySalesTrend')}</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#334155' : '#e2e8f0'} />
              <XAxis dataKey="month" stroke={theme === 'dark' ? '#94a3b8' : '#64748b'} tick={{ fontSize: 11 }} />
              <YAxis stroke={theme === 'dark' ? '#94a3b8' : '#64748b'} tick={{ fontSize: 11 }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: theme === 'dark' ? '#1e293b' : '#fff',
                  border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`,
                  borderRadius: '12px',
                  padding: '8px 12px'
                }}
              />
              <Line type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Stage Distribution */}
        <div className="bg-white dark:bg-slate-900 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest mb-4">{t('agentDashboard.stageDistribution')}</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={stageDistribution}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {stageDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: theme === 'dark' ? '#1e293b' : '#fff',
                  border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`,
                  borderRadius: '12px',
                  padding: '8px 12px'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Weekly Performance */}
      <div className="bg-white dark:bg-slate-900 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest mb-4">{t('agentDashboard.weeklyPerformance')}</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={weeklyPerformance}>
            <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#334155' : '#e2e8f0'} />
            <XAxis dataKey="week" stroke={theme === 'dark' ? '#94a3b8' : '#64748b'} tick={{ fontSize: 11 }} />
            <YAxis stroke={theme === 'dark' ? '#94a3b8' : '#64748b'} tick={{ fontSize: 11 }} />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: theme === 'dark' ? '#1e293b' : '#fff',
                border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`,
                borderRadius: '12px',
                padding: '8px 12px'
              }}
            />
            <Legend />
            <Bar dataKey="leads" fill="#6366f1" radius={[8, 8, 0, 0]} name="Leads" />
            <Bar dataKey="converted" fill="#10b981" radius={[8, 8, 0, 0]} name="Converted" />
            <Bar dataKey="revenue" fill="#f59e0b" radius={[8, 8, 0, 0]} name="Revenue (€)" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Tasks and Activities Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {/* Today's Tasks */}
        <div className="bg-white dark:bg-slate-900 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest mb-4">{t('agentDashboard.todaysTasks')}</h3>
          <div className="space-y-3">
            {todayTasks.length > 0 ? (
              todayTasks.map(lead => (
                <div 
                  key={lead.id} 
                  onClick={() => onOpenLead?.(lead)}
                  className="p-3 bg-slate-50 dark:bg-slate-950/50 rounded-xl border border-slate-100 dark:border-slate-800 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img src={lead.patient.avatarUrl} className="w-8 h-8 rounded-full object-cover" />
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{lead.patient.fullName}</p>
                        <p className="text-[10px] text-slate-400">{t('agentDashboard.followUpNeeded')}</p>
                      </div>
                    </div>
                    <span className="text-xs font-black text-amber-600">{lead.stage.replace(/_/g, ' ')}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400 text-center py-8">{t('agentDashboard.noTasksForToday')}</p>
            )}
          </div>
        </div>

        {/* Follow Up Leads */}
        <div className="bg-white dark:bg-slate-900 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest mb-4">{t('agentDashboard.followUpRequired')}</h3>
          <div className="space-y-3">
            {followUpLeads.length > 0 ? (
              followUpLeads.map(lead => (
                <div 
                  key={lead.id} 
                  onClick={() => onOpenLead?.(lead)}
                  className="p-3 bg-slate-50 dark:bg-slate-950/50 rounded-xl border border-slate-100 dark:border-slate-800 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img src={lead.patient.avatarUrl} className="w-8 h-8 rounded-full object-cover" />
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{lead.patient.fullName}</p>
                        <p className="text-[10px] text-slate-400">{t('agentDashboard.lastUpdated')} {new Date(lead.updatedAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <Icons.AlertCircle className="w-5 h-5 text-amber-500" />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400 text-center py-8">{t('agentDashboard.noFollowUpsNeeded')}</p>
            )}
          </div>
        </div>
      </div>

      {/* Upcoming Operations & Pending Payments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {/* Upcoming Operations */}
        <div className="bg-white dark:bg-slate-900 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest mb-4">{t('agentDashboard.upcomingOperations')}</h3>
          <div className="space-y-3">
            {upcomingOperations.length > 0 ? (
              upcomingOperations.map(lead => (
                <div 
                  key={lead.id} 
                  onClick={() => onOpenLead?.(lead)}
                  className="p-3 bg-slate-50 dark:bg-slate-950/50 rounded-xl border border-slate-100 dark:border-slate-800 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img src={lead.patient.avatarUrl} className="w-8 h-8 rounded-full object-cover" />
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{lead.patient.fullName}</p>
                        <p className="text-[10px] text-slate-400">
                          {lead.surgeryDate ? new Date(lead.surgeryDate).toLocaleDateString() : t('agentDashboard.dateTBD')}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-black text-primary-600">{lead.treatmentInterest}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400 text-center py-8">{t('agentDashboard.noUpcomingOperations')}</p>
            )}
          </div>
        </div>

        {/* Pending Payments */}
        <div className="bg-white dark:bg-slate-900 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest mb-4">{t('agentDashboard.pendingPayments')}</h3>
          <div className="space-y-3">
            {pendingPayments.length > 0 ? (
              pendingPayments.map(lead => (
                <div 
                  key={lead.id} 
                  onClick={() => onOpenLead?.(lead)}
                  className="p-3 bg-slate-50 dark:bg-slate-950/50 rounded-xl border border-slate-100 dark:border-slate-800 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img src={lead.patient.avatarUrl} className="w-8 h-8 rounded-full object-cover" />
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{lead.patient.fullName}</p>
                        <p className="text-[10px] text-slate-400">€{lead.estimatedValue.toLocaleString()}</p>
                      </div>
                    </div>
                    <span className="text-xs font-black text-amber-600">{lead.stage.replace(/_/g, ' ')}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400 text-center py-8">{t('agentDashboard.noPendingPayments')}</p>
            )}
          </div>
        </div>
      </div>

      {/* Appointments */}
      <div className="bg-white dark:bg-slate-900 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest mb-4">{t('agentDashboard.upcomingAppointments')}</h3>
        <div className="space-y-3">
          {appointments.length > 0 ? (
            appointments.map(appointment => (
              <div 
                key={appointment.id} 
                onClick={() => {
                  const lead = agentLeads.find(l => l.id === appointment.id);
                  if (lead) onOpenLead?.(lead);
                }}
                className="p-3 bg-slate-50 dark:bg-slate-950/50 rounded-xl border border-slate-100 dark:border-slate-800 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center">
                      <Icons.Calendar className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{appointment.patient}</p>
                      <p className="text-[10px] text-slate-400">{appointment.type}</p>
                    </div>
                  </div>
                  <span className="text-xs font-black text-slate-600 dark:text-slate-400">
                    {new Date(appointment.date).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-400 text-center py-8">{t('agentDashboard.noAppointmentsScheduled')}</p>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        {/* Recently Updated Leads */}
        <div className="bg-white dark:bg-slate-900 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest mb-4">{t('agentDashboard.recentlyUpdated')}</h3>
          <div className="space-y-3">
            {recentlyUpdated.length > 0 ? (
              recentlyUpdated.map(lead => (
                <div 
                  key={lead.id} 
                  onClick={() => onOpenLead?.(lead)}
                  className="p-3 bg-slate-50 dark:bg-slate-950/50 rounded-xl border border-slate-100 dark:border-slate-800 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                      <img src={lead.patient.avatarUrl} className="w-8 h-8 rounded-full object-cover flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">{lead.patient.fullName}</p>
                        <p className="text-[10px] text-slate-400">
                          {t('agentDashboard.updated')} {new Date(lead.updatedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-black text-slate-600 dark:text-slate-400 px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg flex-shrink-0">
                      {lead.stage.replace(/_/g, ' ')}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400 text-center py-8">{t('agentDashboard.noRecentUpdates')}</p>
            )}
          </div>
        </div>

        {/* Recently Added Leads */}
        <div className="bg-white dark:bg-slate-900 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest mb-4">{t('agentDashboard.recentlyAdded')}</h3>
          <div className="space-y-3">
            {recentlyAdded.length > 0 ? (
              recentlyAdded.map(lead => (
                <div 
                  key={lead.id} 
                  onClick={() => onOpenLead?.(lead)}
                  className="p-3 bg-slate-50 dark:bg-slate-950/50 rounded-xl border border-slate-100 dark:border-slate-800 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                      <img src={lead.patient.avatarUrl} className="w-8 h-8 rounded-full object-cover flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">{lead.patient.fullName}</p>
                        <p className="text-[10px] text-slate-400">
                          {t('agentDashboard.added')} {new Date(lead.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-black text-primary-600 flex-shrink-0">€{lead.estimatedValue.toLocaleString()}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400 text-center py-8">{t('agentDashboard.noNewLeads')}</p>
            )}
          </div>
        </div>

        {/* Recent Notes/Interactions */}
        <div className="bg-white dark:bg-slate-900 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest mb-4">{t('agentDashboard.recentInteractions')}</h3>
          <div className="space-y-3">
            {recentInteractions.length > 0 ? (
              recentInteractions.map(interaction => (
                <div 
                  key={interaction.id} 
                  onClick={() => onOpenLead?.(interaction.lead)}
                  className="p-3 bg-slate-50 dark:bg-slate-950/50 rounded-xl border border-slate-100 dark:border-slate-800 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Icons.MessageCircle className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">{interaction.patient}</p>
                      <p className="text-[10px] text-slate-400 mt-1">{interaction.type}</p>
                      <p className="text-[9px] text-slate-500 mt-1">
                        {new Date(interaction.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400 text-center py-8">{t('agentDashboard.noRecentInteractions')}</p>
            )}
          </div>
        </div>
      </div>

      {/* Monthly Goal Modal */}
      {isGoalModalOpen && currentAgent && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl max-w-md w-full p-6 md:p-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg md:text-xl font-black text-slate-900 dark:text-slate-100">{t('agentDashboard.setMonthlyGoal')}</h3>
              <button
                onClick={() => {
                  setIsGoalModalOpen(false);
                  setGoalValue('');
                }}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">
                  {t('agentDashboard.monthlyGoalPlaceholder')}
                </label>
                <input
                  type="number"
                  value={goalValue}
                  onChange={(e) => setGoalValue(e.target.value)}
                  placeholder={t('agentDashboard.enterMonthlyGoal')}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                  min="0"
                  step="100"
                />
                <p className="text-xs text-slate-400 mt-2">
                  {t('agentDashboard.currentGoal')} €{monthlyGoal.toLocaleString()}
                </p>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => {
                    setIsGoalModalOpen(false);
                    setGoalValue('');
                  }}
                  className="flex-1 px-4 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                >
                  {t('agentDashboard.cancel')}
                </button>
                <button
                  onClick={() => {
                    const goal = parseFloat(goalValue);
                    if (goal > 0 && currentAgent) {
                      updateUser(currentAgent.id, { performanceGoal: goal });
                      showToast(t('agentDashboard.monthlyGoalUpdatedSuccess'), 'success');
                      setIsGoalModalOpen(false);
                      setGoalValue('');
                    } else {
                      showToast(t('agentDashboard.pleaseEnterValidGoalAmount'), 'error');
                    }
                  }}
                  className="flex-1 px-4 py-3 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition-colors"
                >
                  {t('agentDashboard.saveGoal')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

