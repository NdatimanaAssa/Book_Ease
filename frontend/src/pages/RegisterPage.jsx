import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Hotel, AlertCircle, Loader } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const RegisterPage = () => {
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', phone: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    if (!form.firstName.trim() || !form.lastName.trim()) return 'First and last name are required.';
    if (!form.email.trim() || !/^[^@]+@[^@]+\.[^@]+$/.test(form.email)) return 'Valid email is required.';
    if (form.password.length < 8) return 'Password must be at least 8 characters.';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setLoading(true);
    setError('');
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 bg-gold-500 rounded-xl flex items-center justify-center">
              <Hotel size={22} className="text-white" />
            </div>
            <span className="text-2xl font-display font-bold text-white">BookEase</span>
          </Link>
          <h1 className="text-3xl font-display font-bold text-white mt-6">Create your account</h1>
          <p className="text-gray-400 mt-2">Start discovering Rwanda's finest hotels</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-2xl p-8">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-2 mb-5">
              <AlertCircle size={16} /> {error}
            </div>
          )}

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">First Name</label>
                <input type="text" value={form.firstName} onChange={(e) => update('firstName', e.target.value)} className="input-field" placeholder="Alice" />
              </div>
              <div>
                <label className="label">Last Name</label>
                <input type="text" value={form.lastName} onChange={(e) => update('lastName', e.target.value)} className="input-field" placeholder="Uwimana" />
              </div>
            </div>
            <div>
              <label className="label">Email Address</label>
              <input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} className="input-field" placeholder="your@email.com" autoComplete="email" />
            </div>
            <div>
              <label className="label">Phone (optional)</label>
              <input type="tel" value={form.phone} onChange={(e) => update('phone', e.target.value)} className="input-field" placeholder="+250 788 000 000" />
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => update('password', e.target.value)}
                  className="input-field pr-10"
                  placeholder="Min. 8 characters"
                  autoComplete="new-password"
                />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <div className="mt-1.5 h-1 bg-gray-200 rounded-full overflow-hidden">
                <div className={`h-full rounded-full transition-all ${
                  form.password.length === 0 ? 'w-0' :
                  form.password.length < 8 ? 'w-1/3 bg-red-400' :
                  form.password.length < 12 ? 'w-2/3 bg-amber-400' :
                  'w-full bg-green-500'
                }`} />
              </div>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full justify-center mt-6 py-3 text-base">
            {loading ? <><Loader size={16} className="animate-spin" /> Creating account...</> : 'Create Account'}
          </button>

          <p className="text-center text-sm text-gray-600 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-navy-900 font-semibold hover:underline">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default RegisterPage;
