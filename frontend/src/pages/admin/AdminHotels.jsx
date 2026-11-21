import { useState, useEffect, useCallback } from 'react';
import {
  Plus, Search, Edit2, Trash2, MapPin, Star, X,
  Loader, AlertCircle, CheckCircle, Hotel
} from 'lucide-react';
import { hotelService } from '../../services';

const CITIES = ['Kigali', 'Musanze', 'Rubavu', 'Huye', 'Nyagatare'];
const ALL_FACILITIES = ['Wi-Fi', 'Swimming Pool', 'Restaurant', 'Parking', 'Airport Shuttle', 'Gym', 'Air Conditioning', 'Spa', 'Bar', 'Conference Room'];

const formatPrice = (p) =>
  new Intl.NumberFormat('en-RW', { style: 'currency', currency: 'RWF', maximumFractionDigits: 0 }).format(p || 0);

const emptyForm = {
  name: '', description: '', address: '', city: '', country: 'Rwanda',
  starRating: 3, phone: '', email: '', website: '',
  facilityIds: [],
  images: [{ url: '', caption: '', isPrimary: true }],
};

const AdminHotels = () => {
  const [hotels, setHotels] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchHotels = useCallback(async () => {
    setLoading(true);
    try {
      const params = { limit: 10, page };
      if (search) params.search = search;
      const { data } = await hotelService.getHotels(params);
      setHotels(data.data.hotels);
      setTotal(data.data.total);
      setTotalPages(data.data.totalPages);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchHotels();
  }, [fetchHotels]);

  useEffect(() => {
    hotelService.getFacilities()
      .then(({ data }) => setFacilities(data.data.facilities))
      .catch(() => {});
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (hotel) => {
    setEditing(hotel);
    setForm({
      name: hotel.name,
      description: hotel.description,
      address: hotel.address,
      city: hotel.city,
      country: hotel.country,
      starRating: hotel.starRating,
      phone: hotel.phone || '',
      email: hotel.email || '',
      website: hotel.website || '',
      facilityIds: hotel.facilities?.map((f) => f.id) || [],
      images: hotel.images?.length > 0
        ? hotel.images.map((img) => ({ url: img.url, caption: img.caption || '', isPrimary: img.isPrimary }))
        : [{ url: '', caption: '', isPrimary: true }],
    });
    setFormError('');
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
    setForm(emptyForm);
    setFormError('');
  };

  const toggleFacility = (facilityId) => {
    setForm((f) => ({
      ...f,
      facilityIds: f.facilityIds.includes(facilityId)
        ? f.facilityIds.filter((id) => id !== facilityId)
        : [...f.facilityIds, facilityId],
    }));
  };

  const updateImage = (idx, field, value) => {
    setForm((f) => {
      const imgs = [...f.images];
      imgs[idx] = { ...imgs[idx], [field]: value };
      return { ...f, images: imgs };
    });
  };

  const addImage = () => {
    setForm((f) => ({ ...f, images: [...f.images, { url: '', caption: '', isPrimary: false }] }));
  };

  const removeImage = (idx) => {
    setForm((f) => ({ ...f, images: f.images.filter((_, i) => i !== idx) }));
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.description.trim() || !form.address.trim() || !form.city.trim()) {
      setFormError('Name, description, address, and city are required.');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      const payload = {
        ...form,
        starRating: parseInt(form.starRating),
        images: form.images.filter((img) => img.url.trim()),
      };
      if (editing) {
        await hotelService.updateHotel(editing.id, payload);
        showToast('Hotel updated successfully.');
      } else {
        await hotelService.createHotel(payload);
        showToast('Hotel created successfully.');
      }
      closeModal();
      fetchHotels();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save hotel.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (hotel) => {
    if (!confirm(`Delete "${hotel.name}"? This cannot be undone.`)) return;
    try {
      await hotelService.deleteHotel(hotel.id);
      showToast('Hotel deleted.');
      fetchHotels();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete hotel.', 'error');
    }
  };

  return (
    <div className="p-6 md:p-8">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-medium animate-slide-down ${
          toast.type === 'error' ? 'bg-red-600 text-white' : 'bg-green-600 text-white'
        }`}>
          {toast.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle size={16} />}
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-navy-900">Hotels</h1>
          <p className="text-gray-500 text-sm mt-1">{total} hotel{total !== 1 ? 's' : ''} in the system</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus size={16} /> Add Hotel
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6 max-w-md">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search hotels..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="input-field pl-9"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-card overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-3">
            {[...Array(5)].map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
          </div>
        ) : hotels.length === 0 ? (
          <div className="text-center py-16">
            <Hotel size={48} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No hotels found.</p>
            <button onClick={openCreate} className="btn-primary mt-4">Add your first hotel</button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['Hotel', 'City', 'Rating', 'Rooms', 'Min Price', 'Actions'].map((h) => (
                      <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {hotels.map((hotel) => {
                    const minPrice = hotel.rooms?.length > 0
                      ? Math.min(...hotel.rooms.map((r) => parseFloat(r.pricePerNight)))
                      : null;
                    return (
                      <tr key={hotel.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={hotel.images?.[0]?.url || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=100&q=60'}
                              alt={hotel.name}
                              className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                            />
                            <div>
                              <div className="font-semibold text-navy-900">{hotel.name}</div>
                              <div className="text-xs text-gray-500 truncate max-w-48">{hotel.address}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-1 text-gray-600">
                            <MapPin size={12} /> {hotel.city}
                          </div>
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-1">
                            {[...Array(hotel.starRating)].map((_, i) => (
                              <Star key={i} size={12} className="text-gold-500 fill-gold-500" />
                            ))}
                          </div>
                        </td>
                        <td className="px-5 py-3 text-gray-600">{hotel._count?.rooms ?? hotel.rooms?.length ?? 0}</td>
                        <td className="px-5 py-3 font-medium text-navy-900">
                          {minPrice ? formatPrice(minPrice) : '—'}
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => openEdit(hotel)}
                              className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Edit"
                            >
                              <Edit2 size={15} />
                            </button>
                            <button
                              onClick={() => handleDelete(hotel)}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete"
                            >
                              <Trash2 size={15} />
                            </button>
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
                    className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${
                      page === i + 1 ? 'bg-navy-900 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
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

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 flex items-start justify-center p-4 py-10">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl animate-slide-up">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="font-display font-bold text-xl text-navy-900">
                {editing ? 'Edit Hotel' : 'Add New Hotel'}
              </h2>
              <button onClick={closeModal} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
              {formError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-2 text-sm">
                  <AlertCircle size={15} /> {formError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="label">Hotel Name *</label>
                  <input type="text" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="input-field" placeholder="e.g. Kigali Marriott Hotel" />
                </div>
                <div>
                  <label className="label">City *</label>
                  <select value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} className="input-field">
                    <option value="">Select city</option>
                    {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Star Rating *</label>
                  <select value={form.starRating} onChange={(e) => setForm((f) => ({ ...f, starRating: parseInt(e.target.value) }))} className="input-field">
                    {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} Star{n > 1 ? 's' : ''}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="label">Address *</label>
                  <input type="text" value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} className="input-field" placeholder="Street address" />
                </div>
                <div className="col-span-2">
                  <label className="label">Description *</label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    className="input-field min-h-24 resize-none"
                    placeholder="Describe the hotel..."
                  />
                </div>
                <div>
                  <label className="label">Phone</label>
                  <input type="tel" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} className="input-field" placeholder="+250 788..." />
                </div>
                <div>
                  <label className="label">Email</label>
                  <input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} className="input-field" placeholder="hotel@example.com" />
                </div>
              </div>

              {/* Facilities */}
              <div>
                <label className="label">Facilities</label>
                <div className="flex flex-wrap gap-2">
                  {facilities.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => toggleFacility(f.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                        form.facilityIds.includes(f.id)
                          ? 'bg-navy-900 text-white border-navy-900'
                          : 'bg-white text-gray-700 border-gray-200 hover:border-navy-300'
                      }`}
                    >
                      {f.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Images */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="label mb-0">Images</label>
                  <button type="button" onClick={addImage} className="text-xs text-navy-700 font-medium hover:underline flex items-center gap-1">
                    <Plus size={12} /> Add Image
                  </button>
                </div>
                <div className="space-y-2">
                  {form.images.map((img, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="url"
                        value={img.url}
                        onChange={(e) => updateImage(idx, 'url', e.target.value)}
                        className="input-field flex-1 text-sm py-2"
                        placeholder="https://images.unsplash.com/..."
                      />
                      <input
                        type="text"
                        value={img.caption}
                        onChange={(e) => updateImage(idx, 'caption', e.target.value)}
                        className="input-field w-32 text-sm py-2"
                        placeholder="Caption"
                      />
                      <label className="flex items-center gap-1 text-xs text-gray-600 cursor-pointer whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={img.isPrimary}
                          onChange={(e) => {
                            setForm((f) => ({
                              ...f,
                              images: f.images.map((im, i) => ({ ...im, isPrimary: i === idx ? e.target.checked : false })),
                            }));
                          }}
                        />
                        Primary
                      </label>
                      {form.images.length > 1 && (
                        <button type="button" onClick={() => removeImage(idx)} className="text-red-500 hover:text-red-700">
                          <X size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3">
              <button onClick={closeModal} className="btn-outline">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="btn-primary min-w-28 justify-center">
                {saving ? <><Loader size={15} className="animate-spin" /> Saving...</> : (editing ? 'Update Hotel' : 'Create Hotel')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminHotels;
