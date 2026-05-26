import { useState, useEffect, useCallback } from 'react';
import { threats as threatsApi, alerts as alertsApi } from '../api/client';

export function useThreats(pollIntervalMs = 30000) {
  const [data, setData] = useState({ threats: [], score: 100, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    try {
      const res = await threatsApi.list({ limit: 50 });
      setData(res);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
    const id = setInterval(fetch, pollIntervalMs);
    return () => clearInterval(id);
  }, [fetch, pollIntervalMs]);

  const acknowledge = useCallback(async (id) => {
    await threatsApi.acknowledge(id);
    await fetch();
  }, [fetch]);

  return { ...data, loading, error, refresh: fetch, acknowledge };
}

export function useAlerts(pollIntervalMs = 15000) {
  const [data, setData] = useState({ alerts: [], count: 0, unread: 0 });
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    try {
      const res = await alertsApi.list();
      setData(res);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
    const id = setInterval(fetch, pollIntervalMs);
    return () => clearInterval(id);
  }, [fetch, pollIntervalMs]);

  const markRead = useCallback(async (id) => {
    await alertsApi.markRead(id);
    await fetch();
  }, [fetch]);

  const markAllRead = useCallback(async () => {
    await alertsApi.markAllRead();
    await fetch();
  }, [fetch]);

  return { ...data, loading, refresh: fetch, markRead, markAllRead };
}
