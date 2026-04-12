import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { Bell, X } from 'lucide-react';

const AnnouncementBanner = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        const res = await api.get('/admin/announcements');
        if (res.data.length > 0) {
          setAnnouncements([res.data[0]]); // show only latest
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchAnnouncements();
  }, []);

  if (announcements.length === 0 || !visible) return null;

  return (
    <div className="bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border-b border-orange-200 px-6 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Bell className="text-orange-500" size={18} />
        <div>
          <span className="font-bold text-orange-800 text-sm">{announcements[0].title}: </span>
          <span className="text-orange-700 text-sm">{announcements[0].content}</span>
        </div>
      </div>
      <button onClick={() => setVisible(false)} className="text-orange-400 hover:text-orange-600 transition">
        <X size={16} />
      </button>
    </div>
  );
};

export default AnnouncementBanner;
