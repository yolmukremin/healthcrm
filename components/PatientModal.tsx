
import React, { useState, useRef } from 'react';
import { Lead, Logistics, LeadStage, Role, LeadItem, Currency, CustomerDocument } from '../types';
import { Icons, MOCK_USERS, MOCK_LOGISTICS } from '../constants';
import { useLanguage } from '../contexts/LanguageContext';
import { usePartners } from '../contexts/PartnerContext';
import { useUsers } from '../contexts/UserContext';
import { useLeads } from '../contexts/LeadContext';
import { useToast } from './Toast';

interface PatientModalProps {
  lead: Lead;
  onClose: () => void;
}

const PatientModal: React.FC<PatientModalProps> = ({ lead, onClose }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'medical' | 'logistics' | 'finance' | 'documents'>('overview');
  const [isEditingLogistics, setIsEditingLogistics] = useState(false);
  const [localLogistics, setLocalLogistics] = useState<Logistics>(
    MOCK_LOGISTICS.find(l => l.leadId === lead.id) || { id: 'new', leadId: lead.id }
  );
  const [isAddingDocument, setIsAddingDocument] = useState(false);
  const [newDocument, setNewDocument] = useState({ name: '', type: 'PDF' as CustomerDocument['type'] });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { t } = useLanguage();
  const { hospitals, hotels, doctors, transports } = usePartners();
  const { users } = useUsers();
  const { updateLeadStage, updateLeadItems, updateLeadDocuments } = useLeads();
  const { showToast } = useToast();

  const handleSaveLogistics = () => {
    console.log("Saving logistics:", localLogistics);
    setIsEditingLogistics(false);
  };

  const handleAddItem = (type: 'TREATMENT' | 'SERVICE') => {
    const newItem: LeadItem = {
      id: Math.random().toString(36).substr(2, 9),
      name: '',
      price: 0,
      type
    };
    updateLeadItems(lead.id, [...(lead.items || []), newItem]);
  };

  const handleUpdateItem = (itemId: string, field: 'name' | 'price', value: any) => {
    const updatedItems = lead.items.map(item => 
      item.id === itemId ? { ...item, [field]: field === 'price' ? Number(value) : value } : item
    );
    updateLeadItems(lead.id, updatedItems);
  };

  const handleRemoveItem = (itemId: string) => {
    const updatedItems = lead.items.filter(item => item.id !== itemId);
    updateLeadItems(lead.id, updatedItems);
  };

  const tabs = [
    { id: 'overview', label: t('tab_overview') },
    { id: 'medical', label: t('tab_medical') },
    { id: 'logistics', label: t('tab_logistics') },
    { id: 'finance', label: t('tab_finance') },
    { id: 'documents', label: 'Documents' },
  ];

  const handleFileUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      const documentType: CustomerDocument['type'] = 
        file.type.includes('pdf') ? 'PDF' :
        file.type.includes('image') ? 'IMAGE' :
        file.name.toLowerCase().includes('passport') ? 'PASSPORT' :
        'OTHER';

      const newDoc: CustomerDocument = {
        id: 'doc_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        name: newDocument.name || file.name.split('.')[0],
        url: result,
        type: documentType,
        uploadedAt: new Date().toISOString(),
        uploadedBy: users.find(u => u.role === Role.ADMIN || u.role === Role.SALES)?.id
      };

      const currentDocuments = lead.documents || [];
      updateLeadDocuments(lead.id, [...currentDocuments, newDoc]);
      showToast('Document uploaded successfully!', 'success');
      setIsAddingDocument(false);
      setNewDocument({ name: '', type: 'PDF' });
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveDocument = (docId: string) => {
    const currentDocuments = lead.documents || [];
    updateLeadDocuments(lead.id, currentDocuments.filter(d => d.id !== docId));
    showToast('Document removed', 'success');
  };

  const handleViewDocument = (doc: CustomerDocument) => {
    if (doc.url) {
      window.open(doc.url, '_blank');
    }
  };

  const assignedAgent = users.find(u => u.id === lead.assignedRepId);
  const totalQuote = lead.items?.reduce((sum, i) => sum + i.price, 0) || 0;

  // Formatter for Currency
  const formatMoney = (val: number) => {
    return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(val);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 dark:bg-black/80 backdrop-blur-sm p-4 transition-all">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800 animate-in zoom-in-95 duration-300">
        
        {/* Header */}
        <div className="p-8 border-b dark:border-slate-800 flex justify-between items-start bg-slate-50/50 dark:bg-slate-950/50">
          <div className="flex items-center space-x-6">
            <img src={lead.patient.avatarUrl} alt="" className="w-24 h-24 rounded-3xl object-cover border-4 border-white dark:border-slate-800 shadow-xl" />
            <div>
              <h2 className="text-3xl font-black text-slate-800 dark:text-slate-100 tracking-tight">{lead.patient.fullName}</h2>
              <div className="flex flex-wrap gap-2 mt-3">
                 <span className="px-3 py-1 bg-primary-600 text-white text-[10px] font-black uppercase tracking-widest rounded-lg shadow-sm">
                    {lead.treatmentInterest}
                 </span>
                 <span className="px-3 py-1 bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
                    {lead.patient.country}
                 </span>
                 <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase tracking-widest rounded-lg border border-emerald-100 dark:border-emerald-800 shadow-sm">
                    {lead.stage.replace(/_/g, ' ')}
                 </span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-2.5 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-2xl transition-all">
            <svg className="w-7 h-7 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b dark:border-slate-800 px-10 bg-white dark:bg-slate-900 flex-shrink-0">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-8 py-5 text-[10px] font-black border-b-2 transition-all uppercase tracking-[0.2em] ${
                activeTab === tab.id ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-10 bg-slate-50/30 dark:bg-slate-950/30 custom-scrollbar">
          
          {activeTab === 'overview' && (
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
                        <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest mb-6 flex items-center gap-2">
                           <Icons.FileText className="w-4 h-4 text-primary-600" />
                           {t('lbl_lead_details')}
                        </h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">{t('lbl_email_addr')}</label>
                                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{lead.patient.email}</p>
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">{t('lbl_phone')}</label>
                                <div className="flex items-center gap-2">
                                    <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{lead.patient.phone}</p>
                                    <div className="flex gap-2 ml-2">
                                        <button
                                            onClick={() => {
                                                const phone = lead.patient.phone.replace(/[^\d+]/g, '');
                                                const whatsappUrl = `https://wa.me/${phone}`;
                                                window.open(whatsappUrl, '_blank');
                                            }}
                                            className="p-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg transition-colors"
                                            title="WhatsApp"
                                        >
                                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                                            </svg>
                                        </button>
                                        <button
                                            onClick={() => {
                                                const phone = lead.patient.phone.replace(/[^\d+]/g, '');
                                                const telegramUrl = `https://t.me/${phone.replace('+', '')}`;
                                                window.open(telegramUrl, '_blank');
                                            }}
                                            className="p-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
                                            title="Telegram"
                                        >
                                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">{t('lbl_treatment')}</label>
                                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{lead.treatmentInterest}</p>
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">{t('lbl_source')}</label>
                                <span className="inline-block px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-[9px] font-black text-slate-500 uppercase">
                                    {lead.source.replace(/_/g, ' ')}
                                </span>
                            </div>
                        </div>

                        <div className="mt-8 pt-8 border-t border-slate-50 dark:border-slate-800">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-3">{t('col_stage')}</label>
                            <select 
                                value={lead.stage} 
                                onChange={(e) => updateLeadStage(lead.id, e.target.value)}
                                className="w-full lg:w-2/3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 py-3 px-5 font-black uppercase tracking-widest text-slate-700 dark:text-slate-300 focus:ring-2 focus:ring-primary-500"
                            >
                                {Object.values(LeadStage).map((s) => (
                                    <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
                        <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest mb-4">Internal Notes</h3>
                        <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl text-xs text-slate-400 italic font-medium">
                            No notes added yet for this customer.
                        </div>
                    </div>
                </div>

                <div className="space-y-8">
                    <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
                        <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest mb-6">{t('lbl_assigned_agent')}</h3>
                        {assignedAgent ? (
                            <div className="flex items-center gap-4 p-4 bg-primary-50/50 dark:bg-primary-900/10 rounded-2xl border border-primary-100/50 dark:border-primary-800/30">
                                <img src={assignedAgent.avatarUrl} className="w-12 h-12 rounded-xl object-cover" />
                                <div>
                                    <p className="text-sm font-black text-slate-900 dark:text-slate-100">{assignedAgent.name}</p>
                                    <p className="text-[9px] font-black text-primary-600 uppercase tracking-widest">{assignedAgent.role}</p>
                                </div>
                            </div>
                        ) : (
                            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl text-[10px] font-bold text-slate-400 uppercase text-center">Unassigned</div>
                        )}
                        
                        <div className="mt-6 flex flex-col gap-2">
                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{t('lbl_lead_details')}</label>
                            <div className="flex justify-between items-center py-2 border-b border-slate-50 dark:border-slate-800">
                                <span className="text-[10px] font-bold text-slate-500 uppercase">Valuation</span>
                                <span className="text-sm font-black text-slate-900 dark:text-slate-100">{formatMoney(lead.estimatedValue)}</span>
                            </div>
                            <div className="flex justify-between items-center py-2">
                                <span className="text-[10px] font-bold text-slate-500 uppercase">Created</span>
                                <span className="text-sm font-bold text-slate-600 dark:text-slate-400">{new Date(lead.createdAt).toLocaleDateString()}</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-8 rounded-3xl shadow-xl text-white">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-primary-600 rounded-lg"><Icons.MessageCircle className="w-5 h-5" /></div>
                            <h4 className="text-[10px] font-black uppercase tracking-widest">Next Action</h4>
                        </div>
                        <p className="text-xs font-bold leading-relaxed mb-6">
                            {lead.nextTask || 'Plan the next step for this lead to improve conversion.'}
                        </p>
                        <button className="w-full py-3 bg-white text-slate-900 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-colors shadow-lg">
                            Add Activity
                        </button>
                    </div>
                </div>
             </div>
          )}

          {activeTab === 'medical' && (
             <div className="space-y-8">
                <div className="flex justify-between items-center">
                   <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">{t('lbl_medical_plan')}</h3>
                   <button 
                     onClick={() => handleAddItem('TREATMENT')}
                     className="px-4 py-2 bg-primary-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-md"
                   >
                     + {t('lbl_add_operation')}
                   </button>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 overflow-hidden shadow-sm">
                   <table className="min-w-full divide-y divide-slate-50 dark:divide-slate-800">
                      <thead className="bg-slate-50 dark:bg-slate-950/50">
                        <tr>
                          <th className="px-8 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('lbl_treatment')}</th>
                          <th className="px-8 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest w-48">{t('lbl_price')}</th>
                          <th className="px-8 py-4 text-right w-20"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                        {lead.items?.filter(i => i.type === 'TREATMENT').map((item) => (
                           <tr key={item.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                             <td className="px-8 py-4">
                               <input 
                                 type="text" 
                                 value={item.name} 
                                 onChange={(e) => handleUpdateItem(item.id, 'name', e.target.value)}
                                 placeholder="Operation name..."
                                 className="w-full bg-transparent border-none focus:ring-0 text-sm font-bold dark:text-slate-200"
                               />
                             </td>
                             <td className="px-8 py-4">
                               <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-100 dark:border-slate-800 focus-within:border-primary-500">
                                 <span className="text-slate-400 font-bold text-xs">€</span>
                                 <input 
                                   type="number" 
                                   value={item.price} 
                                   onChange={(e) => handleUpdateItem(item.id, 'price', e.target.value)}
                                   className="w-full bg-transparent border-none focus:ring-0 text-sm font-black dark:text-slate-100 text-right"
                                 />
                               </div>
                             </td>
                             <td className="px-8 py-4 text-right">
                               <button 
                                 onClick={() => handleRemoveItem(item.id)}
                                 className="p-2 text-rose-400 hover:text-rose-600 transition-all rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30"
                                 title="Remove"
                               >
                                 <Icons.Trash className="w-4 h-4" />
                               </button>
                             </td>
                           </tr>
                        ))}
                        {lead.items?.filter(i => i.type === 'TREATMENT').length === 0 && (
                          <tr>
                            <td colSpan={3} className="px-8 py-10 text-center text-slate-400 italic text-xs font-medium">No operations added yet.</td>
                          </tr>
                        )}
                      </tbody>
                   </table>
                </div>
             </div>
          )}

          {activeTab === 'logistics' && (
             <div className="space-y-6">
                <div className="flex justify-between items-center">
                   <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">Travel & Medical Routing</h3>
                   {!isEditingLogistics ? (
                     <button onClick={() => setIsEditingLogistics(true)} className="text-primary-600 font-black text-[10px] uppercase tracking-widest hover:underline">{t('lbl_edit')}</button>
                   ) : (
                     <button onClick={handleSaveLogistics} className="px-4 py-2 bg-emerald-600 text-white rounded-lg font-black text-[10px] uppercase tracking-widest">{t('lbl_save')}</button>
                   )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
                      <p className="text-[10px] font-black text-primary-600 uppercase tracking-widest">Flight Information</p>
                      <div>
                         <label className="text-[9px] font-black text-slate-400 uppercase">{t('lbl_airline')}</label>
                         {isEditingLogistics ? (
                            <select 
                              value={localLogistics.airline}
                              onChange={(e) => setLocalLogistics({...localLogistics, airline: e.target.value})}
                              className="w-full bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 rounded-xl mt-1 text-sm dark:text-slate-200"
                            >
                               <option value="">Select Airline</option>
                               {transports.filter(t => t.type === 'AIRLINE').map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
                            </select>
                         ) : <p className="text-sm font-bold dark:text-slate-200">{localLogistics.airline || '—'}</p>}
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                         <div>
                            <label className="text-[9px] font-black text-slate-400 uppercase">{t('lbl_flight_no')}</label>
                            {isEditingLogistics ? (
                               <input type="text" value={localLogistics.flightNumber} onChange={(e) => setLocalLogistics({...localLogistics, flightNumber: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-950 border-slate-200 rounded-xl mt-1 text-sm dark:text-slate-200" />
                            ) : <p className="text-sm font-bold dark:text-slate-200">{localLogistics.flightNumber || '—'}</p>}
                         </div>
                         <div>
                            <label className="text-[9px] font-black text-slate-400 uppercase">{t('lbl_arrival_time')}</label>
                            {isEditingLogistics ? (
                               <input type="time" value={localLogistics.arrivalTime} onChange={(e) => setLocalLogistics({...localLogistics, arrivalTime: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-950 border-slate-200 rounded-xl mt-1 text-sm dark:text-slate-200" />
                            ) : <p className="text-sm font-bold dark:text-slate-200">{localLogistics.arrivalTime || '—'}</p>}
                         </div>
                      </div>
                   </div>

                   <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
                      <p className="text-[10px] font-black text-primary-600 uppercase tracking-widest">Medical & Stay</p>
                      <div>
                         <label className="text-[9px] font-black text-slate-400 uppercase">{t('lbl_hospital')}</label>
                         {isEditingLogistics ? (
                            <select 
                              value={localLogistics.hospitalId}
                              onChange={(e) => setLocalLogistics({...localLogistics, hospitalId: e.target.value})}
                              className="w-full bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 rounded-xl mt-1 text-sm dark:text-slate-200"
                            >
                               <option value="">Select Hospital</option>
                               {hospitals.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                         ) : <p className="text-sm font-bold dark:text-slate-200">{hospitals.find(h => h.id === localLogistics.hospitalId)?.name || '—'}</p>}
                      </div>
                      <div>
                         <label className="text-[9px] font-black text-slate-400 uppercase">{t('col_hotel')}</label>
                         {isEditingLogistics ? (
                            <select 
                              value={localLogistics.hotelId}
                              onChange={(e) => setLocalLogistics({...localLogistics, hotelId: e.target.value})}
                              className="w-full bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 rounded-xl mt-1 text-sm dark:text-slate-200"
                            >
                               <option value="">Select Hotel</option>
                               {hotels.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                         ) : <p className="text-sm font-bold dark:text-slate-200">{hotels.find(h => h.id === localLogistics.hotelId)?.name || '—'}</p>}
                      </div>
                      <div>
                         <label className="text-[9px] font-black text-slate-400 uppercase">{t('lbl_doctor')}</label>
                         {isEditingLogistics ? (
                            <select 
                              value={localLogistics.doctorId}
                              onChange={(e) => setLocalLogistics({...localLogistics, doctorId: e.target.value})}
                              className="w-full bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 rounded-xl mt-1 text-sm dark:text-slate-200"
                            >
                               <option value="">Select Doctor</option>
                               {doctors.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                         ) : <p className="text-sm font-bold dark:text-slate-200">{doctors.find(h => h.id === localLogistics.doctorId)?.name || '—'}</p>}
                      </div>
                   </div>
                </div>
             </div>
          )}

           {activeTab === 'finance' && (
             <div className="space-y-8 animate-in fade-in duration-500">
                <div className="flex justify-between items-center">
                   <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">{t('lbl_finance_breakdown')}</h3>
                   <button 
                     onClick={() => handleAddItem('SERVICE')}
                     className="px-4 py-2 bg-slate-900 dark:bg-slate-800 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-md"
                   >
                     + {t('lbl_add_service')}
                   </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 space-y-4">
                     <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 overflow-hidden">
                        <table className="min-w-full divide-y divide-slate-50 dark:divide-slate-800">
                           <thead className="bg-slate-50 dark:bg-slate-950/50">
                              <tr>
                                <th className="px-8 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Item / Service</th>
                                <th className="px-8 py-4 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Amount</th>
                                <th className="px-4 py-4 text-right w-12"></th>
                              </tr>
                           </thead>
                           <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                              {lead.items?.map((item) => (
                                <tr key={item.id} className="group transition-colors hover:bg-slate-50/30 dark:hover:bg-slate-800/30">
                                  <td className="px-8 py-4">
                                    <div className="flex items-center gap-2">
                                      <span className={`w-1.5 h-1.5 rounded-full ${item.type === 'TREATMENT' ? 'bg-primary-500' : 'bg-amber-500'}`}></span>
                                      <input 
                                        type="text" 
                                        value={item.name} 
                                        onChange={(e) => handleUpdateItem(item.id, 'name', e.target.value)}
                                        className="bg-transparent border-none focus:ring-0 text-sm font-bold dark:text-slate-200 w-full"
                                      />
                                    </div>
                                  </td>
                                  <td className="px-8 py-4 text-right">
                                    <div className="inline-flex items-center gap-1">
                                      <input 
                                        type="number" 
                                        value={item.price} 
                                        onChange={(e) => handleUpdateItem(item.id, 'price', e.target.value)}
                                        className="bg-transparent border-none focus:ring-0 text-sm font-black dark:text-slate-100 text-right w-24"
                                      />
                                      <span className="text-[10px] font-bold text-slate-400 ml-1">€</span>
                                    </div>
                                  </td>
                                  <td className="px-4 py-4 text-right">
                                    <button 
                                      onClick={() => handleRemoveItem(item.id)}
                                      className="p-1.5 text-rose-400 hover:text-rose-600 transition-all rounded-md hover:bg-rose-50 dark:hover:bg-rose-950/30"
                                      title="Remove"
                                    >
                                      <Icons.Trash className="w-3.5 h-3.5" />
                                    </button>
                                  </td>
                                </tr>
                              ))}
                           </tbody>
                        </table>
                     </div>
                  </div>

                  <div className="space-y-6">
                     <div className="bg-primary-600 p-8 rounded-3xl shadow-xl text-white flex flex-col items-center justify-center text-center">
                        <p className="text-[10px] font-black uppercase tracking-widest opacity-80 mb-2">{t('lbl_total_quote')}</p>
                        <h3 className="text-4xl font-black tracking-tight">{totalQuote.toLocaleString()} <span className="text-xl">€</span></h3>
                        <div className="w-full h-px bg-white/20 my-6"></div>
                        <button className="w-full py-3 bg-white text-primary-700 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all shadow-lg">
                           Send Invoice
                        </button>
                     </div>
                     <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800">
                        <h4 className="text-[10px] font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest mb-4">Payment Schedule</h4>
                        <div className="space-y-3">
                           <div className="flex justify-between items-center text-xs">
                              <span className="text-slate-400 font-bold uppercase">Deposit (10%)</span>
                              <span className="font-black text-slate-700 dark:text-slate-200">{formatMoney(totalQuote * 0.1)}</span>
                           </div>
                           <div className="flex justify-between items-center text-xs">
                              <span className="text-slate-400 font-bold uppercase">Balance (90%)</span>
                              <span className="font-black text-slate-700 dark:text-slate-200">{formatMoney(totalQuote * 0.9)}</span>
                           </div>
                        </div>
                     </div>
                  </div>
                </div>
             </div>
           )}

          {activeTab === 'documents' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">Customer Documents</h3>
                <button
                  onClick={() => setIsAddingDocument(true)}
                  className="px-4 py-2 bg-primary-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-primary-700 transition-colors shadow-md flex items-center gap-2"
                >
                  <Icons.Plus className="w-4 h-4" />
                  Add Document
                </button>
              </div>

              {/* Add Document Form */}
              {isAddingDocument && (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                        Document Name
                      </label>
                      <input
                        type="text"
                        value={newDocument.name}
                        onChange={(e) => setNewDocument(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold dark:text-slate-100 focus:ring-2 focus:ring-primary-500"
                        placeholder="e.g., Passport Copy, Quote PDF"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                        Document Type
                      </label>
                      <select
                        value={newDocument.type}
                        onChange={(e) => setNewDocument(prev => ({ ...prev, type: e.target.value as CustomerDocument['type'] }))}
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold dark:text-slate-100 focus:ring-2 focus:ring-primary-500"
                      >
                        <option value="PASSPORT">Passport</option>
                        <option value="PDF">PDF Document</option>
                        <option value="IMAGE">Image</option>
                        <option value="OTHER">Other</option>
                      </select>
                    </div>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={handleFileUpload}
                        className="flex-1 px-4 py-2.5 bg-slate-900 dark:bg-slate-800 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors flex items-center justify-center gap-2"
                      >
                        <Icons.FileText className="w-4 h-4" />
                        Choose File
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingDocument(false);
                          setNewDocument({ name: '', type: 'PDF' });
                        }}
                        className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      onChange={handleFileChange}
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                      className="hidden"
                    />
                  </div>
                </div>
              )}

              {/* Documents List */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(lead.documents || []).map((doc) => (
                  <div
                    key={doc.id}
                    className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all group"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3 flex-1">
                        <div className="p-3 bg-primary-50 dark:bg-primary-950/30 rounded-xl">
                          {doc.type === 'PDF' ? (
                            <Icons.FileText className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                          ) : doc.type === 'IMAGE' ? (
                            <Icons.FileText className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                          ) : doc.type === 'PASSPORT' ? (
                            <Icons.Shield className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                          ) : (
                            <Icons.FileText className="w-6 h-6 text-slate-600 dark:text-slate-400" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-black text-slate-800 dark:text-slate-100 truncate">
                            {doc.name}
                          </p>
                          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1">
                            {doc.type}
                          </p>
                          <p className="text-[9px] text-slate-400 dark:text-slate-500 mt-1">
                            {new Date(doc.uploadedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleRemoveDocument(doc.id)}
                        className="p-2 text-rose-400 hover:text-rose-600 transition-colors opacity-0 group-hover:opacity-100"
                        title="Remove"
                      >
                        <Icons.Trash className="w-4 h-4" />
                      </button>
                    </div>
                    <button
                      onClick={() => handleViewDocument(doc)}
                      className="w-full py-2.5 bg-primary-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-primary-700 transition-colors flex items-center justify-center gap-2"
                    >
                      <Icons.FileText className="w-3.5 h-3.5" />
                      View Document
                    </button>
                  </div>
                ))}
                {(lead.documents || []).length === 0 && (
                  <div className="col-span-full bg-white dark:bg-slate-900 p-12 rounded-3xl border border-slate-200 dark:border-slate-800 text-center">
                    <Icons.FileText className="w-16 h-16 mx-auto mb-4 text-slate-300 dark:text-slate-700" />
                    <h3 className="text-lg font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest mb-2">
                      No Documents
                    </h3>
                    <p className="text-sm text-slate-400 dark:text-slate-500 mb-4">
                      No documents have been uploaded for this customer yet.
                    </p>
                    <button
                      onClick={() => setIsAddingDocument(true)}
                      className="px-6 py-2.5 bg-primary-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-700 transition-colors"
                    >
                      Add First Document
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientModal;
