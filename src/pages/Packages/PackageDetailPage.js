// pages/Packages/PackageDetailPage.js
import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usePackageDetail } from '../../hooks/usePackages';
import useCartStore from '../../store/cartStore';
import { Button, Badge, Skeleton, ErrorState } from '../../components/ui';

const formatPrice = (price) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(price);

const formatQuota = (quota) => (quota >= 999 ? 'Unlimited' : quota >= 1 ? `${quota} GB` : `${quota * 1000} MB`);

const PROVIDER_COLORS = { Telkomsel: 'red', Indosat: 'yellow', XL: 'blue', Tri: 'purple', Smartfren: 'orange' };

const PackageDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const selectPackage = useCartStore(state => state.selectPackage);
  const { data: pkg, loading, error } = usePackageDetail(id);

  const handleBuy = () => {
    selectPackage(pkg);
    navigate('/checkout');
  };

  if (loading) return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-4">
      <Skeleton className="h-6 w-32" />
      <Skeleton className="h-48 w-full" />
      <Skeleton className="h-24 w-full" />
    </div>
  );

  if (error || !pkg) return <ErrorState message={error} onRetry={() => window.location.reload()} />;

  const features = [
    { icon: '📶', label: 'Kuota', value: formatQuota(pkg.quota) },
    { icon: '⚡', label: 'Kecepatan', value: pkg.speed },
    { icon: '📅', label: 'Masa Aktif', value: `${pkg.validity} hari` },
    { icon: '🏢', label: 'Provider', value: pkg.provider },
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition mb-6 text-sm"
      >
        ← Kembali
      </button>

      {/* Card */}
      <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm">
        {/* Header gradient */}
        <div className="bg-gradient-to-br from-indigo-600 to-blue-500 px-6 py-8 text-white">
          <div className="flex items-start justify-between">
            <div>
              <Badge color="blue" className="bg-white/20 text-white border-0 mb-3">{pkg.provider}</Badge>
              <h1 className="text-2xl font-black mb-2">{pkg.name}</h1>
              <p className="text-indigo-200 text-sm">{pkg.description}</p>
            </div>
            {pkg.popular && <span className="text-2xl">🔥</span>}
          </div>

          {/* Quota highlight */}
          <div className="mt-6 bg-white/10 rounded-2xl p-4 backdrop-blur-sm">
            <p className="text-indigo-200 text-sm">Kuota Internet</p>
            <p className="text-5xl font-black mt-1">{formatQuota(pkg.quota)}</p>
          </div>
        </div>

        {/* Details */}
        <div className="p-6">
          <div className="grid grid-cols-2 gap-3 mb-6">
            {features.map(f => (
              <div key={f.label} className="bg-gray-50 rounded-xl p-3">
                <p className="text-gray-400 text-xs mb-1">{f.icon} {f.label}</p>
                <p className="font-bold text-gray-800 text-sm">{f.value}</p>
              </div>
            ))}
          </div>

          {/* Included */}
          <div className="mb-6">
            <p className="text-sm font-semibold text-gray-700 mb-3">Yang Anda dapatkan:</p>
            <ul className="space-y-2">
              {[
                `${formatQuota(pkg.quota)} kuota internet`,
                'Aktivasi otomatis setelah pembelian',
                'Berlaku di seluruh Indonesia',
                `Masa aktif ${pkg.validity} hari`,
                'Support 24/7',
              ].map(item => (
                <li key={item} className="flex items-center gap-2 text-sm text-gray-600">
                  <span className="text-emerald-500">✓</span> {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Price + CTA */}
          <div className="flex items-center justify-between bg-indigo-50 rounded-2xl p-4">
            <div>
              <p className="text-xs text-gray-500">Harga</p>
              <p className="text-2xl font-black text-indigo-600">{formatPrice(pkg.price)}</p>
            </div>
            <Button size="xl" onClick={handleBuy}>
              Beli Sekarang →
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PackageDetailPage;
