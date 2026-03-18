import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { PrayerTime, MasjidConfig, Announcement } from '../types';
import { MasjidHeader } from '../components/MasjidHeader';
import { PrayerTable } from '../components/PrayerTable';
import { AnnouncementList } from '../components/AnnouncementList';
import { motion } from 'motion/react';
import { Building2 } from 'lucide-react';

export function HomePage() {
  const [prayers, setPrayers] = useState<PrayerTime[]>([]);
  const [config, setConfig] = useState<MasjidConfig | null>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const qPrayers = query(collection(db, 'prayers'), orderBy('order', 'asc'));
    const unsubPrayers = onSnapshot(qPrayers, (snapshot) => {
      setPrayers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PrayerTime)));
    });

    const unsubConfig = onSnapshot(collection(db, 'config'), (snapshot) => {
      if (!snapshot.empty) {
        setConfig(snapshot.docs[0].data() as MasjidConfig);
      }
    });

    const qAnnouncements = query(collection(db, 'announcements'), orderBy('date', 'desc'));
    const unsubAnnouncements = onSnapshot(qAnnouncements, (snapshot) => {
      setAnnouncements(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Announcement)));
      setLoading(false);
    });

    return () => {
      unsubPrayers();
      unsubConfig();
      unsubAnnouncements();
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-emerald-400 animate-bounce">
          <Building2 className="w-16 h-16" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 bg-[radial-gradient(circle_at_50%_0%,#0f172a_0%,#020617_100%)]">
      <div className="max-w-4xl mx-auto pb-24">
        {config && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <MasjidHeader config={config} />
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <PrayerTable prayers={prayers} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
        >
          <AnnouncementList announcements={announcements} />
        </motion.div>
      </div>
    </div>
  );
}
