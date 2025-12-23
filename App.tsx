
import React, { useState, useMemo } from 'react';
import Sidebar from './components/Sidebar';
import PatientModal from './components/PatientModal';
import EducationView from './components/EducationView';
import { AgentDashboard } from './components/AgentDashboard';
import { NotificationBell } from './components/NotificationBell';
import { MyCustomers } from './components/MyCustomers';
import { 
  CustomerManagement, 
  UserManagement, 
  StatusManagement, 
  ReportsView, 
  HRRequestsView, 
  AccountingView, 
  RoleManagement,
  AgentPerformanceView,
  PartnerManagementView,
  EducationManagementView,
  AdIntegrationsView
} from './components/AdminViews';
import { Icons, MOCK_LEADS, MOCK_LOGISTICS, MOCK_USERS } from './constants';
import { Lead, Role, Language, LeadStage, Logistics, PostOpTask, Currency } from './types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell } from 'recharts';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import { StatusProvider, useStatus } from './contexts/StatusContext';
import { PartnerProvider } from './contexts/PartnerContext';
import { UserProvider, useUsers } from './contexts/UserContext';
import { LeadProvider, useLeads } from './contexts/LeadContext';
import { EducationProvider } from './contexts/EducationContext';
import { ToastProvider, useToast } from './components/Toast';
import { ErrorBoundary } from './components/ErrorBoundary';
import { NotificationProvider } from './contexts/NotificationContext';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './src/config/queryClient';
import './src/config/i18n';

