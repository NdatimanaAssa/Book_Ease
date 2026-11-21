import { useState } from 'react';
import { X, ChevronLeft, ChevronRight, Image } from 'lucide-react';

const FALLBACK = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80';

const SafeImg = ({ src, alt, className, onClick }) => (
  <img
    src={src || FALLBACK}
    alt={alt}
    className={className}
    onError={(e) => { e.target.src = FALLBACK; }}
    onClick={onClick}
    loading="lazy"
  />
);

const ImageGallery = ({ images, hotelName }) => {
  const [lightbox, setLightbox] = useState(null);

  if (!images || images.length === 0) {
    return (
      <div className="h-80 bg-gray-100 rounded-2xl flex flex-col items-center justify-center gap-2">
        <Image size={40} className="text-gray-300" />
        <p className="text-gray-400 text-sm">No photos available</p>
      </div>
    );
  }

  const all = [...images].sort((a, b) => (b.isPrimary ? 1 : 0) - (a.isPrimary ? 1 : 0));
  const primary = all[0];
  const thumbs = all.slice(1, 5); // up to 4 thumbnails
  const remaining = all.length - 5; // how many are hidden

  const prev = () => setLightbox(l => (l > 0 ? l - 1 : all.length - 1));
  const next = () => setLightbox(l => (l < all.length - 1 ? l + 1 : 0));

  const handleKey = (e) => {
    if (e.key === 'ArrowLeft') prev();
    if (e.key === 'ArrowRight') next();
    if (e.key === 'Escape') setLightbox(null);
  };

  return (
    <>
      {/* Gallery grid */}
      <div className="grid grid-cols-4 grid-rows-2 gap-2 h-[420px] md:h-[480px] rounded-2xl overflow-hidden">
        {/* Primary — takes left half */}
        <div
          className="col-span-2 row-span-2 relative cursor-pointer overflow-hidden gallery-image group"
          onClick={() => setLightbox(0)}
        >
          <SafeImg src={primary.url} alt={primary.caption || hotelName} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 transition-colors duration-300" />
        </div>

        {/* Thumbnails — right 2 columns × 2 rows */}
        {[0, 1, 2, 3].map(i => {
          const img = thumbs[i];
          const isLast = i === 3 && remaining > 0;
          return (
            <div
              key={i}
              className="relative cursor-pointer overflow-hidden gallery-image group"
              onClick={() => img ? setLightbox(i + 1) : setLightbox(4)}
            >
              {img ? (
                <>
                  <SafeImg src={img.url} alt={img.caption || hotelName} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 transition-colors duration-300" />
                  {isLast && (
                    <div className="absolute inset-0 bg-black/55 flex flex-col items-center justify-center">
                      <span className="text-white font-bold text-xl">+{remaining + 1}</span>
                      <span className="text-white/80 text-xs mt-0.5">more photos</span>
                    </div>
                  )}
                </>
              ) : (
                <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                  <Image size={20} className="text-gray-300" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Photo count pill */}
      <div className="flex justify-end mt-2">
        <button
          onClick={() => setLightbox(0)}
          className="inline-flex items-center gap-1.5 text-xs text-navy-700 font-medium bg-white border border-gray-200 px-3 py-1.5 rounded-full hover:bg-gray-50 transition-colors shadow-sm"
        >
          <Image size={12} /> View all {all.length} photos
        </button>
      </div>

      {/* ── Lightbox ── */}
      {lightbox !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
          onClick={() => setLightbox(null)}
          onKeyDown={handleKey}
          tabIndex={-1}
        >
          {/* Close */}
          <button
            className="absolute top-4 right-4 z-10 text-white/80 hover:text-white transition-colors p-2 rounded-full hover:bg-white/10"
            onClick={() => setLightbox(null)}
          >
            <X size={28} />
          </button>

          {/* Prev */}
          <button
            className="absolute left-3 md:left-6 z-10 text-white/80 hover:text-white transition-colors p-2 rounded-full hover:bg-white/10"
            onClick={e => { e.stopPropagation(); prev(); }}
          >
            <ChevronLeft size={36} />
          </button>

          {/* Image */}
          <div
            className="max-w-5xl max-h-[90vh] px-16 flex flex-col items-center gap-3"
            onClick={e => e.stopPropagation()}
          >
            <img
              src={all[lightbox]?.url || FALLBACK}
              alt={all[lightbox]?.caption || hotelName}
              className="max-h-[78vh] max-w-full object-contain rounded-xl shadow-2xl"
              onError={e => { e.target.src = FALLBACK; }}
            />
            {all[lightbox]?.caption && (
              <p className="text-white/70 text-sm text-center">{all[lightbox].caption}</p>
            )}
            <p className="text-white/40 text-xs">{lightbox + 1} / {all.length}</p>

            {/* Dot indicators */}
            <div className="flex gap-1.5">
              {all.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setLightbox(i)}
                  className={`w-1.5 h-1.5 rounded-full transition-all ${i === lightbox ? 'bg-white scale-125' : 'bg-white/30 hover:bg-white/60'}`}
                />
              ))}
            </div>
          </div>

          {/* Next */}
          <button
            className="absolute right-3 md:right-6 z-10 text-white/80 hover:text-white transition-colors p-2 rounded-full hover:bg-white/10"
            onClick={e => { e.stopPropagation(); next(); }}
          >
            <ChevronRight size={36} />
          </button>
        </div>
      )}
    </>
  );
};

export default ImageGallery;
