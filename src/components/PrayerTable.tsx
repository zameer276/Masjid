import React from 'react';
import { PrayerTime } from '../types';
import { Clock } from 'lucide-react';

interface PrayerTableProps {
  prayers: PrayerTime[];
}

export function PrayerTable({ prayers }: PrayerTableProps) {
  return (
    <div className="w-full max-w-2xl mx-auto bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
      <div className="grid grid-cols-3 bg-white/10 p-4 font-semibold text-white/80 uppercase tracking-wider text-sm">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4" />
          Prayer
        </div>
        <div className="text-center">Adhan</div>
        <div className="text-right">Iqamah</div>
      </div>
      <div className="divide-y divide-white/5">
        {prayers.sort((a, b) => a.order - b.order).map((prayer) => (
          <div key={prayer.id} className="grid grid-cols-3 p-5 text-white hover:bg-white/5 transition-colors">
            <div className="font-medium text-lg">{prayer.name}</div>
            <div className="text-center font-mono text-lg text-emerald-400">{prayer.time}</div>
            <div className="text-right font-mono text-lg text-emerald-400">{prayer.iqamah}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
