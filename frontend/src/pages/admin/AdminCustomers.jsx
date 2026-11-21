import { useState, useEffect, useCallback } from 'react';
import {
  Search, User, Mail, Phone, Calendar, BookOpen, Eye, X
} from 'lucide-react';
import { adminService } from '../../services';

const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-RW', { day: 'numeric', month: 'short', year: 'numeric' });

const formatPrice = (p) =>
  new Intl.NumberFormat('en-RW', { style: 'currency', currency: 'RWF', maximumFractionDigits: 0 }).format(p || 0);

const statusColors = {
  PENDING: 'bg-amber-100 text-amber-800',
  CONFIRMED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
  COMPLETED: 'bg-blue-100 text-blue-800',
};

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [detailOpen, setDetailOpen] = useState(null);
  const [customerBookings, setCustomerBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (search) params.search = search;
      const { data } = await adminService.getCustomers(params);
      setCustomers(data.data.customers);
      setTotal(data.data.total);
      setTotalPages(data.data.totalPages);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => { fetchCustomers(); }, [fetchCustomers]);

  const openDetail = async (customer) => {
    setDetailOpen(customer);
    setBookingsLoading(true);
    setCustomerBookings([]);
    try {
      // Use admin bookings endpoint filtered — here we use the customer's userId via admin
      // We'll fetch the customer's bookings through the admin bookings listing
      const { data } = await adminService.getBookings({ limit: 20, page: 1 });
      const filtered = data.data.bookings.filter((b) => b.user?.id === customer.id || b.userId === customer.id);
      setCustomerBookings(filtered);
    } catch {
      // silent
    } finally {
      setBookingsLoading(false);
    }
  };

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-display font-bold text-navy-900">Customers</h1>
        <p className="text-gray-500 text-sm mt-1">{total} registered customer{total !== 1 ? 's' : ''}</p>
      </div>

      {/* Search */}
      <div className="relative mb-6 max-w-md">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="input-field pl-9"
        />
      </div>

      <div className="bg-white rounded-2xl shadow-card overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-3">
            {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
          </div>
        ) : customers.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            <User size={48} className="text-gray-300 mx-auto mb-3" />
            <p className="font-medium">No customers found.</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['Customer', 'Email', 'Phone', 'Bookings', 'Joined', 'Actions'].map((h) => (
                      <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {customers.map((customer) => (
                    <tr key={customer.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-navy-900 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                            {customer.firstName?.[0]}{customer.lastName?.[0]}
                          </div>
                          <div>
                            <div className="font-semibold text-navy-900">{customer.firstName} {customer.lastName}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-1 text-gray-600">
                          <Mail size={12} /> {customer.email}
                        </div>
                      </td>
                      <td className="px-5 py-3 text-gray-600">
                        {customer.phone ? (
                          <div className="flex items-center gap-1">
                            <Phone size={12} /> {customer.phone}
                          </div>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-1 text-navy-700 font-semibold">
                          <BookOpen size={12} /> {customer._count?.bookings || 0}
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-1 text-gray-500 text-xs">
                          <Calendar size={11} /> {formatDate(customer.createdAt)}
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <button
                          onClick={() => openDetail(customer)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="View bookings"
                        >
                          <Eye size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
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

      {/* Customer detail modal */}
      {detailOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl animate-slide-up max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="font-display font-bold text-xl text-navy-900">Customer Profile</h2>
              <button onClick={() => setDetailOpen(null)} className="p-1.5 hover:bg-gray-100 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <div className="px-6 py-5 space-y-5">
              {/* Profile card */}
              <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                <div className="w-14 h-14 bg-navy-900 rounded-full flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
                  {detailOpen.firstName?.[0]}{detailOpen.lastName?.[0]}
                </div>
                <div>
                  <div className="font-display font-bold text-xl text-navy-900">{detailOpen.firstName} {detailOpen.lastName}</div>
                  <div className="flex items-center gap-1 text-gray-500 text-sm mt-0.5"><Mail size={12} /> {detailOpen.email}</div>
                  {detailOpen.phone && (
                    <div className="flex items-center gap-1 text-gray-500 text-sm"><Phone size={12} /> {detailOpen.phone}</div>
                  )}
                  <div className="flex items-center gap-1 text-gray-400 text-xs mt-1"><Calendar size={11} /> Member since {formatDate(detailOpen.createdAt)}</div>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3">
                <div className="text-center bg-navy-50 rounded-xl p-3">
                  <div className="text-2xl font-bold text-navy-900">{detailOpen._count?.bookings || 0}</div>
                  <div className="text-xs text-gray-500 mt-0.5">Total Bookings</div>
                </div>
                <div className="text-center bg-gold-50 rounded-xl p-3" style={{ backgroundColor: '#fffbeb' }}>
                  <div className="text-xs text-gray-500 mb-1">Customer ID</div>
                  <div className="text-xs font-mono text-gray-700 truncate">{detailOpen.id}</div>
                </div>
              </div>

              {/* Booking history */}
              <div>
                <h3 className="font-semibold text-navy-900 mb-3 flex items-center gap-2">
                  <BookOpen size={16} /> Booking History
                </h3>
                {bookingsLoading ? (
                  <div className="space-y-2">
                    {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-14 rounded-xl" />)}
                  </div>
                ) : customerBookings.length === 0 ? (
                  <div className="text-center py-6 text-gray-400 bg-gray-50 rounded-xl">
                    <p className="text-sm">No bookings in recent history.</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {customerBookings.map((booking) => (
                      <div key={booking.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl text-sm">
                        <div>
                          <div className="font-mono text-xs text-navy-700 font-semibold">{booking.reference}</div>
                          <div className="text-gray-600 text-xs mt-0.5">{booking.room?.hotel?.name}</div>
                          <div className="text-gray-400 text-xs">{formatDate(booking.checkIn)} → {formatDate(booking.checkOut)}</div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <div className="font-semibold text-navy-900">{formatPrice(booking.totalPrice)}</div>
                          <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-semibold ${statusColors[booking.status]}`}>
                            {booking.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCustomers;
