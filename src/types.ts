export interface PrayerTime {
  id: string;
  name: string;
  time: string; // e.g., "05:30 AM"
  iqamah: string; // e.g., "05:45 AM"
  order: number;
}

export interface MasjidConfig {
  name: string;
  address: string;
  phone: string;
  email: string;
  announcement: string;
  lastUpdated: any; // Firestore timestamp
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: any; // Firestore timestamp
  active: boolean;
}
