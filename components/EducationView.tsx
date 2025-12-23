
import React, { useState, useMemo } from 'react';
import { Icons } from '../constants';
import { EducationItem, EducationCategory, Role, EducationDocument } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { useEducation } from '../contexts/EducationContext';

interface EducationViewProps {
  userRole?: Role;
  onNavigateToManagement?: () => void;
}

// Internal PDF Viewer Modal
const PdfViewerModal = ({ doc, onClose }: { doc: EducationDocument; onClose: () => void }) => {
    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/90 backdrop-blur-xl p-4 animate-in fade-in duration-300">
            <div className="bg-slate-900 rounded-[2.5rem] shadow-2xl w-full h-full max-w-[95vw] max-h-[95vh] flex flex-col overflow-hidden border border-slate-800">
                <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-950/50">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-primary-600 rounded-2xl text-white">
                            <Icons.FileText className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="text-lg font-black text-white tracking-tight">{doc.name}</h3>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Secure Browser Viewer</p>
                        </div>
                    </div>
                    <button 
                        onClick={onClose} 
                        className="px-6 py-3 bg-slate-800 hover:bg-rose-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all"
                    >
                        Close Viewer
                    </button>
                </div>
                <div className="flex-1 bg-slate-800">
                    <iframe 
                        src={doc.url} 
                        className="w-full h-full border-none"
                        title={doc.name}
                    />
                </div>
            </div>
        </div>
    );
};

const EducationView: React.FC<EducationViewProps> = ({ userRole, onNavigateToManagement }) => {
    const { t } = useLanguage();
    const { categories, items } = useEducation();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
    const [selectedItem, setSelectedItem] = useState<EducationItem | null>(null);
    const [activeViewingDoc, setActiveViewingDoc] = useState<EducationDocument | null>(null);

    const filteredItems = useMemo(() => {
        return items.filter(item => {
            const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                item.content.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesCategory = selectedCategoryId ? item.categoryId === selectedCategoryId : true;
            return matchesSearch && matchesCategory;
        });
    }, [items, searchTerm, selectedCategoryId]);

    return (
        <div className="space-y-8 pb-20">
            {/* Document Viewer Integration */}
            {activeViewingDoc && (
                <PdfViewerModal 
                    doc={activeViewingDoc} 
                    onClose={() => setActiveViewingDoc(null)} 
                />
            )}

            {/* Header Area */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <h2 className="text-3xl font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase tracking-widest">{t('nav_education')}</h2>
                    <p className="text-sm text-slate-400 font-medium mt-1">Official Medical Knowledge Base for Internal Staff</p>
                </div>
                
                <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className="relative flex-1 md:w-80">
                        <Icons.Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input 
                            type="text" 
                            placeholder="Search procedures..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-bold dark:text-slate-100 shadow-sm" 
                        />
                    </div>
                    
                    {userRole === Role.ADMIN && onNavigateToManagement && (
                        <button 
                            onClick={onNavigateToManagement}
                            className="px-6 py-3 bg-primary-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-primary-600/20 hover:scale-105 transition-all flex items-center gap-2"
                        >
                            <Icons.Plus className="w-4 h-4" />
                            {t('admin_education')}
                        </button>
                    )}
                </div>
            </div>

            {/* Categories */}
            <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
                <button 
                    onClick={() => setSelectedCategoryId(null)}
                    className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all border ${!selectedCategoryId ? 'bg-primary-600 border-primary-600 text-white shadow-lg' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 hover:border-primary-500'}`}
                >
                    All Specialties
                </button>
                {categories.map(cat => (
                    <button 
                        key={cat.id}
                        onClick={() => setSelectedCategoryId(cat.id)}
                        className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all border ${selectedCategoryId === cat.id ? 'bg-primary-600 border-primary-600 text-white shadow-lg' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 hover:border-primary-500'}`}
                    >
                        {cat.name}
                    </button>
                ))}
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredItems.map(item => (
                    <div 
                        key={item.id} 
                        onClick={() => setSelectedItem(item)}
                        className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group"
                    >
                        <div className="h-48 overflow-hidden relative">
                            <img src={item.imageUrl || 'https://picsum.photos/400/300?random=edu'} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" alt="" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                                <span className="text-white text-[10px] font-black uppercase tracking-widest">Read Details &rarr;</span>
                            </div>
                        </div>
                        <div className="p-8">
                            <span className="text-[10px] font-black text-primary-600 uppercase tracking-widest mb-2 block">
                                {categories.find(c => c.id === item.categoryId)?.name}
                            </span>
                            <h3 className="text-xl font-black text-slate-800 dark:text-slate-100 tracking-tight leading-tight mb-3">{item.title}</h3>
                            <p className="text-xs text-slate-400 font-medium line-clamp-3 leading-relaxed">
                                {item.content}
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal */}
            {selectedItem && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-in fade-in duration-300">
                    <div className="bg-white dark:bg-slate-900 rounded-[3rem] shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden border border-slate-100 dark:border-slate-800 animate-in zoom-in-95 duration-300">
                        <div className="h-64 relative flex-shrink-0">
                            <img src={selectedItem.imageUrl || 'https://picsum.photos/800/400?random=edu'} className="w-full h-full object-cover" alt="" />
                            <button onClick={() => setSelectedItem(null)} className="absolute top-6 right-6 p-3 bg-black/20 hover:bg-black/40 text-white rounded-2xl backdrop-blur-md transition-all">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                            <div className="absolute bottom-0 left-0 right-0 p-10 bg-gradient-to-t from-white dark:from-slate-900 to-transparent">
                                <span className="px-4 py-1.5 bg-primary-600 text-white text-[10px] font-black uppercase tracking-widest rounded-lg shadow-lg mb-4 inline-block">
                                    {categories.find(c => c.id === selectedItem.categoryId)?.name}
                                </span>
                                <h2 className="text-4xl font-black text-slate-800 dark:text-slate-100 tracking-tight">{selectedItem.title}</h2>
                            </div>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
                            <div className="prose prose-slate dark:prose-invert max-w-none">
                                <p className="text-lg text-slate-600 dark:text-slate-300 font-medium leading-relaxed whitespace-pre-line">
                                    {selectedItem.content}
                                </p>
                                
                                <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {selectedItem.documents.map(doc => (
                                        <button 
                                            key={doc.id}
                                            onClick={() => setActiveViewingDoc(doc)}
                                            className="p-6 bg-slate-50 dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 flex items-center justify-between group cursor-pointer hover:border-primary-500 transition-all text-left"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="p-3 bg-white dark:bg-slate-900 rounded-2xl shadow-sm"><Icons.FileText className="w-6 h-6 text-primary-600" /></div>
                                                <div>
                                                    <p className="text-sm font-black text-slate-800 dark:text-slate-100">{doc.name || 'Untitled Document'}</p>
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1">
                                                      <Icons.Plus className="w-3 h-3" /> Click to read live
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-600 flex items-center justify-center group-hover:bg-primary-600 group-hover:text-white group-hover:border-primary-600 transition-all">
                                                &rarr;
                                            </div>
                                        </button>
                                    ))}
                                    {selectedItem.documents.length === 0 && (
                                        <div className="col-span-full py-10 text-center border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-3xl text-slate-400 text-xs italic">
                                            No supplementary documents available.
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                        
                        <div className="p-8 border-t border-slate-50 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-950/50">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Medical Library • Procedure ID: {selectedItem.id}</p>
                            <button onClick={() => setSelectedItem(null)} className="px-8 py-3 bg-slate-900 dark:bg-primary-600 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl shadow-lg hover:scale-105 transition-all">
                                Close Library
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EducationView;
