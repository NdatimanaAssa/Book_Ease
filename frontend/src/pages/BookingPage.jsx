import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import {
  Calendar, Users, ChevronRight, AlertCircle, Check,
  Loader, MapPin, Bed, Maximize2, ArrowRight, Hotel, CreditCard
} from 'lucide-react';
import { roomService, hotelService, bookingService } from '../services';
import { useAuth } from '../context/AuthContext';

// ── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (p) =>
  new Intl.NumberFormat('en-RW', { style: 'currency', currency: 'RWF', maximumFractionDigits: 0 }).format(p);

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-RW', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : '—';

const calcNights = (ci, co) => {
  if (!ci || !co) return 0;
  return Math.max(0, Math.ceil((new Date(co) - new Date(ci)) / 86400000));
};

// ── Category badge colours ───────────────────────────────────────────────────
const CAT = {
  'Standard Room':     'bg-blue-50 text-blue-700',
  'Deluxe Room':       'bg-purple-50 text-purple-700',
  'Executive Room':    'bg-amber-50 text-amber-700',
  'Family Room':       'bg-green-50 text-green-700',
  'Presidential Suite':'bg-rose-50 text-rose-700',
};

const CAT_FALLBACK = {
  'Standard Room':     'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600&q=75',
  'Deluxe Room':       'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=600&q=75',
  'Executive Room':    'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=600&q=75',
  'Family Room':       'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&q=75',
  'Presidential Suite':'https://images.unsplash.com/photo-1631049552057-403cdb8f0658?w=600&q=75',
};

const PAYMENT_METHODS = [
  { id: 'MTN_MOBILE_MONEY', label: 'MTN Mobile Money',       note: 'Dial *182# to complete',         emoji: '🟡' },
  { id: 'AIRTEL_MONEY',     label: 'Airtel Money',           note: 'Dial *185# to complete',         emoji: '🔴' },
  { id: 'CARD',             label: 'Credit / Debit Card',    note: 'Visa, Mastercard accepted',      emoji: '💳' },
  { id: 'SIMULATED',        label: 'Demo Payment (Test)',    note: 'No real money transferred',      emoji: '🧪' },
];

const STEPS = [
  { n: 1, label: 'Dates & Guests' },
  { n: 2, label: 'Choose Room' },
  { n: 3, label: 'Your Details' },
  { n: 4, label: 'Confirm & Pay' },
];

