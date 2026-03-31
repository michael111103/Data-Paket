// pages/History/HistoryPage.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import { useTransactions } from '../../hooks/useTransactions';
import { Skeleton, EmptyState, ErrorState, Badge, Button } from '../../components/ui';

const formatPrice = (price) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(price);

const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(date);
};

const STATUS_CONFIG = {
  success: { label: 'Berhasil', color: 'green', icon: '✅' },
  failed: { label: 'Gagal', color: 'red', icon: '❌' },
  pending: { label: 'Proses', color: 'yellow', icon: '⏳' },
};

const TransactionRow = ({ tx }) => {
  const cfg = STATUS_CONFIG[tx.status] || STATUS_CONFIG.pending;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4 hover:shadow-sm transition">
      {/* Status icon */}
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shrink-0 ${tx.status === 'success' ? 'bg-emerald-50' : tx.status === 'failed' ? 'bg-red-50' : 'bg-yellow-50'}`}>
        {cfg.icon}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <p className="font-bold text-gray-800 text-sm truncate">{tx.packageName}</p>
          <Badge color={cfg.color}>{cfg.label}</Badge>
        </div>
        <p className="text-xs text-gray-400">{tx.provider} · {tx.phone}</p>
        <p className="text-xs text-gray-400 mt-0.5">{formatDate(tx.createdAt)}</p>
      </div>

      {/* Price */}
      <div className="text-right shrink-0">
        <p className={`font-bold ${tx.status === 'failed' ? 'text-gray-400 line-through' : 'text-gray-900'}`}>
          {formatPrice(tx.price)}
        </p>
        <p className="text-xs text-gray-400 mt-0.5">#{tx.id}</p>
      </div>
    </div>
  );
};

const HistoryPage = () => {
  const navigate = useNavigate();
  const user = useAuthStore(state => state.user);
  const { data: transactions, loading, error, refetch } = useTransactions(user?.id);
  const [filter, setFilter] = useState('all');

  const filtered = filter === 'all' ? transactions : transactions.filter(t => t.status === filter);

  const tabs = [
    { id: 'all', label: 'Semua' },
    { id: 'success', label: 'Berhasil' },
    { id: 'failed', label: 'Gagal' },
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Riwayat Transaksi</h1>
          <p className="text-gray-500 text-sm mt-1">{transactions.length} transaksi</p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => navigate('/packages')}>
          + Beli Paket
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 bg-gray-100 p-1 rounded-xl">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${filter === tab.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : loading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <Skeleton key={i} className="h-24" />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="📭"
          title="Belum ada transaksi"
          description={filter === 'all' ? 'Anda belum melakukan pembelian paket data.' : `Tidak ada transaksi dengan status "${filter}".`}
          action={<Button onClick={() => navigate('/packages')}>Beli Paket Sekarang</Button>}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map(tx => <TransactionRow key={tx.id} tx={tx} />)}
        </div>
      )}
    </div>
  );
};

export default HistoryPage;
