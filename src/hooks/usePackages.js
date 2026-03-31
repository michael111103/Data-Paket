// hooks/usePackages.js
import { useState, useEffect, useCallback, useRef } from 'react';
import { packageService } from '../services/api';

export const usePackages = (filters = {}, page = 1, perPage = 6) => {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  const fetchPackages = useCallback(async () => {
    // Cancel previous request if still pending
    if (abortRef.current) abortRef.current = false;
    abortRef.current = true;
    const currentRequest = abortRef.current;

    setLoading(true);
    setError(null);
    try {
      const params = { _page: page, _per_page: perPage };
      if (filters.provider) params.provider = filters.provider;

      const allData = await packageService.getAll(filters.provider ? { provider: filters.provider } : {});
      
      if (!currentRequest) return; // stale request, ignore

      // Client-side filtering for price & quota (json-server basic doesn't support ranges well)
      let filtered = allData;
      if (filters.minPrice !== undefined) filtered = filtered.filter(p => p.price >= filters.minPrice);
      if (filters.maxPrice !== undefined) filtered = filtered.filter(p => p.price <= filters.maxPrice);
      if (filters.minQuota !== undefined) filtered = filtered.filter(p => p.quota >= filters.minQuota);
      if (filters.maxQuota !== undefined) filtered = filtered.filter(p => p.quota <= filters.maxQuota);
      if (filters.category) filtered = filtered.filter(p => p.category === filters.category);

      setTotal(filtered.length);
      // Manual pagination
      const start = (page - 1) * perPage;
      setData(filtered.slice(start, start + perPage));
    } catch (err) {
      if (currentRequest) setError(err.message);
    } finally {
      if (currentRequest) setLoading(false);
    }
  }, [filters.provider, filters.minPrice, filters.maxPrice, filters.minQuota, filters.maxQuota, filters.category, page, perPage]);

  useEffect(() => {
    fetchPackages();
    return () => { abortRef.current = false; };
  }, [fetchPackages]);

  return { data, total, loading, error, refetch: fetchPackages };
};

export const usePackageDetail = (id) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    packageService.getById(id)
      .then(setData)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  return { data, loading, error };
};
