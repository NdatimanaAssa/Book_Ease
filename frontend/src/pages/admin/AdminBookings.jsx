import { useState, useEffect, useCallback } from 'react';
import {
  Search, Eye, ChevronDown, Calendar, MapPin,
  CheckCircle, XCircle, Clock, AlertCircle, X
} from 'lucide-react';
import { adminService } from '../../services';

const formatPrice = (p) =>
  new Intl.NumberFormat('en-RW', { style: 'currency', currency: 'RWF', maximumFractionDigits: 0 }).format(p || 0);

const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-RW', { day: 'numeric', month: 'short', year: 'numeric' });

const statusConfig = {
  PENDING: { label: 'Pending', class: 'bg-amber-100 text-amber-800', icon: Clock },
  CONFIRMED: { label: 'Confirmed', class: 'bg-green-100 text-green-800', icon: CheckCircle },
  CANCELLED: { label: 'Cancelled', class: 'bg-red-100 text-red-800', icon: XCircle },
  COMPLETED: { label: 'Completed', class: 'bg-blue-100 text-blue-800', icon: CheckCircle },
};

const VALID_TRANSITIONS = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['COMPLETED', 'CANCELLED'],
  CANCELLED: [],
  COMPLETED: [],
};

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [detailOpen, setDetailOpen] = useState(null);
  const [updating, setUpdating] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (statusFilter) params.status = statusFilter;
      if (search) params.search = search;
      const { data } = await adminService.getBookings(params);
      setBookings(data.data.bookings);
      setTotal(data.data.total);
      setTotalPages(data.data.totalPages);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, search]);

  useEffect(() => { fetchBookings(); }, [fetchBookings]);

  const handleStatusChange = async (bookingId, newStatus) => {
    setUpdating(bookingId);
    try {
      await adminService.updateBookingStatus(bookingId, newStatus);
      showToast(`Booking ${newStatus.toLowerCase()} successfully.`);
      fetchBookings();
      if (detailOpen?.id === bookingId) {
        setDetailOpen((prev) => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update booking.', 'error');
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div className="p-6 md:p-8">
      {toast && (
        <div className={`fixed top-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-medium animate-slide-down ${
          toast.type === 'error' ? 'bg-red-600 text-white' : 'bg-green-600 text-white'
        }`}>
          {toast.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle size={16} />}
          {toast.msg}
        </div>
      )}

      <div className="mb-6">
        <h1 className="text-2xl font-display font-bold text-navy-900">Reservations</h1>
        <p className="text-gray-500 text-sm mt-1">{total} booking{total !== 1 ? 's' : ''} total</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-48 max-w-xs">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search reference, guest..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="input-field pl-9"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {[{ v: '', l: 'All' }, { v: 'PENDING', l: 'Pending' }, { v: 'CONFIRMED', l: 'Confirmed' }, { v: 'CANCELLED', l: 'Cancelled' }, { v: 'COMPLETED', l: 'Completed' }].map((f) => (
            <button
              key={f.v}
              onClick={() => { setStatusFilter(f.v); setPage(1); }}
              className={`px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                statusFilter === f.v ? 'bg-navy-900 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              {f.l}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-card overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-3">
            {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
          </div>
        ) : bookings.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            <Calendar size={48} className="text-gray-300 mx-auto mb-3" />
            <p className="font-medium">No bookings found.</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['Reference', 'Guest', 'Hotel / Room', 'Dates', 'Amount', 'Status', 'Actions'].map((h) => (
                      <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {bookings.map((booking) => {
                    const cfg = statusConfig[booking.status] || statusConfig.PENDING;
                    const StatusIcon = cfg.icon;
                    const transitions = VALID_TRANSITIONS[booking.status] || [];
                    const isUpdating = updating === booking.id;

                    return (
                      <tr key={booking.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-5 py-3 font-mono text-xs text-navy-700 font-semibold">{booking.reference}</td>
                        <td className="px-5 py-3">
                          <div className="font-medium text-gray-900">{booking.guestName}</div>
                          <div className="text-xs text-gray-500">{booking.guestEmail}</div>
                        </td>
                        <td className="px-5 py-3">
                          <div className="text-gray-800 font-medium text-xs">{booking.room?.hotel?.name}</div>
                          <div className="text-xs text-gray-500">{booking.room?.category} · #{booking.room?.roomNumber}</div>
                        </td>
                        <td className="px-5 py-3">
                          <div className="text-xs text-gray-600">{formatDate(booking.checkIn)}</div>
                          <div className="text-xs text-gray-400">→ {formatDate(booking.checkOut)}</div>
                          <div className="text-xs text-gray-400">{booking.totalNights}n</div>
                        </td>
                        <td className="px-5 py-3 font-semibold text-navy-900">
                          {formatPrice(booking.totalPrice)}
                        </td>
                        <td className="px-5 py-3">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${cfg.class}`}>
                            <StatusIcon size={11} /> {cfg.label}
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setDetailOpen(booking)}
                              className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="View details"
                            >
                              <Eye size={15} />
                            </button>
                            {transitions.length > 0 && (
                              <div className="relative group">
                                <button
                                  disabled={isUpdating}
                                  className="flex items-center gap-1 px-2 py-1.5 text-xs font-medium bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50"
                                >
                                  {isUpdating ? 'Updating...' : 'Change'} <ChevronDown size={12} />
                                </button>
                                <div className="absolute right-0 top-full mt-1 w-36 bg-white rounded-xl shadow-xl border border-gray-100 py-1 hidden group-hover:block z-10">
                                  {transitions.map((s) => {
                                    const c = statusConfig[s];
                                    return (
                                      <button
                                        key={s}
                                        onClick={() => handleStatusChange(booking.id, s)}
                                        className={`w-full text-left px-3 py-2 text-xs font-medium hover:bg-gray-50 transition-colors ${c.class} rounded-lg mx-1 my-0.5 w-auto`}
                                      >
                                        → {c.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {totalPages > 1 && (
              <div className="px-5 py-4 border-t border-gray-100 flex justify-center gap-2">
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setPage(i + 1)}
                    className={`w-9 h-9 rounded-lg text-sm font-medium ${page === i + 1 ? 'bg-navy-900 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Detail modal */}
      {detailOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg animate-slide-up max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div>
                <h2 className="font-display font-bold text-lg text-navy-900">Booking Detail</h2>
                <p className="text-xs font-mono text-navy-700 mt-0.5">{detailOpen.reference}</p>
              </div>
              <button onClick={() => setDetailOpen(null)} className="p-1.5 hover:bg-gray-100 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <div className="px-6 py-5 space-y-4">
              {/* Status */}
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-500">Status</span>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusConfig[detailOpen.status]?.class}`}>
                  {detailOpen.status}
                </span>
              </div>

              {/* Hotel */}
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="font-semibold text-navy-900">{detailOpen.room?.hotel?.name}</div>
                <div className="text-sm text-gray-500 flex items-center gap-1 mt-0.5"><MapPin size={12} /> {detailOpen.room?.hotel?.city}</div>
                <div className="text-sm text-gray-600 mt-1">{detailOpen.room?.category} · Room {detailOpen.room?.roomNumber}</div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-3 gap-3">
                <div className="text-center bg-blue-50 rounded-xl p-3">
                  <div className="text-xs text-gray-500 mb-1">Check-in</div>
                  <div className="font-semibold text-navy-900 text-sm">{formatDate(detailOpen.checkIn)}</div>
                </div>
                <div className="text-center bg-blue-50 rounded-xl p-3">
                  <div className="text-xs text-gray-500 mb-1">Check-out</div>
                  <div className="font-semibold text-navy-900 text-sm">{formatDate(detailOpen.checkOut)}</div>
                </div>
                <div className="text-center bg-blue-50 rounded-xl p-3">
                  <div className="text-xs text-gray-500 mb-1">Nights</div>
                  <div className="font-semibold text-navy-900 text-sm">{detailOpen.totalNights}</div>
                </div>
              </div>

              {/* Guest */}
              <div>
                <div className="text-sm font-semibold text-gray-700 mb-2">Guest Information</div>
                <div className="text-sm space-y-1 text-gray-600">
                  <div><span className="font-medium">Name:</span> {detailOpen.guestName}</div>
                  <div><span className="font-medium">Email:</span> {detailOpen.guestEmail}</div>
                  {detailOpen.guestPhone && <div><span className="font-medium">Phone:</span> {detailOpen.guestPhone}</div>}
                  <div><span className="font-medium">Guests:</span> {detailOpen.guests}</div>
                </div>
              </div>

              {/* Payment */}
              <div className="border-t border-gray-100 pt-4">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-navy-900">Total</span>
                  <span className="font-bold text-xl text-navy-900">{formatPrice(detailOpen.totalPrice)}</span>
                </div>
                <div className="flex justify-between items-center mt-1 text-sm text-gray-500">
                  <span>Payment</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                    detailOpen.payment?.status === 'PAID' ? 'bg-green-100 text-green-700' :
                    detailOpen.payment?.status === 'UNPAID' ? 'bg-amber-100 text-amber-700' :
                    'bg-blue-100 text-blue-700'
                  }`}>
                    {detailOpen.payment?.status || 'UNPAID'}
                  </span>
                </div>
              </div>

              {/* Status actions */}
              {VALID_TRANSITIONS[detailOpen.status]?.length > 0 && (
                <div className="pt-2 flex gap-2">
                  {VALID_TRANSITIONS[detailOpen.status].map((s) => {
                    const isConfirm = s === 'CONFIRMED' || s === 'COMPLETED';
                    return (
                      <button
                        key={s}
                        onClick={() => handleStatusChange(detailOpen.id, s)}
                        disabled={updating === detailOpen.id}
                        className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all disabled:opacity-60 ${
                          isConfirm
                            ? 'bg-green-600 text-white hover:bg-green-700'
                            : 'bg-red-600 text-white hover:bg-red-700'
                        }`}
                      >
                        {updating === detailOpen.id ? 'Updating...' : `Mark as ${statusConfig[s]?.label}`}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBookings;
