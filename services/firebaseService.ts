
import { firestore } from '../firebaseConfig';
import { 
    collection, 
    getDocs, 
    addDoc, 
    updateDoc, 
    deleteDoc, 
    doc,
    query,
    where,
    writeBatch,
    orderBy,
    Timestamp
} from 'firebase/firestore';
import type { Client, Deal, ActivityLog, Employee, Task } from '../types';

// --- Collection References ---
// Establishes typed references to the Firestore collections.
const clientsCollection = collection(firestore, 'clients');
const dealsCollection = collection(firestore, 'deals');
const activityLogsCollection = collection(firestore, 'activityLogs');
// Collections for future use based on user request
const employeesCollection = collection(firestore, 'employees');
const tasksCollection = collection(firestore, 'tasks');
const ragMemoryCollection = collection(firestore, 'ragMemory');


// --- Generic Helper ---
const docsToData = <T>(snapshot: any): T[] => {
    return snapshot.docs.map((doc: any) => ({ id: doc.id, ...doc.data() })) as T[];
};

// --- Clients API ---
export const getClients = async (): Promise<Client[]> => {
    const q = query(clientsCollection, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return docsToData<Client>(snapshot);
};

export const addClient = async (clientData: Omit<Client, 'id'>): Promise<Client> => {
    const docRef = await addDoc(clientsCollection, clientData);
    return { id: docRef.id, ...clientData };
};

export const updateClient = async (client: Client): Promise<void> => {
    const { id, ...data } = client;
    const docRef = doc(firestore, 'clients', id);
    await updateDoc(docRef, data);
};

export const deleteClientAndAssociatedDeals = async (clientId: string): Promise<void> => {
    const batch = writeBatch(firestore);

    // Reference to the client to be deleted
    const clientRef = doc(firestore, 'clients', clientId);
    batch.delete(clientRef);

    // Query for all deals associated with the client
    const dealsQuery = query(dealsCollection, where("contactId", "==", clientId));
    const dealsSnapshot = await getDocs(dealsQuery);
    
    // Add each associated deal deletion to the batch
    dealsSnapshot.forEach(doc => {
        batch.delete(doc.ref);
    });

    // Commit the batch
    await batch.commit();
};


// --- Deals API ---
export const getDeals = async (): Promise<Deal[]> => {
    const q = query(dealsCollection, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return docsToData<Deal>(snapshot);
};

export const addDeal = async (dealData: Omit<Deal, 'id'>): Promise<Deal> => {
    const docRef = await addDoc(dealsCollection, dealData);
    return { id: docRef.id, ...dealData };
};

export const updateDeal = async (deal: Deal): Promise<void> => {
    const { id, ...data } = deal;
    const docRef = doc(firestore, 'deals', id);
    await updateDoc(docRef, data);
};

export const deleteDeal = async (id: string): Promise<void> => {
    const docRef = doc(firestore, 'deals', id);
    await deleteDoc(docRef);
};


// --- Activity Log API ---
export const getActivities = async (): Promise<ActivityLog[]> => {
    const q = query(activityLogsCollection, orderBy('timestamp', 'desc'));
    const snapshot = await getDocs(q);
    return docsToData<ActivityLog>(snapshot);
};

export const addActivity = async (description: string): Promise<ActivityLog> => {
    const newActivity: Omit<ActivityLog, 'id'> = {
        description,
        timestamp: Date.now()
    };
    const docRef = await addDoc(activityLogsCollection, newActivity);
    return { id: docRef.id, ...newActivity };
};

// --- Employees API ---
// Note: This implementation assumes employees are pre-populated in Firestore.
// There is currently no UI for adding/managing employees.
export const getEmployees = async (): Promise<Employee[]> => {
    const snapshot = await getDocs(employeesCollection);
    return docsToData<Employee>(snapshot);
};

// --- Tasks API ---
export const getTasks = async (): Promise<Task[]> => {
    const q = query(tasksCollection, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return docsToData<Task>(snapshot);
};

export const addTask = async (taskData: Omit<Task, 'id'>): Promise<Task> => {
    const docRef = await addDoc(tasksCollection, taskData);
    return { id: docRef.id, ...taskData };
};

export const updateTask = async (task: Task): Promise<void> => {
    const { id, ...data } = task;
    const docRef = doc(firestore, 'tasks', id);
    await updateDoc(docRef, data);
};

export const deleteTask = async (id: string): Promise<void> => {
    const docRef = doc(firestore, 'tasks', id);
    await deleteDoc(docRef);
};