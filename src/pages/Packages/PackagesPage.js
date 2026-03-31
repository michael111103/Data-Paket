// pages/Packages/PackagesPage.js
import React, { useState, useCallback, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { usePackages } from '../../hooks/usePackages';
import PackageCard from '../../components/PackageCard';
import { PackageCardSkeleton, ErrorState, EmptyState, Pagination, Button, Badge } from '../../components/ui';

const PER_PAGE = 6;

const PROVIDERS = ['Telkomsel', 'Indosat', 'XL', 'Tri', 'Smartfren'];
const CATEGORIES = [
  { value: '', label: 'Semua' },
  { value: 'hemat', label: '💰 Hemat' },
  { value: 'reguler', label: '📶 Reguler' },
  { value: 'unlimited', label: '♾️ Unlimited' },
];
const PRICE_RANGES = [
  { label: 'Semua Harga', min: undefined, max: undefined },
  { label: '< Rp 25.000', min: 0, max: 25000 },
  { label: 'Rp 25.000 - 75.000', min: 25000, max: 75000 },
  { label: '> Rp 75.000', min: 75000, max: undefined },
];

const PackagesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    provider: '',
    category: searchParams.get('category') || '',
    minPrice: undefined,
    maxPrice: undefined,
  });
  const [showFilters, setShowFilters] = useState(false);
  const [priceRangeIdx, setPriceRangeIdx] = useState(0);

  const { data, total, loading, error, refetch } = usePackages(filters, page, PER_PAGE);
  const totalPages = Math.ceil(total / PER_PAGE);

  const updateFilter = useCallback((key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPage(1);
  }, []);

  const handlePriceRange = (idx) => {
    const range = PRICE_RANGES[idx];
    setPriceRangeIdx(idx);
    setFilters(prev => ({ ...prev, minPrice: range.min, maxPrice: range.max }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({ provider: '', category: '', minPrice: undefined, maxPrice: undefined });
    setPriceRangeIdx(0);
    setPage(1);
    setSearchParams({});
  };

  const activeFilterCount = [filters.provider, filters.category, priceRangeIdx > 0 ? 'price' : ''].filter(Boolean).length;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Paket Data</h1>
          <p className="text-gray-500 text-sm mt-1">
            {loading ? 'Memuat...' : `${total} paket tersedia`}
          </p>
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium hover:bg-gray-50 transition"
        >
          <span>🔧</span>
          Filter
          {activeFilterCount > 0 && (
            <span className="w-5 h-5 bg-indigo-600 text-white text-xs rounded-full flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-1 scrollbar-hide">
        {CATEGORIES.map(cat => (
          <button
            key={cat.value}
            onClick={() => updateFilter('category', cat.value)}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition ${filters.category === cat.value ? 'bg-indigo-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Expandable filters */}
      {showFilters && (
        <div className="bg-white border border-gray-100 rounded-2xl p-5 mb-6 space-y-5">
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-2">Provider</p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => updateFilter('provider', '')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${!filters.provider ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                Semua
              </button>
              {PROVIDERS.map(p => (
                <button
                  key={p}
                  onClick={() => updateFilter('provider', p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${filters.provider === p ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-gray-700 mb-2">Rentang Harga</p>
            <div className="flex flex-wrap gap-2">
              {PRICE_RANGES.map((r, i) => (
                <button
                  key={r.label}
                  onClick={() => handlePriceRange(i)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${priceRangeIdx === i ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {activeFilterCount > 0 && (
            <button onClick={clearFilters} className="text-sm text-red-500 hover:text-red-700 font-medium">
              Hapus semua filter
            </button>
          )}
        </div>
      )}

      {/* Active filter chips */}
      {activeFilterCount > 0 && !showFilters && (
        <div className="flex gap-2 mb-4 flex-wrap">
          {filters.provider && <Badge color="blue" className="cursor-pointer" onClick={() => updateFilter('provider', '')}>✕ {filters.provider}</Badge>}
          {filters.category && <Badge color="purple" className="cursor-pointer" onClick={() => updateFilter('category', '')}> ✕ {filters.category}</Badge>}
          {priceRangeIdx > 0 && <Badge color="green" className="cursor-pointer" onClick={() => handlePriceRange(0)}>✕ {PRICE_RANGES[priceRangeIdx].label}</Badge>}
        </div>
      )}

      {/* Results */}
      {error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(PER_PAGE).fill(0).map((_, i) => <PackageCardSkeleton key={i} />)}
        </div>
      ) : data.length === 0 ? (
        <EmptyState
          icon="🔍"
          title="Paket tidak ditemukan"
          description="Coba ubah filter atau kata kunci pencarian Anda."
          action={<Button variant="secondary" onClick={clearFilters}>Reset Filter</Button>}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.map(pkg => <PackageCard key={pkg.id} pkg={pkg} />)}
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
};

export default PackagesPage;