const StatCard = ({ title, value, trend, trendUp, icon: Icon }: any) => {
  const { t } = useLanguage();
  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-md transition-all group">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">{title}</p>
          <h3 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">{value}</h3>
        </div>
        <div className={`p-3 rounded-xl transition-colors ${trendUp ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400' : 'bg-slate-50 text-slate-400 dark:bg-slate-800 dark:text-slate-500'} group-hover:bg-primary-50 dark:group-hover:bg-primary-950/30 group-hover:text-primary-600 dark:group-hover:text-primary-400`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      {trend && (
        <div className="mt-4 flex items-center text-[10px] font-black uppercase tracking-wider">
          <span className={`${trendUp ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
            {trend}
          </span>
          <span className="text-slate-300 dark:text-slate-600 ml-1.5">{t('lbl_vs_last_month')}</span>
        </div>
      )}
    </div>
  );
};

const KanbanBoard = ({ onOpenLead }: { onOpenLead: (l: Lead) => void }) => {
  const { t } = useLanguage();
  const { stages } = useStatus();
  const { leads, updateLeadStage } = useLeads();

  return (
    <div className="flex space-x-6 overflow-x-auto pb-8 h-full custom-scrollbar items-start">
      {stages.map((stageConfig) => {
        const stageLeads = leads.filter(l => l.stage === stageConfig.name);
        return (
          <div key={stageConfig.id} className="min-w-[340px] w-[340px] flex flex-col h-full">
            <div className="flex items-center justify-between mb-5 px-2">
              <h3 className="font-black text-slate-800 dark:text-slate-200 text-xs uppercase tracking-[0.2em] flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full shadow-lg" style={{ backgroundColor: stageConfig.color }}></span>
                {stageConfig.name.replace(/_/g, ' ')}
              </h3>
              <span className="bg-slate-200/50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2.5 py-0.5 rounded-lg text-[10px] font-black">
                {stageLeads.length}
              </span>
            </div>
            
            <div className="flex-1 bg-slate-100/50 dark:bg-slate-900/40 rounded-2xl p-4 space-y-4 overflow-y-auto border border-slate-200/50 dark:border-slate-800/50">
              {stageLeads.map(lead => (
                <div 
                  key={lead.id} 
                  onClick={() => onOpenLead(lead)}
                  className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <img src={lead.patient.avatarUrl} alt="" className="w-10 h-10 rounded-full border-2 border-slate-50 dark:border-slate-800 object-cover shadow-sm" />
                      <div>
                        <p className="font-black text-slate-900 dark:text-slate-100 text-sm tracking-tight">{lead.patient.fullName}</p>
                        <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">{lead.patient.country}</p>
                      </div>
                    </div>
                    {lead.unreadMessages > 0 && (
                      <span className="bg-rose-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full animate-pulse shadow-lg shadow-rose-200 dark:shadow-rose-900/40">
                        {lead.unreadMessages}
                      </span>
                    )}
                  </div>
                  
                  <div className="mb-4">
                     <span className="inline-block px-3 py-1 bg-primary-50 dark:bg-primary-950/30 text-primary-700 dark:text-primary-400 text-[10px] rounded-lg font-black uppercase tracking-wider border border-primary-100/50 dark:border-primary-900/30">
                      {lead.treatmentInterest}
                     </span>
                  </div>

                  <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 pt-4 border-t border-slate-50 dark:border-slate-800">
                    <span className="flex items-center gap-1.5 text-slate-900 dark:text-slate-200">
                      <Icons.Wallet className="w-3.5 h-3.5 text-primary-600" />
                      {lead.estimatedValue} {lead.currency}
                    </span>
                    <span>{new Date(lead.createdAt).toLocaleDateString()}</span>
                  </div>

                  <div className="mt-4 opacity-0 group-hover:opacity-100 transition-all flex gap-2 translate-y-2 group-hover:translate-y-0">
                    <button 
                      onClick={(e) => { 
                        e.stopPropagation(); 
                        const currentIdx = stages.findIndex(s => s.name === stageConfig.name);
                        const nextStage = stages[currentIdx + 1];
                        if (nextStage) updateLeadStage(lead.id, nextStage.name);
                      }}
                      disabled={stages.indexOf(stageConfig) === stages.length - 1}
                      className="w-full py-2 bg-slate-900 dark:bg-primary-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-primary-700 dark:hover:bg-primary-500 transition-colors shadow-lg shadow-slate-200 dark:shadow-primary-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {t('btn_advance')} &rarr;
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  );
};

const OperationsView = () => {
  const { t } = useLanguage();
  const [activeSubTab, setActiveSubTab] = useState<'schedule' | 'driver' | 'postop'>('schedule');
  const [logisticsData, setLogisticsData] = useState<Logistics[]>(MOCK_LOGISTICS.map(l => ({...l, transferStatus: 'PENDING'})));
  const { leads } = useLeads();

  const handleCompleteTransfer = (id: string) => {
    setLogisticsData(prev => prev.map(l => l.id === id ? { ...l, transferStatus: 'COMPLETED' } : l));
  };

  const postOpData: PostOpTask[] = [
    { id: 'po1', leadId: '5', type: '1_MONTH', dueDate: '2023-12-21', status: 'PENDING' },
    { id: 'po2', leadId: '4', type: '3_MONTH', dueDate: '2024-02-16', status: 'PENDING' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex bg-white dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 w-fit shadow-sm">
        {[
          { id: 'schedule', label: t('op_daily_schedule'), icon: Icons.LayoutDashboard },
          { id: 'driver', label: t('op_driver_mode'), icon: Icons.Plane },
          { id: 'postop', label: t('op_post_op'), icon: Icons.Activity },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id as any)}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
              activeSubTab === tab.id
                ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/20'
                : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {activeSubTab === 'schedule' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800">
                    <thead className="bg-slate-50 dark:bg-slate-950/50">
                    <tr>
                        <th className="px-8 py-4 text-left text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">{t('col_patient')}</th>
                        <th className="px-8 py-4 text-left text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">{t('col_arrival')}</th>
                        <th className="px-8 py-4 text-left text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">{t('col_transfer')}</th>
                        <th className="px-8 py-4 text-left text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">{t('col_hotel')}</th>
                        <th className="px-8 py-4 text-left text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">{t('col_surgery')}</th>
                    </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-slate-900 divide-y divide-slate-50 dark:divide-slate-800">
                    {logisticsData.map((log) => {
                        const lead = leads.find(l => l.id === log.leadId);
                        return (
                        <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                            <td className="px-8 py-6 whitespace-nowrap">
                            <div className="flex items-center">
                                <img className="h-10 w-10 rounded-full object-cover border-2 border-white dark:border-slate-800 shadow-sm" src={lead?.patient.avatarUrl} alt="" />
                                <div className="ml-4">
                                <div className="text-sm font-black text-slate-900 dark:text-slate-100 tracking-tight">{lead?.patient.fullName}</div>
                                <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">{log.flightNumber}</div>
                                </div>
                            </div>
                            </td>
                            <td className="px-8 py-6 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400 font-bold">{new Date(log.arrivalDate!).toLocaleDateString()}</td>
                            <td className="px-8 py-6 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400 font-bold italic">{log.transferDriver}</td>
                            <td className="px-8 py-6 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400 font-bold underline decoration-slate-200 dark:decoration-slate-800">{log.hotelName}</td>
                            <td className="px-8 py-6 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400">
                                <span className="font-black text-primary-600 dark:text-primary-400 uppercase tracking-tight text-xs">{log.hospital}</span><br/>
                                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500">{new Date(log.surgeryDate!).toLocaleDateString()}</span>
                            </td>
                        </tr>
                        );
                    })}
                    </tbody>
                </table>
            </div>
        </div>
      )}

      {activeSubTab === 'driver' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in zoom-in-95 duration-300">
          {logisticsData.map(log => {
            const lead = leads.find(l => l.id === log.leadId);
            return (
              <div key={log.id} className="bg-white dark:bg-slate-900 p-6 rounded-3xl border-2 border-slate-100 dark:border-slate-800 shadow-sm hover:border-primary-500 transition-all">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <img src={lead?.patient.avatarUrl} className="w-12 h-12 rounded-2xl object-cover" />
                    <div>
                      <h4 className="text-sm font-black text-slate-900 dark:text-slate-100">{lead?.patient.fullName}</h4>
                      <p className="text-[10px] text-primary-600 font-bold uppercase">{log.flightNumber}</p>
                    </div>
                  </div>
                  <span className={`text-[9px] font-black uppercase px-2 py-1 rounded-lg ${log.transferStatus === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                    {log.transferStatus}
                  </span>
                </div>
                <div className="space-y-4 mb-6">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg"><Icons.Plane className="w-4 h-4 text-slate-400" /></div>
                    <div>
                      <p className="text-[9px] font-black text-slate-400 uppercase">Pickup</p>
                      <p className="text-xs font-bold dark:text-slate-200">Istanbul Airport (IST)</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg"><Icons.MoreHorizontal className="w-4 h-4 text-slate-400" /></div>
                    <div>
                      <p className="text-[9px] font-black text-slate-400 uppercase">Dropoff</p>
                      <p className="text-xs font-bold dark:text-slate-200">{log.hotelName}</p>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => handleCompleteTransfer(log.id)}
                  disabled={log.transferStatus === 'COMPLETED'}
                  className="w-full py-3 bg-slate-900 dark:bg-primary-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-[1.02] transition-all disabled:opacity-30"
                >
                  {log.transferStatus === 'COMPLETED' ? 'Job Done' : 'Complete'}
                </button>
              </div>
            )
          })}
        </div>
      )}

      {activeSubTab === 'postop' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="p-8 border-b border-slate-100 dark:border-slate-800">
             <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">{t('op_post_op')}</h3>
          </div>
          <div className="p-4 space-y-2">
            {postOpData.map(task => {
                const lead = leads.find(l => l.id === task.leadId);
                return (
                  <div key={task.id} className="flex items-center justify-between p-6 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-2xl transition-colors group">
                    <div className="flex items-center gap-4">
                      <img src={lead?.patient.avatarUrl} className="w-10 h-10 rounded-full" />
                      <div>
                        <p className="text-sm font-black text-slate-900 dark:text-slate-100">{lead?.patient.fullName}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">{lead?.treatmentInterest}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-12">
                       <div className="text-right">
                          <p className="text-[10px] font-black text-rose-500 uppercase">Checkup Due</p>
                          <p className="text-sm font-black text-slate-900 dark:text-slate-200">{new Date(task.dueDate).toLocaleDateString()}</p>
                       </div>
                       <button className="px-6 py-2 border-2 border-slate-100 dark:border-slate-800 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-primary-600 hover:text-white hover:border-primary-600 transition-all">
                          Reach Out
                       </button>
                    </div>
                  </div>
                )
            })}
          </div>
        </div>
      )}
    </div>
  );
}

