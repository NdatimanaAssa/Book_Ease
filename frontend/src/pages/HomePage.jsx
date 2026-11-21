import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, Calendar, Users, MapPin, Star, ArrowRight,
  Wifi, Waves, UtensilsCrossed, ParkingCircle, Dumbbell, Wind, Quote
} from 'lucide-react';
import { hotelService } from '../services';
import HotelCard from '../components/HotelCard';
import { useSearch } from '../context/SearchContext';

// Destination images — Unsplash, illustrative of each region
const DESTINATIONS = [
  { city: 'Kigali',    image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=700&q=80', desc: 'The vibrant capital' },
  { city: 'Musanze',   image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=700&q=80', desc: 'Gateway to Volcanoes' },
  { city: 'Rubavu',    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80', desc: 'Lake Kivu paradise' },
  { city: 'Huye',      image: 'https://images.unsplash.com/photo-1516690561799-46d8f74f9abf?w=700&q=80', desc: 'Culture & history' },
  { city: 'Nyagatare', image: 'https://images.unsplash.com/photo-1493246507139-91e8fad9978e?w=700&q=80', desc: 'Safari adventures' },
];

const TESTIMONIALS = [
  { name: 'Amina Uwimana', title: 'Business Traveler', text: 'BookEase made my Kigali trip effortless. The hotel recommendations were spot-on and the booking process was incredibly smooth.', rating: 5, avatar: 'AU' },
  { name: 'David Kamugisha', title: 'Leisure Traveler', text: 'I found an amazing deal at Virunga Lodge through BookEase. The gorilla trekking experience was life-changing!', rating: 5, avatar: 'DK' },
  { name: 'Sarah Mukamana', title: 'Family Vacation', text: 'Booked a family room at Lake Kivu Serena Hotel. The whole experience from booking to check-out was perfect.', rating: 5, avatar: 'SM' },
];

const FACILITIES = [
  { icon: Wifi, name: 'Free Wi-Fi', desc: 'Stay connected everywhere' },
  { icon: Waves, name: 'Swimming Pool', desc: 'Relax and unwind' },
  { icon: UtensilsCrossed, name: 'Restaurants', desc: 'Exquisite dining' },
  { icon: Dumbbell, name: 'Fitness Center', desc: 'Stay active' },
  { icon: ParkingCircle, name: 'Free Parking', desc: 'Secure parking' },
  { icon: Wind, name: 'Air Conditioning', desc: 'Comfort guaranteed' },
];

const formatPrice = (p) =>
  new Intl.NumberFormat('en-RW', { style: 'currency', currency: 'RWF', maximumFractionDigits: 0 }).format(p);

const HomePage = () => {
  const navigate = useNavigate();
  const { searchParams, updateSearch } = useSearch();
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    hotelService.getHotels({ limit: 6, sortBy: 'rating' })
      .then(({ data }) => setFeatured(data.data.hotels))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchParams.destination) params.set('city', searchParams.destination);
    if (searchParams.checkIn) params.set('checkIn', searchParams.checkIn);
    if (searchParams.checkOut) params.set('checkOut', searchParams.checkOut);
    if (searchParams.guests) params.set('guests', searchParams.guests);
    navigate(`/hotels?${params.toString()}`);
  };

  return (
    <div>
      {/* ─── Hero Section ───────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1455587734955-081b22074882?w=1920&q=85"
            alt="Luxury hotel pool — illustrative"
            className="w-full h-full object-cover"
            onError={e => { e.target.src = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1920&q=85'; }}
          />
          <div className="hero-overlay absolute inset-0" />
        </div>

        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto animate-fade-in">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white px-4 py-2 rounded-full text-sm font-medium mb-6">
            <Star size={14} className="text-gold-400 fill-gold-400" />
            Rwanda's Premier Hotel Booking Platform
          </div>

          <h1 className="text-5xl md:text-7xl font-display font-bold text-white leading-tight mb-6">
            Discover Your
            <span className="block text-gold-400">Perfect Stay</span>
          </h1>

          <p className="text-xl text-white/80 mb-10 max-w-2xl mx-auto leading-relaxed">
            From the vibrant streets of Kigali to the majestic Virunga volcanoes — find and book Rwanda's finest hotels with ease.
          </p>

          {/* Search Form */}
          <form
            onSubmit={handleSearch}
            className="bg-white rounded-2xl p-4 md:p-6 shadow-2xl max-w-4xl mx-auto"
          >
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="relative">
                <label className="label text-left">Destination</label>
                <div className="relative">
                  <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="City or hotel name"
                    value={searchParams.destination}
                    onChange={(e) => updateSearch({ destination: e.target.value })}
                    className="input-field pl-9"
                  />
                </div>
              </div>

              <div>
                <label className="label">Check-in</label>
                <div className="relative">
                  <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  <input
                    type="date"
                    value={searchParams.checkIn}
                    onChange={(e) => updateSearch({ checkIn: e.target.value })}
                    min={new Date().toISOString().split('T')[0]}
                    className="input-field pl-9"
                  />
                </div>
              </div>

              <div>
                <label className="label">Check-out</label>
                <div className="relative">
                  <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  <input
                    type="date"
                    value={searchParams.checkOut}
                    onChange={(e) => updateSearch({ checkOut: e.target.value })}
                    min={searchParams.checkIn || new Date().toISOString().split('T')[0]}
                    className="input-field pl-9"
                  />
                </div>
              </div>

              <div>
                <label className="label">Guests</label>
                <div className="relative">
                  <Users size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  <select
                    value={searchParams.guests}
                    onChange={(e) => updateSearch({ guests: parseInt(e.target.value) })}
                    className="input-field pl-9"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                      <option key={n} value={n}>{n} Guest{n > 1 ? 's' : ''}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full md:w-auto mt-4 btn-primary px-10 py-3 text-base"
            >
              <Search size={18} /> Search Hotels
            </button>
          </form>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/40 rounded-full flex justify-center pt-2">
            <div className="w-1 h-2 bg-white/60 rounded-full" />
          </div>
        </div>
      </section>

      {/* ─── Stats Bar ──────────────────────────────────────────────────── */}
      <section className="bg-navy-900 py-10">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { label: 'Hotels', value: '8+' },
            { label: 'Cities', value: '5' },
            { label: 'Happy Guests', value: '2,400+' },
            { label: 'Room Types', value: '5' },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="text-3xl md:text-4xl font-display font-bold text-gold-400">{stat.value}</div>
              <div className="text-gray-400 text-sm mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Featured Hotels ────────────────────────────────────────────── */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-gold-500 font-semibold text-sm uppercase tracking-widest">Top Picks</span>
            <h2 className="section-title mt-2">Featured Hotels</h2>
            <p className="section-subtitle mx-auto">Fictional demonstration properties across Rwanda; these listings are not actual operating hotels and their rates are illustrative.</p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="rounded-2xl overflow-hidden">
                  <div className="skeleton h-56" />
                  <div className="p-5 space-y-3">
                    <div className="skeleton h-5 rounded w-3/4" />
                    <div className="skeleton h-4 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
              {featured.map((hotel) => (
                <HotelCard key={hotel.id} hotel={hotel} />
              ))}
            </div>
          )}

          <div className="text-center mt-10">
            <button
              onClick={() => navigate('/hotels')}
              className="btn-secondary"
            >
              View All Hotels <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* ─── Popular Destinations ───────────────────────────────────────── */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-gold-500 font-semibold text-sm uppercase tracking-widest">Explore Rwanda</span>
            <h2 className="section-title mt-2">Popular Destinations</h2>
            <p className="section-subtitle mx-auto">From volcanic mountains to tranquil lakeshores — Rwanda has it all.</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {DESTINATIONS.map((dest) => (
              <button
                key={dest.city}
                onClick={() => navigate(`/hotels?city=${dest.city}`)}
                className="group relative rounded-2xl overflow-hidden h-48 md:h-64 cursor-pointer"
              >
                <img
                  src={dest.image}
                  alt={`${dest.city} — illustrative`}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  onError={e => { e.target.src = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=700&q=80'; }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-navy-950/20 to-transparent" />
                <div className="absolute bottom-4 left-4 text-left">
                  <div className="font-display font-bold text-white text-lg leading-tight">{dest.city}</div>
                  <div className="text-gray-300 text-xs mt-0.5">{dest.desc}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Amenities ──────────────────────────────────────────────────── */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-gold-500 font-semibold text-sm uppercase tracking-widest">World-Class</span>
            <h2 className="section-title mt-2">Premium Amenities</h2>
            <p className="section-subtitle mx-auto">Every hotel on BookEase is selected for its exceptional facilities and service.</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {FACILITIES.map(({ icon: Icon, name, desc }) => (
              <div key={name} className="text-center group">
                <div className="w-16 h-16 bg-navy-50 rounded-2xl flex items-center justify-center mx-auto mb-3 group-hover:bg-navy-900 transition-colors duration-300">
                  <Icon size={26} className="text-navy-700 group-hover:text-white transition-colors duration-300" />
                </div>
                <h4 className="font-semibold text-navy-900 text-sm">{name}</h4>
                <p className="text-gray-500 text-xs mt-1">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Special Offer ──────────────────────────────────────────────── */}
      <section className="py-20 px-4 bg-gradient-to-br from-navy-900 to-navy-700 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-gold-400 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-gold-400 rounded-full translate-y-1/2 -translate-x-1/2" />
        </div>
        <div className="max-w-7xl mx-auto relative">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="text-white">
              <span className="bg-gold-500 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-widest">Limited Offer</span>
              <h2 className="text-4xl md:text-5xl font-display font-bold mt-4 mb-4 leading-tight">
                Early Bird Deals on Rwanda's Finest Hotels
              </h2>
              <p className="text-blue-200 text-lg mb-8 leading-relaxed">
                Book your stay at least 7 days in advance and unlock exclusive rates at our premium partner hotels across Rwanda.
              </p>
              <ul className="space-y-3 mb-8">
                {['Up to 20% off on selected rooms', 'Free airport shuttle for 5+ night stays', 'Complimentary breakfast included', 'Free cancellation up to 48h before'].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-blue-100">
                    <div className="w-5 h-5 bg-gold-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-xs">✓</span>
                    </div>
                    {item}
                  </li>
                ))}
              </ul>
              <button onClick={() => navigate('/hotels')} className="bg-gold-500 hover:bg-gold-400 text-white font-semibold px-8 py-3 rounded-xl transition-all shadow-lg flex items-center gap-2">
                Explore Deals <ArrowRight size={16} />
              </button>
            </div>
            <div className="relative hidden md:block">
              <img
                src="https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=700&q=80"
                alt="Special offer hotel — illustrative"
                className="rounded-2xl shadow-2xl"
                onError={e => { e.target.src = 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=700&q=80'; }}
              />
              <div className="absolute -top-4 -right-4 bg-gold-500 text-white p-4 rounded-2xl shadow-xl text-center">
                <div className="text-3xl font-display font-bold">20%</div>
                <div className="text-sm font-semibold">OFF</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Testimonials ───────────────────────────────────────────────── */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-gold-500 font-semibold text-sm uppercase tracking-widest">Guest Reviews</span>
            <h2 className="section-title mt-2">What Our Guests Say</h2>
            <p className="section-subtitle mx-auto">Illustrative sample testimonials for this local development demo; they are not verified guest reviews.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="card p-6 border border-gray-100">
                <Quote size={28} className="text-gold-400 mb-4" />
                <p className="text-gray-600 leading-relaxed mb-5 text-sm">{t.text}</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-navy-900 rounded-full flex items-center justify-center text-white text-sm font-bold">
                    {t.avatar}
                  </div>
                  <div>
                    <div className="font-semibold text-navy-900 text-sm">{t.name}</div>
                    <div className="text-gray-500 text-xs">{t.title}</div>
                  </div>
                  <div className="ml-auto flex">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} size={12} className="text-gold-500 fill-gold-500" />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ────────────────────────────────────────────────────────── */}
      <section className="py-20 px-4 bg-white text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="section-title">Ready to Explore Rwanda?</h2>
          <p className="section-subtitle mx-auto mt-3 mb-8">Create your free account and start discovering amazing hotels across Rwanda's most beautiful destinations.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button onClick={() => navigate('/register')} className="btn-primary px-8 py-3 text-base">
              Get Started Free <ArrowRight size={18} />
            </button>
            <button onClick={() => navigate('/hotels')} className="btn-secondary px-8 py-3 text-base">
              Browse Hotels
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
