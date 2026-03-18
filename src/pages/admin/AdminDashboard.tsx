import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, query, orderBy, doc, updateDoc, addDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase';
import { PrayerTime, MasjidConfig, Announcement } from '../../types';
import { AdminLayout } from '../../components/AdminLayout';
import { AdminOverview } from '../../components/AdminOverview';
import { Save, Plus, Trash2, Edit2, Check, X, AlertCircle, Clock, Bell, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function AdminDashboard() {
  const [prayers, setPrayers] = useState<PrayerTime[]>([]);
  const [config, setConfig] = useState<MasjidConfig | null>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [editingPrayer, setEditingPrayer] = useState<string | null>(null);
  const [tempPrayer, setTempPrayer] = useState<Partial<PrayerTime>>({});
  const [newAnnouncement, setNewAnnouncement] = useState({ title: '', content: '', active: true });
  const [isAddingAnnouncement, setIsAddingAnnouncement] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    const unsubPrayers = onSnapshot(query(collection(db, 'prayers'), orderBy('order', 'asc')), (snapshot) => {
      setPrayers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PrayerTime)));
    });

    const unsubConfig = onSnapshot(collection(db, 'config'), (snapshot) => {
      if (!snapshot.empty) {
        setConfig({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as any);
      }
    });

    const unsubAnnouncements = onSnapshot(query(collection(db, 'announcements'), orderBy('date', 'desc')), (snapshot) => {
      setAnnouncements(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Announcement)));
      setLoading(false);
    });

    return () => {
      unsubPrayers();
      unsubConfig();
      unsubAnnouncements();
    };
  }, []);

  const showMessage = (text: string, type: 'success' | 'error' = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 3000);
  };

  const handleUpdatePrayer = async (id: string) => {
    try {
      await updateDoc(doc(db, 'prayers', id), tempPrayer);
      setEditingPrayer(null);
      showMessage('Prayer time updated');
    } catch (error) {
      showMessage('Failed to update', 'error');
    }
  };

  const handleAddAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'announcements'), {
        ...newAnnouncement,
        date: serverTimestamp(),
      });
      setNewAnnouncement({ title: '', content: '', active: true });
      setIsAddingAnnouncement(false);
      showMessage('Announcement added');
    } catch (error) {
      showMessage('Failed to add announcement', 'error');
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this announcement?')) {
      try {
        await deleteDoc(doc(db, 'announcements', id));
        showMessage('Announcement deleted');
      } catch (error) {
        showMessage('Failed to delete', 'error');
      }
    }
  };

  const handleUpdateConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!config) return;
    try {
      const { id, ...data } = config as any;
      await updateDoc(doc(db, 'config', id), {
        ...data,
        lastUpdated: serverTimestamp(),
      });
      showMessage('Masjid configuration updated');
    } catch (error) {
      showMessage('Failed to update config', 'error');
    }
  };

  const handleInitializeConfig = async () => {
    try {
      await addDoc(collection(db, 'config'), {
        name: 'Usman Bin Afan Masjid',
        address: 'Your Address Here',
        phone: '000-000-0000',
        email: 'masjid@example.com',
        lastUpdated: serverTimestamp(),
      });
      showMessage('Config initialized');
    } catch (error) {
      showMessage('Failed to initialize config', 'error');
    }
  };

  const handleSeedPrayers = async () => {
    const initialPrayers = [
      { name: 'Fajr', time: '05:00 AM', iqamah: '05:30 AM', order: 1 },
      { name: 'Sunrise', time: '06:30 AM', iqamah: '-', order: 2 },
      { name: 'Dhuhr', time: '12:30 PM', iqamah: '01:00 PM', order: 3 },
      { name: 'Asr', time: '03:30 PM', iqamah: '04:00 PM', order: 4 },
      { name: 'Maghrib', time: '06:00 PM', iqamah: '06:10 PM', order: 5 },
      { name: 'Isha', time: '07:30 PM', iqamah: '08:00 PM', order: 6 },
    ];

    try {
      for (const prayer of initialPrayers) {
        await addDoc(collection(db, 'prayers'), prayer);
      }
      showMessage('Prayer times seeded');
    } catch (error) {
      showMessage('Failed to seed prayers', 'error');
    }
  };

  if (loading) return <AdminLayout><div>Loading...</div></AdminLayout>;

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto space-y-12">
        {/* Header */}
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Dashboard</h1>
            <p className="text-white/50">Manage prayer times and masjid content</p>
          </div>
          <AnimatePresence>
            {message.text && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${
                  message.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'
                }`}
              >
                {message.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                {message.text}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <AdminOverview prayers={prayers} announcements={announcements} />

        {/* Prayer Times Section */}
        <section className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
          <div className="p-6 border-b border-white/10 flex justify-between items-center">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Clock className="w-5 h-5 text-emerald-400" />
              Prayer Times
            </h2>
            {prayers.length === 0 && (
              <button
                onClick={handleSeedPrayers}
                className="text-sm bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-lg hover:bg-emerald-500/20 transition-all"
              >
                Seed Initial Data
              </button>
            )}
          </div>
          <div className="divide-y divide-white/10">
            {prayers.map((prayer) => (
              <div key={prayer.id} className="p-6 flex items-center justify-between hover:bg-white/5 transition-colors">
                {editingPrayer === prayer.id ? (
                  <div className="flex-1 grid grid-cols-3 gap-4">
                    <div className="font-bold text-lg flex items-center">{prayer.name}</div>
                    <input
                      type="text"
                      value={tempPrayer.time || prayer.time}
                      onChange={(e) => setTempPrayer({ ...tempPrayer, time: e.target.value })}
                      className="bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-emerald-400 font-mono"
                    />
                    <div className="flex items-center gap-2 justify-end">
                      <input
                        type="text"
                        value={tempPrayer.iqamah || prayer.iqamah}
                        onChange={(e) => setTempPrayer({ ...tempPrayer, iqamah: e.target.value })}
                        className="bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-emerald-400 font-mono w-32"
                      />
                      <button onClick={() => handleUpdatePrayer(prayer.id)} className="p-2 bg-emerald-500 rounded-lg hover:bg-emerald-600 transition-colors">
                        <Save className="w-5 h-5" />
                      </button>
                      <button onClick={() => setEditingPrayer(null)} className="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors">
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="w-1/3 font-bold text-lg">{prayer.name}</div>
                    <div className="w-1/3 text-center font-mono text-emerald-400 text-lg">{prayer.time}</div>
                    <div className="w-1/3 flex items-center justify-end gap-6">
                      <span className="font-mono text-emerald-400 text-lg">{prayer.iqamah}</span>
                      <button
                        onClick={() => {
                          setEditingPrayer(prayer.id);
                          setTempPrayer({ time: prayer.time, iqamah: prayer.iqamah });
                        }}
                        className="p-2 hover:bg-white/10 rounded-lg transition-colors text-white/50 hover:text-white"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Announcements Section */}
        <section className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Bell className="w-5 h-5 text-emerald-400" />
              Announcements
            </h2>
            <button
              onClick={() => setIsAddingAnnouncement(true)}
              className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 px-4 py-2 rounded-xl font-bold transition-all"
            >
              <Plus className="w-4 h-4" />
              New Announcement
            </button>
          </div>

          {isAddingAnnouncement && (
            <motion.form
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={handleAddAnnouncement}
              className="bg-white/5 border border-emerald-500/30 p-6 rounded-3xl space-y-4"
            >
              <input
                type="text"
                placeholder="Title"
                value={newAnnouncement.title}
                onChange={(e) => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-emerald-400 outline-none"
                required
              />
              <textarea
                placeholder="Content"
                value={newAnnouncement.content}
                onChange={(e) => setNewAnnouncement({ ...newAnnouncement, content: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-emerald-400 outline-none h-32"
                required
              />
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setIsAddingAnnouncement(false)} className="px-4 py-2 text-white/50 hover:text-white">Cancel</button>
                <button type="submit" className="bg-emerald-500 hover:bg-emerald-600 px-6 py-2 rounded-xl font-bold">Post Announcement</button>
              </div>
            </motion.form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {announcements.map((ann) => (
              <div key={ann.id} className="bg-white/5 border border-white/10 p-6 rounded-3xl group relative">
                <button
                  onClick={() => handleDeleteAnnouncement(ann.id)}
                  className="absolute top-4 right-4 p-2 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/10 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <h3 className="text-lg font-bold mb-2 pr-8">{ann.title}</h3>
                <p className="text-white/50 text-sm line-clamp-3">{ann.content}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Masjid Config Section */}
        <section className="bg-white/5 border border-white/10 rounded-3xl p-8">
          <h2 className="text-xl font-bold mb-8 flex items-center gap-2">
            <Settings className="w-5 h-5 text-emerald-400" />
            Masjid Configuration
          </h2>
          {!config ? (
            <div className="text-center py-8">
              <p className="text-white/50 mb-4">Masjid configuration has not been initialized yet.</p>
              <button
                onClick={handleInitializeConfig}
                className="bg-emerald-500 hover:bg-emerald-600 px-8 py-3 rounded-xl font-bold transition-all"
              >
                Initialize Configuration
              </button>
            </div>
          ) : (
            <form onSubmit={handleUpdateConfig} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm text-white/50">Masjid Name</label>
                <input
                  type="text"
                  value={config.name}
                  onChange={(e) => setConfig({ ...config, name: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-emerald-400 outline-none"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-white/50">Address</label>
                <input
                  type="text"
                  value={config.address}
                  onChange={(e) => setConfig({ ...config, address: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-emerald-400 outline-none"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-white/50">Phone</label>
                <input
                  type="text"
                  value={config.phone}
                  onChange={(e) => setConfig({ ...config, phone: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-emerald-400 outline-none"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-white/50">Email</label>
                <input
                  type="email"
                  value={config.email}
                  onChange={(e) => setConfig({ ...config, email: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-emerald-400 outline-none"
                />
              </div>
              <div className="md:col-span-2 flex justify-end mt-4">
                <button type="submit" className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 px-8 py-3 rounded-xl font-bold transition-all">
                  <Save className="w-5 h-5" />
                  Save Changes
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </AdminLayout>
  );
}
