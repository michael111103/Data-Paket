// pages/Dashboard/DashboardPage.js
import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import { useTransactions } from '../../hooks/useTransactions';
import { usePackages } from '../../hooks/usePackages';
import { Card, Button, Badge, Skeleton } from '../../components/ui';
import PackageCard from '../../components/PackageCard';

const formatPrice = (price) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(price);

const StatsCard = ({ icon, label, value, color }) => (
  <div className={`bg-white rounded-2xl p-5 border border-gray-100`}>
    <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center text-xl mb-3`}>{icon}</div>
    <p className="text-2xl font-black text-gray-900">{value}</p>
    <p className="text-sm text-gray-500 mt-0.5">{label}</p>
  </div>
);

const DashboardPage = () => {
  const navigate = useNavigate();
  const user = useAuthStore(state => state.user);
  const { data: transactions, loading: txLoading } = useTransactions(user?.id);
  const { data: popularPkgs, loading: pkgLoading } = usePackages({ popular: undefined }, 1, 3);

  const stats = useMemo(() => ({
    total: transactions.length,
    success: transactions.filter(t => t.status === 'success').length,
    totalSpend: transactions.filter(t => t.status === 'success').reduce((s, t) => s + t.price, 0),
  }), [transactions]);

  const lastTx = transactions[0];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="text-2xl font-black text-gray-900">
          Halo, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-gray-500 mt-1">Selamat datang kembali di DataKu</p>
      </div>

      {/* Active package banner */}
      {lastTx && lastTx.status === 'success' && (
        <div className="mb-6 bg-gradient-to-r from-indigo-600 to-blue-500 rounded-2xl p-5 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-indigo-200 text-sm mb-1">Paket Terakhir Aktif</p>
              <p className="font-bold text-xl">{lastTx.packageName}</p>
              <p className="text-indigo-200 text-sm mt-1">{lastTx.provider} · {formatPrice(lastTx.price)}</p>
            </div>
            <div className="text-4xl">📡</div>
          </div>
          <button
            onClick={() => navigate('/packages')}
            className="mt-4 bg-white/20 hover:bg-white/30 transition text-white text-sm font-semibold px-4 py-2 rounded-xl"
          >
            Perpanjang Paket →
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
        {txLoading ? (
          [1,2,3].map(i => <Skeleton key={i} className="h-28" />)
        ) : (
          <>
            <StatsCard icon="📦" label="Total Transaksi" value={stats.total} color="bg-blue-50" />
            <StatsCard icon="✅" label="Berhasil" value={stats.success} color="bg-emerald-50" />
            <StatsCard icon="💰" label="Total Belanja" value={formatPrice(stats.totalSpend)} color="bg-indigo-50" />
          </>
        )}
      </div>

      {/* Quick actions */}
      <div className="mb-8">
        <h2 className="text-lg font-bold text-gray-800 mb-4">Aksi Cepat</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { icon: '📦', label: 'Beli Paket', action: () => navigate('/packages') },
            { icon: '📋', label: 'Riwayat', action: () => navigate('/history') },
            { icon: '🔥', label: 'Promo', action: () => navigate('/packages?category=hemat') },
            { icon: '♾️', label: 'Unlimited', action: () => navigate('/packages?category=unlimited') },
          ].map(item => (
            <button
              key={item.label}
              onClick={item.action}
              className="bg-white rounded-2xl border border-gray-100 p-4 flex flex-col items-center gap-2 hover:border-indigo-200 hover:bg-indigo-50 transition group"
            >
              <span className="text-2xl">{item.icon}</span>
              <span className="text-sm font-medium text-gray-700 group-hover:text-indigo-600">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Popular packages */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-800">Paket Populer</h2>
          <Button variant="ghost" size="sm" onClick={() => navigate('/packages')}>Lihat Semua →</Button>
        </div>
        {pkgLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1,2,3].map(i => <Skeleton key={i} className="h-52" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {popularPkgs.filter(p => p.popular).slice(0,3).map(pkg => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
