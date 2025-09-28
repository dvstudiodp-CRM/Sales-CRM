
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Contact, Deal, ActivityLog, DealStage } from '../types';
import { BriefcaseIcon, ContactsIcon, DollarSignIcon } from './Icons';

interface DashboardProps {
  contacts: Contact[];
  deals: Deal[];
  activities: ActivityLog[];
}

const StatCard: React.FC<{ icon: React.ReactNode; title: string; value: string; }> = ({ icon, title, value }) => (
  <div className="bg-slate-800 p-6 rounded-2xl flex items-center space-x-4 border border-slate-700 hover:border-brand-primary transition-all duration-300 transform hover:-translate-y-1">
    <div className="bg-brand-primary p-3 rounded-lg">
      {icon}
    </div>
    <div>
      <p className="text-slate-400 text-sm">{title}</p>
      <p className="text-2xl font-bold text-white">{value}</p>
    </div>
  </div>
);

const Dashboard: React.FC<DashboardProps> = ({ contacts, deals, activities }) => {
  const totalDealValue = deals.reduce((sum, deal) => deal.stage === 'Won' ? sum + deal.value : sum, 0);

  const dealStageData = Object.values(DealStage).map(stage => ({
    name: stage,
    count: deals.filter(deal => deal.stage === stage).length,
  }));

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8">
      <h1 className="text-4xl font-extrabold text-white tracking-tight">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard icon={<ContactsIcon className="w-6 h-6 text-white"/>} title="Total Contacts" value={String(contacts.length)} />
        <StatCard icon={<BriefcaseIcon className="w-6 h-6 text-white"/>} title="Active Deals" value={String(deals.filter(d => d.stage !== 'Won' && d.stage !== 'Lost').length)} />
        <StatCard icon={<DollarSignIcon className="w-6 h-6 text-white"/>} title="Total Revenue (Won)" value={`$${totalDealValue.toLocaleString()}`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-slate-800 p-6 rounded-2xl border border-slate-700">
          <h2 className="text-xl font-bold text-white mb-4">Deals Pipeline</h2>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <BarChart data={dealStageData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" tick={{ fill: '#94a3b8' }} />
                <YAxis tick={{ fill: '#94a3b8' }} />
                <Tooltip
                  cursor={{ fill: 'rgba(124, 58, 237, 0.1)' }}
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '0.75rem' }}
                  labelStyle={{ color: '#f1f5f9' }}
                />
                <Legend wrapperStyle={{ color: '#cbd5e1' }} />
                <Bar dataKey="count" fill="#7c3aed" name="Number of Deals" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
          <h2 className="text-xl font-bold text-white mb-4">Recent Activity</h2>
          <ul className="space-y-4">
            {activities.length > 0 ? activities.slice(0, 5).map(activity => (
              <li key={activity.id} className="text-sm">
                <p className="text-slate-300">{activity.description}</p>
                <p className="text-slate-500 text-xs">{new Date(activity.timestamp).toLocaleString()}</p>
              </li>
            )) : <p className="text-slate-400">No recent activity.</p>}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
