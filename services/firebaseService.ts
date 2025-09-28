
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
import type { Contact, Deal, ActivityLog } from '../types';

// --- Collection References ---
// Establishes typed references to the Firestore collections.
const contactsCollection = collection(firestore, 'contacts');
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

// --- Contacts API ---
export const getContacts = async (): Promise<Contact[]> => {
    const q = query(contactsCollection, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return docsToData<Contact>(snapshot);
};

export const addContact = async (contactData: Omit<Contact, 'id'>): Promise<Contact> => {
    const docRef = await addDoc(contactsCollection, contactData);
    return { id: docRef.id, ...contactData };
};

export const updateContact = async (contact: Contact): Promise<void> => {
    const { id, ...data } = contact;
    const docRef = doc(firestore, 'contacts', id);
    await updateDoc(docRef, data);
};

export const deleteContactAndAssociatedDeals = async (contactId: string): Promise<void> => {
    const batch = writeBatch(firestore);

    // Reference to the contact to be deleted
    const contactRef = doc(firestore, 'contacts', contactId);
    batch.delete(contactRef);

    // Query for all deals associated with the contact
    const dealsQuery = query(dealsCollection, where("contactId", "==", contactId));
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
