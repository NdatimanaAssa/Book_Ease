import { useState, useEffect, useCallback } from 'react';
import {
  Plus, Search, Edit2, Trash2, BedDouble, X,
  Loader, AlertCircle, CheckCircle
} from 'lucide-react';
import { hotelService, roomService } from '../../services';

const CATEGORIES = ['Standard Room', 'Deluxe Room', 'Executive Room', 'Family Room', 'Presidential Suite'];
const BED_TYPES = ['Single', 'Double', 'Queen', 'King', 'Two Queens', 'Two Kings', 'Mixed', 'Twin'];

const formatPrice = (p) =>
  new Intl.NumberFormat('en-RW', { style: 'currency', currency: 'RWF', maximumFractionDigits: 0 }).format(p || 0);

const emptyForm = {
  roomNumber: '', category: 'Standard Room', description: '',
  pricePerNight: '', capacity: 2, bedType: 'Queen',
  floorNumber: '', size: '', isActive: true, hotelId: '',
  images: [{ url: '', caption: '', isPrimary: true }],
};

const AdminRooms = () => {
  const [rooms, setRooms] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [hotelFilter, setHotelFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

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

  // Load hotels list for dropdowns
  useEffect(() => {
    hotelService.getHotels({ limit: 100 })
      .then(({ data }) => setHotels(data.data.hotels))
      .catch(() => {});
  }, []);

  const fetchRooms = useCallback(async () => {
    setLoading(true);
    try {
      const params = { limit: 12, page };
      if (hotelFilter) params.hotelId = hotelFilter;
      if (categoryFilter) params.category = categoryFilter;
      const { data } = await roomService.getRooms(params);
      setRooms(data.data.rooms);
      setTotal(data.data.total);
      setTotalPages(data.data.totalPages);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [page, hotelFilter, categoryFilter]);

  useEffect(() => { fetchRooms(); }, [fetchRooms]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, hotelId: hotelFilter || '' });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (room) => {
    setEditing(room);
    setForm({
      roomNumber: room.roomNumber,
      category: room.category,
      description: room.description || '',
      pricePerNight: room.pricePerNight?.toString() || '',
      capacity: room.capacity,
      bedType: room.bedType || 'Queen',
      floorNumber: room.floorNumber?.toString() || '',
      size: room.size?.toString() || '',
      isActive: room.isActive,
      hotelId: room.hotelId,
      images: room.images?.length > 0
        ? room.images.map((img) => ({ url: img.url, caption: img.caption || '', isPrimary: img.isPrimary }))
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
    if (!form.roomNumber.trim() || !form.hotelId || !form.pricePerNight || !form.capacity) {
      setFormError('Room number, hotel, price, and capacity are required.');
      return;
    }
    if (isNaN(parseFloat(form.pricePerNight)) || parseFloat(form.pricePerNight) <= 0) {
      setFormError('Price must be a positive number.');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      const payload = {
        ...form,
        pricePerNight: parseFloat(form.pricePerNight),
        capacity: parseInt(form.capacity),
        floorNumber: form.floorNumber ? parseInt(form.floorNumber) : undefined,
        size: form.size ? parseFloat(form.size) : undefined,
        images: form.images.filter((img) => img.url.trim()),
      };
      if (editing) {
        await roomService.updateRoom(editing.id, payload);
        showToast('Room updated successfully.');
      } else {
        await roomService.createRoom(payload);
        showToast('Room created successfully.');
      }
      closeModal();
      fetchRooms();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save room.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (room) => {
    if (!confirm(`Delete room ${room.roomNumber} from ${room.hotel?.name}?`)) return;
    try {
      await roomService.deleteRoom(room.id);
      showToast('Room deleted.');
      fetchRooms();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete room.', 'error');
    }
  };

  const categoryColors = {
    'Standard Room': 'bg-blue-100 text-blue-800',
    'Deluxe Room': 'bg-purple-100 text-purple-800',
    'Executive Room': 'bg-amber-100 text-amber-800',
    'Family Room': 'bg-green-100 text-green-800',
    'Presidential Suite': 'bg-rose-100 text-rose-800',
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

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-navy-900">Rooms</h1>
          <p className="text-gray-500 text-sm mt-1">{total} room{total !== 1 ? 's' : ''} in the system</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus size={16} /> Add Room
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <select
          value={hotelFilter}
          onChange={(e) => { setHotelFilter(e.target.value); setPage(1); }}
          className="input-field w-auto min-w-48"
        >
          <option value="">All Hotels</option>
          {hotels.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
          className="input-field w-auto"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-2xl shadow-card overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-3">
            {[...Array(5)].map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
          </div>
        ) : rooms.length === 0 ? (
          <div className="text-center py-16">
            <BedDouble size={48} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No rooms found.</p>
            <button onClick={openCreate} className="btn-primary mt-4">Add your first room</button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['Room', 'Hotel', 'Category', 'Capacity', 'Price/Night', 'Status', 'Actions'].map((h) => (
                      <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {rooms.map((room) => (
                    <tr key={room.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={room.images?.[0]?.url || 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=100&q=60'}
                            alt={room.category}
                            className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                          />
                          <div>
                            <div className="font-semibold text-navy-900">Room {room.roomNumber}</div>
                            {room.bedType && <div className="text-xs text-gray-500">{room.bedType}</div>}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-gray-600 max-w-32">
                        <div className="truncate">{room.hotel?.name}</div>
                        <div className="text-xs text-gray-400">{room.hotel?.city}</div>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${categoryColors[room.category] || 'bg-gray-100 text-gray-700'}`}>
                          {room.category}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-gray-600">{room.capacity} guest{room.capacity > 1 ? 's' : ''}</td>
                      <td className="px-5 py-3 font-semibold text-navy-900">{formatPrice(room.pricePerNight)}</td>
                      <td className="px-5 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${room.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                          {room.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEdit(room)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <Edit2 size={15} />
                          </button>
                          <button
                            onClick={() => handleDelete(room)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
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

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 flex items-start justify-center p-4 py-10">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl animate-slide-up">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="font-display font-bold text-xl text-navy-900">
                {editing ? 'Edit Room' : 'Add New Room'}
              </h2>
              <button onClick={closeModal} className="p-1.5 hover:bg-gray-100 rounded-lg">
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
                <div>
                  <label className="label">Hotel *</label>
                  <select value={form.hotelId} onChange={(e) => setForm((f) => ({ ...f, hotelId: e.target.value }))} className="input-field">
                    <option value="">Select hotel</option>
                    {hotels.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Room Number *</label>
                  <input type="text" value={form.roomNumber} onChange={(e) => setForm((f) => ({ ...f, roomNumber: e.target.value }))} className="input-field" placeholder="e.g. 101" />
                </div>
                <div>
                  <label className="label">Category *</label>
                  <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} className="input-field">
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Price per Night (RWF) *</label>
                  <input type="number" value={form.pricePerNight} onChange={(e) => setForm((f) => ({ ...f, pricePerNight: e.target.value }))} className="input-field" placeholder="e.g. 85000" min="0" />
                </div>
                <div>
                  <label className="label">Max Capacity *</label>
                  <input type="number" value={form.capacity} onChange={(e) => setForm((f) => ({ ...f, capacity: parseInt(e.target.value) }))} className="input-field" min="1" max="20" />
                </div>
                <div>
                  <label className="label">Bed Type</label>
                  <select value={form.bedType} onChange={(e) => setForm((f) => ({ ...f, bedType: e.target.value }))} className="input-field">
                    {BED_TYPES.map((b) => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Floor Number</label>
                  <input type="number" value={form.floorNumber} onChange={(e) => setForm((f) => ({ ...f, floorNumber: e.target.value }))} className="input-field" min="1" />
                </div>
                <div>
                  <label className="label">Size (m²)</label>
                  <input type="number" value={form.size} onChange={(e) => setForm((f) => ({ ...f, size: e.target.value }))} className="input-field" min="1" />
                </div>
                <div className="col-span-2">
                  <label className="label">Description</label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    className="input-field min-h-20 resize-none"
                    placeholder="Room description..."
                  />
                </div>
                <div className="col-span-2 flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={form.isActive}
                    onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
                    className="rounded"
                  />
                  <label htmlFor="isActive" className="text-sm font-medium text-gray-700 cursor-pointer">Room is active and bookable</label>
                </div>
              </div>

              {/* Images */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="label mb-0">Room Images</label>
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
                {saving ? <><Loader size={15} className="animate-spin" /> Saving...</> : (editing ? 'Update Room' : 'Create Room')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminRooms;
