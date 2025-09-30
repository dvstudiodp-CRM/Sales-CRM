import React, { useState, useEffect } from 'react';
import { Task, Employee } from '../types';
import { PlusIcon, EditIcon, TrashIcon } from './Icons';
import Modal from './Modal';

interface TasksPageProps {
  tasks: Task[];
  employees: Employee[];
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  updateTask: (task: Task) => void;
  deleteTask: (id: string) => void;
}

const TaskForm: React.FC<{
  onSubmit: (task: Omit<Task, 'id' | 'createdAt' | 'status'> & { status: 'Todo' | 'In Progress' | 'Done' }) => void;
  onClose: () => void;
  initialData?: Task | null;
  employees: Employee[];
}> = ({ onSubmit, onClose, initialData, employees }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dueDate: '',
    assignedTo: '',
    status: 'Todo' as 'Todo' | 'In Progress' | 'Done',
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title,
        description: initialData.description,
        dueDate: initialData.dueDate,
        assignedTo: initialData.assignedTo,
        status: initialData.status,
      });
    } else if (employees.length > 0) {
      setFormData(prev => ({ ...prev, assignedTo: employees[0].id }));
    }
  }, [initialData, employees]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.assignedTo) {
        alert("Please assign the task to an employee.");
        return;
    }
    onSubmit(formData);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-slate-300 mb-1">Title</label>
        <input type="text" name="title" id="title" value={formData.title} onChange={handleChange} required className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-white focus:ring-2 focus:ring-brand-primary focus:border-brand-primary outline-none" />
      </div>
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-slate-300 mb-1">Description</label>
        <textarea name="description" id="description" value={formData.description} onChange={handleChange} rows={3} className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-white focus:ring-2 focus:ring-brand-primary focus:border-brand-primary outline-none" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="dueDate" className="block text-sm font-medium text-slate-300 mb-1">Due Date</label>
          <input type="date" name="dueDate" id="dueDate" value={formData.dueDate} onChange={handleChange} required className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-white focus:ring-2 focus:ring-brand-primary focus:border-brand-primary outline-none" />
        </div>
        <div>
          <label htmlFor="assignedTo" className="block text-sm font-medium text-slate-300 mb-1">Assigned To</label>
          <select name="assignedTo" id="assignedTo" value={formData.assignedTo} onChange={handleChange} required className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-white focus:ring-2 focus:ring-brand-primary focus:border-brand-primary outline-none">
            <option value="" disabled>Select Employee</option>
            {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
        </div>
      </div>
       <div>
          <label htmlFor="status" className="block text-sm font-medium text-slate-300 mb-1">Status</label>
          <select name="status" id="status" value={formData.status} onChange={handleChange} required className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-white focus:ring-2 focus:ring-brand-primary focus:border-brand-primary outline-none">
            <option value="Todo">Todo</option>
            <option value="In Progress">In Progress</option>
            <option value="Done">Done</option>
          </select>
        </div>
      <div className="flex justify-end space-x-3 pt-4">
        <button type="button" onClick={onClose} className="px-4 py-2 rounded-md bg-slate-600 hover:bg-slate-500 text-white font-semibold transition-colors">Cancel</button>
        <button type="submit" className="px-4 py-2 rounded-md bg-brand-primary hover:bg-brand-secondary text-white font-semibold transition-colors">
          {initialData ? 'Update Task' : 'Add Task'}
        </button>
      </div>
    </form>
  );
};


const statusColors = {
    'Todo': 'bg-slate-500',
    'In Progress': 'bg-blue-500',
    'Done': 'bg-green-500',
};

const TasksPage: React.FC<TasksPageProps> = ({ tasks, employees, addTask, updateTask, deleteTask }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  
  const employeeMap = new Map(employees.map(e => [e.id, e.name]));

  const handleAddClick = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const handleEditClick = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingTask(null);
  };

  const handleFormSubmit = (data: Omit<Task, 'id' | 'createdAt'>) => {
    if (editingTask) {
      updateTask({ ...editingTask, ...data });
    } else {
      addTask(data);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-4xl font-extrabold text-white tracking-tight">Tasks</h1>
        <button
          onClick={handleAddClick}
          className="flex items-center space-x-2 bg-brand-primary hover:bg-brand-secondary text-white font-bold py-2 px-4 rounded-lg transition-colors"
        >
          <PlusIcon className="w-5 h-5" />
          <span>Add Task</span>
        </button>
      </div>
      
      <div className="bg-slate-800 rounded-2xl border border-slate-700 shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-700">
            <thead className="bg-slate-800">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Title</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Assigned To</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Due Date</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Status</th>
                <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="bg-slate-800 divide-y divide-slate-700">
              {tasks.map((task) => (
                <tr key={task.id} className="hover:bg-slate-700/50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{task.title}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">{employeeMap.get(task.assignedTo) || 'Unassigned'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">{task.dueDate}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full text-white ${statusColors[task.status]}`}>
                        {task.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                    <button onClick={() => handleEditClick(task)} className="p-2 text-slate-400 hover:text-brand-primary transition-colors rounded-full hover:bg-slate-700">
                      <EditIcon className="w-5 h-5"/>
                    </button>
                    <button onClick={() => deleteTask(task.id)} className="p-2 text-slate-400 hover:text-red-500 transition-colors rounded-full hover:bg-slate-700">
                      <TrashIcon className="w-5 h-5"/>
                    </button>
                  </td>
                </tr>
              ))}
               {tasks.length === 0 && (
                <tr>
                    <td colSpan={5} className="text-center py-10 text-slate-400">No tasks found.</td>
                </tr>
               )}
            </tbody>
          </table>
        </div>
      </div>
      
      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingTask ? 'Edit Task' : 'Add New Task'}>
        <TaskForm 
          onSubmit={handleFormSubmit}
          onClose={closeModal}
          initialData={editingTask}
          employees={employees}
        />
      </Modal>
    </div>
  );
};

export default TasksPage;