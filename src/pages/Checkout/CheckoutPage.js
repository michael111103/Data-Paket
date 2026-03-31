// pages/Checkout/CheckoutPage.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useCartStore from '../../store/cartStore';
import useAuthStore from '../../store/authStore';
import { transactionService } from '../../services/api';
import { Button, Input, Modal } from '../../components/ui';

const formatPrice = (price) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(price);

const formatQuota = (quota) =>
  quota >= 999 ? 'Unlimited' : quota >= 1 ? `${quota} GB` : `${quota * 1000} MB`;

const PAYMENT_METHODS = [
  { id: 'transfer', label: 'Transfer Bank', icon: '🏦' },
  { id: 'ewallet', label: 'E-Wallet', icon: '📱' },
  { id: 'minimarket', label: 'Minimarket', icon: '🏪' },
];

const CheckoutPage = () => {
  const navigate = useNavigate();
  const user = useAuthStore(state => state.user);
  const { selectedPackage, clearCart, startCheckout, finishCheckout, isCheckingOut } = useCartStore();

  const [phone, setPhone] = useState(user?.phone || '');
  const [phoneError, setPhoneError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('transfer');
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [txId, setTxId] = useState('');
  const [apiError, setApiError] = useState('');

  // Optimistic UI state
  const [optimisticDone, setOptimisticDone] = useState(false);

  useEffect(() => {
    if (!selectedPackage) navigate('/packages');
  }, [selectedPackage, navigate]);

  const validatePhone = (val) => {
    if (!val) return 'Nomor HP wajib diisi';
    if (!/^08[0-9]{8,11}$/.test(val)) return 'Format nomor tidak valid (contoh: 08123456789)';
    return '';
  };

  const handleSubmit = () => {
    const err = validatePhone(phone);
    if (err) { setPhoneError(err); return; }
    setShowConfirm(true);
  };

  const handleConfirmCheckout = async () => {
    // Race condition prevention — if already processing, do nothing
    const started = startCheckout();
    if (!started) return;

    setShowConfirm(false);
    setLoading(true);
    setApiError('');

    // Optimistic UI: immediately show "processing" feel
    setOptimisticDone(true);

    try {
      const id = `TRX${Date.now()}`;
      const tx = {
        id,
        userId: user.id,
        packageId: selectedPackage.id,
        packageName: selectedPackage.name,
        provider: selectedPackage.provider,
        price: selectedPackage.price,
        status: 'success',
        phone,
        paymentMethod,
        createdAt: new Date().toISOString(),
      };

      await transactionService.create(tx);
      setTxId(id);
      setSuccess(true);
      clearCart();
    } catch (err) {
      setOptimisticDone(false);
      setApiError('Transaksi gagal. Silakan coba lagi.');
    } finally {
      setLoading(false);
      finishCheckout();
    }
  };

  if (!selectedPackage) return null;

  // Success screen
  if (success) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="animate-bounce text-7xl mb-6">🎉</div>
        <h1 className="text-2xl font-black text-gray-900 mb-2">Pembayaran Berhasil!</h1>
        <p className="text-gray-500 mb-2">Paket data Anda sedang diaktifkan</p>
        <p className="text-xs text-gray-400 bg-gray-50 inline-block px-3 py-1 rounded-full mb-8">
          ID Transaksi: {txId}
        </p>

        <div className="bg-indigo-50 rounded-2xl p-5 mb-8 text-left">
          <p className="text-sm font-bold text-gray-700 mb-3">Ringkasan Pembelian</p>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Paket</span>
              <span className="font-semibold text-gray-800">{selectedPackage?.name || 'Paket Data'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Nomor HP</span>
              <span className="font-semibold text-gray-800">{phone}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Total</span>
              <span className="font-bold text-indigo-600">{formatPrice(selectedPackage?.price || 0)}</span>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => navigate('/history')}>
            Lihat Riwayat
          </Button>
          <Button className="flex-1" onClick={() => navigate('/packages')}>
            Beli Lagi
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition mb-6 text-sm">
        ← Kembali
      </button>

      <h1 className="text-2xl font-black text-gray-900 mb-6">Checkout</h1>

      <div className="space-y-4">
        {/* Package summary */}
        <div className="bg-gradient-to-r from-indigo-600 to-blue-500 rounded-2xl p-5 text-white">
          <p className="text-indigo-200 text-xs mb-1">Paket yang dipilih</p>
          <p className="font-bold text-lg">{selectedPackage.name}</p>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-indigo-200 text-sm">{selectedPackage.provider}</span>
            <span className="text-indigo-200 text-sm">·</span>
            <span className="text-indigo-200 text-sm">{formatQuota(selectedPackage.quota)}</span>
            <span className="text-indigo-200 text-sm">·</span>
            <span className="text-indigo-200 text-sm">{selectedPackage.validity} hari</span>
          </div>
          <p className="text-2xl font-black mt-3">{formatPrice(selectedPackage.price)}</p>
        </div>

        {/* Phone input */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <p className="text-sm font-bold text-gray-700 mb-3">Nomor HP Tujuan</p>
          <Input
            placeholder="08xxxxxxxxxx"
            value={phone}
            onChange={(e) => { setPhone(e.target.value); setPhoneError(''); }}
            error={phoneError}
            icon={<span>📱</span>}
          />
          <p className="text-xs text-gray-400 mt-2">Pastikan nomor HP benar. Paket akan dikirim ke nomor ini.</p>
        </div>

        {/* Payment method */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <p className="text-sm font-bold text-gray-700 mb-3">Metode Pembayaran</p>
          <div className="space-y-2">
            {PAYMENT_METHODS.map(m => (
              <label key={m.id} className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition ${paymentMethod === m.id ? 'border-indigo-500 bg-indigo-50' : 'border-gray-100 hover:border-gray-200'}`}>
                <input
                  type="radio"
                  name="payment"
                  value={m.id}
                  checked={paymentMethod === m.id}
                  onChange={() => setPaymentMethod(m.id)}
                  className="text-indigo-600"
                />
                <span className="text-xl">{m.icon}</span>
                <span className="text-sm font-medium text-gray-700">{m.label}</span>
                {paymentMethod === m.id && <span className="ml-auto text-indigo-600 text-xs font-semibold">Dipilih ✓</span>}
              </label>
            ))}
          </div>
        </div>

        {/* Error */}
        {apiError && (
          <div className="px-4 py-3 bg-red-50 border border-red-100 rounded-xl">
            <p className="text-sm text-red-600">⚠ {apiError}</p>
          </div>
        )}

        {/* Order summary */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <p className="text-sm font-bold text-gray-700 mb-3">Ringkasan Pesanan</p>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Harga paket</span>
              <span className="text-gray-800">{formatPrice(selectedPackage.price)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Biaya layanan</span>
              <span className="text-emerald-600 font-medium">Gratis</span>
            </div>
            <div className="flex justify-between text-sm font-bold pt-2 border-t border-gray-100">
              <span className="text-gray-800">Total Pembayaran</span>
              <span className="text-indigo-600 text-base">{formatPrice(selectedPackage.price)}</span>
            </div>
          </div>
        </div>

        <Button
          size="xl"
          className="w-full"
          onClick={handleSubmit}
          loading={loading}
          disabled={isCheckingOut}
        >
          {loading ? 'Memproses...' : `Bayar ${formatPrice(selectedPackage.price)}`}
        </Button>
      </div>

      {/* Confirm Modal */}
      <Modal isOpen={showConfirm} onClose={() => setShowConfirm(false)} title="Konfirmasi Pembayaran">
        <div className="space-y-4">
          <div className="bg-gray-50 rounded-xl p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Paket</span>
              <span className="font-semibold">{selectedPackage.name}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Nomor HP</span>
              <span className="font-semibold">{phone}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Pembayaran</span>
              <span className="font-semibold">{PAYMENT_METHODS.find(m => m.id === paymentMethod)?.label}</span>
            </div>
            <div className="flex justify-between text-sm font-bold pt-2 border-t border-gray-200">
              <span>Total</span>
              <span className="text-indigo-600">{formatPrice(selectedPackage.price)}</span>
            </div>
          </div>
          <p className="text-xs text-gray-400 text-center">Transaksi tidak dapat dibatalkan setelah dikonfirmasi.</p>
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => setShowConfirm(false)}>Batal</Button>
            <Button className="flex-1" onClick={handleConfirmCheckout}>Konfirmasi</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default CheckoutPage;
