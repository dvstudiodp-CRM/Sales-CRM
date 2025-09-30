
export enum DealStage {
  Lead = "Lead",
  Qualified = "Qualified",
  Proposal = "Proposal",
  Negotiation = "Negotiation",
  Won = "Won",
  Lost = "Lost",
}

export interface Client {
  id: string;
  name: string;
  email: string;
  company: string;
  phone: string;
  source: string;
  createdAt: number;
}

export interface Deal {
  id: string;
  name: string;
  contactId: string;
  stage: DealStage;
  value: number;
  closeDate: string; // YYYY-MM-DD
  notes?: string;
  createdAt: number;
}

export interface ActivityLog {
    id: string;
    description: string;
    timestamp: number;
}

export enum Page {
    Dashboard = 'Dashboard',
    Deals = 'Deals',
    Clients = 'Clients',
    Tasks = 'Tasks',
}

// New types for future expansion
export interface Employee {
    id: string;
    name: string;
    email: string;
    role: 'Admin' | 'Sales' | 'Manager';
    createdAt: number;
}

export interface Task {
    id: string;
    title: string;
    description: string;
    dueDate: string; // YYYY-MM-DD
    assignedTo: string; // Employee ID
    relatedTo?: string; // Contact or Deal ID
    status: 'Todo' | 'In Progress' | 'Done';
    createdAt: number;
}

export interface RagMemoryItem {
    id: string;
    content: string;
    source: string; // e.g., 'deal-notes-d1', 'contact-email-c2'
    // embedding: number[]; // Vector embedding would be stored here
    createdAt: number;
}