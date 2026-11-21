import { MapPin, ArrowRight, BedDouble } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import StarRating from './StarRating';

const formatPrice = (price) =>
  new Intl.NumberFormat('en-RW', { style: 'currency', currency: 'RWF', maximumFractionDigits: 0 }).format(price);

// Reliable fallback images by city so broken seeds don't show placeholders
const CITY_FALLBACKS = {
  Kigali:    'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&q=80',
  Musanze:   'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80',
  Rubavu:    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
  Huye:      'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800&q=80',
  Nyagatare: 'https://images.unsplash.com/photo-1493246507139-91e8fad9978e?w=800&q=80',
};
const DEFAULT_FALLBACK = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80';

const HotelCard = ({ hotel }) => {
  const navigate = useNavigate();
  const primaryImage = hotel.images?.find(i => i.isPrimary) || hotel.images?.[0];
  const imgSrc = primaryImage?.url || CITY_FALLBACKS[hotel.city] || DEFAULT_FALLBACK;
  const minPrice = hotel.minPrice ?? (hotel.rooms?.length > 0
    ? Math.min(...hotel.rooms.map(r => parseFloat(r.pricePerNight)))
    : null);

  const handleBookNow = (e) => {
    e.preventDefault();
    navigate(`/hotels/${hotel.id}?tab=rooms`);
  };

  return (
    <Link to={`/hotels/${hotel.id}`} className="block group">
      <div className="bg-white rounded-2xl overflow-hidden shadow-card transition-all duration-300 hover:shadow-card-hover hover:-translate-y-1">
        {/* ── Image ── */}
        <div className="relative overflow-hidden h-56">
          <img
            src={imgSrc}
            alt={`${hotel.name} — illustrative photo`}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
            onError={(e) => { e.target.src = CITY_FALLBACKS[hotel.city] || DEFAULT_FALLBACK; }}
          />
          {/* Gradient overlay for readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

          {/* City badge */}
          <div className="absolute top-3 left-3">
            <span className="inline-flex items-center gap-1 bg-navy-900/80 backdrop-blur-sm text-white text-xs font-semibold px-2.5 py-1 rounded-full">
              <MapPin size={10} /> {hotel.city}
            </span>
          </div>

          {hotel.isSample && (
            <div className="absolute bottom-3 left-3 bg-amber-100 text-amber-900 text-xs font-semibold px-2.5 py-1 rounded-full">
              Fictional demo property
            </div>
          )}

          {/* Star rating */}
          <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-lg px-2 py-1">
            <StarRating rating={hotel.starRating} size="sm" />
          </div>

          {/* Price on image */}
          {minPrice && (
            <div className="absolute bottom-3 right-3 bg-white rounded-xl px-3 py-1.5 shadow-md">
              <span className="text-xs text-gray-500 block leading-tight">From</span>
              <span className="font-bold text-navy-900 text-sm leading-tight">{formatPrice(minPrice)}</span>
              <span className="text-xs text-gray-400 block leading-tight">/night</span>
            </div>
          )}
        </div>

        {/* ── Content ── */}
        <div className="p-5">
          <h3 className="font-display font-semibold text-lg text-navy-900 group-hover:text-navy-700 transition-colors line-clamp-1 leading-tight">
            {hotel.name}
          </h3>

          <div className="flex items-center gap-1 mt-1 text-gray-500 text-sm">
            <MapPin size={12} className="flex-shrink-0" />
            <span className="truncate">{hotel.address}</span>
          </div>

          {/* Short description */}
          {hotel.description && (
            <p className="text-gray-500 text-xs mt-2 line-clamp-2 leading-relaxed">
              {hotel.description}
            </p>
          )}

          {/* Facilities */}
          {hotel.facilities?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {hotel.facilities.slice(0, 4).map(f => (
                <span key={f.id} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                  {f.name}
                </span>
              ))}
              {hotel.facilities.length > 4 && (
                <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                  +{hotel.facilities.length - 4} more
                </span>
              )}
            </div>
          )}

          {/* Room count + actions */}
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100 gap-2">
            {hotel._count?.rooms != null || hotel.rooms?.length > 0 ? (
              <span className="text-xs text-gray-500 flex items-center gap-1">
                <BedDouble size={12} />
                {hotel.rooms?.length ?? hotel._count?.rooms} room type{(hotel.rooms?.length ?? hotel._count?.rooms) !== 1 ? 's' : ''}
              </span>
            ) : <span />}

            <div className="flex items-center gap-2">
              <button
                onClick={handleBookNow}
                className="px-3 py-1.5 bg-gold-500 hover:bg-gold-600 text-white text-xs font-semibold rounded-lg transition-colors"
              >
                Book Now
              </button>
              <span className="flex items-center gap-1 text-navy-700 font-semibold text-sm group-hover:gap-2 transition-all whitespace-nowrap">
                Details <ArrowRight size={14} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default HotelCard;
