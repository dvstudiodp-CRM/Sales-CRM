
import React, { useState, useEffect } from 'react';
import { Deal, Contact, DealStage } from '../types';
import Modal from './Modal';
import { PlusIcon, EditIcon, TrashIcon, SparklesIcon, DollarSignIcon } from './Icons';
import { generateDealSummary } from '../services/geminiService';

const STAGE_COLORS: Record<DealStage, string> = {
  [DealStage.Lead]: "bg-sky-500",
  [DealStage.Qualified]: "bg-blue-500",
  [DealStage.Proposal]: "bg-indigo-500",
  [DealStage.Negotiation]: "bg-purple-500",
  [DealStage.Won]: "bg-green-500",
  [DealStage.Lost]: "bg-red-500",
};

interface DealsBoardProps {
  deals: Deal[];
  contacts: Contact[];
  addDeal: (deal: Omit<Deal, 'id' | 'createdAt'>) => void;
  updateDeal: (deal: Deal) => void;
  deleteDeal: (id: string) => void;
}

const DealForm: React.FC<{
  onSubmit: (deal: Omit<Deal, 'id' | 'createdAt'>) => void;
  onClose: () => void;
  contacts: Contact[];
  initialData?: Deal | null;
}> = ({ onSubmit, onClose, contacts, initialData }) => {
  const [formData, setFormData] = useState({
    name: '',
    contactId: '',
    stage: DealStage.Lead,
    value: 0,
    closeDate: '',
    notes: '',
  });
  
  const [summary, setSummary] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        contactId: initialData.contactId,
        stage: initialData.stage,
        value: initialData.value,
        closeDate: initialData.closeDate,
        notes: initialData.notes || '',
      });
    } else if (contacts.length > 0) {
        setFormData(prev => ({ ...prev, contactId: contacts[0].id }));
    }
  }, [initialData, contacts]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === 'value' ? parseFloat(value) : value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.contactId) {
        alert("Please select a contact.");
        return;
    }
    onSubmit(formData);
    onClose();
  };
  
  const handleGenerateSummary = async () => {
    if (!initialData) return;
    setIsGenerating(true);
    setSummary('');
    const contact = contacts.find(c => c.id === initialData.contactId);
    const result = await generateDealSummary(initialData, contact);
    setSummary(result);
    setIsGenerating(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-slate-300 mb-1">Deal Name</label>
          <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} required className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-white focus:ring-2 focus:ring-brand-primary focus:border-brand-primary outline-none" />
        </div>
        <div>
          <label htmlFor="contactId" className="block text-sm font-medium text-slate-300 mb-1">Contact</label>
          <select name="contactId" id="contactId" value={formData.contactId} onChange={handleChange} required className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-white focus:ring-2 focus:ring-brand-primary focus:border-brand-primary outline-none">
            <option value="" disabled>Select a contact</option>
            {contacts.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="stage" className="block text-sm font-medium text-slate-300 mb-1">Stage</label>
          <select name="stage" id="stage" value={formData.stage} onChange={handleChange} required className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-white focus:ring-2 focus:ring-brand-primary focus:border-brand-primary outline-none">
            {Object.values(DealStage).map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="value" className="block text-sm font-medium text-slate-300 mb-1">Value ($)</label>
          <input type="number" name="value" id="value" value={formData.value} onChange={handleChange} required className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-white focus:ring-2 focus:ring-brand-primary focus:border-brand-primary outline-none" />
        </div>
      </div>
      <div>
        <label htmlFor="closeDate" className="block text-sm font-medium text-slate-300 mb-1">Expected Close Date</label>
        <input type="date" name="closeDate" id="closeDate" value={formData.closeDate} onChange={handleChange} required className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-white focus:ring-2 focus:ring-brand-primary focus:border-brand-primary outline-none" />
      </div>
      <div>
        <label htmlFor="notes" className="block text-sm font-medium text-slate-300 mb-1">Notes</label>
        <textarea name="notes" id="notes" value={formData.notes} onChange={handleChange} rows={4} className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-white focus:ring-2 focus:ring-brand-primary focus:border-brand-primary outline-none" />
      </div>
      
      {initialData && (
        <div className="pt-4 space-y-2">
            <button type="button" onClick={handleGenerateSummary} disabled={isGenerating} className="flex items-center space-x-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold py-2 px-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed">
              <SparklesIcon className="w-5 h-5"/>
              <span>{isGenerating ? 'Generating...' : 'Generate AI Summary'}</span>
            </button>
            {isGenerating && <div className="text-sm text-slate-400">Gemini is thinking...</div>}
            {summary && (
              <div className="bg-slate-700/50 p-4 rounded-lg border border-slate-600">
                <h4 className="font-bold text-white mb-2">AI Summary:</h4>
                <p className="text-slate-300 whitespace-pre-wrap">{summary}</p>
              </div>
            )}
        </div>
      )}

      <div className="flex justify-end space-x-3 pt-4">
        <button type="button" onClick={onClose} className="px-4 py-2 rounded-md bg-slate-600 hover:bg-slate-500 text-white font-semibold transition-colors">Cancel</button>
        <button type="submit" className="px-4 py-2 rounded-md bg-brand-primary hover:bg-brand-secondary text-white font-semibold transition-colors">
          {initialData ? 'Update Deal' : 'Add Deal'}
        </button>
      </div>
    </form>
  );
};

const DealCard: React.FC<{ deal: Deal; contactName: string; onEdit: () => void; onDelete: () => void }> = ({ deal, contactName, onEdit, onDelete }) => (
  <div className="bg-slate-800 p-4 rounded-lg border border-slate-700 shadow-md mb-3 cursor-grab hover:shadow-lg hover:border-brand-primary transition-all duration-200">
    <div className={`w-full h-1 rounded-t-lg ${STAGE_COLORS[deal.stage]}`}></div>
    <div className="pt-3">
        <div className="flex justify-between items-start">
            <h4 className="font-bold text-white mb-1 pr-2">{deal.name}</h4>
            <div className="flex items-center space-x-1">
                <button onClick={onEdit} className="p-1 text-slate-400 hover:text-brand-primary transition-colors rounded-full hover:bg-slate-700"><EditIcon className="w-4 h-4"/></button>
                <button onClick={onDelete} className="p-1 text-slate-400 hover:text-red-500 transition-colors rounded-full hover:bg-slate-700"><TrashIcon className="w-4 h-4"/></button>
            </div>
        </div>
        <p className="text-sm text-slate-400 mb-2">{contactName}</p>
        <div className="flex items-center text-sm text-green-400">
            <DollarSignIcon className="w-4 h-4 mr-1"/>
            <span>{deal.value.toLocaleString()}</span>
        </div>
    </div>
  </div>
);


const DealsBoard: React.FC<DealsBoardProps> = ({ deals, contacts, addDeal, updateDeal, deleteDeal }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDeal, setEditingDeal] = useState<Deal | null>(null);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, dealId: string) => {
    e.dataTransfer.setData("dealId", dealId);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, newStage: DealStage) => {
    e.preventDefault();
    const dealId = e.dataTransfer.getData("dealId");
    const dealToMove = deals.find(d => d.id === dealId);
    if (dealToMove && dealToMove.stage !== newStage) {
      updateDeal({ ...dealToMove, stage: newStage });
    }
  };
  
  const handleAddClick = () => {
    setEditingDeal(null);
    setIsModalOpen(true);
  };

  const handleEditClick = (deal: Deal) => {
    setEditingDeal(deal);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingDeal(null);
  };

  const handleFormSubmit = (data: Omit<Deal, 'id' | 'createdAt'>) => {
    if (editingDeal) {
      updateDeal({ ...editingDeal, ...data });
    } else {
      addDeal(data);
    }
  };

  const stages = Object.values(DealStage);

  return (
    <div className="flex flex-col h-full p-4 sm:p-6 lg:p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-4xl font-extrabold text-white tracking-tight">Deals Board</h1>
        <button
          onClick={handleAddClick}
          className="flex items-center space-x-2 bg-brand-primary hover:bg-brand-secondary text-white font-bold py-2 px-4 rounded-lg transition-colors"
        >
          <PlusIcon className="w-5 h-5" />
          <span>Add Deal</span>
        </button>
      </div>

      <div className="flex-grow grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-5 overflow-x-auto pb-4">
        {stages.map(stage => (
          <div 
            key={stage} 
            className="bg-slate-950/50 rounded-xl p-3 flex flex-col border border-slate-800"
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, stage)}
          >
            <div className="flex items-center mb-4">
              <span className={`w-3 h-3 rounded-full mr-2 ${STAGE_COLORS[stage]}`}></span>
              <h3 className="font-bold text-white tracking-wide">{stage}</h3>
              <span className="ml-auto text-sm font-semibold text-slate-400 bg-slate-700 rounded-full px-2 py-0.5">
                  {deals.filter(d => d.stage === stage).length}
              </span>
            </div>
            <div className="flex-grow overflow-y-auto pr-1">
              {deals.filter(d => d.stage === stage).map(deal => (
                <div key={deal.id} draggable onDragStart={(e) => handleDragStart(e, deal.id)}>
                   <DealCard 
                      deal={deal}
                      contactName={contacts.find(c => c.id === deal.contactId)?.name || 'Unknown Contact'}
                      onEdit={() => handleEditClick(deal)}
                      onDelete={() => deleteDeal(deal.id)}
                   />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingDeal ? 'Edit Deal' : 'Add New Deal'}>
        <DealForm 
          onSubmit={handleFormSubmit}
          onClose={closeModal}
          contacts={contacts}
          initialData={editingDeal}
        />
      </Modal>
    </div>
  );
};

export default DealsBoard;
