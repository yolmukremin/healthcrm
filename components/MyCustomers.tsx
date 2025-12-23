import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Customer } from '../src/schemas/customerSchema';
import { useCustomers, useCreateCustomer } from '../src/hooks/useCustomers';
import { useUsers } from '../contexts/UserContext';
import { useStatus } from '../contexts/StatusContext';
import { useToast } from './Toast';
import { Icons } from '../constants';
import { detectCountryFromPhone } from '../utils/phoneCountry';
import { Role } from '../types';
import { CurrencySchema, LeadStageSchema, LeadSourceSchema } from '../src/schemas/customerSchema';

interface MyCustomersProps {
  onOpenLead: (lead: Customer) => void;
  currentAgentId?: string;
}

export const MyCustomers: React.FC<MyCustomersProps> = ({ onOpenLead, currentAgentId }) => {
  const { t } = useTranslation();
  const { users } = useUsers();
  const { stages, getStageColor } = useStatus();
  const { showToast } = useToast();
  const createCustomerMutation = useCreateCustomer();

  // Get current agent (use first sales agent if not provided)
  const currentAgent = useMemo(() => {
    if (currentAgentId) {
      return users.find(u => u.id === currentAgentId);
    }
    return users.find(u => u.role === Role.SALES) || users[0];
  }, [users, currentAgentId]);

  // Fetch customers with agent filter
  const { data: allCustomers, isLoading, isError, error } = useCustomers(
    currentAgent ? { agentId: currentAgent.id } : undefined
  );

  // View mode: 'list' or 'card'
  const [viewMode, setViewMode] = useState<'list' | 'card'>('card');
  
  // Filter states
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedStage, setSelectedStage] = useState<string>('all');
  const [updatedDateStart, setUpdatedDateStart] = useState<string>('');
  const [updatedDateEnd, setUpdatedDateEnd] = useState<string>('');

  // Sort states
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Add Customer Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    country: '',
    treatmentInterest: [] as string[],
    currentTreatmentInput: '',
    stage: 'NEW' as string,
    estimatedValue: '',
    currency: 'EUR' as string,
    source: 'WEB_FORM' as const
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Filtered and sorted customers (client-side filtering for search)
  const filteredCustomers = useMemo(() => {
    if (!allCustomers) return [];

    let filtered = allCustomers.filter(customer => {
      // Search filter (name, email, phone)
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = customer.patient.fullName.toLowerCase().includes(query);
        const matchesEmail = customer.patient.email.toLowerCase().includes(query);
        const matchesPhone = customer.patient.phone.toLowerCase().includes(query);
        if (!matchesName && !matchesEmail && !matchesPhone) return false;
      }

      // Stage filter
      if (selectedStage !== 'all' && customer.stage !== selectedStage) return false;

      // Updated date filter
      if (updatedDateStart) {
        const customerDate = new Date(customer.updatedAt);
        const startDate = new Date(updatedDateStart);
        if (customerDate < startDate) return false;
      }
      if (updatedDateEnd) {
        const customerDate = new Date(customer.updatedAt);
        const endDate = new Date(updatedDateEnd);
        endDate.setHours(23, 59, 59, 999);
        if (customerDate > endDate) return false;
      }

      return true;
    });

    // Apply sorting
    if (sortColumn) {
      filtered = [...filtered].sort((a, b) => {
        let aValue: any;
        let bValue: any;

        switch (sortColumn) {
          case 'name':
            aValue = a.patient.fullName.toLowerCase();
            bValue = b.patient.fullName.toLowerCase();
            break;
          case 'country':
            aValue = a.patient.country.toLowerCase();
            bValue = b.patient.country.toLowerCase();
            break;
          case 'email':
            aValue = a.patient.email.toLowerCase();
            bValue = b.patient.email.toLowerCase();
            break;
          case 'phone':
            aValue = a.patient.phone.toLowerCase();
            bValue = b.patient.phone.toLowerCase();
            break;
          case 'status':
            aValue = a.stage;
            bValue = b.stage;
            break;
          case 'treatment':
            aValue = a.treatmentInterest.toLowerCase();
            bValue = b.treatmentInterest.toLowerCase();
            break;
          case 'value':
            aValue = a.estimatedValue;
            bValue = b.estimatedValue;
            break;
          case 'created':
            aValue = new Date(a.createdAt).getTime();
            bValue = new Date(b.createdAt).getTime();
            break;
          case 'updated':
            aValue = new Date(a.updatedAt).getTime();
            bValue = new Date(b.updatedAt).getTime();
            break;
          default:
            return 0;
        }

        if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return filtered;
  }, [allCustomers, searchQuery, selectedStage, updatedDateStart, updatedDateEnd, sortColumn, sortDirection]);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedStage('all');
    setUpdatedDateStart('');
    setUpdatedDateEnd('');
  };

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      // Toggle direction if same column
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      // New column, start with ascending
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const SortIcon = ({ column }: { column: string }) => {
    if (sortColumn !== column) {
      return (
        <Icons.MoreHorizontal className="w-3 h-3 text-slate-300 dark:text-slate-600 ml-1" />
      );
    }
    return sortDirection === 'asc' ? (
      <svg className="w-3 h-3 text-primary-600 dark:text-primary-400 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
      </svg>
    ) : (
      <svg className="w-3 h-3 text-primary-600 dark:text-primary-400 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    );
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.fullName.trim()) {
      errors.fullName = t('myCustomers.form.fullNameRequired');
    }

    if (!formData.email.trim()) {
      errors.email = t('myCustomers.form.emailRequired');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = t('myCustomers.form.invalidEmailFormat');
    }

    if (!formData.phone.trim()) {
      errors.phone = t('myCustomers.form.phoneRequired');
    }

    if (formData.treatmentInterest.length === 0) {
      errors.treatmentInterest = t('myCustomers.form.treatmentInterestRequired');
    }

    if (formData.estimatedValue && isNaN(Number(formData.estimatedValue))) {
      errors.estimatedValue = t('myCustomers.form.estimatedValueMustBeNumber');
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePhoneChange = (phone: string) => {
    setFormData(prev => ({
      ...prev,
      phone,
      country: phone ? detectCountryFromPhone(phone) : ''
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      showToast(t('myCustomers.validation.pleaseFixErrors'), 'error');
      return;
    }

    if (!currentAgent) {
      showToast(t('myCustomers.validation.agentNotFound'), 'error');
      return;
    }

    try {
      await createCustomerMutation.mutateAsync({
        patient: {
          id: 'p_' + Date.now(),
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          country: formData.country || detectCountryFromPhone(formData.phone),
          avatarUrl: `https://i.pravatar.cc/150?u=${formData.email}`
        },
        stage: formData.stage as any,
        source: formData.source,
        treatmentInterest: formData.treatmentInterest.join(', '),
        assignedRepId: currentAgent.id,
        estimatedValue: formData.estimatedValue ? Number(formData.estimatedValue) : 0,
        currency: formData.currency as any,
        unreadMessages: 0,
        items: []
      });

      showToast(t('myCustomers.validation.customerAddedSuccess'), 'success');
      setIsAddModalOpen(false);
      setFormData({
        fullName: '',
        email: '',
        phone: '',
        country: '',
        treatmentInterest: [],
        currentTreatmentInput: '',
        stage: 'NEW',
        estimatedValue: '',
        currency: 'EUR',
        source: 'WEB_FORM'
      });
      setFormErrors({});
    } catch (error) {
      showToast(t('myCustomers.validation.failedToAddCustomer'), 'error');
      console.error('Error creating customer:', error);
    }
  };

  const handleCloseModal = () => {
    setIsAddModalOpen(false);
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      country: '',
      treatmentInterest: [],
      currentTreatmentInput: '',
      stage: 'NEW',
      estimatedValue: '',
      currency: 'EUR',
      source: 'WEB_FORM'
    });
    setFormErrors({});
  };

  const handleAddTreatment = () => {
    const treatment = formData.currentTreatmentInput.trim();
    if (treatment && !formData.treatmentInterest.includes(treatment)) {
      setFormData(prev => ({
        ...prev,
        treatmentInterest: [...prev.treatmentInterest, treatment],
        currentTreatmentInput: ''
      }));
    }
  };

  const handleRemoveTreatment = (treatment: string) => {
    setFormData(prev => ({
      ...prev,
      treatmentInterest: prev.treatmentInterest.filter(t => t !== treatment)
    }));
  };

  const handleTreatmentKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTreatment();
    }
  };

  // Loading State
  if (isLoading) {
    return (
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse mb-2"></div>
            <div className="h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse"></div>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-10 w-40 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse"></div>
            <div className="h-10 w-32 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse"></div>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-12 bg-slate-100 dark:bg-slate-800 rounded-xl animate-pulse"></div>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-slate-200 dark:bg-slate-800 rounded-full animate-pulse"></div>
                <div className="flex-1">
                  <div className="h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse mb-2"></div>
                  <div className="h-3 w-20 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse"></div>
                </div>
              </div>
              <div className="h-6 w-24 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse mb-4"></div>
              <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Error State
  if (isError) {
    return (
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase">{t('myCustomers.title')}</h2>
            <p className="text-xs text-slate-400 font-medium mt-1">{t('myCustomers.errorLoading')}</p>
          </div>
        </div>
        <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 rounded-3xl p-12 text-center">
          <Icons.AlertCircle className="w-16 h-16 text-rose-500 mx-auto mb-4" />
          <h3 className="text-lg font-black text-rose-800 dark:text-rose-200 mb-2">
            {t('myCustomers.errorTitle')}
          </h3>
          <p className="text-sm text-rose-600 dark:text-rose-400 mb-6">
            {error instanceof Error ? error.message : t('myCustomers.errorMessage')}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-rose-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-rose-700 transition-colors shadow-lg"
          >
            {t('myCustomers.retry')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase">{t('myCustomers.title')}</h2>
          <p className="text-xs text-slate-400 font-medium mt-1">
            {t('myCustomers.customersCount', { count: filteredCustomers.length, total: allCustomers?.length || 0 })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Add New Customer Button */}
          <button
            onClick={() => setIsAddModalOpen(true)}
            disabled={createCustomerMutation.isPending}
            className="px-4 py-2 bg-primary-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-700 transition-colors shadow-lg flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Icons.Plus className="w-4 h-4" />
            {createCustomerMutation.isPending ? t('myCustomers.adding') : t('myCustomers.addNewCustomer')}
          </button>
          {/* View Mode Toggle */}
          <div className="flex bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
            <button
              onClick={() => setViewMode('card')}
              className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${
                viewMode === 'card'
                  ? 'bg-primary-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              <Icons.LayoutDashboard className="w-4 h-4 inline mr-1" />
              {t('myCustomers.viewMode.card')}
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${
                viewMode === 'list'
                  ? 'bg-primary-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              <Icons.FileText className="w-4 h-4 inline mr-1" />
              {t('myCustomers.viewMode.list')}
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
        <div className="flex flex-wrap items-end gap-4">
          {/* Search */}
          <div className="flex-1 min-w-[250px]">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
              {t('myCustomers.filters.search')}
            </label>
            <div className="relative">
              <Icons.Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('myCustomers.filters.searchPlaceholder')}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold dark:text-slate-100 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Stage Filter */}
          <div className="min-w-[200px]">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
              {t('myCustomers.filters.status')}
            </label>
            <select
              value={selectedStage}
              onChange={(e) => setSelectedStage(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold dark:text-slate-100 focus:ring-2 focus:ring-primary-500"
            >
              <option value="all">{t('myCustomers.filters.allStatus')}</option>
              {stages.map(stage => (
                <option key={stage.id} value={stage.name}>
                  {stage.name.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>

          {/* Updated Date Start */}
          <div className="min-w-[180px]">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
              {t('myCustomers.filters.updatedFrom')}
            </label>
            <input
              type="date"
              value={updatedDateStart}
              onChange={(e) => setUpdatedDateStart(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold dark:text-slate-100 focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {/* Updated Date End */}
          <div className="min-w-[180px]">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
              {t('myCustomers.filters.updatedTo')}
            </label>
            <input
              type="date"
              value={updatedDateEnd}
              onChange={(e) => setUpdatedDateEnd(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold dark:text-slate-100 focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {/* Clear Filters */}
          {(searchQuery || selectedStage !== 'all' || updatedDateStart || updatedDateEnd) && (
            <button
              onClick={clearFilters}
              className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              {t('myCustomers.filters.clear')}
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      {!filteredCustomers || filteredCustomers.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-16 text-center">
          <Icons.Users className="w-16 h-16 mx-auto mb-4 text-slate-300 dark:text-slate-700" />
          <h3 className="text-lg font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest mb-2">
            {t('myCustomers.emptyState.noCustomersFound')}
          </h3>
          <p className="text-sm text-slate-400 dark:text-slate-500">
            {searchQuery || selectedStage !== 'all' || updatedDateStart || updatedDateEnd
              ? t('myCustomers.emptyState.tryAdjustingFilters')
              : t('myCustomers.emptyState.noAssignedCustomers')}
          </p>
        </div>
      ) : viewMode === 'card' ? (
        /* Card View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredCustomers.map(customer => {
            const stageColor = getStageColor(customer.stage);
            return (
              <div
                key={customer.id}
                onClick={() => onOpenLead(customer)}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3 flex-1 min-w-0">
                    <img
                      src={customer.patient.avatarUrl || `https://i.pravatar.cc/150?u=${customer.patient.email}`}
                      alt=""
                      className="w-12 h-12 rounded-full border-2 border-slate-50 dark:border-slate-800 object-cover shadow-sm flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-black text-slate-900 dark:text-slate-100 text-sm tracking-tight truncate">
                        {customer.patient.fullName}
                      </p>
                      <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest truncate">
                        {customer.patient.country}
                      </p>
                    </div>
                  </div>
                  {customer.unreadMessages > 0 && (
                    <span className="bg-rose-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full animate-pulse shadow-lg flex-shrink-0">
                      {customer.unreadMessages}
                    </span>
                  )}
                </div>

                <div className="mb-4">
                  <span
                    className="inline-block px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border"
                    style={{
                      backgroundColor: `${stageColor}20`,
                      color: stageColor,
                      borderColor: `${stageColor}40`
                    }}
                  >
                    {customer.stage.replace(/_/g, ' ')}
                  </span>
                </div>

                <div className="mb-4">
                  <span className="inline-block px-3 py-1 bg-primary-50 dark:bg-primary-950/30 text-primary-700 dark:text-primary-400 text-[10px] rounded-lg font-black uppercase tracking-wider border border-primary-100/50 dark:border-primary-900/30">
                    {customer.treatmentInterest}
                  </span>
                </div>

                <div className="mb-4 pt-4 border-t border-slate-50 dark:border-slate-800">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 space-y-2">
                    <div className="flex items-center gap-2">
                      <Icons.Mail className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 flex-shrink-0" />
                      <p className="truncate font-bold text-slate-700 dark:text-slate-300">{customer.patient.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Icons.Phone className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 flex-shrink-0" />
                      <p className="truncate font-bold text-slate-700 dark:text-slate-300">{customer.patient.phone}</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 pt-4 border-t border-slate-50 dark:border-slate-800">
                  <span className="flex items-center gap-1.5 text-slate-900 dark:text-slate-200">
                    <Icons.Wallet className="w-3.5 h-3.5 text-primary-600" />
                    {customer.estimatedValue} {customer.currency}
                  </span>
                  <span>{new Date(customer.updatedAt).toLocaleDateString()}</span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List View */
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800">
              <thead className="bg-slate-50 dark:bg-slate-950/50">
                <tr>
                  <th 
                    className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest cursor-pointer hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                    onClick={() => handleSort('name')}
                  >
                    <div className="flex items-center">
                      {t('myCustomers.table.customer')}
                      <SortIcon column="name" />
                    </div>
                  </th>
                  <th 
                    className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest hidden md:table-cell cursor-pointer hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                    onClick={() => handleSort('country')}
                  >
                    <div className="flex items-center">
                      {t('myCustomers.table.country')}
                      <SortIcon column="country" />
                    </div>
                  </th>
                  <th 
                    className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest cursor-pointer hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                    onClick={() => handleSort('email')}
                  >
                    <div className="flex items-center">
                      {t('myCustomers.table.email')}
                      <SortIcon column="email" />
                    </div>
                  </th>
                  <th 
                    className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest cursor-pointer hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                    onClick={() => handleSort('phone')}
                  >
                    <div className="flex items-center">
                      {t('myCustomers.table.phone')}
                      <SortIcon column="phone" />
                    </div>
                  </th>
                  <th 
                    className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest cursor-pointer hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                    onClick={() => handleSort('status')}
                  >
                    <div className="flex items-center">
                      {t('myCustomers.table.status')}
                      <SortIcon column="status" />
                    </div>
                  </th>
                  <th 
                    className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest cursor-pointer hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                    onClick={() => handleSort('treatment')}
                  >
                    <div className="flex items-center">
                      {t('myCustomers.table.treatment')}
                      <SortIcon column="treatment" />
                    </div>
                  </th>
                  <th 
                    className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest cursor-pointer hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                    onClick={() => handleSort('value')}
                  >
                    <div className="flex items-center">
                      {t('myCustomers.table.value')}
                      <SortIcon column="value" />
                    </div>
                  </th>
                  <th 
                    className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest hidden lg:table-cell cursor-pointer hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                    onClick={() => handleSort('created')}
                  >
                    <div className="flex items-center">
                      {t('myCustomers.table.created')}
                      <SortIcon column="created" />
                    </div>
                  </th>
                  <th 
                    className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest cursor-pointer hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                    onClick={() => handleSort('updated')}
                  >
                    <div className="flex items-center">
                      {t('myCustomers.table.lastUpdated')}
                      <SortIcon column="updated" />
                    </div>
                  </th>
                  <th className="px-6 py-4 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('myCustomers.table.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredCustomers.map(customer => {
                  const stageColor = getStageColor(customer.stage);
                  return (
                    <tr
                      key={customer.id}
                      className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                      onClick={() => onOpenLead(customer)}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <img
                            src={customer.patient.avatarUrl || `https://i.pravatar.cc/150?u=${customer.patient.email}`}
                            alt=""
                            className="w-10 h-10 rounded-full border-2 border-slate-50 dark:border-slate-800 object-cover shadow-sm"
                          />
                          <div>
                            <p className="text-sm font-black dark:text-slate-100">{customer.patient.fullName}</p>
                            {customer.unreadMessages > 0 && (
                              <span className="inline-block bg-rose-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full mt-1">
                                {customer.unreadMessages} {t('myCustomers.table.unread')}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 hidden md:table-cell">
                        <span className="text-sm font-bold dark:text-slate-200">{customer.patient.country}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Icons.Mail className="w-4 h-4 text-slate-400 flex-shrink-0" />
                          <p className="text-sm font-bold dark:text-slate-200 truncate max-w-[200px]">{customer.patient.email}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Icons.Phone className="w-4 h-4 text-slate-400 flex-shrink-0" />
                          <p className="text-sm font-bold dark:text-slate-200">{customer.patient.phone}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className="inline-block px-3 py-1 rounded-lg text-[9px] font-black uppercase border"
                          style={{
                            backgroundColor: `${stageColor}20`,
                            color: stageColor,
                            borderColor: `${stageColor}40`
                          }}
                        >
                          {customer.stage.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-block px-3 py-1 bg-primary-50 dark:bg-primary-950/30 text-primary-700 dark:text-primary-400 text-[10px] rounded-lg font-black uppercase tracking-wider">
                          {customer.treatmentInterest}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-black dark:text-slate-100">
                          {customer.estimatedValue} {customer.currency}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-400 dark:text-slate-500 hidden lg:table-cell">
                        {new Date(customer.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-400 dark:text-slate-500">
                        {new Date(customer.updatedAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenLead(customer);
                          }}
                          className="px-4 py-2 bg-primary-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-primary-700 transition-colors"
                        >
                          {t('myCustomers.table.view')}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Customer Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl w-full max-w-4xl max-h-[95vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-lg font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">
                {t('myCustomers.form.addNewCustomer')}
              </h3>
              <button
                onClick={handleCloseModal}
                disabled={createCustomerMutation.isPending}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors disabled:opacity-50"
              >
                <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Full Name */}
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                    {t('myCustomers.form.fullName')} *
                  </label>
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                    disabled={createCustomerMutation.isPending}
                    className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl text-sm font-bold dark:text-slate-100 focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:opacity-50 ${
                      formErrors.fullName ? 'border-rose-500' : 'border-slate-200 dark:border-slate-700'
                    }`}
                    placeholder={t('myCustomers.form.placeholders.fullName')}
                  />
                  {formErrors.fullName && (
                    <p className="text-xs text-rose-500 mt-1">{formErrors.fullName}</p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                    {t('myCustomers.form.email')} *
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    disabled={createCustomerMutation.isPending}
                    className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl text-sm font-bold dark:text-slate-100 focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:opacity-50 ${
                      formErrors.email ? 'border-rose-500' : 'border-slate-200 dark:border-slate-700'
                    }`}
                    placeholder={t('myCustomers.form.placeholders.email')}
                  />
                  {formErrors.email && (
                    <p className="text-xs text-rose-500 mt-1">{formErrors.email}</p>
                  )}
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                    {t('myCustomers.form.phone')} *
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                    disabled={createCustomerMutation.isPending}
                    className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl text-sm font-bold dark:text-slate-100 focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:opacity-50 ${
                      formErrors.phone ? 'border-rose-500' : 'border-slate-200 dark:border-slate-700'
                    }`}
                    placeholder={t('myCustomers.form.placeholders.phone')}
                  />
                  {formErrors.phone && (
                    <p className="text-xs text-rose-500 mt-1">{formErrors.phone}</p>
                  )}
                </div>

                {/* Country (Auto-detected) */}
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                    {t('myCustomers.form.country')}
                  </label>
                  <input
                    type="text"
                    value={formData.country}
                    readOnly
                    className="w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold dark:text-slate-300 opacity-75"
                    placeholder={t('myCustomers.form.countryAutoDetected')}
                  />
                </div>

                {/* Treatment Interest */}
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                    {t('myCustomers.form.treatmentInterest')}
                  </label>
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={formData.currentTreatmentInput}
                      onChange={(e) => setFormData(prev => ({ ...prev, currentTreatmentInput: e.target.value }))}
                      onKeyPress={handleTreatmentKeyPress}
                      disabled={createCustomerMutation.isPending}
                      className={`flex-1 px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl text-sm font-bold dark:text-slate-100 focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:opacity-50 ${
                        formErrors.treatmentInterest ? 'border-rose-500' : 'border-slate-200 dark:border-slate-700'
                      }`}
                      placeholder={t('myCustomers.form.treatmentPlaceholder')}
                    />
                    <button
                      type="button"
                      onClick={handleAddTreatment}
                      disabled={createCustomerMutation.isPending}
                      className="px-4 py-2.5 bg-primary-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-700 transition-colors disabled:opacity-50"
                    >
                      {t('myCustomers.form.add')}
                    </button>
                  </div>
                  {formData.treatmentInterest.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {formData.treatmentInterest.map((treatment, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary-50 dark:bg-primary-950/30 text-primary-700 dark:text-primary-400 rounded-lg text-xs font-black uppercase tracking-wider border border-primary-100/50 dark:border-primary-900/30"
                        >
                          {treatment}
                          <button
                            type="button"
                            onClick={() => handleRemoveTreatment(treatment)}
                            disabled={createCustomerMutation.isPending}
                            className="hover:text-rose-500 transition-colors disabled:opacity-50"
                          >
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                  {formErrors.treatmentInterest && (
                    <p className="text-xs text-rose-500 mt-1">{formErrors.treatmentInterest}</p>
                  )}
                </div>

                {/* Stage */}
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                    {t('myCustomers.form.initialStatus')}
                  </label>
                  <select
                    value={formData.stage}
                    onChange={(e) => setFormData(prev => ({ ...prev, stage: e.target.value }))}
                    disabled={createCustomerMutation.isPending}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold dark:text-slate-100 focus:ring-2 focus:ring-primary-500 disabled:opacity-50"
                  >
                    {stages.map(stage => (
                      <option key={stage.id} value={stage.name}>
                        {stage.name.replace(/_/g, ' ')}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Estimated Value */}
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                    {t('myCustomers.form.estimatedValue')}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={formData.estimatedValue}
                      onChange={(e) => setFormData(prev => ({ ...prev, estimatedValue: e.target.value }))}
                      disabled={createCustomerMutation.isPending}
                      className={`flex-1 px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl text-sm font-bold dark:text-slate-100 focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:opacity-50 ${
                        formErrors.estimatedValue ? 'border-rose-500' : 'border-slate-200 dark:border-slate-700'
                      }`}
                      placeholder={t('myCustomers.form.placeholders.estimatedValue')}
                      min="0"
                      step="0.01"
                    />
                    <select
                      value={formData.currency}
                      onChange={(e) => setFormData(prev => ({ ...prev, currency: e.target.value }))}
                      disabled={createCustomerMutation.isPending}
                      className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold dark:text-slate-100 disabled:opacity-50"
                    >
                      {['EUR', 'USD', 'GBP', 'TRY', 'SAR', 'AED'].map(curr => (
                        <option key={curr} value={curr}>{curr}</option>
                      ))}
                    </select>
                  </div>
                  {formErrors.estimatedValue && (
                    <p className="text-xs text-rose-500 mt-1">{formErrors.estimatedValue}</p>
                  )}
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={createCustomerMutation.isPending}
                  className="px-6 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
                >
                  {t('myCustomers.form.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={createCustomerMutation.isPending}
                  className="px-6 py-2.5 bg-primary-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-700 transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {createCustomerMutation.isPending ? t('myCustomers.form.addingCustomer') : t('myCustomers.form.addCustomer')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
