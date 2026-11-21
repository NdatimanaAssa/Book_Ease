import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Hash, X, Eye, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { bookingService } from '../services';

const formatPrice = (p) =>
  new Intl.NumberFormat('en-RW', { style: 'currency', currency: 'RWF', maximumFractionDigits: 0 }).format(p);

const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-RW', { day: 'numeric', month: 'short', year: 'numeric' });

const statusConfig = {
  PENDING: { label: 'Pending', class: 'badge-pending', icon: Clock },
  CONFIRMED: { label: 'Confirmed', class: 'badge-confirmed', icon: CheckCircle },
  CANCELLED: { label: 'Cancelled', class: 'badge-cancelled', icon: X },
  COMPLETED: { label: 'Completed', class: 'badge-completed', icon: CheckCircle },
};

const MyBookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [cancellingId, setCancellingId] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const navigate = useNavigate();

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const { data } = await bookingService.getMyBookings({ status: statusFilter, page, limit: 10 });
      setBookings(data.data.bookings);
      setTotalPages(data.data.totalPages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBookings(); }, [statusFilter, page]);

  const handleCancel = async (id) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    setCancellingId(id);
    try {
      await bookingService.cancelBooking(id);
      fetchBookings();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel booking.');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      {/* Header */}
      <div className="page-header pt-24">
        <div className="max-w-5xl mx-auto px-4">
          <h1 className="text-4xl font-display font-bold text-white">My Bookings</h1>
          <p className="text-blue-200 mt-2">Manage your hotel reservations</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Filter tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {[{ v: '', l: 'All' }, { v: 'PENDING', l: 'Pending' }, { v: 'CONFIRMED', l: 'Confirmed' }, { v: 'CANCELLED', l: 'Cancelled' }, { v: 'COMPLETED', l: 'Completed' }].map((f) => (
            <button
              key={f.v}
              onClick={() => { setStatusFilter(f.v); setPage(1); }}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                statusFilter === f.v
                  ? 'bg-navy-900 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {f.l}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-5 shadow-card">
                <div className="skeleton h-5 rounded w-1/3 mb-3" />
                <div className="skeleton h-4 rounded w-1/2 mb-2" />
                <div className="skeleton h-4 rounded w-1/4" />
              </div>
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-2xl shadow-card">
            <div className="text-6xl mb-4">🏨</div>
            <h3 className="text-xl font-semibold text-navy-900 mb-2">No bookings yet</h3>
            <p className="text-gray-500 mb-6">Start exploring our hotels and make your first reservation.</p>
            <Link to="/hotels" className="btn-primary">Browse Hotels</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => {
              const cfg = statusConfig[booking.status] || statusConfig.PENDING;
              const StatusIcon = cfg.icon;
              const hotel = booking.room?.hotel;
              const img = booking.room?.images?.[0];
              const canCancel = ['PENDING', 'CONFIRMED'].includes(booking.status);

              return (
                <div key={booking.id} className="bg-white rounded-2xl shadow-card overflow-hidden hover:shadow-card-hover transition-all animate-fade-in">
                  <div className="flex flex-col sm:flex-row">
                    {img && (
                      <div className="sm:w-32 h-32 sm:h-auto flex-shrink-0">
                        <img src={img.url} alt={hotel?.name} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div className="flex-1 p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`badge ${cfg.class} flex items-center gap-1`}>
                              <StatusIcon size={11} /> {cfg.label}
                            </span>
                            <span className="text-xs text-gray-400 font-mono">{booking.reference}</span>
                          </div>
                          <h3 className="font-display font-semibold text-navy-900 text-lg">{hotel?.name}</h3>
                          <div className="flex items-center gap-1 text-gray-500 text-sm mt-0.5">
                            <MapPin size={12} /> {hotel?.city}
                            <span className="mx-1">·</span>
                            {booking.room?.category}
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <div className="font-bold text-navy-900 text-lg">{formatPrice(booking.totalPrice)}</div>
                          <div className="text-xs text-gray-500">{booking.totalNights} night{booking.totalNights > 1 ? 's' : ''}</div>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600">
                        <span className="flex items-center gap-1.5">
                          <Calendar size={13} className="text-navy-700" />
                          {formatDate(booking.checkIn)} → {formatDate(booking.checkOut)}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 mt-4 pt-4 border-t border-gray-100">
                        <Link
                          to={`/booking-confirmation/${booking.id}`}
                          className="flex items-center gap-1.5 text-sm text-navy-700 font-medium hover:text-navy-900"
                        >
                          <Eye size={14} /> View Details
                        </Link>
                        {canCancel && (
                          <button
                            onClick={() => handleCancel(booking.id)}
                            disabled={cancellingId === booking.id}
                            className="flex items-center gap-1.5 text-sm text-red-600 font-medium hover:text-red-700 disabled:opacity-50"
                          >
                            <X size={14} />
                            {cancellingId === booking.id ? 'Cancelling...' : 'Cancel'}
                          </button>
                        )}
                        <div className="ml-auto">
                          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                            booking.payment?.status === 'PAID' ? 'bg-green-100 text-green-700' :
                            booking.payment?.status === 'UNPAID' ? 'bg-amber-100 text-amber-700' :
                            booking.payment?.status === 'REFUNDED' ? 'bg-blue-100 text-blue-700' :
                            'bg-gray-100 text-gray-600'
                          }`}>
                            {booking.payment?.status || 'UNPAID'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-8 flex justify-center gap-2">
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                className={`w-9 h-9 rounded-lg font-medium text-sm transition-all ${
                  page === i + 1 ? 'bg-navy-900 text-white' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookingsPage;
