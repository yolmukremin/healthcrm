
import React, { useState, useEffect } from 'react';
import { Icons } from '../constants';
import { Role } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface SidebarProps {
  currentView: string;
  onChangeView: (view: string) => void;
  userRole: Role;
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onChangeView, userRole, isOpen, onClose }) => {
  const { t } = useLanguage();

  const handleViewChange = (view: string) => {
    onChangeView(view);
    // Close sidebar on mobile after selection
    if (window.innerWidth < 768) {
      onClose();
    }
  };

  const menuItems = [
    { id: 'dashboard', label: t('nav_dashboard'), icon: Icons.LayoutDashboard },
    { id: 'leads', label: t('nav_leads'), icon: Icons.Kanban },
    { id: 'my_customers', label: 'My Customers', icon: Icons.Users },
    { id: 'operations', label: t('nav_operations'), icon: Icons.Activity },
    { id: 'education', label: t('nav_education'), icon: Icons.BookOpen },
  ];

  const adminItems = [
    { id: 'admin_customers', label: t('admin_customers'), icon: Icons.Users },
    { id: 'admin_partners', label: t('admin_partners'), icon: Icons.Briefcase },
    { id: 'admin_users', label: t('admin_users'), icon: Icons.Settings },
    { id: 'admin_status', label: t('admin_status'), icon: Icons.MoreHorizontal },
    { id: 'admin_reports', label: t('admin_reports'), icon: Icons.BarChart },
    { id: 'admin_performance', label: t('admin_performance'), icon: Icons.Activity },
    { id: 'admin_hr', label: t('admin_hr'), icon: Icons.Briefcase },
    { id: 'admin_finance', label: t('nav_finance'), icon: Icons.Wallet },
    { id: 'admin_accounting', label: t('admin_accounting'), icon: Icons.FileText },
    { id: 'admin_education', label: t('admin_education'), icon: Icons.BookOpen },
    { id: 'admin_roles', label: t('admin_roles'), icon: Icons.Shield },
    { id: 'admin_ad_integrations', label: 'Ad Integrations', icon: Icons.BarChart },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <div className={`
        w-64 bg-slate-900 dark:bg-slate-950 text-white flex flex-col h-screen fixed left-0 top-0 border-r border-slate-800 dark:border-slate-900 transition-all duration-300 z-50
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
      <div className="p-4 md:p-6 border-b border-slate-800 dark:border-slate-900 flex items-center justify-between">
        <div>
          <h1 className="text-lg md:text-xl font-bold tracking-tight flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center shadow-lg shadow-primary-600/20">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            <span className="hidden sm:inline">HT CRM</span>
            <span className="sm:hidden">CRM</span>
          </h1>
          <p className="text-xs text-slate-400 dark:text-slate-600 mt-1 pl-10 hidden md:block">Health Tourism Pro</p>
        </div>
        <button
          onClick={onClose}
          className="md:hidden p-2 hover:bg-slate-800 rounded-lg"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto custom-scrollbar">
        <div className="mb-6">
            <p className="px-4 text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">{t('agent_workspace')}</p>
            {menuItems.map((item) => (
            <button
                key={item.id}
                onClick={() => handleViewChange(item.id)}
                className={`w-full flex items-center space-x-3 px-3 md:px-4 py-2.5 md:py-3 rounded-xl text-xs md:text-sm font-medium transition-all ${
                currentView === item.id
                    ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/30'
                    : 'text-slate-400 hover:bg-slate-800 dark:hover:bg-slate-900/50 hover:text-white'
                }`}
            >
                <item.icon className="w-4 h-4 md:w-5 md:h-5 flex-shrink-0" />
                <span className="truncate">{item.label}</span>
            </button>
            ))}
        </div>

        {userRole === Role.ADMIN && (
            <div>
                <p className="px-4 text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">{t('admin_panel')}</p>
                {adminItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => handleViewChange(item.id)}
                        className={`w-full flex items-center space-x-3 px-3 md:px-4 py-2.5 md:py-3 rounded-xl text-xs md:text-sm font-medium transition-all ${
                        currentView === item.id
                            ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30'
                            : 'text-slate-400 hover:bg-slate-800 dark:hover:bg-slate-900/50 hover:text-white'
                        }`}
                    >
                        <item.icon className="w-4 h-4 md:w-5 md:h-5 flex-shrink-0" />
                        <span className="truncate">{item.label}</span>
                    </button>
                ))}
            </div>
        )}
      </nav>

      <div className="p-3 md:p-4 border-t border-slate-800 dark:border-slate-900">
        <div className="flex items-center space-x-2 md:space-x-3 bg-slate-800/50 dark:bg-slate-900/40 p-2 md:p-3 rounded-xl md:rounded-2xl">
          <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-tr from-primary-500 to-purple-500 flex items-center justify-center text-xs md:text-sm font-bold text-white shadow-inner flex-shrink-0">
            JD
          </div>
          <div className="flex-1 overflow-hidden min-w-0">
            <p className="text-xs md:text-sm font-bold text-white truncate">Jane Doe</p>
            <p className="text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest truncate">{userRole}</p>
          </div>
        </div>
      </div>
    </div>
    </>
  );
};

export default Sidebar;
