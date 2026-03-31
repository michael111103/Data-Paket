// components/PackageCard.js
import React, { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, Button } from './ui';

const PROVIDER_COLORS = {
  Telkomsel: 'red',
  Indosat: 'yellow',
  XL: 'blue',
  Tri: 'purple',
  Smartfren: 'orange',
};

const formatPrice = (price) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(price);

const formatQuota = (quota) => (quota >= 999 ? 'Unlimited' : quota >= 1 ? `${quota} GB` : `${quota * 1000} MB`);

const PackageCard = memo(({ pkg }) => {
  const navigate = useNavigate();

  return (
    <div
      className="bg-white rounded-2xl border border-gray-100 p-5 flex flex-col gap-3 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group"
      onClick={() => navigate(`/packages/${pkg.id}`)}
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <Badge color={PROVIDER_COLORS[pkg.provider] || 'gray'}>{pkg.provider}</Badge>
          {pkg.popular && (
            <Badge color="green" className="ml-1">🔥 Popular</Badge>
          )}
        </div>
        <span className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded-lg">{pkg.speed}</span>
      </div>

      {/* Name */}
      <h3 className="font-bold text-gray-900 text-base leading-tight group-hover:text-indigo-600 transition-colors">
        {pkg.name}
      </h3>

      {/* Quota */}
      <div className="flex items-end gap-1">
        <span className={`font-black text-4xl ${pkg.quota >= 999 ? 'text-emerald-500' : 'text-indigo-600'}`}>
          {formatQuota(pkg.quota)}
        </span>
        <span className="text-gray-400 text-sm mb-1">· {pkg.validity} hari</span>
      </div>

      {/* Description */}
      <p className="text-sm text-gray-500 leading-relaxed line-clamp-2">{pkg.description}</p>

      {/* Footer */}
      <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-50">
        <div>
          <p className="text-xs text-gray-400">Harga</p>
          <p className="font-bold text-gray-900 text-lg">{formatPrice(pkg.price)}</p>
        </div>
        <Button
          size="sm"
          onClick={(e) => { e.stopPropagation(); navigate(`/packages/${pkg.id}`); }}
          className="shrink-0"
        >
          Pilih →
        </Button>
      </div>
    </div>
  );
});

PackageCard.displayName = 'PackageCard';
export default PackageCard;
