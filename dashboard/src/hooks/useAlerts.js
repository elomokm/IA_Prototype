import { useState, useEffect } from 'react';
import { API_BASE_URL } from '../config';

export default function useAlerts(pollInterval = 15000) {
  const [alertes, setAlertes] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    async function fetchData() {
      try {
        const res = await fetch(`${API_BASE_URL}/api/alerts`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (active) {
          setAlertes(json.alertes);
          setError(null);
        }
      } catch (err) {
        if (active) setError(err.message);
      }
    }

    fetchData();
    const id = setInterval(fetchData, pollInterval);
    return () => { active = false; clearInterval(id); };
  }, [pollInterval]);

  return { alertes, error };
}
