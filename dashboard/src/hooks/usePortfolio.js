import { useState, useEffect } from 'react';
import { API_BASE_URL } from '../config';

export default function usePortfolio(pollInterval = 30000) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    async function fetchData() {
      try {
        const res = await fetch(`${API_BASE_URL}/api/portfolio`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (active) {
          setData(json);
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

  return { portfolio: data?.portfolio, actifs: data?.actifs, error };
}
