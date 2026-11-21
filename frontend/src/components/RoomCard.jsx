import { Users, Bed, ArrowRight, Maximize2, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const formatPrice = (price) =>
  new Intl.NumberFormat('en-RW', { style: 'currency', currency: 'RWF', maximumFractionDigits: 0 }).format(price);

const CATEGORY_STYLES = {
  'Standard Room':     { badge: 'bg-blue-50 text-blue-700 border border-blue-100',    bar: 'bg-blue-500' },
  'Deluxe Room':       { badge: 'bg-purple-50 text-purple-700 border border-purple-100', bar: 'bg-purple-500' },
  'Executive Room':    { badge: 'bg-amber-50 text-amber-700 border border-amber-100',  bar: 'bg-amber-500' },
  'Family Room':       { badge: 'bg-green-50 text-green-700 border border-green-100',  bar: 'bg-green-500' },
  'Presidential Suite':{ badge: 'bg-rose-50 text-rose-700 border border-rose-100',    bar: 'bg-rose-500' },
};

const CATEGORY_FALLBACKS = {
  'Standard Room':      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80',
  'Deluxe Room':        'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&q=80',
  'Executive Room':     'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800&q=80',
  'Family Room':        'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80',
  'Presidential Suite': 'https://images.unsplash.com/photo-1631049552057-403cdb8f0658?w=800&q=80',
};

const AMENITY_ICONS = [
  { label: 'Free Wi-Fi', icon: '📶' },
  { label: 'Air Conditioning', icon: '❄️' },
  { label: 'Flat-screen TV', icon: '📺' },
  { label: 'En-suite Bathroom', icon: '🚿' },
];

const RoomCard = ({ room, checkIn, checkOut, guests }) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const primaryImage = room.images?.find(i => i.isPrimary) || room.images?.[0];
  const imgSrc = primaryImage?.url || CATEGORY_FALLBACKS[room.category] || CATEGORY_FALLBACKS['Standard Room'];
  const style = CATEGORY_STYLES[room.category] || CATEGORY_STYLES['Standard Room'];
  const availableQuantity = room.availableQuantity ?? room.totalQuantity ?? 1;
  const canBook = room.isActive && availableQuantity > 0;

  const handleBook = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/hotels/${room.hotelId}` } });
      return;
    }
    const params = new URLSearchParams({ roomId: room.id });
    if (checkIn)  params.set('checkIn', checkIn);
    if (checkOut) params.set('checkOut', checkOut);
    if (guests)   params.set('guests', guests);
    navigate(`/booking?${params.toString()}`);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 hover:border-navy-200 shadow-card hover:shadow-card-hover transition-all duration-300 overflow-hidden">
      {/* Category colour bar */}
      <div className={`h-1 ${style.bar}`} />

      <div className="flex flex-col md:flex-row">
        {/* ── Image ── */}
        <div className="md:w-64 h-52 md:h-auto flex-shrink-0 overflow-hidden relative group">
          <img
            src={imgSrc}
            alt={`${room.category} — Room ${room.roomNumber}`}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
            onError={e => { e.target.src = CATEGORY_FALLBACKS[room.category] || CATEGORY_FALLBACKS['Standard Room']; }}
          />
          {room.size && (
            <div className="absolute bottom-2 left-2 bg-black/50 backdrop-blur-sm text-white text-xs px-2 py-0.5 rounded-full flex items-center gap-1">
              <Maximize2 size={10} /> {room.size} m²
            </div>
          )}
        </div>

        {/* ── Details ── */}
        <div className="flex-1 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${style.badge}`}>
                  {room.category}
                </span>
                <h3 className="font-display font-semibold text-lg text-navy-900 mt-2 leading-tight">
                  Room {room.roomNumber}
                </h3>
              </div>
              {room.floorNumber && (
                <span className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded-lg whitespace-nowrap">
                  Floor {room.floorNumber}
                </span>
              )}
            </div>

            {room.description && (
              <p className="text-gray-600 text-sm mt-2 line-clamp-2 leading-relaxed">{room.description}</p>
            )}

            {/* Key specs */}
            <div className="flex flex-wrap gap-3 mt-3 text-sm text-gray-600">
              <span className="flex items-center gap-1.5">
                <Users size={14} className="text-navy-600" />
                Up to {room.capacity} guest{room.capacity > 1 ? 's' : ''}
              </span>
              {room.bedType && (
                <span className="flex items-center gap-1.5">
                  <Bed size={14} className="text-navy-600" />
                  {room.bedType}
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-2">
              {checkIn && checkOut
                ? `${availableQuantity} of ${room.totalQuantity} rooms available for these dates`
                : `${room.totalQuantity} rooms in this room type`}
            </p>

            {/* Standard amenities */}
            <div className="flex flex-wrap gap-2 mt-3">
              {AMENITY_ICONS.map(a => (
                <span key={a.label} className="text-xs text-gray-500 flex items-center gap-1">
                  <CheckCircle size={11} className="text-green-500" /> {a.label}
                </span>
              ))}
            </div>
          </div>

          {/* Price + action */}
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100 gap-3">
            <div>
              <div className="text-2xl font-bold text-navy-900 leading-none">{formatPrice(room.pricePerNight)}</div>
              <span className="text-xs text-gray-500">illustrative per night</span>
            </div>
            <button
              onClick={handleBook}
              disabled={!canBook}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 ${
                canBook
                  ? 'bg-navy-900 text-white hover:bg-navy-800 shadow-md hover:shadow-lg active:scale-95'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
            >
              {canBook ? <>Book Now <ArrowRight size={15} /></> : 'Unavailable'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoomCard;