// ── Step indicator ────────────────────────────────────────────────────────────
const StepBar = ({ step }) => (
  <div className="flex items-center gap-1 mb-8 overflow-x-auto pb-1">
    {STEPS.map((s, i) => (
      <div key={s.n} className="flex items-center gap-1 flex-shrink-0">
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
          step > s.n  ? 'bg-green-600 text-white' :
          step === s.n ? 'bg-navy-900 text-white shadow-md' :
                         'bg-gray-100 text-gray-400'
        }`}>
          {step > s.n ? <Check size={12} /> : <span>{s.n}</span>}
          <span className="hidden sm:block">{s.label}</span>
        </div>
        {i < STEPS.length - 1 && <ChevronRight size={12} className="text-gray-300 flex-shrink-0" />}
      </div>
    ))}
  </div>
);

// ── Room selector card ────────────────────────────────────────────────────────
const RoomOption = ({ room, selected, onSelect, nights }) => {
  const img = room.images?.find(i => i.isPrimary)?.url || room.images?.[0]?.url || CAT_FALLBACK[room.category] || CAT_FALLBACK['Standard Room'];
  return (
    <div
      onClick={() => onSelect(room)}
      className={`flex flex-col sm:flex-row rounded-2xl border-2 overflow-hidden cursor-pointer transition-all duration-200 ${
        selected ? 'border-navy-900 shadow-lg' : 'border-gray-200 hover:border-navy-300 hover:shadow-md'
      }`}
    >
      {/* Image */}
      <div className="sm:w-48 h-40 sm:h-auto flex-shrink-0 overflow-hidden relative">
        <img
          src={img}
          alt={room.category}
          className="w-full h-full object-cover"
          onError={e => { e.target.src = CAT_FALLBACK[room.category] || CAT_FALLBACK['Standard Room']; }}
        />
        {selected && (
          <div className="absolute top-2 right-2 bg-navy-900 text-white rounded-full p-1">
            <Check size={14} />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 p-4 flex flex-col justify-between bg-white">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${CAT[room.category] || 'bg-gray-100 text-gray-700'}`}>
                {room.category}
              </span>
              <h4 className="font-semibold text-navy-900 mt-1.5">Room {room.roomNumber}</h4>
            </div>
            {room.size && (
              <span className="text-xs text-gray-400 flex items-center gap-0.5 whitespace-nowrap">
                <Maximize2 size={10} /> {room.size} m²
              </span>
            )}
          </div>
          {room.description && (
            <p className="text-xs text-gray-500 mt-1.5 line-clamp-2">{room.description}</p>
          )}
          <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-500">
            <span className="flex items-center gap-1"><Users size={11} /> Up to {room.capacity} guests</span>
            {room.bedType && <span className="flex items-center gap-1"><Bed size={11} /> {room.bedType}</span>}
          </div>
        </div>

        <div className="flex items-end justify-between mt-3 pt-3 border-t border-gray-100">
          <div>
            <span className="font-bold text-navy-900 text-lg">{fmt(room.pricePerNight)}</span>
            <span className="text-xs text-gray-500 ml-1">/ night</span>
            {nights > 0 && (
              <div className="text-xs text-gray-400">{fmt(parseFloat(room.pricePerNight) * nights)} for {nights} night{nights > 1 ? 's' : ''}</div>
            )}
          </div>
          <button
            onClick={e => { e.stopPropagation(); onSelect(room); }}
            className={`px-4 py-1.5 rounded-xl text-sm font-semibold transition-all ${
              selected
                ? 'bg-navy-900 text-white'
                : 'bg-gray-100 text-navy-900 hover:bg-navy-900 hover:text-white'
            }`}
          >
            {selected ? 'Selected ✓' : 'Select'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Main page ─────────────────────────────────────────────────────────────────
const BookingPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  // URL can carry a pre-selected roomId (from "Book Now" on a room card)
  // OR just a hotelId (from "Book Now" on a hotel card) OR nothing.
  const preRoomId  = searchParams.get('roomId')  || '';
  const preHotelId = searchParams.get('hotelId') || '';

  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Step 1 — dates & guests
  const [dates, setDates] = useState({
    checkIn:  searchParams.get('checkIn')  || '',
    checkOut: searchParams.get('checkOut') || '',
    guests:   parseInt(searchParams.get('guests') || '1'),
  });

  // Step 2 — available rooms to pick from
  const [availableRooms, setAvailableRooms] = useState([]);
  const [roomsLoading, setRoomsLoading] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);

  // Step 3 — guest details
  const [details, setDetails] = useState({
    guestName:       `${user?.firstName || ''} ${user?.lastName || ''}`.trim(),
    guestEmail:      user?.email  || '',
    guestPhone:      user?.phone  || '',
    specialRequests: '',
  });

  // Step 4 — payment
  const [paymentMethod, setPaymentMethod] = useState('SIMULATED');

  // If a specific roomId arrived, pre-load that room and skip to step 3
  useEffect(() => {
    if (!preRoomId) return;
    roomService.getRoomById(preRoomId).then(({ data }) => {
      const room = data.data.room;
      setSelectedRoom(room);
      // If dates already set, jump to step 3
      if (dates.checkIn && dates.checkOut) {
        setStep(3);
      } else {
        setStep(1);
      }
    }).catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preRoomId]);

  const nights = calcNights(dates.checkIn, dates.checkOut);
  const totalPrice = selectedRoom ? parseFloat(selectedRoom.pricePerNight) * nights : 0;

  // ── Load available rooms when moving to step 2 ───────────────────────────
  const loadRooms = async () => {
    setRoomsLoading(true);
    try {
      const params = {};
      if (preHotelId) params.hotelId = preHotelId;
      if (selectedRoom?.hotelId) params.hotelId = selectedRoom.hotelId;
      if (dates.checkIn)  params.checkIn     = dates.checkIn;
      if (dates.checkOut) params.checkOut    = dates.checkOut;
      if (dates.guests)   params.minCapacity = dates.guests;
      params.limit = 50;
      const { data } = await roomService.getRooms(params);
      setAvailableRooms(data.data.rooms);
    } catch {
      setAvailableRooms([]);
    } finally {
      setRoomsLoading(false);
    }
  };

  // ── Validation ───────────────────────────────────────────────────────────
  const validateStep1 = () => {
    if (!dates.checkIn || !dates.checkOut) return 'Please select check-in and check-out dates.';
    if (new Date(dates.checkIn) < new Date(new Date().toDateString())) return 'Check-in date cannot be in the past.';
    if (new Date(dates.checkIn) >= new Date(dates.checkOut)) return 'Check-out must be after check-in.';
    if (nights < 1) return 'Minimum 1 night stay required.';
    if (dates.guests < 1) return 'At least 1 guest required.';
    return null;
  };

  const validateStep2 = () => {
    if (!selectedRoom) return 'Please select a room to continue.';
    if (selectedRoom.capacity < dates.guests) return `The selected room holds up to ${selectedRoom.capacity} guest(s).`;
    return null;
  };

  const validateStep3 = () => {
    if (!details.guestName.trim()) return 'Guest name is required.';
    if (!details.guestEmail.trim() || !/^[^@]+@[^@]+\.[^@]+$/.test(details.guestEmail)) return 'A valid email address is required.';
    return null;
  };

  // ── Navigation ───────────────────────────────────────────────────────────
  const handleNext = async () => {
    setError('');
    if (step === 1) {
      const err = validateStep1();
      if (err) { setError(err); return; }
      // If a room was pre-selected, skip room-selection step
      if (selectedRoom) { setStep(3); return; }
      await loadRooms();
      setStep(2);
    } else if (step === 2) {
      const err = validateStep2();
      if (err) { setError(err); return; }
      setStep(3);
    } else if (step === 3) {
      const err = validateStep3();
      if (err) { setError(err); return; }
      setStep(4);
    }
  };

  const handleBack = () => {
    setError('');
    if (step === 3 && selectedRoom && preRoomId) {
      // Came from a direct "Book Now" on a room card — go back to hotel page
      navigate(-1);
      return;
    }
    setStep(s => s - 1);
  };

  // ── Submit ───────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!selectedRoom) { setError('No room selected.'); return; }
    setSubmitting(true);
    setError('');
    try {
      const { data } = await bookingService.createBooking({
        roomId:          selectedRoom.id,
        checkIn:         dates.checkIn,
        checkOut:        dates.checkOut,
        guests:          dates.guests,
        guestName:       details.guestName,
        guestEmail:      details.guestEmail,
        guestPhone:      details.guestPhone,
        specialRequests: details.specialRequests,
        paymentMethod,
      });
      navigate(`/booking-confirmation/${data.data.booking.id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Please try again.');
      setStep(1);
    } finally {
      setSubmitting(false);
    }
  };

  const hotel = selectedRoom?.hotel;
  const roomImg = selectedRoom?.images?.find(i => i.isPrimary)?.url
    || selectedRoom?.images?.[0]?.url
    || CAT_FALLBACK[selectedRoom?.category]
    || CAT_FALLBACK['Standard Room'];

  // ── Booking summary sidebar ───────────────────────────────────────────────
  const Summary = () => (
    <div className="bg-white rounded-2xl shadow-card p-5 sticky top-24">
      <h3 className="font-display font-semibold text-navy-900 mb-4">Booking Summary</h3>

      {selectedRoom ? (
        <>
          <img
            src={roomImg}
            alt={selectedRoom.category}
            className="w-full h-36 object-cover rounded-xl mb-4"
            onError={e => { e.target.src = CAT_FALLBACK[selectedRoom.category] || CAT_FALLBACK['Standard Room']; }}
          />
          <div className="space-y-1 text-sm">
            {hotel && (
              <>
                <div className="font-semibold text-navy-900">{hotel.name}</div>
                {hotel.isSample && (
                  <div className="text-xs font-medium text-amber-700">Fictional demonstration property</div>
                )}
                <div className="text-gray-500 flex items-center gap-1 text-xs"><MapPin size={11}/> {hotel.city}</div>
              </>
            )}
            <div className="mt-2">
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${CAT[selectedRoom.category] || 'bg-gray-100 text-gray-700'}`}>
                {selectedRoom.category}
              </span>
              <span className="text-xs text-gray-500 ml-2">Room {selectedRoom.roomNumber}</span>
            </div>
          </div>
        </>
      ) : (
        <div className="h-36 bg-gray-50 rounded-xl flex items-center justify-center mb-4">
          <div className="text-center text-gray-400">
            <Hotel size={28} className="mx-auto mb-1" />
            <p className="text-xs">No room selected yet</p>
          </div>
        </div>
      )}

      {(dates.checkIn || dates.checkOut) && (
        <div className="mt-4 pt-4 border-t border-gray-100 space-y-2 text-sm">
          {dates.checkIn && (
            <div className="flex justify-between text-gray-600">
              <span>Check-in</span>
              <span className="font-medium text-xs">{fmtDate(dates.checkIn)}</span>
            </div>
          )}
          {dates.checkOut && (
            <div className="flex justify-between text-gray-600">
              <span>Check-out</span>
              <span className="font-medium text-xs">{fmtDate(dates.checkOut)}</span>
            </div>
          )}
          {nights > 0 && (
            <div className="flex justify-between text-gray-600">
              <span>Nights</span>
              <span className="font-medium">{nights}</span>
            </div>
          )}
          <div className="flex justify-between text-gray-600">
            <span>Guests</span>
            <span className="font-medium">{dates.guests}</span>
          </div>
        </div>
      )}

      {selectedRoom && nights > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-100 space-y-1 text-sm">
          <div className="flex justify-between text-gray-500 text-xs">
            <span>{fmt(selectedRoom.pricePerNight)} × {nights} nights</span>
          </div>
          <div className="flex justify-between font-bold text-navy-900 text-lg pt-1">
            <span>Total</span>
            <span>{fmt(totalPrice)}</span>
          </div>
        </div>
      )}

      <p className="text-xs text-gray-400 mt-4 leading-relaxed">
        Illustrative demo prices in Rwandan Francs (RWF); no real payment is processed.
      </p>
    </div>
  );

  // ── Main render ───────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      <div className="pt-20" />
      <div className="max-w-6xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-display font-bold text-navy-900">Complete Your Booking</h1>
          <p className="text-gray-500 mt-1 text-sm">Fill in the details below to reserve your room.</p>
        </div>

        <StepBar step={step} />

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-2 mb-6 text-sm">
            <AlertCircle size={16} className="flex-shrink-0" /> {error}
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* ── Form panel ── */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-card p-6">

              {/* ═══════ STEP 1 — Dates & Guests ═══════ */}
              {step === 1 && (
                <div className="animate-fade-in">
                  <h2 className="text-xl font-display font-semibold text-navy-900 mb-5">Select Your Dates</h2>
                  <div className="grid sm:grid-cols-2 gap-4 mb-5">
                    <div>
                      <label className="label">Check-in Date *</label>
                      <div className="relative">
                        <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                        <input
                          type="date"
                          value={dates.checkIn}
                          min={new Date().toISOString().split('T')[0]}
                          onChange={e => setDates(d => ({ ...d, checkIn: e.target.value }))}
                          className="input-field pl-9"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="label">Check-out Date *</label>
                      <div className="relative">
                        <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                        <input
                          type="date"
                          value={dates.checkOut}
                          min={dates.checkIn || new Date().toISOString().split('T')[0]}
                          onChange={e => setDates(d => ({ ...d, checkOut: e.target.value }))}
                          className="input-field pl-9"
                        />
                      </div>
                    </div>
                  </div>

                  {nights > 0 && (
                    <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 mb-5 text-sm text-blue-700 flex items-center gap-2">
                      <Calendar size={14} />
                      <span><strong>{nights} night{nights > 1 ? 's' : ''}</strong> selected · {fmtDate(dates.checkIn)} → {fmtDate(dates.checkOut)}</span>
                    </div>
                  )}

                  <div>
                    <label className="label">Number of Guests *</label>
                    <div className="relative">
                      <Users size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                      <select
                        value={dates.guests}
                        onChange={e => setDates(d => ({ ...d, guests: parseInt(e.target.value) }))}
                        className="input-field pl-9"
                      >
                        {[1,2,3,4,5,6,7,8].map(n => (
                          <option key={n} value={n}>{n} Guest{n > 1 ? 's' : ''}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {selectedRoom && (
                    <div className="mt-4 p-4 bg-navy-50 rounded-xl border border-navy-100 flex items-center gap-3">
                      <img
                        src={roomImg}
                        alt={selectedRoom.category}
                        className="w-14 h-14 rounded-lg object-cover flex-shrink-0"
                        onError={e => { e.target.src = CAT_FALLBACK[selectedRoom.category]; }}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-xs text-gray-500">Pre-selected room</div>
                        <div className="font-semibold text-navy-900 text-sm truncate">{selectedRoom.category} · Room {selectedRoom.roomNumber}</div>
                        <div className="text-xs text-gray-500">{hotel?.name}</div>
                      </div>
                      <button onClick={() => setSelectedRoom(null)} className="text-xs text-gray-400 hover:text-red-500 transition-colors">Change</button>
                    </div>
                  )}
                </div>
              )}

              {/* ═══════ STEP 2 — Choose Room ═══════ */}
              {step === 2 && (
                <div className="animate-fade-in">
                  <div className="flex items-center justify-between mb-5">
                    <h2 className="text-xl font-display font-semibold text-navy-900">Choose a Room</h2>
                    <span className="text-xs text-gray-500">
                      {nights} night{nights > 1 ? 's' : ''} · {dates.guests} guest{dates.guests > 1 ? 's' : ''}
                    </span>
                  </div>

                  {roomsLoading ? (
                    <div className="space-y-4">
                      {[1,2,3].map(i => <div key={i} className="skeleton h-40 rounded-2xl" />)}
                    </div>
                  ) : availableRooms.length === 0 ? (
                    <div className="text-center py-14 bg-gray-50 rounded-2xl">
                      <div className="text-4xl mb-3">🏨</div>
                      <p className="font-semibold text-navy-900">No rooms available</p>
                      <p className="text-sm text-gray-500 mt-1 mb-4">Try different dates or fewer guests.</p>
                      <button onClick={() => setStep(1)} className="btn-outline text-sm">Change Dates</button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {availableRooms.map(room => (
                        <RoomOption
                          key={room.id}
                          room={room}
                          selected={selectedRoom?.id === room.id}
                          onSelect={setSelectedRoom}
                          nights={nights}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ═══════ STEP 3 — Guest Details ═══════ */}
              {step === 3 && (
                <div className="animate-fade-in">
                  <h2 className="text-xl font-display font-semibold text-navy-900 mb-5">Guest Information</h2>
                  <div className="space-y-4">
                    <div>
                      <label className="label">Full Name *</label>
                      <input
                        type="text"
                        value={details.guestName}
                        onChange={e => setDetails(d => ({ ...d, guestName: e.target.value }))}
                        className="input-field"
                        placeholder="As it appears on your ID"
                      />
                    </div>
                    <div>
                      <label className="label">Email Address *</label>
                      <input
                        type="email"
                        value={details.guestEmail}
                        onChange={e => setDetails(d => ({ ...d, guestEmail: e.target.value }))}
                        className="input-field"
                        placeholder="Confirmation will be sent here"
                      />
                    </div>
                    <div>
                      <label className="label">Phone Number</label>
                      <input
                        type="tel"
                        value={details.guestPhone}
                        onChange={e => setDetails(d => ({ ...d, guestPhone: e.target.value }))}
                        className="input-field"
                        placeholder="+250 788 000 000"
                      />
                    </div>
                    <div>
                      <label className="label">Special Requests</label>
                      <textarea
                        value={details.specialRequests}
                        onChange={e => setDetails(d => ({ ...d, specialRequests: e.target.value }))}
                        className="input-field min-h-24 resize-none"
                        placeholder="High floor, early check-in, dietary needs, cot for infant…"
                        maxLength={500}
                      />
                      <p className="text-xs text-gray-400 mt-1 text-right">{details.specialRequests.length}/500</p>
                    </div>
                  </div>
                </div>
              )}

              {/* ═══════ STEP 4 — Confirm & Pay ═══════ */}
              {step === 4 && (
                <div className="animate-fade-in">
                  <h2 className="text-xl font-display font-semibold text-navy-900 mb-2">Review & Confirm</h2>

                  {/* Full summary */}
                  <div className="bg-gray-50 rounded-2xl p-5 mb-6 space-y-4">
                    {/* Room photo + name */}
                    <div className="flex gap-4">
                      <img
                        src={roomImg}
                        alt={selectedRoom?.category}
                        className="w-20 h-20 rounded-xl object-cover flex-shrink-0"
                        onError={e => { e.target.src = CAT_FALLBACK[selectedRoom?.category] || CAT_FALLBACK['Standard Room']; }}
                      />
                      <div>
                        <div className="font-semibold text-navy-900">{hotel?.name}</div>
                        <div className="text-sm text-gray-500 flex items-center gap-1 mt-0.5"><MapPin size={12}/> {hotel?.city}</div>
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full mt-1.5 inline-block ${CAT[selectedRoom?.category] || 'bg-gray-100 text-gray-700'}`}>
                          {selectedRoom?.category}
                        </span>
                        <span className="text-xs text-gray-500 ml-2">Room {selectedRoom?.roomNumber}</span>
                      </div>
                    </div>

                    {/* Date grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {[
                        { label: 'Check-in',  value: fmtDate(dates.checkIn) },
                        { label: 'Check-out', value: fmtDate(dates.checkOut) },
                        { label: 'Nights',    value: `${nights}` },
                        { label: 'Guests',    value: `${dates.guests}` },
                      ].map(item => (
                        <div key={item.label} className="bg-white rounded-xl p-3 text-center">
                          <div className="text-xs text-gray-500">{item.label}</div>
                          <div className="font-semibold text-navy-900 text-sm mt-0.5">{item.value}</div>
                        </div>
                      ))}
                    </div>

                    {/* Guest */}
                    <div className="text-sm text-gray-600 space-y-0.5">
                      <div><span className="font-medium">Guest:</span> {details.guestName}</div>
                      <div><span className="font-medium">Email:</span> {details.guestEmail}</div>
                      {details.guestPhone && <div><span className="font-medium">Phone:</span> {details.guestPhone}</div>}
                    </div>

                    {/* Total */}
                    <div className="flex justify-between items-center pt-3 border-t border-gray-200">
                      <div className="text-sm text-gray-500">{fmt(selectedRoom?.pricePerNight)} × {nights} nights</div>
                      <div className="text-xl font-bold text-navy-900">{fmt(totalPrice)}</div>
                    </div>
                  </div>

                  {/* Payment method */}
                  <h3 className="font-semibold text-navy-900 mb-3">Payment Method</h3>
                  <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 mb-4 text-xs text-amber-800">
                    ⚠️ <strong>Demo mode:</strong> This is a simulated payment — no real money is transferred.
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {PAYMENT_METHODS.map(pm => (
                      <label
                        key={pm.id}
                        className={`flex items-start gap-3 p-3 border-2 rounded-xl cursor-pointer transition-all ${
                          paymentMethod === pm.id ? 'border-navy-900 bg-navy-50' : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="payment"
                          value={pm.id}
                          checked={paymentMethod === pm.id}
                          onChange={() => setPaymentMethod(pm.id)}
                          className="mt-0.5"
                        />
                        <div>
                          <div className="text-sm font-semibold text-navy-900">{pm.emoji} {pm.label}</div>
                          <div className="text-xs text-gray-500 mt-0.5">{pm.note}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* ── Nav buttons ── */}
              <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-100">
                {step > 1 ? (
                  <button onClick={handleBack} className="btn-outline">← Back</button>
                ) : (
                  <Link to="/hotels" className="btn-outline">← Browse Hotels</Link>
                )}

                {step < 4 ? (
                  <button onClick={handleNext} className="btn-primary">
                    {step === 1 && !selectedRoom ? 'Find Rooms' : 'Continue'} <ChevronRight size={16} />
                  </button>
                ) : (
                  <button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="btn-primary min-w-40 justify-center"
                  >
                    {submitting
                      ? <><Loader size={16} className="animate-spin" /> Processing…</>
                      : <><Check size={16} /> Confirm Booking</>
                    }
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* ── Sidebar ── */}
          <div>
            <Summary />
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingPage;
