import { useEffect, useState, useCallback } from 'react';
import { fetchApplications } from '../services/applicationService';

export function useApplications({ initialSearch = '', initialStatus = 'ALL' } = {}) {
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState(initialSearch);
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchApplications({ search, status: statusFilter });
      setApplications(data);
    } catch (err) {
      setError(err.message || 'Failed to load applications.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    reload();
  }, [reload]);

  return {
    applications,
    loading,
    error,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    reload,
  };
}
