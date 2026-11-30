import { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import {
  MapPin, Phone, Mail, Globe, Wifi, Waves, UtensilsCrossed,
  ParkingCircle, Dumbbell, Wind, Plane, Sparkles, Wine, Users, Info
} from 'lucide-react';
import { hotelService, roomService } from '../services';
import ImageGallery from '../components/ImageGallery';
import StarRating from '../components/StarRating';
import RoomCard from '../components/RoomCard';

const FACILITY_ICONS = {
  'Wi-Fi': Wifi,
  'Swimming Pool': Waves,
  'Restaurant': UtensilsCrossed,
  'Parking': ParkingCircle,
  'Airport Shuttle': Plane,
  'Gym': Dumbbell,
  'Air Conditioning': Wind,
  'Spa': Sparkles,
  'Bar': Wine,
};

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80';

const HotelDetailPage = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [hotel, setHotel] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roomsLoading, setRoomsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Tab: honour ?tab=rooms from "Book Now" shortcut on hotel card
  const tabParam = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(tabParam === 'rooms' ? 'rooms' : 'overview');

  const [dateFilter, setDateFilter] = useState({
    checkIn:  searchParams.get('checkIn')  || '',
    checkOut: searchParams.get('checkOut') || '',
    guests:   searchParams.get('guests')   || '',
  });

  // Load hotel
  useEffect(() => {
    hotelService.getHotelById(id)
      .then(({ data }) => setHotel(data.data.hotel))
      .catch((err) => setError(
        err.response?.status === 404
          ? 'Hotel not found.'
          : 'Unable to load this hotel right now. Please try again.'
      ))
      .finally(() => setLoading(false));
  }, [id]);

  // Load rooms whenever hotel or date filter changes
  useEffect(() => {
    if (!hotel) return;
    setRoomsLoading(true);
    const params = { hotelId: id };
    if (dateFilter.checkIn && dateFilter.checkOut) {
      params.checkIn = dateFilter.checkIn;
      params.checkOut = dateFilter.checkOut;
    }
    if (dateFilter.guests)   params.minCapacity = dateFilter.guests;

    roomService.getRooms(params)
      .then(({ data }) => setRooms(data.data.rooms))
      .catch(console.error)
      .finally(() => setRoomsLoading(false));
  }, [hotel, id, dateFilter]);

  // ── Loading skeleton ──────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20">
        <div className="max-w-7xl mx-auto px-4 py-10">
          <div className="skeleton h-[420px] rounded-2xl mb-8" />
          <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-4">
              <div className="skeleton h-8 rounded w-2/3" />
              <div className="skeleton h-4 rounded w-1/3" />
              <div className="skeleton h-28 rounded" />
            </div>
            <div className="skeleton h-64 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🏨</div>
          <h2 className="text-2xl font-bold text-navy-900 mb-2">{error}</h2>
          <button onClick={() => navigate('/hotels')} className="btn-primary mt-4">Browse Hotels</button>
        </div>
      </div>
    );
  }

  const minPrice = hotel.rooms?.length > 0
    ? Math.min(...hotel.rooms.map(r => parseFloat(r.pricePerNight)))
    : null;

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      <div className="pt-16" />

      {/* ── Gallery ── */}
      <div className="max-w-7xl mx-auto px-4 pt-6">
        <ImageGallery images={hotel.images} hotelName={hotel.name} />
        {/* Photo attribution */}
        <p className="text-xs text-gray-400 mt-1 text-right">
          Photos are illustrative and sourced from{' '}
          <a href="https://unsplash.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-gray-600">Unsplash</a>.
        </p>
      </div>

      {/* ── Main content ── */}
      <div className="max-w-7xl mx-auto px-4 mt-6">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left — 2/3 */}
          <div className="lg:col-span-2 space-y-6">
            {/* Hotel header card */}
            <div className="bg-white rounded-2xl p-6 shadow-card">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <h1 className="text-3xl font-display font-bold text-navy-900 leading-tight">{hotel.name}</h1>
                  {hotel.isSample && (
                    <span className="inline-flex mt-2 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900">
                      Fictional demonstration property
                    </span>
                  )}
                  <div className="flex items-center gap-1.5 mt-2 text-gray-600">
                    <MapPin size={14} className="flex-shrink-0" />
                    <span className="text-sm">{hotel.address}, {hotel.city}, {hotel.country}</span>
                  </div>
                  <div className="mt-3">
                    <StarRating rating={hotel.starRating} size="md" />
                  </div>
                </div>
                {minPrice && (
                  <div className="text-right flex-shrink-0">
                    <div className="text-xs text-gray-500">Rooms from</div>
                    <div className="text-2xl font-bold text-navy-900">
                      {new Intl.NumberFormat('en-RW', { style: 'currency', currency: 'RWF', maximumFractionDigits: 0 }).format(minPrice)}
                    </div>
                    <div className="text-xs text-gray-500">per night</div>
                  </div>
                )}
              </div>

              {/* Quick facilities strip */}
              {hotel.facilities?.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-100">
                  {hotel.facilities.map(f => {
                    const Icon = FACILITY_ICONS[f.name] || Wifi;
                    return (
                      <span key={f.id} className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-600 bg-gray-50 px-2.5 py-1.5 rounded-lg">
                        <Icon size={12} className="text-navy-600" /> {f.name}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-2xl shadow-card overflow-hidden">
              <div className="flex border-b border-gray-100">
                {[
                  { id: 'overview',   label: 'Overview' },
                  { id: 'rooms',      label: `Rooms (${hotel.rooms?.length || 0})` },
                  { id: 'facilities', label: 'Facilities' },
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 py-4 text-sm font-semibold transition-colors ${
                      activeTab === tab.id
                        ? 'text-navy-900 border-b-2 border-navy-900'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="p-6">
                {/* ── Overview ── */}
                {activeTab === 'overview' && (
                  <div>
                    <h2 className="text-xl font-display font-semibold text-navy-900 mb-3">About this hotel</h2>
                    <p className="text-gray-600 leading-relaxed">{hotel.description}</p>

                    {(hotel.phone || hotel.email || hotel.website) && (
                      <div className="mt-6 pt-5 border-t border-gray-100 space-y-2">
                        <h3 className="font-semibold text-navy-900 mb-3">
                          Contact{hotel.isSample ? ' (sample details)' : ''}
                        </h3>
                        {hotel.phone && (
                          <a href={`tel:${hotel.phone}`} className="flex items-center gap-2 text-sm text-gray-600 hover:text-navy-900 w-fit">
                            <Phone size={14} /> {hotel.phone}
                          </a>
                        )}
                        {hotel.email && (
                          <a href={`mailto:${hotel.email}`} className="flex items-center gap-2 text-sm text-gray-600 hover:text-navy-900 w-fit">
                            <Mail size={14} /> {hotel.email}
                          </a>
                        )}
                        {hotel.website && (
                          <a href={hotel.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-gray-600 hover:text-navy-900 w-fit">
                            <Globe size={14} /> {hotel.website}
                          </a>
                        )}
                      </div>
                    )}

                    {/* Sample reviews */}
                    <div className="mt-6 pt-5 border-t border-gray-100">
                      <div className="flex items-center gap-2 mb-4">
                        <h3 className="font-semibold text-navy-900">Guest Reviews</h3>
                        <span className="text-xs bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Info size={10} /> Sample reviews for illustration
                        </span>
                      </div>
                      <div className="space-y-3">
                        {(hotel.reviews || []).map(r => (
                          <div key={r.id} className="p-4 bg-gray-50 rounded-xl">
                            <div className="flex items-center justify-between mb-1.5">
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 bg-navy-900 rounded-full flex items-center justify-center text-white text-xs font-bold">
                                  {r.reviewerName[0]}
                                </div>
                                <span className="font-semibold text-sm text-navy-900">{r.reviewerName}</span>
                              </div>
                              <span className="text-xs text-gray-400">
                                {new Date(r.createdAt).toLocaleDateString('en-RW', { month: 'short', year: 'numeric' })}
                              </span>
                            </div>
                            <div className="flex gap-0.5 mb-1">
                              {[...Array(r.rating)].map((_, i) => <span key={i} className="text-gold-500 text-xs">★</span>)}
                            </div>
                            <p className="text-gray-600 text-sm">{r.comment}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* ── Rooms ── */}
                {activeTab === 'rooms' && (
                  <div>
                    <p className="text-xs text-gray-500 mb-4">
                      Room rates and inventory are illustrative demonstration data, not verified market prices.
                    </p>
                    {/* Date/guest filter */}
                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-5">
                      <h3 className="font-semibold text-navy-900 mb-3 text-sm">Filter by availability</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="label text-xs">Check-in</label>
                          <input type="date" value={dateFilter.checkIn} min={new Date().toISOString().split('T')[0]}
                            onChange={e => setDateFilter(f => ({ ...f, checkIn: e.target.value }))} className="input-field text-sm" />
                        </div>
                        <div>
                          <label className="label text-xs">Check-out</label>
                          <input type="date" value={dateFilter.checkOut} min={dateFilter.checkIn || new Date().toISOString().split('T')[0]}
                            onChange={e => setDateFilter(f => ({ ...f, checkOut: e.target.value }))} className="input-field text-sm" />
                        </div>
                        <div>
                          <label className="label text-xs">Guests</label>
                          <select value={dateFilter.guests} onChange={e => setDateFilter(f => ({ ...f, guests: e.target.value }))} className="input-field text-sm">
                            <option value="">Any capacity</option>
                            {[1,2,3,4,5,6,7,8].map(n => <option key={n} value={n}>{n} guest{n>1?'s':''}</option>)}
                          </select>
                        </div>
                      </div>
                    </div>

                    {roomsLoading ? (
                      <div className="space-y-4">
                        {[1,2,3].map(i => <div key={i} className="skeleton h-44 rounded-xl" />)}
                      </div>
                    ) : rooms.length === 0 ? (
                      <div className="text-center py-12 bg-gray-50 rounded-xl">
                        <p className="text-gray-500 font-medium">No rooms match your criteria.</p>
                        <button onClick={() => setDateFilter({ checkIn: '', checkOut: '', guests: '' })} className="btn-outline mt-3 text-sm">
                          Clear filters
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {rooms.map(room => (
                          <RoomCard
                            key={room.id}
                            room={{ ...room, hotelId: hotel.id }}
                            checkIn={dateFilter.checkIn}
                            checkOut={dateFilter.checkOut}
                            guests={dateFilter.guests}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* ── Facilities ── */}
                {activeTab === 'facilities' && (
                  <div>
                    <h2 className="text-xl font-display font-semibold text-navy-900 mb-4">Hotel Facilities</h2>
                    {hotel.facilities?.length > 0 ? (
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {hotel.facilities.map(f => {
                          const Icon = FACILITY_ICONS[f.name] || Wifi;
                          return (
                            <div key={f.id} className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl hover:bg-navy-50 transition-colors">
                              <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center flex-shrink-0">
                                <Icon size={18} className="text-navy-700" />
                              </div>
                              <span className="text-sm font-medium text-gray-700">{f.name}</span>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-gray-500">No facilities listed.</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── Sidebar ── */}
          <div>
            <div className="bg-white rounded-2xl shadow-card p-6 sticky top-24">
              <h3 className="font-display font-semibold text-lg text-navy-900 mb-4">Check Availability</h3>
              <div className="space-y-3 mb-4">
                <div>
                  <label className="label text-xs">Check-in</label>
                  <input type="date" value={dateFilter.checkIn} min={new Date().toISOString().split('T')[0]}
                    onChange={e => setDateFilter(f => ({ ...f, checkIn: e.target.value }))} className="input-field" />
                </div>
                <div>
                  <label className="label text-xs">Check-out</label>
                  <input type="date" value={dateFilter.checkOut} min={dateFilter.checkIn || new Date().toISOString().split('T')[0]}
                    onChange={e => setDateFilter(f => ({ ...f, checkOut: e.target.value }))} className="input-field" />
                </div>
                <div>
                  <label className="label text-xs">Guests</label>
                  <div className="relative">
                    <Users size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <select value={dateFilter.guests} onChange={e => setDateFilter(f => ({ ...f, guests: e.target.value }))} className="input-field pl-9">
                      <option value="">Any capacity</option>
                      {[1,2,3,4,5,6,7,8].map(n => <option key={n} value={n}>{n} guest{n>1?'s':''}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              <button onClick={() => setActiveTab('rooms')} className="btn-primary w-full justify-center">
                See Available Rooms
              </button>

              <div className="mt-4 p-3 bg-green-50 rounded-xl text-xs text-green-700 space-y-1">
                <div>✓ Free cancellation on most rooms</div>
                <div>✓ Best price guaranteed</div>
                <div>✓ Instant booking confirmation</div>
                <div>✓ No hidden fees</div>
              </div>

              {minPrice && (
                <div className="mt-4 p-3 bg-navy-50 rounded-xl text-center">
                  <p className="text-xs text-gray-500">Rooms from</p>
                  <p className="text-xl font-bold text-navy-900">
                    {new Intl.NumberFormat('en-RW', { style: 'currency', currency: 'RWF', maximumFractionDigits: 0 }).format(minPrice)}
                  </p>
                  <p className="text-xs text-gray-500">per night</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HotelDetailPage;
