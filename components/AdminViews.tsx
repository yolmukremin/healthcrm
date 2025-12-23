
import React, { useState, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { MOCK_USERS, MOCK_LEADS, MOCK_HR_REQUESTS, MOCK_EXPENSES, Icons } from '../constants';
import { Role, User, LeadStage, Lead, HRRequest, Expense, Currency, EducationCategory, EducationItem, EducationDocument, StageConfig, UserPermissions, AdPlatform, AdAccount, ImportedLead } from '../types';
import { usePartners } from '../contexts/PartnerContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell } from 'recharts';
import { useTheme } from '../contexts/ThemeContext';
import { useStatus } from '../contexts/StatusContext';
import { useUsers } from '../contexts/UserContext';
import { useLeads } from '../contexts/LeadContext';
import { useEducation } from '../contexts/EducationContext';
import { exportLeadsToCSV, exportExpensesToCSV } from '../utils/export';
import { useToast } from '../components/Toast';
import { detectCountryFromPhone } from '../utils/phoneCountry';
import { useNotifications } from '../contexts/NotificationContext';

// --- CUSTOMER MANAGEMENT ---
export const CustomerManagement = ({ onOpenLead }: { onOpenLead: (l: Lead) => void }) => {
  const { t } = useTranslation();
  const { leads, bulkAssignLeads } = useLeads();
  const { users } = useUsers();
  const { stages } = useStatus();
  const { showToast } = useToast();
  const { addNotification } = useNotifications();

  // Filter states
  const [selectedAgent, setSelectedAgent] = useState<string>('all');
  const [selectedStage, setSelectedStage] = useState<string>('all');
  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [createdDateStart, setCreatedDateStart] = useState<string>('');
  const [createdDateEnd, setCreatedDateEnd] = useState<string>('');
  const [updatedDateStart, setUpdatedDateStart] = useState<string>('');
  const [updatedDateEnd, setUpdatedDateEnd] = useState<string>('');

  // Bulk selection states
  const [selectedLeads, setSelectedLeads] = useState<Set<string>>(new Set());
  const [isBulkAssignModalOpen, setIsBulkAssignModalOpen] = useState(false);
  const [assignToAgent, setAssignToAgent] = useState<string>('');

  const salesAgents = users.filter(u => u.role === Role.SALES);
  const uniqueCountries = Array.from(new Set(leads.map(l => l.patient.country)));

  // Filtered leads
  const filteredLeads = useMemo(() => {
    return leads.filter(lead => {
      // Agent filter
      if (selectedAgent === 'unassigned') {
        // Show only leads that are unassigned (empty, null, undefined, or invalid agent ID)
        const hasValidAgent = lead.assignedRepId && 
                             lead.assignedRepId.trim() !== '' && 
                             users.some(u => u.id === lead.assignedRepId);
        if (hasValidAgent) return false;
      } else if (selectedAgent !== 'all' && lead.assignedRepId !== selectedAgent) {
        return false;
      }

      // Stage filter
      if (selectedStage !== 'all' && lead.stage !== selectedStage) return false;

      // Country filter
      if (selectedCountry !== 'all' && lead.patient.country !== selectedCountry) return false;

      // Created date filter
      if (createdDateStart) {
        const leadDate = new Date(lead.createdAt);
        const startDate = new Date(createdDateStart);
        if (leadDate < startDate) return false;
      }
      if (createdDateEnd) {
        const leadDate = new Date(lead.createdAt);
        const endDate = new Date(createdDateEnd);
        endDate.setHours(23, 59, 59, 999);
        if (leadDate > endDate) return false;
      }

      // Updated date filter
      if (updatedDateStart) {
        const leadDate = new Date(lead.updatedAt);
        const startDate = new Date(updatedDateStart);
        if (leadDate < startDate) return false;
      }
      if (updatedDateEnd) {
        const leadDate = new Date(lead.updatedAt);
        const endDate = new Date(updatedDateEnd);
        endDate.setHours(23, 59, 59, 999);
        if (leadDate > endDate) return false;
      }

      return true;
    });
  }, [leads, selectedAgent, selectedStage, selectedCountry, createdDateStart, createdDateEnd, updatedDateStart, updatedDateEnd, users]);

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedLeads(new Set(filteredLeads.map(l => l.id)));
    } else {
      setSelectedLeads(new Set());
    }
  };

  const handleSelectLead = (leadId: string, checked: boolean) => {
    const newSelected = new Set(selectedLeads);
    if (checked) {
      newSelected.add(leadId);
    } else {
      newSelected.delete(leadId);
    }
    setSelectedLeads(newSelected);
  };

  const handleBulkAssign = () => {
    if (!assignToAgent) {
      showToast(t('adminViews.customerManagement.validation.pleaseSelectAgent'), 'error');
      return;
    }
    if (selectedLeads.size === 0) {
      showToast(t('adminViews.customerManagement.validation.pleaseSelectAtLeastOneLead'), 'error');
      return;
    }
    
    const assignedLeads = leads.filter(l => selectedLeads.has(l.id));
    const agent = users.find(u => u.id === assignToAgent);
    
    bulkAssignLeads(Array.from(selectedLeads), assignToAgent);
    
    // Send notification to agent
    if (agent) {
      addNotification({
        type: 'info',
        title: t('adminViews.customerManagement.validation.newCustomerAssignment'),
        message: t('adminViews.customerManagement.validation.newCustomersAssigned', { count: selectedLeads.size }),
        userId: assignToAgent,
        actionUrl: '/leads'
      });
    }
    
    showToast(t('adminViews.customerManagement.validation.leadsAssignedSuccess', { count: selectedLeads.size }), 'success');
    setSelectedLeads(new Set());
    setIsBulkAssignModalOpen(false);
    setAssignToAgent('');
  };

  const handleClearFilters = () => {
    setSelectedAgent('all');
    setSelectedStage('all');
    setSelectedCountry('all');
    setCreatedDateStart('');
    setCreatedDateEnd('');
    setUpdatedDateStart('');
    setUpdatedDateEnd('');
  };

  const handleExport = () => {
    try {
      exportLeadsToCSV(filteredLeads);
      showToast(t('adminViews.customerManagement.validation.leadsExportedSuccess'), 'success');
    } catch (error) {
      showToast(t('adminViews.customerManagement.validation.failedToExportLeads'), 'error');
    }
  };

  // Duplicate detection
  const findDuplicates = useMemo(() => {
    const duplicates: { email: string; phone: string; leads: Lead[] }[] = [];
    const emailMap = new Map<string, Lead[]>();
    const phoneMap = new Map<string, Lead[]>();

    leads.forEach(lead => {
      const email = lead.patient.email.toLowerCase();
      const phone = lead.patient.phone.replace(/[^\d+]/g, '');

      if (!emailMap.has(email)) emailMap.set(email, []);
      emailMap.get(email)!.push(lead);

      if (!phoneMap.has(phone)) phoneMap.set(phone, []);
      phoneMap.get(phone)!.push(lead);
    });

    emailMap.forEach((leadList, email) => {
      if (leadList.length > 1) {
        duplicates.push({ email, phone: '', leads: leadList });
      }
    });

    phoneMap.forEach((leadList, phone) => {
      if (leadList.length > 1) {
        const existing = duplicates.find(d => d.leads.some(l => l.patient.phone.replace(/[^\d+]/g, '') === phone));
        if (!existing) {
          duplicates.push({ email: '', phone, leads: leadList });
        }
      }
    });

    return duplicates;
  }, [leads]);

  const allSelected = filteredLeads.length > 0 && selectedLeads.size === filteredLeads.length;
  const someSelected = selectedLeads.size > 0 && selectedLeads.size < filteredLeads.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0">
        <h2 className="text-lg md:text-xl font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">{t('cust_mgmt')}</h2>
        <div className="flex flex-wrap gap-2 md:gap-3 w-full sm:w-auto">
          {selectedLeads.size > 0 && (
            <button
              onClick={() => setIsBulkAssignModalOpen(true)}
              className="flex-1 sm:flex-none px-4 md:px-6 py-2.5 md:py-3 bg-primary-600 text-white rounded-xl md:rounded-2xl text-[9px] md:text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-lg flex items-center justify-center gap-1.5 md:gap-2"
            >
              <Icons.Users className="w-3.5 h-3.5 md:w-4 md:h-4" />
              <span className="truncate">{t('lbl_bulk_reassign')} ({selectedLeads.size})</span>
            </button>
          )}
          <button
            onClick={handleExport}
            className="flex-1 sm:flex-none px-4 md:px-6 py-2.5 md:py-3 bg-slate-900 dark:bg-slate-800 text-white rounded-xl md:rounded-2xl text-[9px] md:text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-lg flex items-center justify-center gap-1.5 md:gap-2"
          >
            <Icons.FileText className="w-3.5 h-3.5 md:w-4 md:h-4" />
            {t('btn_export')}
          </button>
          {findDuplicates.length > 0 && (
            <div className="flex-1 sm:flex-none px-4 md:px-6 py-2.5 md:py-3 bg-amber-500 text-white rounded-xl md:rounded-2xl text-[9px] md:text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 md:gap-2">
              <Icons.AlertCircle className="w-3.5 h-3.5 md:w-4 md:h-4" />
              {findDuplicates.length} {t('adminViews.customerManagement.duplicates')}
            </div>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-900 p-3 md:p-4 lg:p-6 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 md:space-y-4">
        <div className="flex items-center justify-between mb-3 md:mb-4">
          <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">{t('adminViews.customerManagement.filters')}</h3>
          <button
            onClick={handleClearFilters}
            className="px-3 md:px-4 py-1.5 md:py-2 text-[9px] md:text-[10px] font-black uppercase text-slate-400 hover:text-rose-500 transition-colors"
          >
            {t('adminViews.customerManagement.clearAll')}
          </button>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          {/* Agent Filter */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('filter_agent')}</label>
            <select
              value={selectedAgent}
              onChange={(e) => setSelectedAgent(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs font-bold dark:text-slate-100"
            >
              <option value="all">{t('perf_all_agents')}</option>
              <option value="unassigned">{t('adminViews.customerManagement.unassigned')}</option>
              {salesAgents.map(agent => (
                <option key={agent.id} value={agent.id}>{agent.name}</option>
              ))}
            </select>
          </div>

          {/* Stage Filter */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('filter_status')}</label>
            <select
              value={selectedStage}
              onChange={(e) => setSelectedStage(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs font-bold dark:text-slate-100"
            >
              <option value="all">{t('perf_all_statuses')}</option>
              {stages.map(stage => (
                <option key={stage.id} value={stage.name}>{stage.name.replace(/_/g, ' ')}</option>
              ))}
            </select>
          </div>

          {/* Country Filter */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('col_country')}</label>
            <select
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs font-bold dark:text-slate-100"
            >
              <option value="all">{t('adminViews.customerManagement.allCountries')}</option>
              {uniqueCountries.map(country => (
                <option key={country} value={country}>{country}</option>
              ))}
            </select>
          </div>

          {/* Created Date Start */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('filter_created_range')} - Start</label>
            <input
              type="date"
              value={createdDateStart}
              onChange={(e) => setCreatedDateStart(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs font-bold dark:text-slate-100"
            />
          </div>

          {/* Created Date End */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('filter_created_range')} - End</label>
            <input
              type="date"
              value={createdDateEnd}
              onChange={(e) => setCreatedDateEnd(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs font-bold dark:text-slate-100"
            />
          </div>

          {/* Updated Date Start */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('filter_updated_range')} - Start</label>
            <input
              type="date"
              value={updatedDateStart}
              onChange={(e) => setUpdatedDateStart(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs font-bold dark:text-slate-100"
            />
          </div>

          {/* Updated Date End */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('filter_updated_range')} - End</label>
            <input
              type="date"
              value={updatedDateEnd}
              onChange={(e) => setUpdatedDateEnd(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs font-bold dark:text-slate-100"
            />
          </div>
        </div>

        {/* Results count */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
            Showing {filteredLeads.length} of {leads.length} customers
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm animate-in fade-in duration-300">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800">
          <thead className="bg-slate-50 dark:bg-slate-950/50">
            <tr>
              <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-left w-10 md:w-12">
                <input
                  type="checkbox"
                  checked={allSelected}
                  ref={(input) => {
                    if (input) input.indeterminate = someSelected;
                  }}
                  onChange={(e) => handleSelectAll(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                />
              </th>
              <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-left text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('col_customer')}</th>
              <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-left text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest hidden md:table-cell">{t('col_country')}</th>
              <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-left text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('col_stage')}</th>
              <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-left text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest hidden lg:table-cell">{t('col_rep')}</th>
              <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-left text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest hidden xl:table-cell">{t('col_created_at')}</th>
              <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-left text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest hidden xl:table-cell">{t('col_updated_at')}</th>
              <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-right text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('col_actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredLeads.map(lead => {
              const agent = users.find(u => u.id === lead.assignedRepId);
              const isSelected = selectedLeads.has(lead.id);
              return (
                <tr 
                  key={lead.id} 
                  className={`hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors ${isSelected ? 'bg-primary-50/30 dark:bg-primary-950/20' : ''}`}
                >
                  <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={(e) => handleSelectLead(lead.id, e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                    />
                  </td>
                  <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5">
                    <div className="flex items-center gap-2 md:gap-3">
                      <img src={lead.patient.avatarUrl} className="w-8 h-8 md:w-10 md:h-10 rounded-full border-2 border-white dark:border-slate-800 object-cover flex-shrink-0" />
                      <div className="min-w-0">
                        <span className="text-xs md:text-sm font-bold dark:text-slate-200 block truncate">{lead.patient.fullName}</span>
                        <span className="text-[9px] md:text-xs text-slate-400 md:hidden">{lead.patient.country}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-xs md:text-sm dark:text-slate-400 hidden md:table-cell">{lead.patient.country}</td>
                  <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5">
                    <span className="px-2 md:px-3 py-0.5 md:py-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-[9px] md:text-[10px] font-black uppercase text-slate-500">
                      {lead.stage.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5 hidden lg:table-cell">
                    {agent ? (
                      <div className="flex items-center gap-2">
                        <img src={agent.avatarUrl} className="w-5 h-5 md:w-6 md:h-6 rounded-full object-cover" />
                        <span className="text-xs font-bold dark:text-slate-200 truncate">{agent.name}</span>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400 italic">{t('adminViews.customerManagement.unassigned')}</span>
                    )}
                  </td>
                  <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-[9px] md:text-xs dark:text-slate-400 hidden xl:table-cell">{new Date(lead.createdAt).toLocaleDateString()}</td>
                  <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-[9px] md:text-xs dark:text-slate-400 hidden xl:table-cell">{new Date(lead.updatedAt).toLocaleDateString()}</td>
                  <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-right">
                    <button onClick={() => onOpenLead(lead)} className="px-2 md:px-4 py-1.5 md:py-2 bg-primary-600 text-white rounded-lg md:rounded-xl text-[9px] md:text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all whitespace-nowrap">
                      {t('tab_overview')}
                    </button>
                  </td>
                </tr>
              );
            })}
            {filteredLeads.length === 0 && (
              <tr>
                <td colSpan={8} className="px-8 py-16 text-center">
                  <Icons.Users className="w-12 h-12 mx-auto mb-4 opacity-10" />
                  <p className="text-sm font-bold text-slate-300 uppercase tracking-widest">{t('adminViews.customerManagement.noCustomersFound')}</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
        </div>
      </div>

      {/* Bulk Assign Modal */}
      {isBulkAssignModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 md:p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-2xl md:rounded-[2.5rem] shadow-2xl w-full max-w-md overflow-hidden border border-slate-200 dark:border-slate-800 p-4 md:p-6 lg:p-8 space-y-4 md:space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">{t('lbl_bulk_reassign')}</h3>
              <button onClick={() => setIsBulkAssignModalOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                <svg className="w-6 h-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {t('lbl_items_selected')}: <span className="font-black text-primary-600">{selectedLeads.size}</span>
              </p>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('lbl_select_agent')}</label>
                <select
                  value={assignToAgent}
                  onChange={(e) => setAssignToAgent(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm font-bold dark:text-slate-100"
                >
                  <option value="">{t('adminViews.customerManagement.bulkAssign.selectAgent')}</option>
                  {salesAgents.map(agent => (
                    <option key={agent.id} value={agent.id}>{agent.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <button
                onClick={handleBulkAssign}
                className="flex-1 py-4 bg-primary-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-primary-900/20 hover:scale-[1.02] transition-all"
              >
                {t('btn_reassign')}
              </button>
              <button
                onClick={() => setIsBulkAssignModalOpen(false)}
                className="px-8 py-4 text-slate-400 font-black uppercase text-[10px] tracking-widest hover:text-slate-600 transition-colors"
              >
                {t('btn_cancel')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Duplicate Detection Section */}
      {findDuplicates.length > 0 && (
        <div className="bg-amber-50 dark:bg-amber-900/20 border-2 border-amber-200 dark:border-amber-800 rounded-2xl md:rounded-3xl p-4 md:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm md:text-base font-black text-amber-900 dark:text-amber-200 uppercase tracking-widest flex items-center gap-2">
              <Icons.AlertCircle className="w-5 h-5 text-amber-600" />
              {t('adminViews.customerManagement.potentialDuplicatesFound')}
            </h3>
            <span className="px-3 py-1 bg-amber-600 text-white rounded-lg text-xs font-black">
              {findDuplicates.length}
            </span>
          </div>
          <div className="space-y-3 max-h-64 overflow-y-auto custom-scrollbar">
            {findDuplicates.map((dup, idx) => (
              <div key={idx} className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-amber-200 dark:border-amber-800">
                <p className="text-xs font-bold text-amber-900 dark:text-amber-200 mb-2">
                  {dup.email ? `${t('adminViews.customerManagement.email')} ${dup.email}` : `${t('adminViews.customerManagement.phone')} ${dup.phone}`}
                </p>
                <div className="space-y-2">
                  {dup.leads.map(lead => (
                    <div key={lead.id} className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-800 rounded-lg">
                      <div className="flex items-center gap-2">
                        <img src={lead.patient.avatarUrl} className="w-6 h-6 rounded-full" />
                        <div>
                          <p className="text-xs font-bold text-slate-900 dark:text-slate-100">{lead.patient.fullName}</p>
                          <p className="text-[10px] text-slate-400">{lead.patient.email} • {lead.patient.phone}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => onOpenLead(lead)}
                        className="px-3 py-1 bg-primary-600 text-white rounded-lg text-[10px] font-black uppercase"
                      >
                        {t('myCustomers.table.view')}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// --- USER MANAGEMENT ---
export const UserManagement = () => {
  const { t } = useTranslation();
  const { users, addUser, updateUser, deleteUser } = useUsers();
  const { showToast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: Role.SALES,
    password: '',
    confirmPassword: '',
    officeLocation: '',
    languages: [] as string[]
  });

  const handleOpenAdd = () => {
    setEditingUser(null);
    setFormData({
      name: '',
      email: '',
      role: Role.SALES,
      password: '',
      confirmPassword: '',
      officeLocation: '',
      languages: []
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (user: User) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      role: user.role,
      password: '',
      confirmPassword: '',
      officeLocation: user.officeLocation || '',
      languages: user.languages || []
    });
    setIsModalOpen(true);
  };

  const handleSave = () => {
    // Validation
    if (!formData.name.trim()) {
      showToast(t('adminViews.userManagement.validation.nameRequired'), 'error');
      return;
    }
    if (!formData.email.trim()) {
      showToast(t('adminViews.userManagement.validation.emailRequired'), 'error');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      showToast(t('adminViews.userManagement.validation.invalidEmailFormat'), 'error');
      return;
    }
    if (!editingUser && !formData.password) {
      showToast(t('adminViews.userManagement.validation.passwordRequiredForNew'), 'error');
      return;
    }
    if (formData.password && formData.password !== formData.confirmPassword) {
      showToast(t('adminViews.userManagement.validation.passwordsDoNotMatch'), 'error');
      return;
    }

    if (editingUser) {
      updateUser(editingUser.id, {
        name: formData.name,
        email: formData.email,
        role: formData.role,
        officeLocation: formData.officeLocation,
        languages: formData.languages
      });
      showToast(t('adminViews.userManagement.validation.userUpdatedSuccess'), 'success');
    } else {
      addUser({
        name: formData.name,
        email: formData.email,
        role: formData.role,
        password: formData.password,
        officeLocation: formData.officeLocation,
        languages: formData.languages
      });
      showToast(t('adminViews.userManagement.validation.userAddedSuccess'), 'success');
    }
    setIsModalOpen(false);
  };

  const handleDelete = (userId: string, userName: string) => {
    if (window.confirm(t('adminViews.userManagement.deleteConfirm', { userName }))) {
      deleteUser(userId);
      showToast(t('adminViews.userManagement.validation.userDeletedSuccess'), 'success');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0">
        <h2 className="text-lg md:text-xl font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">{t('user_mgmt')}</h2>
        <button
          onClick={handleOpenAdd}
          className="w-full sm:w-auto px-4 md:px-6 py-2.5 md:py-3 bg-primary-600 text-white rounded-xl md:rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-lg flex items-center justify-center gap-2"
        >
          <Icons.Plus className="w-3.5 h-3.5 md:w-4 md:h-4" />
          {t('btn_add_user')}
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800">
            <thead className="bg-slate-50 dark:bg-slate-950/50">
              <tr>
                <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-left text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('lbl_username')}</th>
                <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-left text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest hidden sm:table-cell">{t('lbl_email')}</th>
                <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-left text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('lbl_role')}</th>
                <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-left text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest hidden md:table-cell">Languages</th>
                <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-left text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest hidden md:table-cell">{t('col_status')}</th>
                <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-right text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('col_actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.map(user => (
                <tr key={user.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5">
                    <div className="flex items-center gap-2 md:gap-3">
                      <img src={user.avatarUrl} className="w-7 h-7 md:w-8 md:h-8 rounded-full object-cover flex-shrink-0" />
                      <div className="min-w-0">
                        <span className="text-xs md:text-sm font-bold dark:text-slate-200 block truncate">{user.name}</span>
                        <span className="text-[9px] md:text-xs text-slate-400 sm:hidden">{user.email}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-xs md:text-sm dark:text-slate-400 hidden sm:table-cell">{user.email}</td>
                  <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5">
                    <span className="px-2 py-0.5 md:py-1 bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 rounded text-[8px] md:text-[9px] font-black uppercase tracking-widest">
                      {user.role}
                    </span>
                  </td>
                  <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5 hidden md:table-cell">
                    <div className="flex flex-wrap gap-1">
                      {user.languages && user.languages.length > 0 ? (
                        user.languages.map(lang => (
                          <span key={lang} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded text-[8px] md:text-[9px] font-bold uppercase">
                            {lang.toUpperCase()}
                          </span>
                        ))
                      ) : (
                        <span className="text-[9px] text-slate-400 italic">No languages</span>
                      )}
                    </div>
                  </td>
                  <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5 hidden md:table-cell">
                    <span className={`text-[9px] md:text-[10px] font-black uppercase ${user.status === 'ACTIVE' ? 'text-emerald-500' : 'text-slate-400'}`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-right">
                    <div className="flex items-center justify-end gap-1.5 md:gap-2">
                      <button
                        onClick={() => handleOpenEdit(user)}
                        className="px-2 md:px-3 lg:px-4 py-1.5 md:py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg md:rounded-xl text-[9px] md:text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
                      >
                        {t('lbl_edit')}
                      </button>
                      <button
                        onClick={() => handleDelete(user.id, user.name)}
                        className="px-2 md:px-3 lg:px-4 py-1.5 md:py-2 bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 rounded-lg md:rounded-xl text-[9px] md:text-[10px] font-black uppercase tracking-widest hover:bg-rose-200 dark:hover:bg-rose-900/50 transition-all"
                      >
                        Del
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 md:p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-2xl md:rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 dark:border-slate-800 p-4 md:p-6 lg:p-8 space-y-4 md:space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">
                {editingUser ? t('adminViews.userManagement.editUser') : t('adminViews.userManagement.addNewUser')}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                <svg className="w-6 h-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('lbl_username')}</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm font-bold dark:text-slate-100"
                      placeholder={t('adminViews.userManagement.placeholders.fullName')}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('lbl_email')}</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm font-bold dark:text-slate-100"
                      placeholder={t('adminViews.userManagement.placeholders.email')}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('lbl_role')}</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({...formData, role: e.target.value as Role})}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 md:px-4 py-2.5 md:py-3 text-xs md:text-sm font-bold dark:text-slate-100"
                  >
                    {Object.values(Role).map(role => (
                      <option key={role} value={role}>{role}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Office Location</label>
                  <input
                    type="text"
                    value={formData.officeLocation}
                    onChange={(e) => setFormData({...formData, officeLocation: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 md:px-4 py-2.5 md:py-3 text-xs md:text-sm font-bold dark:text-slate-100"
                      placeholder={t('adminViews.userManagement.placeholders.officeLocation')}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Languages</label>
                <div className="flex flex-wrap gap-2">
                  {['en', 'tr', 'de', 'es', 'fr', 'it', 'bs', 'ru'].map(lang => (
                    <label key={lang} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.languages.includes(lang)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setFormData({...formData, languages: [...formData.languages, lang]});
                          } else {
                            setFormData({...formData, languages: formData.languages.filter(l => l !== lang)});
                          }
                        }}
                        className="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                      />
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">{lang}</span>
                    </label>
                  ))}
                </div>
              </div>

              {!editingUser && (
                <>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('lbl_password')}</label>
                    <input
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm font-bold dark:text-slate-100"
                      placeholder={t('adminViews.userManagement.placeholders.password')}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('lbl_confirm_password')}</label>
                    <input
                      type="password"
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm font-bold dark:text-slate-100"
                      placeholder={t('adminViews.userManagement.placeholders.confirmPassword')}
                    />
                  </div>
                </>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 md:gap-4 pt-4">
              <button
                onClick={handleSave}
                className="flex-1 py-3 md:py-4 bg-primary-600 text-white rounded-xl md:rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-primary-900/20 hover:scale-[1.02] transition-all"
              >
                {editingUser ? t('adminViews.userManagement.updateUser') : t('adminViews.userManagement.addUser')}
              </button>
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-6 md:px-8 py-3 md:py-4 text-slate-400 font-black uppercase text-[10px] tracking-widest hover:text-slate-600 transition-colors"
              >
                {t('btn_cancel')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- STATUS MANAGEMENT ---
export const StatusManagement = () => {
  const { t } = useTranslation();
  const { stages, addStage, updateStage, deleteStage } = useStatus();
  const { showToast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStage, setEditingStage] = useState<StageConfig | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    color: '#6366f1'
  });

  const handleOpenAdd = () => {
    setEditingStage(null);
    setFormData({
      name: '',
      color: '#6366f1'
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (stage: StageConfig) => {
    setEditingStage(stage);
    setFormData({
      name: stage.name.replace(/_/g, ' '),
      color: stage.color
    });
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formData.name.trim()) {
      showToast(t('adminViews.statusManagement.validation.stageNameRequired'), 'error');
      return;
    }

    if (editingStage) {
      updateStage(editingStage.id, formData.name, formData.color);
      showToast(t('adminViews.statusManagement.validation.stageUpdatedSuccess'), 'success');
    } else {
      addStage(formData.name, formData.color);
      showToast(t('adminViews.statusManagement.validation.stageAddedSuccess'), 'success');
    }
    setIsModalOpen(false);
  };

  const handleDelete = (stageId: string, stageName: string) => {
    if (window.confirm(t('adminViews.statusManagement.deleteConfirm', { stageName: stageName.replace(/_/g, ' ') }))) {
      deleteStage(stageId);
      showToast(t('adminViews.statusManagement.validation.stageDeletedSuccess'), 'success');
    }
  };

  const presetColors = [
    '#6366f1', '#0ea5e9', '#a855f7', '#f59e0b', '#10b981', '#f43f5e',
    '#64748b', '#ec4899', '#14b8a6', '#f97316', '#8b5cf6', '#06b6d4'
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0">
        <h2 className="text-lg md:text-xl font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">{t('status_mgmt')}</h2>
        <button
          onClick={handleOpenAdd}
          className="w-full sm:w-auto px-4 md:px-6 py-2.5 md:py-3 bg-primary-600 text-white rounded-xl md:rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-lg flex items-center justify-center gap-2"
        >
          <Icons.Plus className="w-3.5 h-3.5 md:w-4 md:h-4" />
          {t('btn_add_stage')}
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 p-3 md:p-4 lg:p-8 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="space-y-3 md:space-y-4">
          {stages.map(stage => (
            <div key={stage.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3 md:p-4 bg-slate-50 dark:bg-slate-800 rounded-xl md:rounded-2xl border border-slate-100 dark:border-slate-700">
              <div className="flex items-center gap-3 md:gap-4 flex-1 min-w-0">
                <div className="w-6 h-6 md:w-8 md:h-8 rounded-lg shadow-inner border-2 border-white dark:border-slate-700 flex-shrink-0" style={{ backgroundColor: stage.color }}></div>
                <span className="text-xs md:text-sm font-black dark:text-slate-200 uppercase tracking-tight truncate">{stage.name.replace(/_/g, ' ')}</span>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  onClick={() => handleOpenEdit(stage)}
                  className="flex-1 sm:flex-none px-3 md:px-4 py-1.5 md:py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg md:rounded-xl text-[9px] md:text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 dark:hover:bg-slate-600 transition-all"
                >
                  {t('lbl_edit')}
                </button>
                <button
                  onClick={() => handleDelete(stage.id, stage.name)}
                  className="flex-1 sm:flex-none px-3 md:px-4 py-1.5 md:py-2 bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 rounded-lg md:rounded-xl text-[9px] md:text-[10px] font-black uppercase tracking-widest hover:bg-rose-200 dark:hover:bg-rose-900/50 transition-all"
                >
                  {t('adminViews.statusManagement.delete')}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add/Edit Stage Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 md:p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-2xl md:rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 dark:border-slate-800 p-4 md:p-6 lg:p-8 space-y-4 md:space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">
                {editingStage ? t('adminViews.statusManagement.editStage') : t('adminViews.statusManagement.addNewStage')}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                <svg className="w-6 h-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Stage Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm font-bold dark:text-slate-100"
                      placeholder={t('adminViews.statusManagement.placeholders.stageName')}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Color</label>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={formData.color}
                      onChange={(e) => setFormData({...formData, color: e.target.value})}
                      className="w-16 h-16 rounded-xl border-2 border-slate-200 dark:border-slate-700 cursor-pointer"
                    />
                    <div className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm font-bold dark:text-slate-100">
                      {formData.color}
                    </div>
                  </div>
                  <div className="grid grid-cols-6 gap-2">
                    {presetColors.map(color => (
                      <button
                        key={color}
                        onClick={() => setFormData({...formData, color})}
                        className={`w-10 h-10 rounded-lg border-2 transition-all ${
                          formData.color === color 
                            ? 'border-slate-900 dark:border-slate-100 scale-110' 
                            : 'border-slate-200 dark:border-slate-700 hover:scale-105'
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 md:gap-4 pt-4">
              <button
                onClick={handleSave}
                className="flex-1 py-3 md:py-4 bg-primary-600 text-white rounded-xl md:rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-primary-900/20 hover:scale-[1.02] transition-all"
              >
                {editingStage ? t('adminViews.statusManagement.updateStage') : t('adminViews.statusManagement.addStage')}
              </button>
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-6 md:px-8 py-3 md:py-4 text-slate-400 font-black uppercase text-[10px] tracking-widest hover:text-slate-600 transition-colors"
              >
                {t('btn_cancel')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- REPORTS VIEW ---
export const ReportsView = () => {
  const { t } = useTranslation();
  const { leads } = useLeads();
  const { theme } = useTheme();
  const [dateRange, setDateRange] = useState<'week' | 'month' | 'quarter' | 'year'>('month');

  const revenueBySource = useMemo(() => {
    const sources = leads.reduce((acc, lead) => {
      const source = lead.source.replace(/_/g, ' ');
      if (!acc[source]) {
        acc[source] = { name: source, revenue: 0, count: 0 };
      }
      acc[source].revenue += lead.estimatedValue;
      acc[source].count += 1;
      return acc;
    }, {} as Record<string, { name: string; revenue: number; count: number }>);
    return Object.values(sources);
  }, [leads]);

  const stageDistribution = useMemo(() => {
    const stages = leads.reduce((acc, lead) => {
      const stage = lead.stage.replace(/_/g, ' ');
      acc[stage] = (acc[stage] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    return Object.entries(stages).map(([name, value]) => ({ name, value }));
  }, [leads]);

  const monthlyRevenue = [
    { month: 'Jan', revenue: 45000 },
    { month: 'Feb', revenue: 52000 },
    { month: 'Mar', revenue: 48000 },
    { month: 'Apr', revenue: 61000 },
    { month: 'May', revenue: 55000 },
    { month: 'Jun', revenue: 67000 },
    { month: 'Jul', revenue: 72000 },
    { month: 'Aug', revenue: 68000 },
    { month: 'Sep', revenue: 75000 },
    { month: 'Oct', revenue: 82000 },
    { month: 'Nov', revenue: 124500 },
    { month: 'Dec', revenue: 98000 }
  ];

  const COLORS = ['#045b62', '#0ea5e9', '#a855f7', '#f59e0b', '#10b981', '#f43f5e'];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase">{t('reports')}</h2>
          <p className="text-xs text-slate-400 font-medium mt-1">Business Intelligence & Analytics Dashboard</p>
        </div>
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-full md:w-auto">
          {(['week', 'month', 'quarter', 'year'] as const).map(range => (
            <button
              key={range}
              onClick={() => setDateRange(range)}
              className={`flex-1 md:flex-none px-4 md:px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                dateRange === range
                  ? 'bg-white dark:bg-slate-900 text-primary-600 shadow-sm'
                  : 'text-slate-400'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <div className="bg-white dark:bg-slate-900 p-4 md:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Total Revenue</p>
          <h3 className="text-2xl md:text-3xl font-black text-slate-800 dark:text-slate-100 break-words">€{monthlyRevenue.reduce((sum, m) => sum + m.revenue, 0).toLocaleString()}</h3>
          <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold mt-2">+18.5% vs last period</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 md:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Active Leads</p>
          <h3 className="text-2xl md:text-3xl font-black text-slate-800 dark:text-slate-100">{leads.length}</h3>
          <p className="text-xs text-primary-600 dark:text-primary-400 font-bold mt-2">+12% vs last period</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 md:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Conversion Rate</p>
          <h3 className="text-2xl md:text-3xl font-black text-slate-800 dark:text-slate-100">
            {leads.length > 0 
              ? ((leads.filter(l => l.stage === 'DEPOSIT_RECEIVED' || l.stage === 'AWAITING_SURGERY').length / leads.length) * 100).toFixed(1)
              : 0}%
          </h3>
          <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold mt-2">+2.3% vs last period</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 md:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Avg Deal Size</p>
          <h3 className="text-2xl md:text-3xl font-black text-slate-800 dark:text-slate-100">
            €{leads.length > 0 
              ? (leads.reduce((sum, l) => sum + l.estimatedValue, 0) / leads.length).toFixed(0)
              : 0}
          </h3>
          <p className="text-xs text-slate-400 font-bold mt-2">Stable</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        <div className="bg-white dark:bg-slate-900 p-4 md:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest mb-6">{t('rev_overview')}</h3>
          <div className="w-full overflow-x-auto">
            <ResponsiveContainer width="100%" minHeight={300} height={300}>
              <BarChart data={monthlyRevenue} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#334155' : '#e2e8f0'} />
                <XAxis 
                  dataKey="month" 
                  stroke={theme === 'dark' ? '#94a3b8' : '#64748b'}
                  tick={{ fontSize: 11 }}
                />
                <YAxis 
                  stroke={theme === 'dark' ? '#94a3b8' : '#64748b'}
                  tick={{ fontSize: 11 }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: theme === 'dark' ? '#1e293b' : '#fff',
                    border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`,
                    borderRadius: '12px',
                    padding: '8px 12px'
                  }}
                />
                <Bar dataKey="revenue" fill="#045b62" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 md:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest mb-6">{t('lead_sources')}</h3>
          <div className="w-full overflow-x-auto">
            <ResponsiveContainer width="100%" minHeight={300} height={300}>
              <PieChart>
                <Pie
                  data={revenueBySource}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="revenue"
                >
                  {revenueBySource.map((entry, index) => (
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
      </div>

      {/* Stage Distribution */}
      <div className="bg-white dark:bg-slate-900 p-4 md:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest mb-6 px-4 md:px-0">{t('adminViews.reports.pipelineStageDistribution')}</h3>
        <div className="w-full overflow-x-auto">
          <ResponsiveContainer width="100%" minHeight={400} height={Math.max(400, stageDistribution.length * 60)}>
            <BarChart data={stageDistribution} layout="vertical" margin={{ top: 5, right: 30, left: 120, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#334155' : '#e2e8f0'} />
              <XAxis 
                type="number" 
                stroke={theme === 'dark' ? '#94a3b8' : '#64748b'}
                tick={{ fontSize: 12 }}
              />
              <YAxis 
                dataKey="name" 
                type="category" 
                stroke={theme === 'dark' ? '#94a3b8' : '#64748b'}
                width={110}
                tick={{ fontSize: 11 }}
                angle={0}
                textAnchor="end"
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: theme === 'dark' ? '#1e293b' : '#fff',
                  border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`,
                  borderRadius: '12px',
                  padding: '8px 12px'
                }}
              />
              <Bar dataKey="value" fill="#a855f7" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ROI Analysis */}
      <div className="bg-white dark:bg-slate-900 p-4 md:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest mb-6">{t('adminViews.reports.roiAnalysisBySource')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {revenueBySource.map((source, index) => {
            // Mock ad spend data (in real app, this would come from ad integrations)
            const mockAdSpend = source.revenue * 0.15; // 15% of revenue as ad spend
            const roi = mockAdSpend > 0 ? ((source.revenue - mockAdSpend) / mockAdSpend * 100) : 0;
            return (
              <div key={index} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{source.name}</p>
                <p className="text-2xl font-black text-slate-900 dark:text-slate-100 mb-1">€{source.revenue.toLocaleString()}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">{t('adminViews.reports.adSpend')} €{mockAdSpend.toLocaleString()}</p>
                <p className={`text-sm font-black ${roi > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {t('adminViews.reports.roi')} {roi.toFixed(1)}%
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// --- AGENT PERFORMANCE ---
export const AgentPerformanceView = () => {
  const { t } = useTranslation();
  const { users } = useUsers();
  const { leads } = useLeads();
  const [selectedAgent, setSelectedAgent] = useState<string>('all');
  const { theme } = useTheme();

  const salesAgents = users.filter(u => u.role === Role.SALES);

  const agentStats = useMemo(() => {
    return salesAgents.map(agent => {
      const agentLeads = leads.filter(l => l.assignedRepId === agent.id);
      const convertedLeads = agentLeads.filter(l => 
        l.stage === 'DEPOSIT_RECEIVED' || l.stage === 'AWAITING_SURGERY' || l.stage === 'DISCHARGED'
      );
      const totalValue = agentLeads.reduce((sum, l) => sum + l.estimatedValue, 0);
      const conversionRate = agentLeads.length > 0 ? (convertedLeads.length / agentLeads.length) * 100 : 0;
      
      return {
        agent,
        totalLeads: agentLeads.length,
        convertedLeads: convertedLeads.length,
        totalValue,
        conversionRate: conversionRate.toFixed(1),
        avgDealSize: agentLeads.length > 0 ? totalValue / agentLeads.length : 0
      };
    });
  }, [salesAgents, leads]);

  const filteredStats = selectedAgent === 'all' 
    ? agentStats 
    : agentStats.filter(s => s.agent.id === selectedAgent);

  const performanceData = filteredStats.map(stat => ({
    name: stat.agent.name.split(' ')[0],
    leads: stat.totalLeads,
    converted: stat.convertedLeads,
    revenue: stat.totalValue
  }));

  const conversionData = filteredStats.map(stat => ({
    name: stat.agent.name.split(' ')[0],
    rate: parseFloat(stat.conversionRate)
  }));

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase">{t('performance_mgmt')}</h2>
          <p className="text-xs text-slate-400 font-medium mt-1">Sales team performance metrics and leaderboards</p>
        </div>
        <select
          value={selectedAgent}
          onChange={(e) => setSelectedAgent(e.target.value)}
          className="w-full md:w-auto px-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm font-bold dark:text-slate-100"
        >
          <option value="all">{t('perf_all_agents')}</option>
          {salesAgents.map(agent => (
            <option key={agent.id} value={agent.id}>{agent.name}</option>
          ))}
        </select>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {filteredStats.length > 0 && (
          <>
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{t('perf_leads_count')}</p>
              <h3 className="text-3xl font-black text-slate-800 dark:text-slate-100">
                {filteredStats.reduce((sum, s) => sum + s.totalLeads, 0)}
              </h3>
            </div>
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{t('perf_conversion')}</p>
              <h3 className="text-3xl font-black text-primary-600 dark:text-primary-400">
                {filteredStats.length > 0 
                  ? (filteredStats.reduce((sum, s) => sum + parseFloat(s.conversionRate), 0) / filteredStats.length).toFixed(1)
                  : 0}%
              </h3>
            </div>
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{t('perf_sales_vol')}</p>
              <h3 className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
                €{filteredStats.reduce((sum, s) => sum + s.totalValue, 0).toLocaleString()}
              </h3>
            </div>
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Avg Deal Size</p>
              <h3 className="text-3xl font-black text-slate-800 dark:text-slate-100">
                €{filteredStats.length > 0 
                  ? (filteredStats.reduce((sum, s) => sum + s.avgDealSize, 0) / filteredStats.length).toFixed(0)
                  : 0}
              </h3>
            </div>
          </>
        )}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        <div className="bg-white dark:bg-slate-900 p-4 md:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest mb-6">{t('perf_sales_vol')}</h3>
          <div className="w-full overflow-x-auto">
            <ResponsiveContainer width="100%" minHeight={300} height={300}>
              <BarChart data={performanceData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#334155' : '#e2e8f0'} />
                <XAxis 
                  dataKey="name" 
                  stroke={theme === 'dark' ? '#94a3b8' : '#64748b'}
                  tick={{ fontSize: 11 }}
                />
                <YAxis 
                  stroke={theme === 'dark' ? '#94a3b8' : '#64748b'}
                  tick={{ fontSize: 11 }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: theme === 'dark' ? '#1e293b' : '#fff',
                    border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`,
                    borderRadius: '12px',
                    padding: '8px 12px'
                  }}
                />
                <Bar dataKey="revenue" fill="#045b62" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 md:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest mb-6">{t('perf_conversion')}</h3>
          <div className="w-full overflow-x-auto">
            <ResponsiveContainer width="100%" minHeight={300} height={300}>
              <BarChart data={conversionData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#334155' : '#e2e8f0'} />
                <XAxis 
                  dataKey="name" 
                  stroke={theme === 'dark' ? '#94a3b8' : '#64748b'}
                  tick={{ fontSize: 11 }}
                />
                <YAxis 
                  stroke={theme === 'dark' ? '#94a3b8' : '#64748b'}
                  tick={{ fontSize: 11 }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: theme === 'dark' ? '#1e293b' : '#fff',
                    border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`,
                    borderRadius: '12px',
                    padding: '8px 12px'
                  }}
                />
                <Bar dataKey="rate" fill="#a855f7" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Leaderboard */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="p-4 md:p-6 lg:p-8 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">{t('perf_comparison')}</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800">
            <thead className="bg-slate-50 dark:bg-slate-950/50">
              <tr>
                <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-left text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">Rank</th>
                <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-left text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">Agent</th>
                <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-left text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest hidden sm:table-cell">{t('perf_leads_count')}</th>
                <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-left text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest hidden md:table-cell">Converted</th>
                <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-left text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('perf_conversion')}</th>
                <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-right text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('perf_sales_vol')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {agentStats
                .sort((a, b) => b.totalValue - a.totalValue)
                .map((stat, index) => (
                  <tr key={stat.agent.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5">
                      <span className={`text-base md:text-lg font-black ${index === 0 ? 'text-amber-500' : index === 1 ? 'text-slate-400' : index === 2 ? 'text-amber-700' : 'text-slate-300'}`}>
                        #{index + 1}
                      </span>
                    </td>
                    <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5">
                      <div className="flex items-center gap-2 md:gap-3 min-w-0">
                        <img src={stat.agent.avatarUrl} className="w-8 h-8 md:w-10 md:h-10 rounded-full object-cover flex-shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs md:text-sm font-black dark:text-slate-100 truncate">{stat.agent.name}</p>
                          <p className="text-[9px] md:text-[10px] text-slate-400 font-bold hidden sm:block">{stat.agent.officeLocation}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-xs md:text-sm font-bold dark:text-slate-200 hidden sm:table-cell">{stat.totalLeads}</td>
                    <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-xs md:text-sm font-bold text-emerald-600 dark:text-emerald-400 hidden md:table-cell">{stat.convertedLeads}</td>
                    <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5">
                      <span className="px-2 md:px-3 py-0.5 md:py-1 bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 rounded-lg text-[9px] md:text-[10px] font-black">
                        {stat.conversionRate}%
                      </span>
                    </td>
                    <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-right text-xs md:text-sm font-black dark:text-slate-100 whitespace-nowrap">€{stat.totalValue.toLocaleString()}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// --- HR REQUESTS ---
export const HRRequestsView = () => {
  const { t } = useTranslation();
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800">
        <thead className="bg-slate-50 dark:bg-slate-950/50">
          <tr>
            <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-left text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('col_employee')}</th>
            <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-left text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest hidden sm:table-cell">{t('col_type')}</th>
            <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-left text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('col_status')}</th>
            <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-left text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest hidden md:table-cell">{t('col_date')}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {MOCK_HR_REQUESTS.map(hr => (
            <tr key={hr.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
              <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5">
                <div className="min-w-0">
                  <span className="text-xs md:text-sm font-bold dark:text-slate-200 block truncate">{hr.requesterId}</span>
                  <span className="text-[9px] md:text-[10px] font-black uppercase text-slate-400 sm:hidden">{hr.type}</span>
                </div>
              </td>
              <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5 hidden sm:table-cell">
                <span className="text-[9px] md:text-[10px] font-black uppercase text-slate-400">{hr.type}</span>
              </td>
              <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5">
                <span className={`px-2 md:px-3 py-0.5 md:py-1 rounded-lg text-[8px] md:text-[9px] font-black uppercase ${hr.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                  {hr.status}
                </span>
              </td>
              <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-[9px] md:text-xs text-slate-400 hidden md:table-cell">{hr.date}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
};

// --- ACCOUNTING ---
export const AccountingView = () => {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const [expenses, setExpenses] = useState<Expense[]>(MOCK_EXPENSES);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Date Filters
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [formData, setFormData] = useState<Partial<Expense>>({
    category: 'SOFTWARE',
    amount: 0,
    currency: Currency.EUR,
    description: '',
    date: new Date().toISOString().split('T')[0]
  });

  const filteredExpenses = useMemo(() => {
    return expenses.filter(exp => {
      const expDate = new Date(exp.date);
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;
      
      if (start && expDate < start) return false;
      if (end && expDate > end) return false;
      return true;
    });
  }, [expenses, startDate, endDate]);

  const totalExpenditure = useMemo(() => {
    return filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  }, [filteredExpenses]);

  const handleAddExpense = () => {
    // Validation
    if (!formData.amount || formData.amount <= 0) {
      showToast(t('adminViews.accounting.validation.pleaseEnterValidAmount'), 'error');
      return;
    }
    if (!formData.description || formData.description.trim().length === 0) {
      showToast(t('adminViews.accounting.validation.descriptionRequired'), 'error');
      return;
    }
    if (!formData.date) {
      showToast(t('adminViews.accounting.validation.dateRequired'), 'error');
      return;
    }

    const newExp: Expense = {
      id: Math.random().toString(36).substr(2, 9),
      category: formData.category as any,
      amount: Number(formData.amount),
      currency: formData.currency as Currency,
      description: formData.description || '',
      date: formData.date || '',
      status: 'APPROVED'
    };
    setExpenses([newExp, ...expenses]);
    showToast(t('adminViews.accounting.validation.expenseAddedSuccess'), 'success');
    setIsModalOpen(false);
    setFormData({
      category: 'SOFTWARE',
      amount: 0,
      currency: Currency.EUR,
      description: '',
      date: new Date().toISOString().split('T')[0]
    });
  };

  const handleExport = () => {
    try {
      exportExpensesToCSV(filteredExpenses);
      showToast(t('adminViews.accounting.validation.expensesExportedSuccess'), 'success');
    } catch (error) {
      showToast(t('adminViews.accounting.validation.failedToExportExpenses'), 'error');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Summary Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
        <div className="md:col-span-2 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-slate-900 p-4 md:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div>
            <h3 className="text-base md:text-lg font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">{t('admin_accounting')}</h3>
            <p className="text-xs text-slate-400 font-bold uppercase mt-1">{t('adminViews.accounting.confirmedExpenditures')}</p>
          </div>
          <div className="flex flex-wrap gap-3 w-full md:w-auto">
            <button 
              onClick={handleExport}
              className="flex-1 md:flex-none px-4 md:px-6 py-3 md:py-4 bg-slate-900 dark:bg-slate-800 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-lg flex items-center justify-center gap-2"
            >
              <Icons.FileText className="w-4 h-4" />
              {t('btn_export')}
            </button>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex-1 md:flex-none px-4 md:px-8 py-3 md:py-4 bg-primary-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-primary-600/20 hover:scale-105 transition-all"
            >
              {t('btn_add_expense')}
            </button>
          </div>
        </div>

        <div className="bg-slate-900 dark:bg-primary-950 p-6 md:p-8 rounded-3xl shadow-xl text-white flex flex-col items-center justify-center text-center">
          <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">Total Period Spending</p>
          <h3 className="text-2xl md:text-3xl font-black tracking-tight break-words">{totalExpenditure.toLocaleString()} <span className="text-base md:text-lg opacity-60">€</span></h3>
        </div>
      </div>

      {/* Filter Section */}
      <div className="bg-white dark:bg-slate-900 p-4 md:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row flex-wrap items-end gap-4 md:gap-6">
        <div className="space-y-1.5 flex-1 min-w-[200px]">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('filter_date_start')}</label>
          <input 
            type="date" 
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs font-bold dark:text-slate-100" 
          />
        </div>
        <div className="space-y-1.5 flex-1 min-w-[200px]">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('filter_date_end')}</label>
          <input 
            type="date" 
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs font-bold dark:text-slate-100" 
          />
        </div>
        <button 
          onClick={() => { setStartDate(''); setEndDate(''); }}
          className="px-6 py-2.5 text-[10px] font-black uppercase text-slate-400 hover:text-rose-500 transition-colors"
        >
          Clear Filters
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800">
          <thead className="bg-slate-50 dark:bg-slate-950/50">
            <tr>
              <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-left text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('col_category')}</th>
              <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-left text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('col_description')}</th>
              <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-left text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest hidden md:table-cell">{t('col_date')}</th>
              <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-right text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('col_amount')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredExpenses.map(exp => (
              <tr key={exp.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5">
                  <span className="text-[9px] md:text-[10px] font-black uppercase bg-slate-100 dark:bg-slate-800 px-2 md:px-3 py-0.5 md:py-1 rounded-lg text-slate-500 dark:text-slate-400 border border-slate-200/50 dark:border-slate-700/50">
                    {exp.category}
                  </span>
                </td>
                <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5">
                   <div className="min-w-0">
                     <p className="text-xs md:text-sm font-bold text-slate-700 dark:text-slate-200 truncate">{exp.description}</p>
                     <span className="text-[9px] md:text-xs text-slate-400 font-bold uppercase md:hidden">{exp.date}</span>
                   </div>
                </td>
                <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-[9px] md:text-xs text-slate-400 font-bold uppercase hidden md:table-cell">{exp.date}</td>
                <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-right">
                  <span className="text-xs md:text-sm font-black dark:text-slate-100 whitespace-nowrap">{exp.amount.toLocaleString()} {exp.currency}</span>
                </td>
              </tr>
            ))}
            {filteredExpenses.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 md:px-8 py-12 md:py-16 text-center">
                  <Icons.Wallet className="w-10 h-10 md:w-12 md:h-12 mx-auto mb-4 opacity-10" />
                  <p className="text-xs md:text-sm font-bold text-slate-300 uppercase tracking-widest">No expenses found for this period.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
        </div>
      </div>

      {/* New Expense Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 md:p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-2xl md:rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 dark:border-slate-800 p-4 md:p-6 lg:p-8 space-y-4 md:space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">Add New Expense</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                <svg className="w-6 h-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <div className="space-y-3 md:space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('col_category')}</label>
                  <select 
                    value={formData.category} 
                    onChange={(e) => setFormData({...formData, category: e.target.value as any})}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 md:px-4 py-2.5 md:py-3 text-xs md:text-sm font-bold dark:text-slate-200"
                  >
                    <option value="MARKETING">Marketing</option>
                    <option value="OFFICE">Office</option>
                    <option value="TRAVEL">Travel</option>
                    <option value="SALARIES">Salaries</option>
                    <option value="SOFTWARE">Software</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('col_date')}</label>
                  <input 
                    type="date" 
                    value={formData.date}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 md:px-4 py-2.5 md:py-3 text-xs md:text-sm font-bold dark:text-slate-200" 
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('col_amount')}</label>
                  <input 
                    type="number" 
                    placeholder="0.00"
                    value={formData.amount}
                    onChange={(e) => setFormData({...formData, amount: Number(e.target.value)})}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 md:px-4 py-2.5 md:py-3 text-xs md:text-sm font-bold dark:text-slate-100" 
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Currency</label>
                  <select 
                    value={formData.currency}
                    onChange={(e) => setFormData({...formData, currency: e.target.value as Currency})}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 md:px-4 py-2.5 md:py-3 text-xs md:text-sm font-bold dark:text-slate-200"
                  >
                    {Object.values(Currency).map(curr => <option key={curr} value={curr}>{curr}</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('col_description')}</label>
                <textarea 
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Details of the expense..."
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm font-bold dark:text-slate-100 resize-none" 
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 md:gap-4 pt-4">
              <button 
                onClick={handleAddExpense}
                className="flex-1 py-3 md:py-4 bg-primary-600 text-white rounded-xl md:rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-primary-900/20 hover:scale-[1.02] transition-all"
              >
                Log Expenditure
              </button>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="px-6 md:px-8 py-3 md:py-4 text-slate-400 font-black uppercase text-[10px] tracking-widest hover:text-slate-600 transition-colors"
              >
                {t('btn_cancel')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- ROLE MANAGEMENT ---
export const RoleManagement = () => {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const { users, updateUserPermissions } = useUsers();
  const [viewMode, setViewMode] = useState<'role' | 'user'>('role');
  const [selectedRole, setSelectedRole] = useState<Role>(Role.ADMIN);
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [editingPermissions, setEditingPermissions] = useState<UserPermissions>({});
  
  const [rolePermissionsState, setRolePermissionsState] = useState<Record<Role, any>>({
    [Role.ADMIN]: {
      leads: { view: true, create: true, edit: true, delete: true },
      customers: { view: true, create: true, edit: true, delete: true },
      partners: { view: true, create: true, edit: true, delete: true },
      users: { view: true, create: true, edit: true, delete: true },
      reports: { view: true, export: true },
      finance: { view: true, create: true, edit: true },
      education: { view: true, create: true, edit: true, delete: true },
      settings: { view: true, edit: true }
    },
    [Role.SALES]: {
      leads: { view: true, create: true, edit: true, delete: false },
      customers: { view: true, create: true, edit: true, delete: false },
      partners: { view: true, create: false, edit: false, delete: false },
      users: { view: false, create: false, edit: false, delete: false },
      reports: { view: true, export: false },
      finance: { view: false, create: false, edit: false },
      education: { view: true, create: false, edit: false, delete: false },
      settings: { view: false, edit: false }
    },
    [Role.OPERATION]: {
      leads: { view: true, create: false, edit: true, delete: false },
      customers: { view: true, create: false, edit: true, delete: false },
      partners: { view: true, create: false, edit: false, delete: false },
      users: { view: false, create: false, edit: false, delete: false },
      reports: { view: true, export: false },
      finance: { view: false, create: false, edit: false },
      education: { view: true, create: false, edit: false, delete: false },
      settings: { view: false, edit: false }
    },
    [Role.DOCTOR]: {
      leads: { view: true, create: false, edit: false, delete: false },
      customers: { view: true, create: false, edit: false, delete: false },
      partners: { view: false, create: false, edit: false, delete: false },
      users: { view: false, create: false, edit: false, delete: false },
      reports: { view: false, export: false },
      finance: { view: false, create: false, edit: false },
      education: { view: true, create: false, edit: false, delete: false },
      settings: { view: false, edit: false }
    },
    [Role.HR]: {
      leads: { view: false, create: false, edit: false, delete: false },
      customers: { view: false, create: false, edit: false, delete: false },
      partners: { view: false, create: false, edit: false, delete: false },
      users: { view: true, create: true, edit: true, delete: false },
      reports: { view: false, export: false },
      finance: { view: false, create: false, edit: false },
      education: { view: false, create: false, edit: false, delete: false },
      settings: { view: false, edit: false }
    },
    [Role.ACCOUNTANT]: {
      leads: { view: true, create: false, edit: false, delete: false },
      customers: { view: true, create: false, edit: false, delete: false },
      partners: { view: false, create: false, edit: false, delete: false },
      users: { view: false, create: false, edit: false, delete: false },
      reports: { view: true, export: true },
      finance: { view: true, create: true, edit: true },
      education: { view: false, create: false, edit: false, delete: false },
      settings: { view: false, edit: false }
    }
  });

  const rolePermissions = rolePermissionsState[selectedRole] || rolePermissionsState[Role.SALES];
  
  const selectedUser = users.find(u => u.id === selectedUserId);
  const userCustomPermissions = selectedUser?.customPermissions || {};
  
  // Merge role permissions with custom permissions (custom overrides role)
  const getEffectivePermissions = (): any => {
    if (viewMode === 'role') {
      return rolePermissions;
    }
    
    const basePermissions = rolePermissionsState[selectedUser?.role || Role.SALES] || rolePermissionsState[Role.SALES];
    const effective: any = {};
    
    Object.keys(basePermissions).forEach(module => {
      effective[module] = { ...basePermissions[module] };
      if (userCustomPermissions[module as keyof UserPermissions]) {
        Object.keys(userCustomPermissions[module as keyof UserPermissions] || {}).forEach(action => {
          const customValue = (userCustomPermissions[module as keyof UserPermissions] as any)?.[action];
          if (customValue !== undefined) {
            effective[module][action] = customValue;
          }
        });
      }
    });
    
    return effective;
  };

  const effectivePermissions = getEffectivePermissions();

  const handlePermissionToggle = (module: string, action: string, value: boolean) => {
    if (viewMode === 'role') {
      // Update role permissions
      setRolePermissionsState(prev => ({
        ...prev,
        [selectedRole]: {
          ...prev[selectedRole],
          [module]: {
            ...prev[selectedRole][module],
            [action]: value
          }
        }
      }));
    } else {
      // Update user custom permissions
      setEditingPermissions(prev => ({
        ...prev,
        [module]: {
          ...prev[module as keyof UserPermissions],
          [action]: value
        }
      }));
    }
  };

  const handleSavePermissions = () => {
    if (viewMode === 'user' && selectedUserId) {
      updateUserPermissions(selectedUserId, editingPermissions);
      showToast('User permissions updated successfully', 'success');
      setEditingPermissions({});
    } else {
      // Role permissions are already updated in state, just show success message
      showToast('Role permissions updated successfully', 'success');
    }
  };

  const handleUserSelect = (userId: string) => {
    setSelectedUserId(userId);
    const user = users.find(u => u.id === userId);
    setEditingPermissions(user?.customPermissions || {});
  };

  const PermissionIcon = ({ hasPermission, isCustom }: { hasPermission: boolean; isCustom?: boolean }) => (
    <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
      hasPermission 
        ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' 
        : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-600'
    } ${isCustom ? 'ring-2 ring-primary-500' : ''}`}>
      {hasPermission ? (
        <Icons.ShieldCheck className="w-3 h-3" />
      ) : (
        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      )}
    </div>
  );

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase">{t('roles_matrix')}</h2>
          <p className="text-xs text-slate-400 font-medium mt-1">Role-Based & User-Specific Access Control</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              onClick={() => { 
                setViewMode('role'); 
                setSelectedUserId(''); 
                setEditingPermissions({});
                // Reset role permissions to default when switching back
                setRolePermissionsState({
                  [Role.ADMIN]: {
                    leads: { view: true, create: true, edit: true, delete: true },
                    customers: { view: true, create: true, edit: true, delete: true },
                    partners: { view: true, create: true, edit: true, delete: true },
                    users: { view: true, create: true, edit: true, delete: true },
                    reports: { view: true, export: true },
                    finance: { view: true, create: true, edit: true },
                    education: { view: true, create: true, edit: true, delete: true },
                    settings: { view: true, edit: true }
                  },
                  [Role.SALES]: {
                    leads: { view: true, create: true, edit: true, delete: false },
                    customers: { view: true, create: true, edit: true, delete: false },
                    partners: { view: true, create: false, edit: false, delete: false },
                    users: { view: false, create: false, edit: false, delete: false },
                    reports: { view: true, export: false },
                    finance: { view: false, create: false, edit: false },
                    education: { view: true, create: false, edit: false, delete: false },
                    settings: { view: false, edit: false }
                  },
                  [Role.OPERATION]: {
                    leads: { view: true, create: false, edit: true, delete: false },
                    customers: { view: true, create: false, edit: true, delete: false },
                    partners: { view: true, create: false, edit: false, delete: false },
                    users: { view: false, create: false, edit: false, delete: false },
                    reports: { view: true, export: false },
                    finance: { view: false, create: false, edit: false },
                    education: { view: true, create: false, edit: false, delete: false },
                    settings: { view: false, edit: false }
                  },
                  [Role.DOCTOR]: {
                    leads: { view: true, create: false, edit: false, delete: false },
                    customers: { view: true, create: false, edit: false, delete: false },
                    partners: { view: false, create: false, edit: false, delete: false },
                    users: { view: false, create: false, edit: false, delete: false },
                    reports: { view: false, export: false },
                    finance: { view: false, create: false, edit: false },
                    education: { view: true, create: false, edit: false, delete: false },
                    settings: { view: false, edit: false }
                  },
                  [Role.HR]: {
                    leads: { view: false, create: false, edit: false, delete: false },
                    customers: { view: false, create: false, edit: false, delete: false },
                    partners: { view: false, create: false, edit: false, delete: false },
                    users: { view: true, create: true, edit: true, delete: false },
                    reports: { view: false, export: false },
                    finance: { view: false, create: false, edit: false },
                    education: { view: false, create: false, edit: false, delete: false },
                    settings: { view: false, edit: false }
                  },
                  [Role.ACCOUNTANT]: {
                    leads: { view: true, create: false, edit: false, delete: false },
                    customers: { view: true, create: false, edit: false, delete: false },
                    partners: { view: false, create: false, edit: false, delete: false },
                    users: { view: false, create: false, edit: false, delete: false },
                    reports: { view: true, export: true },
                    finance: { view: true, create: true, edit: true },
                    education: { view: false, create: false, edit: false, delete: false },
                    settings: { view: false, edit: false }
                  }
                });
              }}
              className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${
                viewMode === 'role' 
                  ? 'bg-white dark:bg-slate-900 text-primary-600 shadow-sm' 
                  : 'text-slate-400'
              }`}
            >
              Role Based
            </button>
            <button
              onClick={() => { setViewMode('user'); setSelectedUserId(''); setEditingPermissions({}); }}
              className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${
                viewMode === 'user' 
                  ? 'bg-white dark:bg-slate-900 text-primary-600 shadow-sm' 
                  : 'text-slate-400'
              }`}
            >
              User Specific
            </button>
          </div>
          {viewMode === 'role' ? (
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value as Role)}
              className="w-full md:w-auto px-4 md:px-6 py-2.5 md:py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl md:rounded-2xl text-xs md:text-sm font-bold dark:text-slate-100"
            >
              {Object.values(Role).map(role => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
          ) : (
            <select
              value={selectedUserId}
              onChange={(e) => handleUserSelect(e.target.value)}
              className="w-full md:w-auto px-4 md:px-6 py-2.5 md:py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl md:rounded-2xl text-xs md:text-sm font-bold dark:text-slate-100"
            >
              <option value="">Select User</option>
              {users.map(user => (
                <option key={user.id} value={user.id}>{user.name} ({user.role})</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {viewMode === 'user' && !selectedUserId && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 p-8 md:p-12 text-center">
          <Icons.Users className="w-16 h-16 mx-auto mb-4 opacity-20 text-slate-400" />
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Select a user to manage their permissions</p>
        </div>
      )}

      {(viewMode === 'role' || (viewMode === 'user' && selectedUserId)) && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="p-4 md:p-6 lg:p-8 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest mb-2">
              {viewMode === 'role' ? (
                <>Permissions for Role: <span className="text-primary-600">{selectedRole}</span></>
              ) : (
                <>Permissions for User: <span className="text-primary-600">{selectedUser?.name}</span> <span className="text-slate-400 text-[10px]">({selectedUser?.role})</span></>
              )}
            </h3>
            <p className="text-xs text-slate-400">
              {viewMode === 'role' 
                ? 'Configure what this role can access and modify' 
                : 'Custom permissions override role-based permissions. Changes apply only to this user.'}
            </p>
            {viewMode === 'user' && selectedUser && (
              <div className="mt-3 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800">
                <p className="text-[10px] font-bold text-amber-700 dark:text-amber-400">
                  Base Role: <span className="uppercase">{selectedUser.role}</span> - Custom permissions will override role defaults
                </p>
              </div>
            )}
          </div>
          
          <div className="p-4 md:p-6 lg:p-8">
            <div className="space-y-4 md:space-y-6">
              {Object.entries(effectivePermissions).map(([module, perms]: [string, any]) => {
                const customPerms = viewMode === 'user' ? editingPermissions[module as keyof UserPermissions] : null;
                const basePerms = viewMode === 'user' ? (rolePermissionsState[selectedUser?.role || Role.SALES] || rolePermissionsState[Role.SALES])[module] : null;
                
                return (
                  <div key={module} className="p-4 md:p-6 bg-slate-50 dark:bg-slate-950/50 rounded-xl md:rounded-2xl border border-slate-100 dark:border-slate-800">
                    <h4 className="text-xs md:text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest mb-3 md:mb-4 capitalize">
                      {module.replace(/([A-Z])/g, ' $1').trim()}
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 md:gap-3 lg:gap-4">
                      {Object.entries(perms).map(([action, allowed]: [string, any]) => {
                        const isCustom = viewMode === 'user' && customPerms && (customPerms as any)[action] !== undefined;
                        const currentValue = isCustom ? (customPerms as any)[action] : allowed;
                        
                        return (
                          <div 
                            key={action} 
                            className={`flex items-center justify-between p-2 md:p-3 bg-white dark:bg-slate-900 rounded-lg md:rounded-xl border ${
                              isCustom 
                                ? 'border-primary-300 dark:border-primary-700 bg-primary-50/30 dark:bg-primary-950/20' 
                                : 'border-slate-100 dark:border-slate-800'
                            }`}
                          >
                            <span className="text-[10px] md:text-xs font-bold text-slate-600 dark:text-slate-400 capitalize truncate">{action}</span>
                            <button
                              onClick={() => handlePermissionToggle(module, action, !currentValue)}
                              className="cursor-pointer"
                            >
                              <PermissionIcon hasPermission={currentValue} isCustom={isCustom} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-4 md:p-6 lg:p-8 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
              <p className="text-xs text-slate-400 font-medium">
                {viewMode === 'role' 
                  ? 'Changes to permissions will take effect immediately for all users with this role.'
                  : 'Custom permissions override role defaults. Changes apply only to this user.'}
              </p>
              <button 
                onClick={handleSavePermissions}
                className="w-full sm:w-auto px-6 py-3 bg-primary-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-lg"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- PARTNER MANAGEMENT ---
export const PartnerManagementView = () => {
  const { hospitals, hotels, doctors, transports, addPartner, deletePartner } = usePartners();
  const { t } = useTranslation();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [partnerType, setPartnerType] = useState<'hospital' | 'hotel' | 'doctor' | 'transport'>('hospital');
  const [formData, setFormData] = useState<any>({ name: '', location: '', stars: 5, specialty: '', type: 'AIRLINE' });

  const handleOpenModal = () => {
    setFormData({ name: '', location: '', stars: 5, specialty: '', type: 'AIRLINE' });
    setIsModalOpen(true);
  };

  const handleSavePartner = () => {
    if (!formData.name) return;
    addPartner(partnerType, formData);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase tracking-[0.1em]">{t('partners_title')}</h2>
          <p className="text-xs text-slate-400 font-medium mt-1">{t('partners_desc')}</p>
        </div>
        <button 
          onClick={handleOpenModal}
          className="px-6 py-3 bg-primary-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-lg shadow-primary-600/20"
        >
          {t('btn_add_partner')}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Hospitals */}
        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 border-b pb-4 flex justify-between">
            {t('hospitals')}
            <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-lg text-slate-500">{hospitals.length}</span>
          </h3>
          <div className="space-y-4">
            {hospitals.map(h => (
              <div key={h.id} className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-950/50 rounded-2xl border border-transparent hover:border-slate-200 dark:hover:border-slate-800 transition-all group">
                <div>
                  <p className="text-sm font-black dark:text-slate-100">{h.name}</p>
                  <p className="text-[10px] text-slate-400 uppercase font-bold">{h.location}</p>
                </div>
                <button 
                  onClick={() => deletePartner('hospital', h.id)} 
                  className="p-2 opacity-50 group-hover:opacity-100 text-slate-400 hover:text-rose-500 transition-all"
                  title="Remove Partner"
                >
                   <Icons.Trash className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Hotels */}
        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 border-b pb-4 flex justify-between">
            {t('hotels')}
            <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-lg text-slate-500">{hotels.length}</span>
          </h3>
          <div className="space-y-4">
            {hotels.map(h => (
              <div key={h.id} className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-950/50 rounded-2xl border border-transparent hover:border-slate-200 dark:hover:border-slate-800 transition-all group">
                <div>
                  <p className="text-sm font-black dark:text-slate-100">{h.name}</p>
                  <p className="text-[10px] text-amber-500 font-bold uppercase">{'★'.repeat(h.stars)}</p>
                </div>
                <button 
                  onClick={() => deletePartner('hotel', h.id)} 
                  className="p-2 opacity-50 group-hover:opacity-100 text-slate-400 hover:text-rose-500 transition-all"
                  title="Remove Partner"
                >
                   <Icons.Trash className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Doctors */}
        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 border-b pb-4 flex justify-between">
            {t('doctors')}
            <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-lg text-slate-500">{doctors.length}</span>
          </h3>
          <div className="space-y-4">
            {doctors.map(d => (
              <div key={d.id} className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-950/50 rounded-2xl border border-transparent hover:border-slate-200 dark:hover:border-slate-800 transition-all group">
                <div>
                  <p className="text-sm font-black dark:text-slate-100">{d.name}</p>
                  <p className="text-[10px] text-primary-600 font-bold uppercase">{d.specialty}</p>
                </div>
                <button 
                  onClick={() => deletePartner('doctor', d.id)} 
                  className="p-2 opacity-50 group-hover:opacity-100 text-slate-400 hover:text-rose-500 transition-all"
                  title="Remove Partner"
                >
                   <Icons.Trash className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Transports */}
        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 border-b pb-4 flex justify-between">
            {t('logistics_firms')}
            <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-lg text-slate-500">{transports.length}</span>
          </h3>
          <div className="space-y-4">
            {transports.map(t => (
              <div key={t.id} className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-950/50 rounded-2xl border border-transparent hover:border-slate-200 dark:hover:border-slate-800 transition-all group">
                <div>
                  <p className="text-sm font-black dark:text-slate-100">{t.name}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">{t.type}</p>
                </div>
                <button 
                  onClick={() => deletePartner('transport', t.id)} 
                  className="p-2 opacity-50 group-hover:opacity-100 text-slate-400 hover:text-rose-500 transition-all"
                  title="Remove Partner"
                >
                   <Icons.Trash className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Partner Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 dark:border-slate-800 p-8 space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">Add Global Partner</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                 <svg className="w-6 h-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <div className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Partner Category</label>
                <div className="flex bg-slate-50 dark:bg-slate-950 p-1 rounded-2xl border border-slate-100 dark:border-slate-800">
                  {(['hospital', 'hotel', 'doctor', 'transport'] as const).map(type => (
                    <button
                      key={type}
                      onClick={() => setPartnerType(type)}
                      className={`flex-1 py-2 text-[9px] font-black uppercase rounded-xl transition-all ${partnerType === type ? 'bg-white dark:bg-slate-800 text-primary-600 shadow-sm' : 'text-slate-400'}`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('lbl_name')}</label>
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="Official registered name..."
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm font-bold dark:text-slate-100" 
                />
              </div>

              {partnerType === 'hospital' && (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('lbl_location')}</label>
                  <input 
                    type="text" 
                    value={formData.location}
                    onChange={(e) => setFormData({...formData, location: e.target.value})}
                    placeholder="City, District..."
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm font-bold dark:text-slate-100" 
                  />
                </div>
              )}

              {partnerType === 'hotel' && (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Rating (Stars)</label>
                  <select 
                    value={formData.stars}
                    onChange={(e) => setFormData({...formData, stars: Number(e.target.value)})}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm font-bold dark:text-slate-100"
                  >
                    {[1,2,3,4,5].map(s => <option key={s} value={s}>{s} Stars</option>)}
                  </select>
                </div>
              )}

              {partnerType === 'doctor' && (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Specialty</label>
                  <input 
                    type="text" 
                    value={formData.specialty}
                    onChange={(e) => setFormData({...formData, specialty: e.target.value})}
                    placeholder="e.g. Plastic Surgeon, Implantologist..."
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm font-bold dark:text-slate-100" 
                  />
                </div>
              )}

              {partnerType === 'transport' && (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Fleet Type</label>
                  <select 
                    value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm font-bold dark:text-slate-100"
                  >
                    <option value="AIRLINE">Airline Company</option>
                    <option value="TRANSFER_VIP">Local VIP Transfer</option>
                  </select>
                </div>
              )}
            </div>

            <div className="flex gap-4 pt-6">
               <button 
                onClick={handleSavePartner}
                className="flex-1 py-4 bg-primary-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-primary-900/20 hover:scale-[1.02] transition-all"
               >
                Onboard Partner
               </button>
               <button onClick={() => setIsModalOpen(false)} className="px-8 py-4 text-slate-400 font-black uppercase text-[10px] tracking-widest hover:text-slate-600">
                Cancel
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- EDUCATION MANAGEMENT ---
export const EducationManagementView = () => {
    const { t } = useTranslation();
    const { categories, items, addCategory, deleteCategory, addItem, updateItem, deleteItem } = useEducation();
    const [activeTab, setActiveTab] = useState<'categories' | 'items'>('items');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [currentDocUploadId, setCurrentDocUploadId] = useState<string | null>(null);
    
    const [isAddingCategory, setIsAddingCategory] = useState(false);
    const [newCategory, setNewCategory] = useState({ name: '', description: '' });

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingItemId, setEditingItemId] = useState<string | null>(null);
    const [formItem, setFormItem] = useState<Omit<EducationItem, 'id'>>({ 
        categoryId: '', 
        title: '', 
        content: '', 
        imageUrl: '', 
        documents: [] 
    });

    const handleOpenForm = (item?: EducationItem) => {
        if (item) {
            setEditingItemId(item.id);
            setFormItem({ ...item });
        } else {
            setEditingItemId(null);
            setFormItem({ categoryId: '', title: '', content: '', imageUrl: '', documents: [] });
        }
        setIsFormOpen(true);
    };

    const handleSaveItem = () => {
        if (editingItemId) {
            updateItem(editingItemId, formItem);
        } else {
            addItem(formItem);
        }
        setIsFormOpen(false);
    };

    const addDocToForm = () => {
        setFormItem({
            ...formItem,
            documents: [...formItem.documents, { id: Math.random().toString(36).substr(2, 9), name: '', url: '' }]
        });
    };

    const updateDocInForm = (id: string, field: 'name' | 'url', value: string) => {
        setFormItem({
            ...formItem,
            documents: formItem.documents.map(d => d.id === id ? { ...d, [field]: value } : d)
        });
    };

    const removeDocFromForm = (id: string) => {
        setFormItem({
            ...formItem,
            documents: formItem.documents.filter(d => d.id !== id)
        });
    };

    const handleFileUpload = (id: string) => {
        setCurrentDocUploadId(id);
        fileInputRef.current?.click();
    };

    const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !currentDocUploadId) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const result = event.target?.result as string;
            updateDocInForm(currentDocUploadId, 'url', result);
            updateDocInForm(currentDocUploadId, 'name', file.name.split('.')[0]);
            setCurrentDocUploadId(null);
        };
        reader.readAsDataURL(file);
    };

    return (
        <div className="space-y-8">
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".pdf,application/pdf"
              onChange={onFileChange} 
            />
            <div className="flex justify-between items-end">
                <div>
                    <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase tracking-[0.1em]">{t('admin_education')}</h2>
                    <p className="text-xs text-slate-400 dark:text-slate-500 font-medium mt-1">{t('education_mgmt')}</p>
                </div>
                <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl shadow-inner">
                    <button onClick={() => setActiveTab('items')} className={`px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'items' ? 'bg-white dark:bg-slate-900 text-primary-600 shadow-sm' : 'text-slate-400'}`}>Procedures & Docs</button>
                    <button onClick={() => setActiveTab('categories')} className={`px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'categories' ? 'bg-white dark:bg-slate-900 text-primary-600 shadow-sm' : 'text-slate-400'}`}>Categories</button>
                </div>
            </div>

            {activeTab === 'categories' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-2 duration-300">
                    <div className="flex justify-between items-center bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800">
                        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Manage Specialty Groups</h3>
                        <button onClick={() => setIsAddingCategory(true)} className="px-6 py-3 bg-primary-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-lg shadow-primary-600/20">
                            + {t('btn_add_category')}
                        </button>
                    </div>

                    {isAddingCategory && (
                        <div className="p-8 bg-white dark:bg-slate-900 rounded-3xl border-2 border-primary-500 shadow-xl animate-in zoom-in-95 duration-200 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block ml-1">{t('lbl_name')}</label>
                                    <input value={newCategory.name} onChange={(e) => setNewCategory({...newCategory, name: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm font-bold dark:text-slate-100" placeholder="e.g. Dental Care" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block ml-1">{t('col_description')}</label>
                                    <input value={newCategory.description} onChange={(e) => setNewCategory({...newCategory, description: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm font-bold dark:text-slate-100" placeholder="Brief description..." />
                                </div>
                            </div>
                            <div className="flex gap-3 justify-end mt-4">
                                <button onClick={() => setIsAddingCategory(false)} className="px-6 py-2 text-slate-400 font-black uppercase text-[10px]">Cancel</button>
                                <button onClick={() => { addCategory(newCategory); setIsAddingCategory(false); setNewCategory({name:'', description:''}); }} className="px-8 py-2 bg-primary-600 text-white rounded-xl text-[10px] font-black uppercase">Save Category</button>
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {categories.map(cat => (
                            <div key={cat.id} className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between group hover:border-primary-500 transition-all">
                                <div>
                                    <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-4 text-primary-600 shadow-inner">
                                        <Icons.Plus className="w-6 h-6" />
                                    </div>
                                    <h4 className="text-lg font-black text-slate-800 dark:text-slate-100 tracking-tight">{cat.name}</h4>
                                    <p className="text-xs text-slate-400 font-medium mt-2 leading-relaxed">{cat.description}</p>
                                </div>
                                <div className="mt-6 flex justify-end">
                                    <button onClick={() => deleteCategory(cat.id)} className="p-2 text-slate-300 hover:text-rose-500 transition-colors">
                                        <Icons.Trash className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'items' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-left-2 duration-300">
                    <div className="flex justify-between items-center bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
                        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Medical Library Procedures</h3>
                        <button onClick={() => handleOpenForm()} className="px-8 py-3 bg-primary-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-lg shadow-primary-600/20 flex items-center gap-2">
                            <Icons.Plus className="w-4 h-4" />
                            {t('btn_add_item')}
                        </button>
                    </div>

                    {isFormOpen && (
                        <div className="p-8 bg-white dark:bg-slate-900 rounded-[2.5rem] border-2 border-primary-500 shadow-2xl animate-in zoom-in-95 duration-200 space-y-8">
                            <div className="flex justify-between items-center">
                                <h3 className="text-xl font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">
                                    {editingItemId ? 'Edit procedure & resources' : 'Create new procedure profile'}
                                </h3>
                                <button onClick={() => setIsFormOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full">
                                    <Icons.Trash className="w-5 h-5 text-slate-400" />
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                <div className="space-y-6">
                                    <p className="text-[10px] font-black text-primary-600 uppercase tracking-widest border-b pb-2">1. Basic Procedure Info</p>
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block ml-1">{t('col_category')}</label>
                                        <select value={formItem.categoryId} onChange={(e) => setFormItem({...formItem, categoryId: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm font-bold dark:text-slate-100 focus:ring-2 focus:ring-primary-500">
                                            <option value="">Select Category</option>
                                            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                        </select>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block ml-1">{t('lbl_title')}</label>
                                        <input value={formItem.title} onChange={(e) => setFormItem({...formItem, title: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm font-bold dark:text-slate-100" placeholder="e.g. Hollywood Smile" />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block ml-1">{t('lbl_image_url')}</label>
                                        <input value={formItem.imageUrl} onChange={(e) => setFormItem({...formItem, imageUrl: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm font-bold dark:text-slate-100" placeholder="Cover image URL..." />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block ml-1">{t('lbl_content')}</label>
                                        <textarea rows={6} value={formItem.content} onChange={(e) => setFormItem({...formItem, content: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-4 text-sm font-bold dark:text-slate-100" placeholder="Describe the process..." />
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <div className="flex justify-between items-center border-b pb-2">
                                        <p className="text-[10px] font-black text-primary-600 uppercase tracking-widest">2. PDF Documents & Links</p>
                                        <button onClick={addDocToForm} className="bg-primary-50 dark:bg-primary-900/20 text-primary-600 px-4 py-1.5 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-primary-100 transition-all border border-primary-100 dark:border-primary-800">+ New Link</button>
                                    </div>
                                    <div className="space-y-4 max-h-[500px] overflow-y-auto pr-3 custom-scrollbar">
                                        {formItem.documents.map((doc, idx) => (
                                            <div key={doc.id} className="p-5 bg-slate-50 dark:bg-slate-950 rounded-3xl border border-slate-100 dark:border-slate-800 space-y-4 relative group hover:border-primary-300 transition-all">
                                                <div className="flex gap-2">
                                                    <div className="flex-1 space-y-1">
                                                        <label className="text-[9px] font-black text-slate-400 uppercase ml-1">Document Name</label>
                                                        <input 
                                                            value={doc.name} 
                                                            onChange={(e) => updateDocInForm(doc.id, 'name', e.target.value)} 
                                                            placeholder="e.g. Pre-Op Checklist" 
                                                            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs font-bold dark:text-slate-100" 
                                                        />
                                                    </div>
                                                    <button onClick={() => removeDocFromForm(doc.id)} className="mt-6 p-2 text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-all">
                                                        <Icons.Trash className="w-5 h-5" />
                                                    </button>
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-[9px] font-black text-slate-400 uppercase ml-1">Document Source</label>
                                                    <div className="flex gap-2">
                                                        <input 
                                                            value={doc.url.startsWith('data:') ? '(Uploaded File)' : doc.url} 
                                                            disabled={doc.url.startsWith('data:')}
                                                            onChange={(e) => updateDocInForm(doc.id, 'url', e.target.value)} 
                                                            placeholder="Paste link to PDF or URL..." 
                                                            className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs font-bold dark:text-slate-100" 
                                                        />
                                                        <button 
                                                            onClick={() => handleFileUpload(doc.id)}
                                                            className="px-4 py-2 bg-slate-800 text-white rounded-xl text-[9px] font-black uppercase hover:bg-slate-700 transition-colors flex items-center gap-1.5 whitespace-nowrap"
                                                        >
                                                            <Icons.Plus className="w-3 h-3" />
                                                            Upload File
                                                        </button>
                                                    </div>
                                                    {doc.url.startsWith('data:') && (
                                                        <p className="text-[9px] text-emerald-600 font-bold uppercase ml-1 flex items-center gap-1">
                                                          <Icons.ShieldCheck className="w-3 h-3" /> File ready in browser
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                        <div className="pt-4">
                                          <button 
                                              onClick={addDocToForm} 
                                              className="w-full py-4 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[1.5rem] text-slate-400 text-[10px] font-black uppercase tracking-widest hover:border-primary-500 hover:text-primary-600 transition-all flex items-center justify-center gap-2"
                                          >
                                              <Icons.Plus className="w-4 h-4" />
                                              Add Another Document Link
                                          </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-4 pt-8 border-t border-slate-100 dark:border-slate-800">
                                <button onClick={handleSaveItem} className="flex-1 py-5 bg-primary-600 text-white rounded-[1.5rem] text-sm font-black uppercase tracking-widest shadow-xl shadow-primary-900/30 hover:scale-[1.01] transition-all">
                                    {editingItemId ? 'Update procedure details' : 'Publish to library'}
                                </button>
                                <button onClick={() => setIsFormOpen(false)} className="px-12 py-5 text-slate-400 font-black uppercase text-xs tracking-widest hover:text-slate-600 transition-colors">Cancel</button>
                            </div>
                        </div>
                    )}

                    {!isFormOpen && (
                        <div className="bg-white dark:bg-slate-900 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm animate-in fade-in duration-500">
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800">
                                    <thead className="bg-slate-50 dark:bg-slate-950/50">
                                        <tr>
                                            <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-left text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">Procedure Profile</th>
                                            <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-left text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest hidden md:table-cell">Category</th>
                                            <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-left text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest hidden sm:table-cell">Assets</th>
                                            <th className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-right text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                        {items.map(item => (
                                            <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors group">
                                                <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5">
                                                    <div className="flex items-center gap-2 md:gap-4 min-w-0">
                                                        <div className="w-10 h-10 md:w-14 md:h-14 rounded-xl md:rounded-2xl overflow-hidden shadow-md flex-shrink-0">
                                                            <img src={item.imageUrl || 'https://picsum.photos/100/100?random=1'} className="w-full h-full object-cover" />
                                                        </div>
                                                        <div className="min-w-0 flex-1">
                                                            <p className="text-xs md:text-sm font-black text-slate-800 dark:text-slate-100 truncate">{item.title}</p>
                                                            <p className="text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest">ID: {item.id}</p>
                                                            <span className="md:hidden px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-[8px] font-black uppercase tracking-widest dark:text-slate-300 mt-1 inline-block">
                                                                {categories.find(c => c.id === item.categoryId)?.name || 'General'}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5 hidden md:table-cell">
                                                    <span className="px-3 md:px-4 py-1 md:py-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg md:rounded-xl text-[8px] md:text-[9px] font-black uppercase tracking-widest dark:text-slate-300 border border-slate-200/50 dark:border-slate-700/50">
                                                        {categories.find(c => c.id === item.categoryId)?.name || 'General'}
                                                    </span>
                                                </td>
                                                <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5 hidden sm:table-cell">
                                                    <div className="flex items-center gap-1.5 md:gap-2 text-primary-600 font-black text-[9px] md:text-[10px] uppercase tracking-widest bg-primary-50 dark:bg-primary-950/20 w-fit px-2 md:px-3 py-0.5 md:py-1 rounded-lg">
                                                        <Icons.FileText className="w-3 md:w-3.5 h-3 md:h-3.5" />
                                                        {item.documents.length} Docs
                                                    </div>
                                                </td>
                                                <td className="px-3 md:px-6 lg:px-8 py-3 md:py-5 text-right">
                                                    <div className="flex items-center justify-end gap-1 md:gap-2">
                                                        <button onClick={() => handleOpenForm(item)} className="p-2 md:p-3 bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 rounded-xl md:rounded-2xl transition-all border border-transparent hover:border-primary-100" title="Edit Profile">
                                                            <Icons.Settings className="w-4 h-4 md:w-5 md:h-5" />
                                                        </button>
                                                        <button onClick={() => deleteItem(item.id)} className="p-2 md:p-3 bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-rose-500 rounded-xl md:rounded-2xl transition-all border border-transparent hover:border-rose-100" title="Delete">
                                                            <Icons.Trash className="w-4 h-4 md:w-5 md:h-5" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {items.length === 0 && (
                                <div className="py-32 text-center">
                                    <Icons.BookOpen className="w-20 h-20 mx-auto mb-6 opacity-10" />
                                    <p className="text-sm font-black text-slate-300 uppercase tracking-widest">Library is empty.</p>
                                    <button onClick={() => handleOpenForm()} className="mt-4 text-primary-600 font-bold uppercase text-[10px] hover:underline">Start adding procedures &rarr;</button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

// --- AD INTEGRATIONS MANAGEMENT ---
export const AdIntegrationsView = () => {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const { users } = useUsers();
  const { addLead } = useLeads();
  const { stages } = useStatus();
  
  const [adAccounts, setAdAccounts] = useState<AdAccount[]>([
    {
      id: '1',
      platform: 'META',
      accountId: 'act_123456789',
      accountName: 'Health Tourism Campaign',
      isActive: true,
      connectedAt: '2024-01-15T10:00:00Z',
      lastSyncAt: '2024-01-20T14:30:00Z',
      autoImport: true,
      defaultAgentId: 'sales1'
    }
  ]);
  
  const [importedLeads, setImportedLeads] = useState<ImportedLead[]>([
    {
      id: 'imp1',
      platform: 'META',
      accountId: 'act_123456789',
      formData: {
        name: 'John Smith',
        email: 'john.smith@example.com',
        phone: '+33123456789',
        message: 'Interested in dental implants',
        treatmentInterest: 'Dental Implants'
      },
      importedAt: '2024-01-20T14:30:00Z',
      processed: false
    }
  ]);
  
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<AdPlatform>('META');
  const [connectFormData, setConnectFormData] = useState({ accountId: '', accountName: '', accessToken: '' });
  
  const [isManualImportOpen, setIsManualImportOpen] = useState(false);
  const [manualImportData, setManualImportData] = useState({
    platform: 'META' as AdPlatform,
    name: '',
    email: '',
    phone: '',
    message: '',
    treatmentInterest: ''
  });

  const salesAgents = users.filter(u => u.role === Role.SALES);

  const handleConnectAccount = () => {
    if (!connectFormData.accountId || !connectFormData.accountName) {
      showToast('Please fill in all required fields', 'error');
      return;
    }

    const newAccount: AdAccount = {
      id: 'acc_' + Date.now(),
      platform: selectedPlatform,
      accountId: connectFormData.accountId,
      accountName: connectFormData.accountName,
      accessToken: connectFormData.accessToken || undefined,
      isActive: true,
      connectedAt: new Date().toISOString(),
      autoImport: true
    };

    setAdAccounts([...adAccounts, newAccount]);
    showToast(`${selectedPlatform} account connected successfully!`, 'success');
    setIsConnectModalOpen(false);
    setConnectFormData({ accountId: '', accountName: '', accessToken: '' });
  };

  const handleProcessImportedLead = (importedLead: ImportedLead) => {
    const country = detectCountryFromPhone(importedLead.formData.phone);
    const defaultAgent = salesAgents[0]?.id || 'sales1';
    
    const newLead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'> = {
      patient: {
        id: 'p_' + Date.now(),
        fullName: importedLead.formData.name,
        email: importedLead.formData.email,
        phone: importedLead.formData.phone,
        country: country,
        avatarUrl: `https://i.pravatar.cc/150?u=${importedLead.formData.email}`
      },
      stage: LeadStage.NEW,
      source: importedLead.platform === 'META' ? 'FACEBOOK_ADS' : 
              importedLead.platform === 'GOOGLE' ? 'GOOGLE_ADS' : 'TIKTOK_ADS',
      treatmentInterest: importedLead.formData.treatmentInterest || 'General Inquiry',
      assignedRepId: adAccounts.find(a => a.id === importedLead.accountId)?.defaultAgentId || defaultAgent,
      estimatedValue: 0,
      currency: Currency.EUR,
      unreadMessages: 0,
      items: [],
      adCampaignId: importedLead.campaignId,
      adAccountId: importedLead.accountId
    };

    addLead(newLead);
    
    setImportedLeads(prev => prev.map(l => 
      l.id === importedLead.id ? { ...l, processed: true, leadId: 'processed' } : l
    ));
    
    showToast('Lead imported successfully!', 'success');
  };

  const handleManualImport = () => {
    if (!manualImportData.name || !manualImportData.email || !manualImportData.phone) {
      showToast('Please fill in required fields (Name, Email, Phone)', 'error');
      return;
    }

    const country = detectCountryFromPhone(manualImportData.phone);
    const defaultAgent = salesAgents[0]?.id || 'sales1';

    const newLead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'> = {
      patient: {
        id: 'p_' + Date.now(),
        fullName: manualImportData.name,
        email: manualImportData.email,
        phone: manualImportData.phone,
        country: country,
        avatarUrl: `https://i.pravatar.cc/150?u=${manualImportData.email}`
      },
      stage: LeadStage.NEW,
      source: manualImportData.platform === 'META' ? 'FACEBOOK_ADS' : 
              manualImportData.platform === 'GOOGLE' ? 'GOOGLE_ADS' : 'TIKTOK_ADS',
      treatmentInterest: manualImportData.treatmentInterest || 'General Inquiry',
      assignedRepId: defaultAgent,
      estimatedValue: 0,
      currency: Currency.EUR,
      unreadMessages: 0,
      items: [],
      adAccountId: 'manual'
    };

    addLead(newLead);
    showToast('Lead imported successfully!', 'success');
    setIsManualImportOpen(false);
    setManualImportData({
      platform: 'META',
      name: '',
      email: '',
      phone: '',
      message: '',
      treatmentInterest: ''
    });
  };

  const toggleAutoImport = (accountId: string) => {
    setAdAccounts(prev => prev.map(acc => 
      acc.id === accountId ? { ...acc, autoImport: !acc.autoImport } : acc
    ));
  };

  const disconnectAccount = (accountId: string) => {
    setAdAccounts(prev => prev.filter(acc => acc.id !== accountId));
    showToast('Account disconnected', 'success');
  };

  const platformColors = {
    META: 'bg-blue-500',
    GOOGLE: 'bg-red-500',
    TIKTOK: 'bg-black'
  };

  const platformIcons = {
    META: '📘',
    GOOGLE: '🔴',
    TIKTOK: '🎵'
  };

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase">Ad Integrations</h2>
          <p className="text-xs text-slate-400 font-medium mt-1">Connect your ad accounts and automate lead imports</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setIsManualImportOpen(true)}
            className="px-4 md:px-6 py-2.5 md:py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl md:rounded-2xl text-[10px] md:text-xs font-black uppercase tracking-widest hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
          >
            Manual Import
          </button>
          <button
            onClick={() => setIsConnectModalOpen(true)}
            className="px-4 md:px-6 py-2.5 md:py-3 bg-primary-600 text-white rounded-xl md:rounded-2xl text-[10px] md:text-xs font-black uppercase tracking-widest hover:bg-primary-700 transition-all shadow-lg shadow-primary-600/20"
          >
            + Connect Account
          </button>
        </div>
      </div>

      {/* Connected Accounts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        {adAccounts.map(account => (
          <div key={account.id} className="bg-white dark:bg-slate-900 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 ${platformColors[account.platform]} rounded-xl flex items-center justify-center text-white text-xl`}>
                  {platformIcons[account.platform]}
                </div>
                <div>
                  <h3 className="text-sm md:text-base font-black text-slate-900 dark:text-slate-100">{account.accountName}</h3>
                  <p className="text-[10px] text-slate-400 uppercase">{account.platform}</p>
                </div>
              </div>
              <button
                onClick={() => disconnectAccount(account.id)}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-rose-500 transition-colors"
              >
                <Icons.Trash className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 mb-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Account ID</span>
                <span className="font-bold text-slate-700 dark:text-slate-300">{account.accountId}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Status</span>
                <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase ${
                  account.isActive ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                }`}>
                  {account.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              {account.lastSyncAt && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Last Sync</span>
                  <span className="font-bold text-slate-700 dark:text-slate-300">
                    {new Date(account.lastSyncAt).toLocaleDateString()}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Auto Import</label>
              <button
                onClick={() => toggleAutoImport(account.id)}
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  account.autoImport ? 'bg-primary-600' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                  account.autoImport ? 'translate-x-6' : 'translate-x-0'
                }`} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Imported Leads Queue */}
      <div className="bg-white dark:bg-slate-900 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <h3 className="text-xs md:text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest mb-4">
          Imported Leads Queue ({importedLeads.filter(l => !l.processed).length} pending)
        </h3>
        <div className="space-y-3">
          {importedLeads.filter(l => !l.processed).length > 0 ? (
            importedLeads.filter(l => !l.processed).map(lead => (
              <div key={lead.id} className="p-4 bg-slate-50 dark:bg-slate-950/50 rounded-xl border border-slate-100 dark:border-slate-800">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase ${platformColors[lead.platform]} text-white`}>
                        {lead.platform}
                      </span>
                      <span className="text-xs text-slate-400">
                        {new Date(lead.importedAt).toLocaleString()}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="text-slate-400">Name:</span>
                        <span className="ml-2 font-bold text-slate-900 dark:text-slate-100">{lead.formData.name}</span>
                      </div>
                      <div>
                        <span className="text-slate-400">Email:</span>
                        <span className="ml-2 font-bold text-slate-900 dark:text-slate-100">{lead.formData.email}</span>
                      </div>
                      <div>
                        <span className="text-slate-400">Phone:</span>
                        <span className="ml-2 font-bold text-slate-900 dark:text-slate-100">{lead.formData.phone}</span>
                        <span className="ml-2 text-emerald-600 text-[10px]">
                          ({detectCountryFromPhone(lead.formData.phone)})
                        </span>
                      </div>
                      {lead.formData.treatmentInterest && (
                        <div>
                          <span className="text-slate-400">Interest:</span>
                          <span className="ml-2 font-bold text-slate-900 dark:text-slate-100">{lead.formData.treatmentInterest}</span>
                        </div>
                      )}
                    </div>
                    {lead.formData.message && (
                      <div className="mt-2 text-xs">
                        <span className="text-slate-400">Message:</span>
                        <p className="mt-1 text-slate-700 dark:text-slate-300">{lead.formData.message}</p>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => handleProcessImportedLead(lead)}
                    className="ml-4 px-4 py-2 bg-primary-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-primary-700 transition-colors"
                  >
                    Import to CRM
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-400 text-center py-8">No pending imports</p>
          )}
        </div>
      </div>

      {/* Connect Account Modal */}
      {isConnectModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl md:rounded-3xl shadow-xl w-full max-w-lg border border-slate-200 dark:border-slate-800 p-6 md:p-8 space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg md:text-xl font-black text-slate-800 dark:text-slate-100 uppercase">Connect Ad Account</h3>
              <button onClick={() => setIsConnectModalOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <svg className="w-6 h-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Platform</label>
                <div className="flex gap-2">
                  {(['META', 'GOOGLE', 'TIKTOK'] as AdPlatform[]).map(platform => (
                    <button
                      key={platform}
                      onClick={() => setSelectedPlatform(platform)}
                      className={`flex-1 py-3 rounded-xl text-xs font-black uppercase transition-all ${
                        selectedPlatform === platform
                          ? `${platformColors[platform]} text-white shadow-lg`
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                      }`}
                    >
                      {platformIcons[platform]} {platform}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Account ID</label>
                <input
                  type="text"
                  value={connectFormData.accountId}
                  onChange={(e) => setConnectFormData({...connectFormData, accountId: e.target.value})}
                  placeholder="e.g. act_123456789"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Account Name</label>
                <input
                  type="text"
                  value={connectFormData.accountName}
                  onChange={(e) => setConnectFormData({...connectFormData, accountName: e.target.value})}
                  placeholder="e.g. Health Tourism Campaign"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Access Token (Optional)</label>
                <input
                  type="text"
                  value={connectFormData.accessToken}
                  onChange={(e) => setConnectFormData({...connectFormData, accessToken: e.target.value})}
                  placeholder="For API access"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold dark:text-slate-100"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={handleConnectAccount}
                className="flex-1 px-4 py-3 bg-primary-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-700 transition-colors"
              >
                Connect Account
              </button>
              <button
                onClick={() => setIsConnectModalOpen(false)}
                className="px-6 py-3 text-slate-400 font-black uppercase text-xs tracking-widest hover:text-slate-600"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Manual Import Modal */}
      {isManualImportOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl md:rounded-3xl shadow-xl w-full max-w-lg border border-slate-200 dark:border-slate-800 p-6 md:p-8 space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg md:text-xl font-black text-slate-800 dark:text-slate-100 uppercase">Manual Lead Import</h3>
              <button onClick={() => setIsManualImportOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <svg className="w-6 h-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Platform</label>
                <select
                  value={manualImportData.platform}
                  onChange={(e) => setManualImportData({...manualImportData, platform: e.target.value as AdPlatform})}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold dark:text-slate-100"
                >
                  <option value="META">Meta (Facebook/Instagram)</option>
                  <option value="GOOGLE">Google Ads</option>
                  <option value="TIKTOK">TikTok Ads</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Full Name *</label>
                <input
                  type="text"
                  value={manualImportData.name}
                  onChange={(e) => setManualImportData({...manualImportData, name: e.target.value})}
                  placeholder="Customer full name"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Email *</label>
                <input
                  type="email"
                  value={manualImportData.email}
                  onChange={(e) => setManualImportData({...manualImportData, email: e.target.value})}
                  placeholder="customer@example.com"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Phone *</label>
                <input
                  type="tel"
                  value={manualImportData.phone}
                  onChange={(e) => setManualImportData({...manualImportData, phone: e.target.value})}
                  placeholder="+33123456789"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold dark:text-slate-100"
                />
                {manualImportData.phone && (
                  <p className="mt-1 text-xs text-emerald-600">
                    Detected Country: {detectCountryFromPhone(manualImportData.phone)}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Treatment Interest</label>
                <input
                  type="text"
                  value={manualImportData.treatmentInterest}
                  onChange={(e) => setManualImportData({...manualImportData, treatmentInterest: e.target.value})}
                  placeholder="e.g. Dental Implants, Rhinoplasty"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Message</label>
                <textarea
                  value={manualImportData.message}
                  onChange={(e) => setManualImportData({...manualImportData, message: e.target.value})}
                  placeholder="Customer message or notes"
                  rows={3}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold dark:text-slate-100"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={handleManualImport}
                className="flex-1 px-4 py-3 bg-primary-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-700 transition-colors"
              >
                Import Lead
              </button>
              <button
                onClick={() => setIsManualImportOpen(false)}
                className="px-6 py-3 text-slate-400 font-black uppercase text-xs tracking-widest hover:text-slate-600"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
