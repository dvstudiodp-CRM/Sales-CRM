
import React, { useState, useEffect, useCallback } from 'react';
import { HashRouter } from 'react-router-dom';
import { Client, Deal, ActivityLog, Page, Task, Employee } from './types';
import Dashboard from './components/Dashboard';
import ClientsPage from './components/ClientsPage';
import DealsBoard from './components/DealsBoard';
import TasksPage from './components/TasksPage';
import AuthPage from './components/AuthPage';
import { DashboardIcon, DealsIcon, ClientsIcon, TasksIcon } from './components/Icons';
import * as firebaseService from './services/firebaseService';
import { auth } from './firebaseConfig';
import { onAuthStateChanged, User, signOut } from 'firebase/auth';

const Header: React.FC<{ currentPage: Page; setCurrentPage: (page: Page) => void; user: User; handleSignOut: () => void; }> = ({ currentPage, setCurrentPage, user, handleSignOut }) => {
    const navItems = [
        { page: Page.Dashboard, icon: <DashboardIcon className="w-5 h-5"/> },
        { page: Page.Deals, icon: <DealsIcon className="w-5 h-5"/> },
        { page: Page.Clients, icon: <ClientsIcon className="w-5 h-5"/> },
        { page: Page.Tasks, icon: <TasksIcon className="w-5 h-5"/> },
    ];
    
    return (
        <header className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700 sticky top-0 z-40">
            <nav className="flex items-center justify-between p-4 max-w-7xl mx-auto">
                <div className="flex items-center space-x-2">
                    <img src="https://www.gstatic.com/images/branding/product/2x/gemini_48dp.png" alt="Gemini Logo" className="w-8 h-8"/>
                    <span className="text-xl font-bold text-white">CRM</span>
                </div>
                <div className="flex-1 flex justify-center">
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
                </div>
                <div className="flex items-center space-x-4">
                    <span className="text-sm text-slate-400 hidden sm:block">{user.email}</span>
                    <button 
                        onClick={handleSignOut}
                        className="px-3 py-2 text-sm font-semibold bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
                    >
                        Sign Out
                    </button>
                </div>
            </nav>
        </header>
    );
};

const AppContent: React.FC<{ user: User }> = ({ user }) => {
  const [clients, setClients] = useState<Client[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [currentPage, setCurrentPage] = useState<Page>(Page.Dashboard);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [clientsData, dealsData, activitiesData, tasksData, employeesData] = await Promise.all([
          firebaseService.getClients(),
          firebaseService.getDeals(),
          firebaseService.getActivities(),
          firebaseService.getTasks(),
          firebaseService.getEmployees(),
        ]);
        setClients(clientsData);
        setDeals(dealsData);
        setActivities(activitiesData);
        setTasks(tasksData);
        setEmployees(employeesData);
      } catch (error) {
        console.error("Failed to fetch initial data:", error);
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

  const addClient = async (clientData: Omit<Client, 'id' | 'createdAt'>) => {
    try {
        const newClient = await firebaseService.addClient({ ...clientData, createdAt: Date.now() });
        setClients(prev => [newClient, ...prev]);
        addActivity(`Added new client: ${newClient.name}`);
    } catch(error) {
        console.error("Failed to add client:", error);
    }
  };

  const updateClient = async (updatedClient: Client) => {
    try {
        await firebaseService.updateClient(updatedClient);
        setClients(prev => prev.map(c => c.id === updatedClient.id ? updatedClient : c));
        addActivity(`Updated client: ${updatedClient.name}`);
    } catch(error) {
        console.error("Failed to update client:", error);
    }
  };

  const deleteClient = async (id: string) => {
    const clientToDelete = clients.find(c => c.id === id);
    if (!clientToDelete) return;
    try {
        await firebaseService.deleteClientAndAssociatedDeals(id);
        setClients(prev => prev.filter(c => c.id !== id));
        setDeals(prev => prev.filter(d => d.contactId !== id));
        addActivity(`Deleted client: ${clientToDelete.name} and associated deals.`);
    } catch (error) {
        console.error("Failed to delete client:", error);
    }
  };

  const addDeal = async (dealData: Omit<Deal, 'id' | 'createdAt'>) => {
    try {
        const newDeal = await firebaseService.addDeal({ ...dealData, createdAt: Date.now() });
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

  const addTask = async (taskData: Omit<Task, 'id' | 'createdAt'>) => {
    try {
        const newTask = await firebaseService.addTask({ ...taskData, createdAt: Date.now() });
        setTasks(prev => [newTask, ...prev]);
        addActivity(`Added new task: ${newTask.title}`);
    } catch(error) {
        console.error("Failed to add task:", error);
    }
  };

  const updateTask = async (updatedTask: Task) => {
    try {
        await firebaseService.updateTask(updatedTask);
        setTasks(prev => prev.map(t => t.id === updatedTask.id ? updatedTask : t));
        addActivity(`Updated task: ${updatedTask.title}`);
    } catch(error) {
        console.error("Failed to update task:", error);
    }
  };

  const deleteTask = async (id: string) => {
    const taskToDelete = tasks.find(t => t.id === id);
    if (!taskToDelete) return;
    try {
        await firebaseService.deleteTask(id);
        setTasks(prev => prev.filter(t => t.id !== id));
        addActivity(`Deleted task: ${taskToDelete.title}`);
    } catch (error) {
        console.error("Failed to delete task:", error);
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
        case Page.Dashboard: return <Dashboard clients={clients} deals={deals} activities={activities} />;
        case Page.Deals: return <DealsBoard deals={deals} clients={clients} addDeal={addDeal} updateDeal={updateDeal} deleteDeal={deleteDeal} />;
        case Page.Clients: return <ClientsPage clients={clients} addClient={addClient} updateClient={updateClient} deleteClient={deleteClient} />;
        case Page.Tasks: return <TasksPage tasks={tasks} employees={employees} addTask={addTask} updateTask={updateTask} deleteTask={deleteTask} />;
        default: return <Dashboard clients={clients} deals={deals} activities={activities} />;
    }
  }

  const handleSignOut = async () => {
      try {
          await signOut(auth);
      } catch (error) {
          console.error("Error signing out:", error);
      }
  };

  return (
    <div className="min-h-screen bg-slate-900">
        <Header currentPage={currentPage} setCurrentPage={setCurrentPage} user={user} handleSignOut={handleSignOut} />
        <main>
            {renderPage()}
        </main>
    </div>
  );
}

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (isAuthLoading) {
    return (
      <div className="flex justify-center items-center h-screen bg-slate-900">
        <div className="text-xl text-slate-400">Initializing...</div>
      </div>
    );
  }

  return (
    <HashRouter>
      {user ? <AppContent user={user} /> : <AuthPage />}
    </HashRouter>
  );
};

export default App;
