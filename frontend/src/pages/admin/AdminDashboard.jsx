import { useState, useEffect } from 'react';
import { Hotel, BedDouble, Users, BookOpen, TrendingUp, Clock, CheckCircle, X, DollarSign } from 'lucide-react';
import { adminService } from '../../services';

const formatPrice = (p) =>
  new Intl.NumberFormat('en-RW', { style: 'currency', currency: 'RWF', maximumFractionDigits: 0 }).format(p || 0);

const StatCard = ({ label, value, icon: Icon, color, sub }) => (
  <div className="bg-white rounded-2xl p-5 shadow-card">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-gray-500 font-medium">{label}</p>
        <p className="text-3xl font-bold text-navy-900 mt-1">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
      </div>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
    </div>
  </div>
);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getDashboard()
      .then(({ data }) => setStats(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-6 md:p-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[...Array(8)].map((_, i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  const statCards = [
    { label: 'Total Hotels', value: stats?.hotels || 0, icon: Hotel, color: 'bg-navy-700' },
    { label: 'Total Rooms', value: stats?.rooms || 0, icon: BedDouble, color: 'bg-blue-600' },
    { label: 'Customers', value: stats?.customers || 0, icon: Users, color: 'bg-purple-600' },
    { label: 'Total Revenue', value: formatPrice(stats?.revenue), icon: TrendingUp, color: 'bg-green-600' },
    { label: 'Total Bookings', value: stats?.bookings?.total || 0, icon: BookOpen, color: 'bg-gray-700' },
    { label: 'Pending', value: stats?.bookings?.pending || 0, icon: Clock, color: 'bg-amber-500' },
    { label: 'Confirmed', value: stats?.bookings?.confirmed || 0, icon: CheckCircle, color: 'bg-emerald-500' },
    { label: 'Cancelled', value: stats?.bookings?.cancelled || 0, icon: X, color: 'bg-red-500' },
  ];

  return (
    <div className="p-6 md:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-display font-bold text-navy-900">Dashboard Overview</h1>
        <p className="text-gray-500 text-sm mt-1">Welcome back! Here's what's happening with BookEase.</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((card) => <StatCard key={card.label} {...card} />)}
      </div>

      {/* Recent bookings */}
      <div className="bg-white rounded-2xl shadow-card overflow-hidden mb-8">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-display font-semibold text-navy-900">Recent Bookings</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                {['Reference', 'Guest', 'Hotel', 'Check-in', 'Status', 'Amount'].map((h) => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {(stats?.recentBookings || []).map((b) => (
                <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3 font-mono text-xs text-navy-700 font-semibold">{b.reference}</td>
                  <td className="px-5 py-3">
                    <div className="font-medium text-gray-900">{b.user?.firstName} {b.user?.lastName}</div>
                    <div className="text-gray-500 text-xs">{b.user?.email}</div>
                  </td>
                  <td className="px-5 py-3 text-gray-700">{b.room?.hotel?.name}</td>
                  <td className="px-5 py-3 text-gray-600">{new Date(b.checkIn).toLocaleDateString('en-RW', { day: 'numeric', month: 'short' })}</td>
                  <td className="px-5 py-3">
                    <span className={`badge ${
                      b.status === 'CONFIRMED' ? 'badge-confirmed' :
                      b.status === 'PENDING' ? 'badge-pending' :
                      b.status === 'CANCELLED' ? 'badge-cancelled' : 'badge-completed'
                    }`}>
                      {b.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 font-semibold text-navy-900">
                    {formatPrice(b.payment?.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {(!stats?.recentBookings || stats.recentBookings.length === 0) && (
            <p className="text-center text-gray-500 py-8">No bookings yet.</p>
          )}
        </div>
      </div>

      {/* Monthly chart (simple visual) */}
      {stats?.bookingsByMonth?.length > 0 && (
        <div className="bg-white rounded-2xl shadow-card p-6">
          <h2 className="font-display font-semibold text-navy-900 mb-5">Bookings by Month</h2>
          <div className="flex items-end gap-3 h-32">
            {stats.bookingsByMonth.map((m) => {
              const max = Math.max(...stats.bookingsByMonth.map((x) => x.bookings)) || 1;
              const height = Math.max(8, (m.bookings / max) * 100);
              return (
                <div key={m.month} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-xs text-gray-500">{m.bookings}</span>
                  <div
                    className="w-full bg-navy-700 rounded-t-lg transition-all"
                    style={{ height: `${height}%` }}
                    title={`${m.month}: ${m.bookings} bookings`}
                  />
                  <span className="text-xs text-gray-500 truncate max-w-full text-center">{m.month?.split(' ')[0]}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
