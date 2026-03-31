// hooks/useTransactions.js
import { useState, useEffect } from 'react';
import { transactionService } from '../services/api';

export const useTransactions = (userId) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const result = await transactionService.getByUser(userId);
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, [userId]);

  return { data, loading, error, refetch: fetch };
};
