import { useState, useEffect } from 'react';
import { API_BASE_URL } from '../config';

export default function useRevenus(pollInterval = 30000) {
  const [revenus, setRevenus] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    async function fetchData() {
      try {
        const res = await fetch(`${API_BASE_URL}/api/portfolio/monthly-data`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (active) {
          setRevenus(json.revenus);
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

  return { revenus, error };
}