const FinanceView = () => {
    const { t } = useLanguage();
    const { leads, updateLeadStage } = useLeads();
    const { users } = useUsers();
    const { stages, getStageColor } = useStatus();
    const { showToast } = useToast();
    const [activeTab, setActiveTab] = useState<'overview' | 'sales' | 'expected' | 'comparisons' | 'leadboard'>('overview');
    const [selectedAgent, setSelectedAgent] = useState<string>('all');
    const [selectedCurrency, setSelectedCurrency] = useState<Currency>(Currency.EUR);
    const [dateRange, setDateRange] = useState<'week' | 'month' | 'quarter' | 'year' | 'all'>('month');
    const [statusFilter, setStatusFilter] = useState<string>('all');

    const salesAgents = users.filter(u => u.role === Role.SALES);

    // Completed Sales (Confirmed/Paid)
    const completedSales = useMemo(() => {
        return leads.filter(l => 
            l.stage === 'DEPOSIT_RECEIVED' || l.stage === 'AWAITING_SURGERY' || l.stage === 'DISCHARGED'
        );
    }, [leads]);

    // Expected Sales (In Pipeline)
    const expectedSales = useMemo(() => {
        return leads.filter(l => 
            l.stage !== 'DEPOSIT_RECEIVED' && 
            l.stage !== 'AWAITING_SURGERY' && 
            l.stage !== 'DISCHARGED'
        );
    }, [leads]);

    // Filter by agent
    const filteredCompletedSales = useMemo(() => {
        let filtered = completedSales;
        if (selectedAgent !== 'all') {
            filtered = filtered.filter(l => l.assignedRepId === selectedAgent);
        }
        if (statusFilter !== 'all') {
            filtered = filtered.filter(l => l.stage === statusFilter);
        }
        return filtered;
    }, [completedSales, selectedAgent, statusFilter]);

    const filteredExpectedSales = useMemo(() => {
        let filtered = expectedSales;
        if (selectedAgent !== 'all') {
            filtered = filtered.filter(l => l.assignedRepId === selectedAgent);
        }
        if (statusFilter !== 'all') {
            filtered = filtered.filter(l => l.stage === statusFilter);
        }
        return filtered;
    }, [expectedSales, selectedAgent, statusFilter]);

    // Agent Sales Statistics
    const agentSalesStats = useMemo(() => {
        return salesAgents.map(agent => {
            const agentCompletedSales = completedSales.filter(l => l.assignedRepId === agent.id);
            const agentExpectedSales = expectedSales.filter(l => l.assignedRepId === agent.id);
            
            const completedRevenue = agentCompletedSales.reduce((sum, l) => sum + l.estimatedValue, 0);
            const expectedRevenue = agentExpectedSales.reduce((sum, l) => sum + l.estimatedValue, 0);
            const commissionRate = 0.15;
            const totalCommission = agentCompletedSales.reduce((sum, l) => sum + (l.estimatedValue * commissionRate), 0);

            return {
                agent,
                completedSales: agentCompletedSales.length,
                expectedSales: agentExpectedSales.length,
                completedRevenue,
                expectedRevenue,
                totalCommission,
                conversionRate: agentCompletedSales.length + agentExpectedSales.length > 0 
                    ? ((agentCompletedSales.length / (agentCompletedSales.length + agentExpectedSales.length)) * 100).toFixed(1)
                    : '0'
            };
        });
    }, [salesAgents, completedSales, expectedSales]);

    // Total Statistics
    const totalCompletedRevenue = filteredCompletedSales.reduce((sum, l) => sum + l.estimatedValue, 0);
    const totalExpectedRevenue = filteredExpectedSales.reduce((sum, l) => sum + l.estimatedValue, 0);
    const totalCommissions = agentSalesStats.reduce((sum, s) => sum + s.totalCommission, 0);
    const commissionRate = 0.15;

    // Monthly Sales Trend (Last 6 Months)
    const monthlyTrend = useMemo(() => {
        const months = [];
        for (let i = 5; i >= 0; i--) {
            const date = new Date();
            date.setMonth(date.getMonth() - i);
            const monthName = date.toLocaleString('default', { month: 'short' });
            
            const monthCompleted = completedSales.filter(lead => {
                const leadDate = new Date(lead.createdAt);
                return leadDate.getMonth() === date.getMonth() && leadDate.getFullYear() === date.getFullYear();
            });
            
            const monthExpected = expectedSales.filter(lead => {
                const leadDate = new Date(lead.createdAt);
                return leadDate.getMonth() === date.getMonth() && leadDate.getFullYear() === date.getFullYear();
            });
            
            months.push({
                month: monthName,
                completed: monthCompleted.reduce((sum, l) => sum + l.estimatedValue, 0),
                expected: monthExpected.reduce((sum, l) => sum + l.estimatedValue, 0),
                count: monthCompleted.length + monthExpected.length
            });
        }
        return months;
    }, [completedSales, expectedSales]);

    // Agent Comparison Data
    const agentComparisonData = useMemo(() => {
        return agentSalesStats.map(stat => ({
            name: stat.agent.name.split(' ')[0],
            completed: stat.completedRevenue,
            expected: stat.expectedRevenue,
            total: stat.completedRevenue + stat.expectedRevenue
        }));
    }, [agentSalesStats]);

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                <div>
                    <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase">{t('nav_finance')}</h2>
                    <p className="text-xs text-slate-400 font-medium mt-1">Sales Performance & Financial Overview</p>
                </div>
                <div className="flex flex-wrap gap-3">
                    <select
                        value={selectedAgent}
                        onChange={(e) => setSelectedAgent(e.target.value)}
                        className="px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold dark:text-slate-100"
                    >
                        <option value="all">All Agents</option>
                        {salesAgents.map(agent => (
                            <option key={agent.id} value={agent.id}>{agent.name}</option>
                        ))}
                    </select>
                    <select
                        value={dateRange}
                        onChange={(e) => setDateRange(e.target.value as any)}
                        className="px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold dark:text-slate-100"
                    >
                        <option value="week">This Week</option>
                        <option value="month">This Month</option>
                        <option value="quarter">This Quarter</option>
                        <option value="year">This Year</option>
                        <option value="all">All Time</option>
                    </select>
                    <select
                        value={selectedCurrency}
                        onChange={(e) => setSelectedCurrency(e.target.value as Currency)}
                        className="px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold dark:text-slate-100"
                    >
                        {Object.values(Currency).map(curr => (
                            <option key={curr} value={curr}>{curr}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Completed Sales</p>
                        <Icons.CheckCircle className="w-5 h-5 text-emerald-500" />
                    </div>
                    <h3 className="text-3xl font-black text-emerald-600 dark:text-emerald-400 mb-1">
                        {selectedCurrency} {totalCompletedRevenue.toLocaleString()}
                    </h3>
                    <p className="text-xs text-slate-500">{filteredCompletedSales.length} transactions</p>
                </div>
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Expected Sales</p>
                        <Icons.TrendingUp className="w-5 h-5 text-amber-500" />
                    </div>
                    <h3 className="text-3xl font-black text-amber-600 dark:text-amber-400 mb-1">
                        {selectedCurrency} {totalExpectedRevenue.toLocaleString()}
                    </h3>
                    <p className="text-xs text-slate-500">{filteredExpectedSales.length} in pipeline</p>
                </div>
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Commissions</p>
                        <Icons.Wallet className="w-5 h-5 text-primary-500" />
                    </div>
                    <h3 className="text-3xl font-black text-primary-600 dark:text-primary-400 mb-1">
                        {selectedCurrency} {totalCommissions.toLocaleString()}
                    </h3>
                    <p className="text-xs text-slate-500">{(commissionRate * 100).toFixed(0)}% rate</p>
                </div>
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Revenue</p>
                        <Icons.BarChart className="w-5 h-5 text-slate-500" />
                    </div>
                    <h3 className="text-3xl font-black text-slate-800 dark:text-slate-100 mb-1">
                        {selectedCurrency} {(totalCompletedRevenue + totalExpectedRevenue).toLocaleString()}
                    </h3>
                    <p className="text-xs text-slate-500">All sales combined</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap bg-white dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 w-fit shadow-sm gap-1">
                {[
                    { id: 'overview', label: 'Overview' },
                    { id: 'sales', label: 'Completed Sales' },
                    { id: 'expected', label: 'Expected Sales' },
                    { id: 'comparisons', label: 'Comparisons' },
                    { id: 'leadboard', label: 'Lead Board' }
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                            activeTab === tab.id
                                ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/20'
                                : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Content */}
            {activeTab === 'overview' && (
                <div className="space-y-6">
                    {/* Sales Trend Chart */}
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                        <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest mb-6">Sales Trend (Last 6 Months)</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={monthlyTrend}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis dataKey="month" stroke="#64748b" style={{ fontSize: '10px', fontWeight: 'bold' }} />
                                <YAxis stroke="#64748b" style={{ fontSize: '10px', fontWeight: 'bold' }} />
                                <Tooltip 
                                    contentStyle={{ 
                                        backgroundColor: 'white', 
                                        border: '1px solid #e2e8f0', 
                                        borderRadius: '8px',
                                        fontSize: '12px'
                                    }} 
                                />
                                <Legend />
                                <Bar dataKey="completed" fill="#10b981" name="Completed" radius={[8, 8, 0, 0]} />
                                <Bar dataKey="expected" fill="#f59e0b" name="Expected" radius={[8, 8, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Agent Performance Summary */}
                    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                        <div className="p-6 border-b border-slate-100 dark:border-slate-800">
                            <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">Agent Performance Summary</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800">
                                <thead className="bg-slate-50 dark:bg-slate-950/50">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Agent</th>
                                        <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Completed</th>
                                        <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Expected</th>
                                        <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Revenue</th>
                                        <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Commission</th>
                                        <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Conversion</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {agentSalesStats.map((stat) => (
                                        <tr key={stat.agent.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <img src={stat.agent.avatarUrl} className="w-8 h-8 rounded-full object-cover" />
                                                    <span className="text-sm font-bold dark:text-slate-200">{stat.agent.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm font-black text-emerald-600 dark:text-emerald-400">
                                                {selectedCurrency} {stat.completedRevenue.toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4 text-sm font-black text-amber-600 dark:text-amber-400">
                                                {selectedCurrency} {stat.expectedRevenue.toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4 text-sm font-black dark:text-slate-100">
                                                {selectedCurrency} {(stat.completedRevenue + stat.expectedRevenue).toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4 text-sm font-black text-primary-600 dark:text-primary-400">
                                                {selectedCurrency} {stat.totalCommission.toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="px-3 py-1 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 rounded-lg text-xs font-black">
                                                    {stat.conversionRate}%
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'sales' && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                    <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                        <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">Completed Sales</h3>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold"
                        >
                            <option value="all">All Status</option>
                            <option value="DEPOSIT_RECEIVED">Deposit Received</option>
                            <option value="AWAITING_SURGERY">Awaiting Surgery</option>
                            <option value="DISCHARGED">Discharged</option>
                        </select>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800">
                            <thead className="bg-slate-50 dark:bg-slate-950/50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Patient</th>
                                    <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Agent</th>
                                    <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Amount</th>
                                    <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                                    <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {filteredCompletedSales.map(lead => {
                                    const agent = users.find(u => u.id === lead.assignedRepId);
                                    return (
                                        <tr key={lead.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <img src={lead.patient.avatarUrl} className="w-8 h-8 rounded-full object-cover" />
                                                    <div>
                                                        <p className="text-sm font-bold dark:text-slate-200">{lead.patient.fullName}</p>
                                                        <p className="text-xs text-slate-400">{lead.treatmentInterest}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                {agent ? (
                                                    <div className="flex items-center gap-2">
                                                        <img src={agent.avatarUrl} className="w-6 h-6 rounded-full object-cover" />
                                                        <span className="text-sm font-bold dark:text-slate-200">{agent.name}</span>
                                                    </div>
                                                ) : (
                                                    <span className="text-sm text-slate-400">Unassigned</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-sm font-black dark:text-slate-100">
                                                {lead.currency} {lead.estimatedValue.toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase ${
                                                    lead.stage === 'DISCHARGED' 
                                                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                                                        : lead.stage === 'AWAITING_SURGERY'
                                                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                                                        : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                                                }`}>
                                                    {lead.stage.replace(/_/g, ' ')}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-slate-400">
                                                {new Date(lead.createdAt).toLocaleDateString()}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {activeTab === 'expected' && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                    <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                        <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">Expected Sales (Pipeline)</h3>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold"
                        >
                            <option value="all">All Status</option>
                            <option value="NEW">New</option>
                            <option value="CONTACTED">Contacted</option>
                            <option value="PHOTOS_REQUESTED">Photos Requested</option>
                            <option value="QUOTE_SENT">Quote Sent</option>
                        </select>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800">
                            <thead className="bg-slate-50 dark:bg-slate-950/50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Patient</th>
                                    <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Agent</th>
                                    <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Expected Amount</th>
                                    <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Stage</th>
                                    <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Created</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {filteredExpectedSales.map(lead => {
                                    const agent = users.find(u => u.id === lead.assignedRepId);
                                    return (
                                        <tr key={lead.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <img src={lead.patient.avatarUrl} className="w-8 h-8 rounded-full object-cover" />
                                                    <div>
                                                        <p className="text-sm font-bold dark:text-slate-200">{lead.patient.fullName}</p>
                                                        <p className="text-xs text-slate-400">{lead.treatmentInterest}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                {agent ? (
                                                    <div className="flex items-center gap-2">
                                                        <img src={agent.avatarUrl} className="w-6 h-6 rounded-full object-cover" />
                                                        <span className="text-sm font-bold dark:text-slate-200">{agent.name}</span>
                                                    </div>
                                                ) : (
                                                    <span className="text-sm text-slate-400">Unassigned</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-sm font-black text-amber-600 dark:text-amber-400">
                                                {lead.currency} {lead.estimatedValue.toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="px-3 py-1 bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400 rounded-lg text-[9px] font-black uppercase">
                                                    {lead.stage.replace(/_/g, ' ')}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-slate-400">
                                                {new Date(lead.createdAt).toLocaleDateString()}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {activeTab === 'comparisons' && (
                <div className="space-y-6">
                    {/* Agent Comparison Chart */}
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                        <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest mb-6">Agent Revenue Comparison</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={agentComparisonData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis dataKey="name" stroke="#64748b" style={{ fontSize: '10px', fontWeight: 'bold' }} />
                                <YAxis stroke="#64748b" style={{ fontSize: '10px', fontWeight: 'bold' }} />
                                <Tooltip 
                                    contentStyle={{ 
                                        backgroundColor: 'white', 
                                        border: '1px solid #e2e8f0', 
                                        borderRadius: '8px',
                                        fontSize: '12px'
                                    }} 
                                />
                                <Legend />
                                <Bar dataKey="completed" fill="#10b981" name="Completed" radius={[8, 8, 0, 0]} />
                                <Bar dataKey="expected" fill="#f59e0b" name="Expected" radius={[8, 8, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Performance Metrics */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Top Performer</p>
                            {agentSalesStats.length > 0 && (() => {
                                const top = agentSalesStats.reduce((max, stat) => 
                                    (stat.completedRevenue + stat.expectedRevenue) > (max.completedRevenue + max.expectedRevenue) ? stat : max
                                );
                                return (
                                    <>
                                        <div className="flex items-center gap-3 mt-3">
                                            <img src={top.agent.avatarUrl} className="w-10 h-10 rounded-full object-cover" />
                                            <div>
                                                <p className="text-sm font-black dark:text-slate-100">{top.agent.name}</p>
                                                <p className="text-xs text-slate-400">{selectedCurrency} {(top.completedRevenue + top.expectedRevenue).toLocaleString()}</p>
                                            </div>
                                        </div>
                                    </>
                                );
                            })()}
                        </div>
                        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Best Conversion</p>
                            {agentSalesStats.length > 0 && (() => {
                                const best = agentSalesStats.reduce((max, stat) => 
                                    parseFloat(stat.conversionRate) > parseFloat(max.conversionRate) ? stat : max
                                );
                                return (
                                    <>
                                        <div className="flex items-center gap-3 mt-3">
                                            <img src={best.agent.avatarUrl} className="w-10 h-10 rounded-full object-cover" />
                                            <div>
                                                <p className="text-sm font-black dark:text-slate-100">{best.agent.name}</p>
                                                <p className="text-xs text-slate-400">{best.conversionRate}% conversion</p>
                                            </div>
                                        </div>
                                    </>
                                );
                            })()}
                        </div>
                        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Most Expected</p>
                            {agentSalesStats.length > 0 && (() => {
                                const most = agentSalesStats.reduce((max, stat) => 
                                    stat.expectedRevenue > max.expectedRevenue ? stat : max
                                );
                                return (
                                    <>
                                        <div className="flex items-center gap-3 mt-3">
                                            <img src={most.agent.avatarUrl} className="w-10 h-10 rounded-full object-cover" />
                                            <div>
                                                <p className="text-sm font-black dark:text-slate-100">{most.agent.name}</p>
                                                <p className="text-xs text-slate-400">{selectedCurrency} {most.expectedRevenue.toLocaleString()}</p>
                                            </div>
                                        </div>
                                    </>
                                );
                            })()}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'leadboard' && (
                <div className="space-y-6">
                    {/* Agent Lead Board */}
                    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                        <div className="p-6 border-b border-slate-100 dark:border-slate-800">
                            <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">Agent Lead Board</h3>
                            <p className="text-xs text-slate-400 mt-1">View all agents and their lead status</p>
                        </div>
                        <div className="p-6">
                            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                                {salesAgents.map(agent => {
                                    const agentLeads = leads.filter(l => l.assignedRepId === agent.id);
                                    const leadsByStage = stages.map(stage => ({
                                        stage: stage.name,
                                        color: stage.color,
                                        leads: agentLeads.filter(l => l.stage === stage.name)
                                    }));

                                    const totalValue = agentLeads.reduce((sum, l) => sum + l.estimatedValue, 0);
                                    const completedCount = agentLeads.filter(l => 
                                        l.stage === 'DEPOSIT_RECEIVED' || l.stage === 'AWAITING_SURGERY' || l.stage === 'DISCHARGED'
                                    ).length;

                                    return (
                                        <div key={agent.id} className="bg-slate-50 dark:bg-slate-950/50 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
                                            {/* Agent Header */}
                                            <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                                                <div className="flex items-center gap-3">
                                                    <img src={agent.avatarUrl} className="w-10 h-10 rounded-full object-cover border-2 border-white dark:border-slate-800" />
                                                    <div>
                                                        <p className="text-sm font-black dark:text-slate-100">{agent.name}</p>
                                                        <p className="text-xs text-slate-400">{agentLeads.length} leads</p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Total Value</p>
                                                    <p className="text-sm font-black text-primary-600 dark:text-primary-400">
                                                        {selectedCurrency} {totalValue.toLocaleString()}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Stats */}
                                            <div className="grid grid-cols-2 gap-3 mb-4">
                                                <div className="bg-white dark:bg-slate-900 p-3 rounded-xl">
                                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Completed</p>
                                                    <p className="text-lg font-black text-emerald-600 dark:text-emerald-400">{completedCount}</p>
                                                </div>
                                                <div className="bg-white dark:bg-slate-900 p-3 rounded-xl">
                                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">In Pipeline</p>
                                                    <p className="text-lg font-black text-amber-600 dark:text-amber-400">{agentLeads.length - completedCount}</p>
                                                </div>
                                            </div>

                                            {/* Stage Breakdown */}
                                            <div className="space-y-2">
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Stage Distribution</p>
                                                {leadsByStage.map(({ stage, color, leads: stageLeads }) => (
                                                    <div key={stage} className="flex items-center justify-between">
                                                        <div className="flex items-center gap-2 flex-1">
                                                            <span 
                                                                className="w-2 h-2 rounded-full" 
                                                                style={{ backgroundColor: color }}
                                                            ></span>
                                                            <span className="text-xs font-bold text-slate-600 dark:text-slate-400 truncate">
                                                                {stage.replace(/_/g, ' ')}
                                                            </span>
                                                        </div>
                                                        <span className="text-xs font-black text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-800 px-2 py-0.5 rounded">
                                                            {stageLeads.length}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Detailed Lead View by Stage */}
                    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                        <div className="p-6 border-b border-slate-100 dark:border-slate-800">
                            <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">Leads by Stage</h3>
                        </div>
                        <div className="p-6">
                            <div className="flex space-x-6 overflow-x-auto pb-8 custom-scrollbar">
                                {stages.map((stageConfig) => {
                                    const stageLeads = selectedAgent === 'all' 
                                        ? leads.filter(l => l.stage === stageConfig.name)
                                        : leads.filter(l => l.stage === stageConfig.name && l.assignedRepId === selectedAgent);
                                    
                                    return (
                                        <div key={stageConfig.id} className="min-w-[320px] w-[320px] flex flex-col">
                                            <div className="flex items-center justify-between mb-4 px-2">
                                                <h4 className="font-black text-slate-800 dark:text-slate-200 text-xs uppercase tracking-[0.2em] flex items-center gap-2">
                                                    <span 
                                                        className="w-2.5 h-2.5 rounded-full shadow-lg" 
                                                        style={{ backgroundColor: stageConfig.color }}
                                                    ></span>
                                                    {stageConfig.name.replace(/_/g, ' ')}
                                                </h4>
                                                <span className="bg-slate-200/50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2.5 py-0.5 rounded-lg text-[10px] font-black">
                                                    {stageLeads.length}
                                                </span>
                                            </div>
                                            
                                            <div className="flex-1 bg-slate-100/50 dark:bg-slate-900/40 rounded-2xl p-4 space-y-3 overflow-y-auto max-h-[600px] border border-slate-200/50 dark:border-slate-800/50">
                                                {stageLeads.map(lead => {
                                                    const agent = users.find(u => u.id === lead.assignedRepId);
                                                    return (
                                                        <div 
                                                            key={lead.id} 
                                                            className="bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 hover:shadow-md transition-all"
                                                        >
                                                            <div className="flex items-start justify-between mb-3">
                                                                <div className="flex items-center space-x-2 flex-1">
                                                                    <img 
                                                                        src={lead.patient.avatarUrl} 
                                                                        alt="" 
                                                                        className="w-8 h-8 rounded-full border-2 border-slate-50 dark:border-slate-800 object-cover shadow-sm flex-shrink-0" 
                                                                    />
                                                                    <div className="flex-1 min-w-0">
                                                                        <p className="font-black text-slate-900 dark:text-slate-100 text-xs tracking-tight truncate">
                                                                            {lead.patient.fullName}
                                                                        </p>
                                                                        <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest truncate">
                                                                            {lead.patient.country}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            
                                                            <div className="mb-3">
                                                                <span className="inline-block px-2 py-0.5 bg-primary-50 dark:bg-primary-950/30 text-primary-700 dark:text-primary-400 text-[9px] rounded-lg font-black uppercase tracking-wider">
                                                                    {lead.treatmentInterest}
                                                                </span>
                                                            </div>

                                                            <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 pt-3 border-t border-slate-50 dark:border-slate-800">
                                                                <span className="flex items-center gap-1 text-slate-900 dark:text-slate-200">
                                                                    <Icons.Wallet className="w-3 h-3 text-primary-600" />
                                                                    {lead.estimatedValue} {lead.currency}
                                                                </span>
                                                                {agent && (
                                                                    <div className="flex items-center gap-1">
                                                                        <img src={agent.avatarUrl} className="w-4 h-4 rounded-full object-cover" />
                                                                        <span className="text-[9px] font-bold text-slate-600 dark:text-slate-400 truncate max-w-[80px]">
                                                                            {agent.name.split(' ')[0]}
                                                                        </span>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                                {stageLeads.length === 0 && (
                                                    <div className="text-center py-8 text-slate-400 text-xs italic">
                                                        No leads in this stage
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

const AppContent = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const [userRole, setUserRole] = useState<Role>(Role.ADMIN);
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const { t, language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { leads } = useLeads();
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);

  const selectedLead = leads.find(l => l.id === selectedLeadId) || null;

  const dashboardStats = [
    { title: t('total_revenue'), value: '$124,500', trend: '+12%', trendUp: true, icon: Icons.Wallet },
    { title: t('active_leads'), value: leads.length.toString(), trend: '+5%', trendUp: true, icon: Icons.Users },
    { title: t('surgeries_week'), value: '8', trend: '-2%', trendUp: false, icon: Icons.Activity },
    { title: t('conversion_rate'), value: '18%', trend: '+1.2%', trendUp: true, icon: Icons.Kanban },
  ];

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        if (userRole === Role.SALES) {
          return <AgentDashboard onOpenLead={(l) => setSelectedLeadId(l.id)} />;
        }
        return (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {dashboardStats.map((stat, i) => <StatCard key={i} {...stat} />)}
            </div>
          </div>
        );
      case 'leads':
        return <KanbanBoard onOpenLead={(l) => setSelectedLeadId(l.id)} />;
      case 'my_customers':
        return <MyCustomers onOpenLead={(l) => setSelectedLeadId(l.id)} />;
      case 'operations':
        return <OperationsView />;
      case 'education':
        return <EducationView userRole={userRole} onNavigateToManagement={() => setCurrentView('admin_education')} />;
      case 'admin_customers':
        return <CustomerManagement onOpenLead={(l: any) => setSelectedLeadId(l.id)} />;
      case 'admin_partners':
        return <PartnerManagementView />;
      case 'admin_users':
        return <UserManagement />;
      case 'admin_status':
        return <StatusManagement />;
      case 'admin_reports':
        return <ReportsView />;
      case 'admin_performance':
        return <AgentPerformanceView />;
      case 'admin_hr':
        return <HRRequestsView />;
      case 'admin_finance':
        return <FinanceView />;
      case 'admin_accounting':
        return <AccountingView />;
      case 'admin_education':
        return <EducationManagementView />;
      case 'admin_roles':
        return <RoleManagement />;
      case 'admin_ad_integrations':
        return <AdIntegrationsView />;

      default:
        return <div className="p-16 text-center text-slate-300 dark:text-slate-600 italic uppercase tracking-widest font-bold">Module Under Construction</div>;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50/50 dark:bg-slate-950 transition-colors duration-300">
      <Sidebar 
        currentView={currentView} 
        onChangeView={setCurrentView} 
        userRole={userRole}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      
      <main className="flex-1 ml-0 md:ml-64 flex flex-col h-screen overflow-hidden">
        <header className="h-auto md:h-20 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between px-3 md:px-6 lg:px-10 py-3 md:py-0 flex-shrink-0 z-10 gap-3 md:gap-0">
          <div className="flex items-center gap-3 w-full md:w-auto">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
            >
              <svg className="w-6 h-6 text-slate-700 dark:text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          <div className="flex items-center text-slate-300 dark:text-slate-600 text-[10px] font-black uppercase tracking-[0.2em]">
              <span className="text-slate-900 dark:text-slate-100 uppercase text-xs md:text-[10px]">
                {currentView === 'dashboard' && t('nav_dashboard')}
                {currentView === 'leads' && t('nav_leads')}
                {currentView === 'my_customers' && 'My Customers'}
                {currentView === 'operations' && t('nav_operations')}
                {currentView === 'education' && t('nav_education')}
                {currentView === 'admin_customers' && t('cust_mgmt')}
                {currentView === 'admin_partners' && t('partners_title')}
                {currentView === 'admin_users' && t('user_mgmt')}
                {currentView === 'admin_status' && t('status_mgmt')}
                {currentView === 'admin_reports' && t('reports')}
                {currentView === 'admin_performance' && t('performance_mgmt')}
                {currentView === 'admin_hr' && t('hr_requests')}
                {currentView === 'admin_finance' && t('nav_finance')}
                {currentView === 'admin_accounting' && t('accounting')}
                {currentView === 'admin_education' && t('education_mgmt')}
                {currentView === 'admin_roles' && t('roles_matrix')}
                {currentView === 'admin_ad_integrations' && 'Ad Integrations'}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 md:gap-3 lg:gap-6 w-full md:w-auto">
             {/* Enhanced Theme Switcher */}
             <button 
                onClick={toggleTheme} 
                className="flex items-center gap-1.5 md:gap-2.5 px-2 md:px-3 py-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg md:rounded-xl border border-slate-200 dark:border-slate-700 transition-all group"
                aria-label="Toggle Theme"
             >
                <div className="p-1 md:p-1.5 bg-white dark:bg-slate-900 rounded-lg shadow-sm">
                  {theme === 'dark' ? <Icons.Sun className="w-3.5 h-3.5 md:w-4 md:h-4 text-amber-500" /> : <Icons.Moon className="w-3.5 h-3.5 md:w-4 md:h-4 text-primary-600" />}
                </div>
                <div className="text-left hidden lg:block">
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none mb-0.5">{t('lbl_theme')}</p>
                  <p className="text-[10px] font-bold text-slate-700 dark:text-slate-200 leading-none">
                    {theme === 'dark' ? t('lbl_light_mode') : t('lbl_dark_mode')}
                  </p>
                </div>
             </button>
             
             {/* Extended Language Selector */}
             <select 
                value={language} 
                onChange={(e) => setLanguage(e.target.value as Language)} 
                className="bg-slate-50 dark:bg-slate-800 rounded-lg md:rounded-xl px-1.5 md:px-2 py-1.5 text-[10px] md:text-xs font-bold dark:text-white border border-slate-200 dark:border-slate-700 focus:ring-primary-500"
             >
                <option value="en">EN</option>
                <option value="tr">TR</option>
                <option value="de">DE</option>
                <option value="es">ES</option>
                <option value="fr">FR</option>
                <option value="it">IT</option>
                <option value="bs">BS</option>
                <option value="ru">RU</option>
             </select>

             {/* Notification Bell */}
             <NotificationBell />

             <div className="flex items-center bg-slate-100/80 dark:bg-slate-800/80 rounded-lg md:rounded-xl p-0.5 md:p-1 border border-slate-200 dark:border-slate-700">
                <button onClick={() => setUserRole(Role.SALES)} className={`px-2 md:px-3 lg:px-4 py-1 md:py-1.5 rounded-md md:rounded-lg text-[9px] md:text-[10px] font-black uppercase transition-all ${userRole === Role.SALES ? 'bg-white dark:bg-slate-900 text-primary-600 shadow-sm' : 'text-slate-400'}`}>{t('role_agent')}</button>
                <button onClick={() => setUserRole(Role.ADMIN)} className={`px-2 md:px-3 lg:px-4 py-1 md:py-1.5 rounded-md md:rounded-lg text-[9px] md:text-[10px] font-black uppercase transition-all ${userRole === Role.ADMIN ? 'bg-white dark:bg-slate-900 text-purple-600 shadow-sm' : 'text-slate-400'}`}>{t('role_admin')}</button>
             </div>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-4 md:p-6 lg:p-10 bg-slate-50/50 dark:bg-slate-950">
          {renderContent()}
        </div>
      </main>

      {selectedLead && (
        <PatientModal lead={selectedLead} onClose={() => setSelectedLeadId(null)} />
      )}
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <LanguageProvider>
            <ToastProvider>
              <NotificationProvider>
                <UserProvider>
                  <LeadProvider>
                    <PartnerProvider>
                      <StatusProvider>
                        <EducationProvider>
                          <AppContent />
                        </EducationProvider>
                      </StatusProvider>
                    </PartnerProvider>
                  </LeadProvider>
                </UserProvider>
              </NotificationProvider>
            </ToastProvider>
          </LanguageProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
