import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search, Filter, SlidersHorizontal, X, ChevronDown, MapPin } from 'lucide-react';
import { hotelService } from '../services';
import HotelCard from '../components/HotelCard';

const CATEGORIES = ['Standard Room', 'Deluxe Room', 'Executive Room', 'Family Room', 'Presidential Suite'];
const CITIES = ['Kigali', 'Musanze', 'Rubavu', 'Huye', 'Nyagatare'];
const RATINGS = [5, 4, 3, 2, 1];
const FACILITIES_LIST = ['Wi-Fi', 'Swimming Pool', 'Restaurant', 'Parking', 'Airport Shuttle', 'Gym', 'Air Conditioning', 'Spa'];

const HotelsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [hotels, setHotels] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    city: searchParams.get('city') || '',
    minRating: searchParams.get('minRating') || '',
    maxRating: searchParams.get('maxRating') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    facilities: searchParams.get('facilities') || '',
    sortBy: searchParams.get('sortBy') || 'rating',
    sortOrder: searchParams.get('sortOrder') || 'desc',
    page: parseInt(searchParams.get('page') || '1'),
  });

  const fetchHotels = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      Object.entries(filters).forEach(([k, v]) => { if (v) params[k] = v; });
      const { data } = await hotelService.getHotels({ ...params, limit: 9 });
      setHotels(data.data.hotels);
      setTotal(data.data.total);
      setTotalPages(data.data.totalPages);
    } catch (err) {
      console.error(err);
      setError('Unable to load hotels right now. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchHotels();
  }, [fetchHotels]);

  const updateFilter = (key, value) => {
    setFilters((f) => ({ ...f, [key]: value, page: 1 }));
  };

  const toggleFacility = (facility) => {
    const current = filters.facilities ? filters.facilities.split(',') : [];
    const updated = current.includes(facility)
      ? current.filter((f) => f !== facility)
      : [...current, facility];
    updateFilter('facilities', updated.join(','));
  };

  const clearFilters = () => {
    setFilters({ search: '', city: '', minRating: '', maxRating: '', minPrice: '', maxPrice: '', facilities: '', sortBy: 'rating', sortOrder: 'desc', page: 1 });
  };

  const selectedFacilities = filters.facilities ? filters.facilities.split(',') : [];
  const hasFilters = filters.city || filters.minRating || filters.minPrice || filters.maxPrice || filters.facilities;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="page-header pt-24">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-4xl font-display font-bold text-white mb-2">Discover Hotels</h1>
          <p className="text-blue-200">Browse fictional demonstration properties across Rwanda; room prices are illustrative, not verified market rates.</p>

          {/* Search bar */}
          <div className="mt-6 flex gap-3 max-w-2xl">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search hotels or cities..."
                value={filters.search}
                onChange={(e) => updateFilter('search', e.target.value)}
                className="input-field pl-9"
              />
            </div>
            <button
              onClick={() => setFiltersOpen(!filtersOpen)}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl font-medium text-sm transition-all ${
                filtersOpen || hasFilters ? 'bg-gold-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              <SlidersHorizontal size={16} />
              Filters {hasFilters && <span className="bg-white/20 text-white text-xs px-1.5 py-0.5 rounded-full">{[filters.city, filters.minRating, filters.minPrice, filters.facilities].filter(Boolean).length}</span>}
            </button>
          </div>
        </div>
      </div>

      {/* Filter Panel */}
      {filtersOpen && (
        <div className="bg-white border-b border-gray-200 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 py-5">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {/* City */}
              <div>
                <label className="label">City / Destination</label>
                <select value={filters.city} onChange={(e) => updateFilter('city', e.target.value)} className="input-field">
                  <option value="">All cities</option>
                  {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              {/* Star Rating */}
              <div>
                <label className="label">Minimum Star Rating</label>
                <select value={filters.minRating} onChange={(e) => updateFilter('minRating', e.target.value)} className="input-field">
                  <option value="">Any rating</option>
                  {RATINGS.map((r) => <option key={r} value={r}>{r} Star{r > 1 ? 's' : ''} & above</option>)}
                </select>
              </div>

              {/* Price Range */}
              <div>
                <label className="label">Price Range (RWF/night)</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={filters.minPrice}
                    onChange={(e) => updateFilter('minPrice', e.target.value)}
                    className="input-field"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={filters.maxPrice}
                    onChange={(e) => updateFilter('maxPrice', e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>

              {/* Sort */}
              <div>
                <label className="label">Sort By</label>
                <div className="flex gap-2">
                  <select value={filters.sortBy} onChange={(e) => updateFilter('sortBy', e.target.value)} className="input-field flex-1">
                    <option value="rating">Rating</option>
                    <option value="price">Price</option>
                    <option value="name">Name</option>
                  </select>
                  <select value={filters.sortOrder} onChange={(e) => updateFilter('sortOrder', e.target.value)} className="input-field w-28">
                    <option value="desc">High ↓</option>
                    <option value="asc">Low ↑</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Facilities */}
            <div className="mt-4">
              <label className="label">Facilities</label>
              <div className="flex flex-wrap gap-2">
                {FACILITIES_LIST.map((f) => (
                  <button
                    key={f}
                    onClick={() => toggleFacility(f)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                      selectedFacilities.includes(f)
                        ? 'bg-navy-900 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {hasFilters && (
              <button onClick={clearFilters} className="mt-4 flex items-center gap-1.5 text-sm text-red-600 hover:text-red-700 font-medium">
                <X size={14} /> Clear all filters
              </button>
            )}
          </div>
        </div>
      )}

      {/* Results */}
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <p className="text-gray-600 text-sm">
            {loading ? 'Searching...' : `${total} hotel${total !== 1 ? 's' : ''} found`}
          </p>
          {filters.city && (
            <div className="flex items-center gap-1 text-sm text-navy-700 font-medium">
              <MapPin size={14} /> {filters.city}
              <button onClick={() => updateFilter('city', '')} className="ml-1 text-gray-400 hover:text-gray-600">
                <X size={12} />
              </button>
            </div>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(9)].map((_, i) => (
              <div key={i} className="rounded-2xl overflow-hidden bg-white">
                <div className="skeleton h-56" />
                <div className="p-5 space-y-3">
                  <div className="skeleton h-5 rounded w-3/4" />
                  <div className="skeleton h-4 rounded w-1/2" />
                  <div className="skeleton h-4 rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-24">
            <h3 className="text-xl font-semibold text-navy-900 mb-2">Hotels are temporarily unavailable</h3>
            <p className="text-gray-500 mb-6">{error}</p>
            <button onClick={fetchHotels} className="btn-primary">Try again</button>
          </div>
        ) : hotels.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-6xl mb-4">🏨</div>
            <h3 className="text-xl font-semibold text-navy-900 mb-2">No hotels found</h3>
            <p className="text-gray-500 mb-6">Try adjusting your search criteria or clearing filters.</p>
            <button onClick={clearFilters} className="btn-primary">Clear filters</button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
              {hotels.map((hotel) => <HotelCard key={hotel.id} hotel={hotel} />)}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-10 flex justify-center gap-2">
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setFilters((f) => ({ ...f, page: i + 1 }))}
                    className={`w-9 h-9 rounded-lg font-medium text-sm transition-all ${
                      filters.page === i + 1
                        ? 'bg-navy-900 text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default HotelsPage;
