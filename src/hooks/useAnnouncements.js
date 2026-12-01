import { useEffect, useState, useCallback } from 'react';
import { fetchPublishedAnnouncements } from '../services/announcementService';

export function useAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchPublishedAnnouncements();
      setAnnouncements(data);
    } catch (err) {
      setError(err.message || 'Unable to load announcements.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { announcements, loading, error, reload };
}
