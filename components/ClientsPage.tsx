
import React, { useState, useEffect, useMemo } from 'react';
import { Client } from '../types';
import { PlusIcon, EditIcon, TrashIcon, SearchIcon } from './Icons';
import Modal from './Modal';

interface ClientsPageProps {
  clients: Client[];
  addClient: (client: Omit<Client, 'id' | 'createdAt'>) => void;
  updateClient: (client: Client) => void;
  deleteClient: (id: string) => void;
}

const ClientForm: React.FC<{
  onSubmit: (client: Omit<Client, 'id' | 'createdAt'>) => void;
  onClose: () => void;
  initialData?: Client | null;
}> = ({ onSubmit, onClose, initialData }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    phone: '',
    source: '',
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        email: initialData.email,
        company: initialData.company,
        phone: initialData.phone,
        source: initialData.source || '',
      });
    }
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-300 mb-1">Name</label>
            <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} required className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-white focus:ring-2 focus:ring-brand-primary focus:border-brand-primary outline-none" />
        </div>
        <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-1">Email</label>
            <input type="email" name="email" id="email" value={formData.email} onChange={handleChange} required className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-white focus:ring-2 focus:ring-brand-primary focus:border-brand-primary outline-none" />
        </div>
        <div>
            <label htmlFor="company" className="block text-sm font-medium text-slate-300 mb-1">Company</label>
            <input type="text" name="company" id="company" value={formData.company} onChange={handleChange} required className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-white focus:ring-2 focus:ring-brand-primary focus:border-brand-primary outline-none" />
        </div>
        <div>
            <label htmlFor="phone" className="block text-sm font-medium text-slate-300 mb-1">Phone</label>
            <input type="tel" name="phone" id="phone" value={formData.phone} onChange={handleChange} className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-white focus:ring-2 focus:ring-brand-primary focus:border-brand-primary outline-none" />
        </div>
      </div>
       <div>
        <label htmlFor="source" className="block text-sm font-medium text-slate-300 mb-1">Source</label>
        <input type="text" name="source" id="source" value={formData.source} onChange={handleChange} placeholder="e.g. Website, Referral" className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-white focus:ring-2 focus:ring-brand-primary focus:border-brand-primary outline-none" />
      </div>
      <div className="flex justify-end space-x-3 pt-4">
        <button type="button" onClick={onClose} className="px-4 py-2 rounded-md bg-slate-600 hover:bg-slate-500 text-white font-semibold transition-colors">Cancel</button>
        <button type="submit" className="px-4 py-2 rounded-md bg-brand-primary hover:bg-brand-secondary text-white font-semibold transition-colors">
          {initialData ? 'Update Client' : 'Add Client'}
        </button>
      </div>
    </form>
  );
};

const ClientsPage: React.FC<ClientsPageProps> = ({ clients, addClient, updateClient, deleteClient }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredClients = useMemo(() => {
    return clients.filter(client =>
      client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.company.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [clients, searchTerm]);

  const handleAddClick = () => {
    setEditingClient(null);
    setIsModalOpen(true);
  };

  const handleEditClick = (client: Client) => {
    setEditingClient(client);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingClient(null);
  };

  const handleFormSubmit = (data: Omit<Client, 'id' | 'createdAt'>) => {
    if (editingClient) {
      updateClient({ ...editingClient, ...data });
    } else {
      addClient(data);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <h1 className="text-4xl font-extrabold text-white tracking-tight">Clients</h1>
        <div className="flex items-center gap-2">
            <div className="relative">
                <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                 <input
                    type="text"
                    placeholder="Search clients..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full sm:w-64 bg-slate-700 border border-slate-600 rounded-lg pl-10 pr-4 py-2 text-white focus:ring-2 focus:ring-brand-primary focus:border-brand-primary outline-none"
                />
            </div>
            <button
              onClick={handleAddClick}
              className="flex items-center space-x-2 bg-brand-primary hover:bg-brand-secondary text-white font-bold py-2 px-4 rounded-lg transition-colors"
            >
              <PlusIcon className="w-5 h-5" />
              <span className="hidden sm:inline">Add Client</span>
            </button>
        </div>
      </div>
      
      <div className="bg-slate-800 rounded-2xl border border-slate-700 shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-700">
            <thead className="bg-slate-800">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Name</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Email</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Company</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Source</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Phone</th>
                <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="bg-slate-800 divide-y divide-slate-700">
              {filteredClients.map((client) => (
                <tr key={client.id} className="hover:bg-slate-700/50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{client.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">{client.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">{client.company}</td>
                   <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">{client.source}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">{client.phone}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                    <button onClick={() => handleEditClick(client)} className="p-2 text-slate-400 hover:text-brand-primary transition-colors rounded-full hover:bg-slate-700">
                      <EditIcon className="w-5 h-5"/>
                    </button>
                    <button onClick={() => deleteClient(client.id)} className="p-2 text-slate-400 hover:text-red-500 transition-colors rounded-full hover:bg-slate-700">
                      <TrashIcon className="w-5 h-5"/>
                    </button>
                  </td>
                </tr>
              ))}
               {filteredClients.length === 0 && (
                <tr>
                    <td colSpan={6} className="text-center py-10 text-slate-400">
                        {clients.length > 0 ? 'No clients match your search.' : 'No clients found.'}
                    </td>
                </tr>
               )}
            </tbody>
          </table>
        </div>
      </div>
      
      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingClient ? 'Edit Client' : 'Add New Client'}>
        <ClientForm 
          onSubmit={handleFormSubmit}
          onClose={closeModal}
          initialData={editingClient}
        />
      </Modal>
    </div>
  );
};

export default ClientsPage;