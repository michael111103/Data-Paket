// pages/Auth/LoginPage.js
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { authService } from '../../services/api';
import useAuthStore from '../../store/authStore';
import { Button, Input } from '../../components/ui';

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const login = useAuthStore(state => state.login);

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || '/dashboard';

  // Validation
  const validate = () => {
    const errs = {};
    if (!form.email) errs.email = 'Email wajib diisi';
    else if (!/^[^@]+@[^@]+\.[^@]+$/.test(form.email)) errs.email = 'Format email tidak valid';
    if (!form.password) errs.password = 'Password wajib diisi';
    else if (form.password.length < 6) errs.password = 'Password minimal 6 karakter';
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    setApiError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    try {
      const user = await authService.login(form.email, form.password);
      login(user);
      navigate(from, { replace: true });
    } catch (err) {
      setApiError(err.message || 'Login gagal. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => setForm({ email: 'budi@email.com', password: 'password123' });

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex w-16 h-16 bg-indigo-600 rounded-2xl items-center justify-center mb-4 shadow-lg">
            <span className="text-white text-3xl font-black">D</span>
          </div>
          <h1 className="text-2xl font-black text-gray-900">Selamat Datang di DataKu</h1>
          <p className="text-gray-500 mt-1 text-sm">Platform beli paket data terpercaya</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8">
          <h2 className="text-lg font-bold text-gray-800 mb-6">Masuk ke akun Anda</h2>

          {apiError && (
            <div className="mb-4 px-4 py-3 bg-red-50 border border-red-100 rounded-xl flex items-center gap-2">
              <span className="text-red-500">⚠</span>
              <p className="text-sm text-red-600">{apiError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Input
              label="Email"
              name="email"
              type="email"
              placeholder="nama@email.com"
              value={form.email}
              onChange={handleChange}
              error={errors.email}
              icon={<span className="text-sm">✉</span>}
              autoComplete="email"
            />
            <Input
              label="Password"
              name="password"
              type="password"
              placeholder="Minimal 6 karakter"
              value={form.password}
              onChange={handleChange}
              error={errors.password}
              icon={<span className="text-sm">🔒</span>}
              autoComplete="current-password"
            />

            <Button type="submit" loading={loading} className="w-full mt-2" size="lg">
              {loading ? 'Sedang masuk...' : 'Masuk'}
            </Button>
          </form>

          {/* Demo hint */}
          <div className="mt-6 pt-4 border-t border-gray-100">
            <p className="text-xs text-center text-gray-400 mb-2">Untuk demo, gunakan akun berikut:</p>
            <button
              onClick={fillDemo}
              className="w-full py-2 px-4 bg-gray-50 rounded-xl text-xs text-gray-600 hover:bg-indigo-50 hover:text-indigo-600 transition text-center"
            >
              📧 budi@email.com · 🔑 password123
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
