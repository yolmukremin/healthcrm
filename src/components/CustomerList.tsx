/**
 * CustomerList Component - Example Implementation
 * 
 * Bu component, yeni service layer ve TanStack Query mimarisini kullanarak
 * müşteri listesini gösterir. Loading ve error durumlarını handle eder.
 */

import React, { useState } from 'react';
import { useCustomers, useDeleteCustomer, useBulkAssignCustomers } from '../hooks/useCustomers';
import { Customer } from '../schemas/customerSchema';
import { Icons } from '../../constants';
import { useUsers } from '../../contexts/UserContext';
import { Role } from '../../types';

interface CustomerListProps {
  onCustomerClick?: (customer: Customer) => void;
  filters?: {
    agentId?: string;
    stage?: string;
    country?: string;
  };
}

export const CustomerList: React.FC<CustomerListProps> = ({ 
  onCustomerClick,
  filters 
}) => {
  const { data: customers, isLoading, isError, error } = useCustomers(filters);
  const { users } = useUsers();
  const deleteCustomerMutation = useDeleteCustomer();
  const bulkAssignMutation = useBulkAssignCustomers();
  
  const [selectedCustomers, setSelectedCustomers] = useState<Set<string>>(new Set());

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">
            Loading customers...
          </p>
        </div>
      </div>
    );
  }

  // Error state
  if (isError) {
    return (
      <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 rounded-3xl p-8 text-center">
        <Icons.AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
        <h3 className="text-lg font-black text-rose-800 dark:text-rose-200 mb-2">
          Error Loading Customers
        </h3>
        <p className="text-sm text-rose-600 dark:text-rose-400">
          {error instanceof Error ? error.message : 'An unexpected error occurred'}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 px-6 py-2 bg-rose-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-rose-700 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  // Empty state
  if (!customers || customers.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-12 text-center">
        <Icons.Users className="w-16 h-16 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
        <h3 className="text-lg font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest mb-2">
          No Customers Found
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {filters ? 'Try adjusting your filters' : 'Start by adding your first customer'}
        </p>
      </div>
    );
  }

  const handleSelectCustomer = (id: string) => {
    setSelectedCustomers(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const handleSelectAll = () => {
    if (selectedCustomers.size === customers.length) {
      setSelectedCustomers(new Set());
    } else {
      setSelectedCustomers(new Set(customers.map(c => c.id)));
    }
  };

  const handleBulkAssign = async (agentId: string) => {
    if (selectedCustomers.size === 0) return;
    
    try {
      await bulkAssignMutation.mutateAsync({
        customerIds: Array.from(selectedCustomers),
        agentId
      });
      setSelectedCustomers(new Set());
    } catch (error) {
      console.error('Bulk assign failed:', error);
    }
  };

  const salesAgents = users.filter(u => u.role === Role.SALES);

  return (
    <div className="space-y-6">
      {/* Bulk Actions Bar */}
      {selectedCustomers.size > 0 && (
        <div className="bg-primary-50 dark:bg-primary-950/30 border border-primary-200 dark:border-primary-800 rounded-2xl p-4 flex items-center justify-between">
          <span className="text-sm font-black text-primary-800 dark:text-primary-200">
            {selectedCustomers.size} customer(s) selected
          </span>
          <div className="flex gap-2">
            <select
              onChange={(e) => {
                if (e.target.value) {
                  handleBulkAssign(e.target.value);
                  e.target.value = '';
                }
              }}
              className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold"
            >
              <option value="">Assign to...</option>
              {salesAgents.map(agent => (
                <option key={agent.id} value={agent.id}>
                  {agent.name}
                </option>
              ))}
            </select>
            <button
              onClick={() => setSelectedCustomers(new Set())}
              className="px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Customers Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800">
            <thead className="bg-slate-50 dark:bg-slate-950/50">
              <tr>
                <th className="px-6 py-4 text-left">
                  <input
                    type="checkbox"
                    checked={selectedCustomers.size === customers.length && customers.length > 0}
                    onChange={handleSelectAll}
                    className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                  />
                </th>
                <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  Customer
                </th>
                <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  Treatment
                </th>
                <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  Stage
                </th>
                <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  Value
                </th>
                <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  Agent
                </th>
                <th className="px-6 py-4 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {customers.map((customer) => {
                const assignedAgent = users.find(u => u.id === customer.assignedRepId);
                const isSelected = selectedCustomers.has(customer.id);
                
                return (
                  <tr
                    key={customer.id}
                    className={`hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors ${
                      isSelected ? 'bg-primary-50/30 dark:bg-primary-950/20' : ''
                    }`}
                  >
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleSelectCustomer(customer.id)}
                        className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={customer.patient.avatarUrl || `https://i.pravatar.cc/150?u=${customer.patient.email}`}
                          alt={customer.patient.fullName}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <div>
                          <p className="text-sm font-black text-slate-900 dark:text-slate-100">
                            {customer.patient.fullName}
                          </p>
                          <p className="text-xs text-slate-400 dark:text-slate-500">
                            {customer.patient.country}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                        {customer.treatmentInterest}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 rounded-lg text-[9px] font-black uppercase bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400">
                        {customer.stage.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-black text-slate-900 dark:text-slate-100">
                        {customer.estimatedValue.toLocaleString()} {customer.currency}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-bold text-slate-600 dark:text-slate-400">
                        {assignedAgent?.name || 'Unassigned'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {onCustomerClick && (
                          <button
                            onClick={() => onCustomerClick(customer)}
                            className="p-2 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-950/30 rounded-lg transition-colors"
                            title="View Details"
                          >
                            <Icons.Eye className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => {
                            if (confirm('Are you sure you want to delete this customer?')) {
                              deleteCustomerMutation.mutate(customer.id);
                            }
                          }}
                          className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors"
                          title="Delete"
                          disabled={deleteCustomerMutation.isPending}
                        >
                          <Icons.Trash className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

