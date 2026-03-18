import React from 'react';
import { Announcement } from '../types';
import { Bell, Calendar } from 'lucide-react';
import { format } from 'date-fns';

interface AnnouncementListProps {
  announcements: Announcement[];
}

export function AnnouncementList({ announcements }: AnnouncementListProps) {
  const activeAnnouncements = announcements.filter(a => a.active);

  if (activeAnnouncements.length === 0) return null;

  return (
    <div className="w-full max-w-2xl mx-auto mt-12 space-y-6">
      <div className="flex items-center gap-3 text-white/90 font-bold text-2xl mb-4">
        <Bell className="w-6 h-6 text-emerald-400 animate-pulse" />
        <h2>Announcements</h2>
      </div>
      <div className="space-y-4">
        {activeAnnouncements.map((announcement) => (
          <div key={announcement.id} className="bg-white/5 backdrop-blur-sm border border-white/10 p-6 rounded-2xl hover:border-emerald-400/30 transition-all shadow-lg">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold uppercase tracking-widest mb-2">
              <Calendar className="w-3 h-3" />
              {announcement.date?.toDate ? format(announcement.date.toDate(), 'PPP') : 'Recent'}
            </div>
            <h3 className="text-xl font-bold text-white mb-2">{announcement.title}</h3>
            <p className="text-white/70 leading-relaxed">{announcement.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
