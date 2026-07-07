import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IndianRupee, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { COMPANY_NAME } from '../utils/constants';
import { isConfigured } from '../config/firebase';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      navigate(user?.role === 'admin' ? '/dashboard' : '/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 bg-primary items-center justify-center p-12">
        <div className="max-w-md text-white">
          <div className="w-14 h-14 bg-accent rounded-2xl flex items-center justify-center mb-6">
            <IndianRupee size={28} />
          </div>
          <h1 className="text-3xl font-bold mb-3">ATC Payment Collection Portal</h1>
          <p className="text-white/70 leading-relaxed">
            Generate payment requests instantly. Send UPI QR codes and payment links via WhatsApp.
            Track collections in real-time.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-4">
            {['Instant QR', 'WhatsApp Share', 'Live Tracking', 'PDF Receipts'].map((f) => (
              <div key={f} className="bg-white/10 rounded-lg px-4 py-3 text-sm font-medium">
                {f}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-accent rounded-lg flex items-center justify-center text-white">
              <IndianRupee size={20} />
            </div>
            <div>
              <h1 className="font-bold text-primary">ATC Payment Portal</h1>
              <p className="text-xs text-muted">{COMPANY_NAME}</p>
            </div>
          </div>

          <h2 className="text-2xl font-bold text-primary mb-1">Welcome back</h2>
          <p className="text-muted mb-8">Sign in to your account</p>

          {!isConfigured && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4 text-sm text-amber-800">
              <strong>Demo Mode:</strong> admin@agarwaltaxcon.com / admin123
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4 text-sm text-danger">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-primary mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
                placeholder="you@company.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-primary mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent pr-10"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-accent hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-50"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}