
import React, { useState, useEffect } from 'react';
// Fix: Use Client as Contact to resolve the type error, as Client has the expected shape.
import { Client as Contact } from '../types';
import { PlusIcon, EditIcon, TrashIcon } from './Icons';
import Modal from './Modal';

interface ContactsPageProps {
  contacts: Contact[];
  addContact: (contact: Omit<Contact, 'id' | 'createdAt'>) => void;
  updateContact: (contact: Contact) => void;
  deleteContact: (id: string) => void;
}

const ContactForm: React.FC<{
  onSubmit: (contact: Omit<Contact, 'id' | 'createdAt'>) => void;
  onClose: () => void;
  initialData?: Contact | null;
}> = ({ onSubmit, onClose, initialData }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    phone: '',
    // Fix: Add 'source' to match the Client type.
    source: '',
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        email: initialData.email,
        company: initialData.company,
        phone: initialData.phone,
        // Fix: Set 'source' from initialData.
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
      {/* Fix: Use a grid layout consistent with ClientsPage.tsx */}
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
      {/* Fix: Add source input field to the form. */}
      <div>
        <label htmlFor="source" className="block text-sm font-medium text-slate-300 mb-1">Source</label>
        <input type="text" name="source" id="source" value={formData.source} onChange={handleChange} placeholder="e.g. Website, Referral" className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-white focus:ring-2 focus:ring-brand-primary focus:border-brand-primary outline-none" />
      </div>
      <div className="flex justify-end space-x-3 pt-4">
        <button type="button" onClick={onClose} className="px-4 py-2 rounded-md bg-slate-600 hover:bg-slate-500 text-white font-semibold transition-colors">Cancel</button>
        <button type="submit" className="px-4 py-2 rounded-md bg-brand-primary hover:bg-brand-secondary text-white font-semibold transition-colors">
          {initialData ? 'Update Contact' : 'Add Contact'}
        </button>
      </div>
    </form>
  );
};

const ContactsPage: React.FC<ContactsPageProps> = ({ contacts, addContact, updateContact, deleteContact }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);

  const handleAddClick = () => {
    setEditingContact(null);
    setIsModalOpen(true);
  };

  const handleEditClick = (contact: Contact) => {
    setEditingContact(contact);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingContact(null);
  };

  const handleFormSubmit = (data: Omit<Contact, 'id' | 'createdAt'>) => {
    if (editingContact) {
      updateContact({ ...editingContact, ...data });
    } else {
      addContact(data);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-4xl font-extrabold text-white tracking-tight">Contacts</h1>
        <button
          onClick={handleAddClick}
          className="flex items-center space-x-2 bg-brand-primary hover:bg-brand-secondary text-white font-bold py-2 px-4 rounded-lg transition-colors"
        >
          <PlusIcon className="w-5 h-5" />
          <span>Add Contact</span>
        </button>
      </div>
      
      <div className="bg-slate-800 rounded-2xl border border-slate-700 shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-700">
            <thead className="bg-slate-800">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Name</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Email</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Company</th>
                {/* Fix: Add Source column to table header. */}
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Source</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Phone</th>
                <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="bg-slate-800 divide-y divide-slate-700">
              {contacts.map((contact) => (
                <tr key={contact.id} className="hover:bg-slate-700/50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{contact.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">{contact.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">{contact.company}</td>
                  {/* Fix: Add source data cell to table row. */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">{contact.source}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">{contact.phone}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                    <button onClick={() => handleEditClick(contact)} className="p-2 text-slate-400 hover:text-brand-primary transition-colors rounded-full hover:bg-slate-700">
                      <EditIcon className="w-5 h-5"/>
                    </button>
                    <button onClick={() => deleteContact(contact.id)} className="p-2 text-slate-400 hover:text-red-500 transition-colors rounded-full hover:bg-slate-700">
                      <TrashIcon className="w-5 h-5"/>
                    </button>
                  </td>
                </tr>
              ))}
               {contacts.length === 0 && (
                <tr>
                    {/* Fix: Update colSpan to account for the new column. */}
                    <td colSpan={6} className="text-center py-10 text-slate-400">No contacts found.</td>
                </tr>
               )}
            </tbody>
          </table>
        </div>
      </div>
      
      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingContact ? 'Edit Contact' : 'Add New Contact'}>
        <ContactForm 
          onSubmit={handleFormSubmit}
          onClose={closeModal}
          initialData={editingContact}
        />
      </Modal>
    </div>
  );
};

export default ContactsPage;
