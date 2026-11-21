import { Star } from 'lucide-react';

const StarRating = ({ rating, size = 'sm', showCount = false, count = 0 }) => {
  const sizeMap = { sm: 14, md: 18, lg: 22 };
  const px = sizeMap[size] || 14;

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={px}
          className={star <= rating ? 'text-gold-500 fill-gold-500' : 'text-gray-300'}
        />
      ))}
      {showCount && <span className="text-sm text-gray-500 ml-1">({count})</span>}
    </div>
  );
};

export default StarRating;
