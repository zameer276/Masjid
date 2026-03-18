import React from 'react';
import { Clock, Bell, Settings, Users } from 'lucide-react';
import { PrayerTime, Announcement } from '../types';

interface AdminOverviewProps {
  prayers: PrayerTime[];
  announcements: Announcement[];
}

export function AdminOverview({ prayers, announcements }: AdminOverviewProps) {
  const stats = [
    { label: 'Prayer Times', value: prayers.length, icon: Clock, color: 'text-emerald-400' },
    { label: 'Active Announcements', value: announcements.filter(a => a.active).length, icon: Bell, color: 'text-blue-400' },
    { label: 'Total Announcements', value: announcements.length, icon: Bell, color: 'text-purple-400' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {stats.map((stat) => (
        <div key={stat.label} className="bg-white/5 border border-white/10 p-6 rounded-3xl">
          <div className="flex items-center justify-between mb-4">
            <div className={`p-3 rounded-xl bg-white/5 ${stat.color}`}>
              <stat.icon className="w-6 h-6" />
            </div>
          </div>
          <div className="text-3xl font-bold text-white">{stat.value}</div>
          <div className="text-white/50 text-sm">{stat.label}</div>
        </div>
      ))}
    </div>
  );
}
