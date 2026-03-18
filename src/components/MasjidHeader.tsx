import React from 'react';
import { MapPin, Phone, Mail } from 'lucide-react';
import { MasjidConfig } from '../types';

interface MasjidHeaderProps {
  config: MasjidConfig;
}

export function MasjidHeader({ config }: MasjidHeaderProps) {
  return (
    <header className="text-center py-12 px-6">
      <h1 className="text-5xl md:text-7xl font-bold text-white mb-4 tracking-tight drop-shadow-lg">
        {config.name}
      </h1>
      <div className="flex flex-wrap justify-center gap-6 text-white/70 text-sm md:text-base">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-emerald-400" />
          <span>{config.address}</span>
        </div>
        <div className="flex items-center gap-2">
          <Phone className="w-4 h-4 text-emerald-400" />
          <span>{config.phone}</span>
        </div>
        <div className="flex items-center gap-2">
          <Mail className="w-4 h-4 text-emerald-400" />
          <span>{config.email}</span>
        </div>
      </div>
    </header>
  );
}
