import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  CheckCircle, Calendar, MapPin, Users, Hash,
  ArrowRight, Printer, BedDouble, Phone, Mail
} from 'lucide-react';
import { bookingService } from '../services';

const fmt = (p) =>
  new Intl.NumberFormat('en-RW', { style: 'currency', currency: 'RWF', maximumFractionDigits: 0 }).format(p);

const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-RW', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });

const CAT_FALLBACK = {
  'Standard Room':     'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&q=70',
  'Deluxe Room':       'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400&q=70',
  'Executive Room':    'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=400&q=70',
  'Family Room':       'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&q=70',
  'Presidential Suite':'https://images.unsplash.com/photo-1631049552057-403cdb8f0658?w=400&q=70',
};

const STATUS_STYLES = {
  CONFIRMED: 'bg-green-500 text-white',
  PENDING:   'bg-amber-500 text-white',
  CANCELLED: 'bg-red-500 text-white',
  COMPLETED: 'bg-blue-600 text-white',
};

const PAYMENT_STYLES = {
  PAID:     'bg-green-100 text-green-700',
  UNPAID:   'bg-amber-100 text-amber-700',
  REFUNDED: 'bg-blue-100 text-blue-700',
};

const BookingConfirmationPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    bookingService.getBookingById(id)
      .then(({ data }) => setBooking(data.data.booking))
      .catch(() => navigate('/my-bookings'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-navy-900" />
      </div>
    );
  }

  if (!booking) return null;

  const hotel    = booking.room?.hotel;
  const roomImg  = booking.room?.images?.find(i => i.isPrimary)?.url
    || booking.room?.images?.[0]?.url
    || CAT_FALLBACK[booking.room?.category]
    || CAT_FALLBACK['Standard Room'];

  const hotelImg = hotel?.images?.find(i => i.isPrimary)?.url
    || hotel?.images?.[0]?.url
    || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=70';

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      <div className="pt-20" />
      <div className="max-w-2xl mx-auto px-4 py-8">

        {/* ── Success header ── */}
        <div className="text-center mb-8 animate-slide-up">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4 shadow-md">
            <CheckCircle size={40} className="text-green-600" />
          </div>
          <h1 className="text-3xl font-display font-bold text-navy-900">Booking Confirmed!</h1>
          <p className="text-gray-500 mt-2 text-sm">
            Your reservation is saved. Screenshot or print this page for your records.
          </p>
        </div>

        {/* ── Confirmation card ── */}
        <div className="bg-white rounded-2xl shadow-card overflow-hidden animate-fade-in" id="booking-card">

          {/* Reference header */}
          <div className="bg-navy-900 text-white px-6 py-5">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <p className="text-blue-200 text-xs uppercase tracking-widest mb-1">Booking Reference</p>
                <p className="text-2xl font-mono font-bold tracking-wider">{booking.reference}</p>
                <p className="text-blue-300 text-xs mt-1">
                  Booked on {new Date(booking.createdAt).toLocaleDateString('en-RW', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              </div>
              <div className="text-right">
                <p className="text-blue-200 text-xs mb-1">Status</p>
                <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${STATUS_STYLES[booking.status] || STATUS_STYLES.PENDING}`}>
                  {booking.status}
                </span>
              </div>
            </div>
          </div>

          {/* Hotel photo banner */}
          <div className="relative h-40 overflow-hidden">
            <img
              src={hotelImg}
              alt={hotel?.name}
              className="w-full h-full object-cover"
              onError={e => { e.target.src = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=70'; }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-4 left-5 text-white">
              <h2 className="font-display font-bold text-xl leading-tight">{hotel?.name}</h2>
              <div className="flex items-center gap-1 text-white/80 text-sm mt-0.5">
                <MapPin size={13} /> {hotel?.city}, {hotel?.country}
              </div>
            </div>
          </div>

          {/* Room info */}
          <div className="p-5 border-b border-gray-100 flex gap-4">
            <img
              src={roomImg}
              alt={booking.room?.category}
              className="w-20 h-20 rounded-xl object-cover flex-shrink-0"
              onError={e => { e.target.src = CAT_FALLBACK[booking.room?.category] || CAT_FALLBACK['Standard Room']; }}
            />
            <div>
              <div className="flex items-center gap-2">
                <BedDouble size={15} className="text-navy-700" />
                <span className="font-semibold text-navy-900">{booking.room?.category}</span>
              </div>
              <p className="text-sm text-gray-500 mt-0.5">Room {booking.room?.roomNumber}</p>
              {hotel?.phone && (
                <p className="text-xs text-gray-400 flex items-center gap-1 mt-1">
                  <Phone size={10} /> {hotel.phone}
                </p>
              )}
              {hotel?.email && (
                <p className="text-xs text-gray-400 flex items-center gap-1">
                  <Mail size={10} /> {hotel.email}
                </p>
              )}
            </div>
          </div>

          {/* Stay details */}
          <div className="p-5 grid grid-cols-2 gap-3">
            {[
              { icon: Calendar, label: 'Check-in',  value: fmtDate(booking.checkIn) },
              { icon: Calendar, label: 'Check-out', value: fmtDate(booking.checkOut) },
              { icon: Hash,     label: 'Nights',    value: `${booking.totalNights} night${booking.totalNights > 1 ? 's' : ''}` },
              { icon: Users,    label: 'Guests',    value: `${booking.guests} guest${booking.guests > 1 ? 's' : ''}` },
            ].map(item => (
              <div key={item.label} className="bg-gray-50 rounded-xl p-3">
                <div className="flex items-center gap-1.5 text-gray-500 text-xs mb-1">
                  <item.icon size={11} /> {item.label}
                </div>
                <div className="font-semibold text-navy-900 text-sm">{item.value}</div>
              </div>
            ))}
          </div>

          {/* Total + payment */}
          <div className="px-5 pb-4">
            <div className="bg-navy-50 rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 mb-0.5">Total Amount</p>
                <p className="text-2xl font-bold text-navy-900">{fmt(booking.totalPrice)}</p>
                <p className="text-xs text-gray-400">{fmt(booking.room?.pricePerNight)} × {booking.totalNights} nights</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500 mb-1">Payment</p>
                <span className={`inline-block text-sm font-semibold px-3 py-1 rounded-full ${PAYMENT_STYLES[booking.payment?.status] || 'bg-gray-100 text-gray-600'}`}>
                  {booking.payment?.status || 'UNPAID'}
                </span>
                <p className="text-xs text-gray-400 mt-1">{booking.payment?.method?.replace(/_/g, ' ')}</p>
              </div>
            </div>
          </div>

          {/* Guest info */}
          <div className="px-5 pb-5">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Guest Information</h3>
            <div className="text-sm text-gray-700 space-y-1.5">
              <p><span className="font-medium text-gray-500 w-20 inline-block">Name</span> {booking.guestName}</p>
              <p><span className="font-medium text-gray-500 w-20 inline-block">Email</span> {booking.guestEmail}</p>
              {booking.guestPhone && (
                <p><span className="font-medium text-gray-500 w-20 inline-block">Phone</span> {booking.guestPhone}</p>
              )}
              {booking.specialRequests && (
                <p className="mt-1 text-xs text-gray-500 bg-gray-50 p-3 rounded-xl">
                  <span className="font-semibold block mb-0.5">Special Requests:</span>
                  {booking.specialRequests}
                </p>
              )}
            </div>
          </div>

          {/* Demo notice */}
          <div className="mx-5 mb-5 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-700">
            ⚠️ <strong>Demo booking:</strong> This is a simulated reservation for demonstration purposes. No actual hotel stay has been booked and no money has been transferred.
          </div>

          {/* Actions */}
          <div className="px-5 pb-5 flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => window.print()}
              className="btn-outline flex-1 justify-center gap-2 text-sm"
            >
              <Printer size={15} /> Print / Save
            </button>
            <Link to="/my-bookings" className="btn-secondary flex-1 justify-center text-sm">
              My Bookings
            </Link>
            <Link to="/hotels" className="btn-primary flex-1 justify-center text-sm">
              Book Again <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* Back link */}
        <p className="text-center text-xs text-gray-400 mt-6">
          Questions? Contact us at{' '}
          <a href="mailto:support@bookease.rw" className="underline hover:text-gray-600">support@bookease.rw</a>
        </p>
      </div>
    </div>
  );
};

export default BookingConfirmationPage;
