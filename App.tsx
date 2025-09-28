
import React, { useState, useEffect, useCallback } from 'react';
import { HashRouter } from 'react-router-dom';
import { Contact, Deal, ActivityLog, Page } from './types';
import Dashboard from './components/Dashboard';
import ContactsPage from './components/ContactsPage';
import DealsBoard from './components/DealsBoard';
import { DashboardIcon, DealsIcon, ContactsIcon } from './components/Icons';
import * as firebaseService from './services/firebaseService';

const Header: React.FC<{ currentPage: Page; setCurrentPage: (page: Page) => void }> = ({ currentPage, setCurrentPage }) => {
    const navItems = [
        { page: Page.Dashboard, icon: <DashboardIcon className="w-5 h-5"/> },
        { page: Page.Deals, icon: <DealsIcon className="w-5 h-5"/> },
        { page: Page.Contacts, icon: <ContactsIcon className="w-5 h-5"/> },
    ];
    
    return (
        <header className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700 sticky top-0 z-40">
            <nav className="flex items-center justify-between p-4 max-w-7xl mx-auto">
                <div className="flex items-center space-x-2">
                    <img src="https://www.gstatic.com/images/branding/product/2x/gemini_48dp.png" alt="Gemini Logo" className="w-8 h-8"/>
                    <span className="text-xl font-bold text-white">CRM</span>
                </div>
                <div className="flex items-center space-x-2 sm:space-x-4 bg-slate-900 p-2 rounded-full border border-slate-700">
                    {navItems.map(item => (
                         <button 
                            key={item.page} 
                            onClick={() => setCurrentPage(item.page)}
                            className={`flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-semibold transition-colors ${currentPage === item.page ? 'bg-brand-primary text-white' : 'text-slate-300 hover:bg-slate-700'}`}>
                            {item.icon}
                            <span className="hidden sm:inline">{item.page}</span>
                        </button>
                    ))}
                </div>
            </nav>
        </header>
    );
};

const AppContent: React.FC = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [currentPage, setCurrentPage] = useState<Page>(Page.Dashboard);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [contactsData, dealsData, activitiesData] = await Promise.all([
          firebaseService.getContacts(),
          firebaseService.getDeals(),
          firebaseService.getActivities(),
        ]);
        setContacts(contactsData);
        setDeals(dealsData);
        setActivities(activitiesData);
      } catch (error) {
        console.error("Failed to fetch initial data:", error);
        // Optionally, show an error message to the user
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);
  
  const addActivity = useCallback(async (description: string) => {
    try {
        const newActivity = await firebaseService.addActivity(description);
        setActivities(prev => [newActivity, ...prev]);
    } catch (error) {
        console.error("Failed to add activity:", error);
    }
  }, []);

  const addContact = async (contactData: Omit<Contact, 'id' | 'createdAt'>) => {
    try {
        const newContact = await firebaseService.addContact({
            ...contactData,
            createdAt: Date.now(),
        });
        setContacts(prev => [newContact, ...prev]);
        addActivity(`Added new contact: ${newContact.name}`);
    } catch(error) {
        console.error("Failed to add contact:", error);
    }
  };

  const updateContact = async (updatedContact: Contact) => {
    try {
        await firebaseService.updateContact(updatedContact);
        setContacts(prev => prev.map(c => c.id === updatedContact.id ? updatedContact : c));
        addActivity(`Updated contact: ${updatedContact.name}`);
    } catch(error) {
        console.error("Failed to update contact:", error);
    }
  };

  const deleteContact = async (id: string) => {
    const contactToDelete = contacts.find(c => c.id === id);
    if (!contactToDelete) return;
    
    try {
        await firebaseService.deleteContactAndAssociatedDeals(id);
        setContacts(prev => prev.filter(c => c.id !== id));
        // Also remove associated deals from local state
        setDeals(prev => prev.filter(d => d.contactId !== id));
        addActivity(`Deleted contact: ${contactToDelete.name} and associated deals.`);
    } catch (error) {
        console.error("Failed to delete contact:", error);
    }
  };

  const addDeal = async (dealData: Omit<Deal, 'id' | 'createdAt'>) => {
    try {
        const newDeal = await firebaseService.addDeal({
            ...dealData,
            createdAt: Date.now(),
        });
        setDeals(prev => [newDeal, ...prev]);
        addActivity(`Added new deal: ${newDeal.name}`);
    } catch (error) {
        console.error("Failed to add deal:", error);
    }
  };

  const updateDeal = async (updatedDeal: Deal) => {
    try {
        const oldDeal = deals.find(d => d.id === updatedDeal.id);
        await firebaseService.updateDeal(updatedDeal);
        setDeals(prev => prev.map(d => d.id === updatedDeal.id ? updatedDeal : d));
        
        if (oldDeal && oldDeal.stage !== updatedDeal.stage) {
            addActivity(`Deal "${updatedDeal.name}" moved from ${oldDeal.stage} to ${updatedDeal.stage}.`);
        } else {
            addActivity(`Updated deal: ${updatedDeal.name}`);
        }
    } catch (error) {
        console.error("Failed to update deal:", error);
    }
  };

  const deleteDeal = async (id: string) => {
    try {
        const dealToDelete = deals.find(d => d.id === id);
        await firebaseService.deleteDeal(id);
        setDeals(prev => prev.filter(d => d.id !== id));
        if(dealToDelete) {
            addActivity(`Deleted deal: ${dealToDelete.name}`);
        }
    } catch (error) {
        console.error("Failed to delete deal:", error);
    }
  };
  
  const renderLoading = () => (
    <div className="flex justify-center items-center h-[calc(100vh-80px)]">
        <div className="text-xl text-slate-400">Loading CRM data...</div>
    </div>
  );

  const renderPage = () => {
    if (isLoading) return renderLoading();
    
    switch(currentPage) {
        case Page.Dashboard:
            return <Dashboard contacts={contacts} deals={deals} activities={activities} />;
        case Page.Deals:
            return <DealsBoard deals={deals} contacts={contacts} addDeal={addDeal} updateDeal={updateDeal} deleteDeal={deleteDeal} />;
        case Page.Contacts:
            return <ContactsPage contacts={contacts} addContact={addContact} updateContact={updateContact} deleteContact={deleteDeal} />;
        default:
            return <Dashboard contacts={contacts} deals={deals} activities={activities} />;
    }
  }

  return (
    <div className="min-h-screen bg-slate-900">
        <Header currentPage={currentPage} setCurrentPage={setCurrentPage} />
        <main>
            {renderPage()}
        </main>
    </div>
  );
}

const App: React.FC = () => {
  return (
    <HashRouter>
      <AppContent />
    </HashRouter>
  );
};

export default App;
