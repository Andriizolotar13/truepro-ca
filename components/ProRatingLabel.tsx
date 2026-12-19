import { Star } from 'lucide-react';
import type { ProRating } from '@/lib/ratings';

export default function ProRatingLabel({ rating }: { rating?: ProRating }) {
  if (!rating) {
    return <p className="text-xs text-gray-400 font-medium mt-1">No reviews yet</p>;
  }
  return (
    <p className="flex items-center gap-1 text-xs text-amber-500 font-bold mt-1">
      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
      {rating.average.toFixed(1)} ({rating.count} {rating.count === 1 ? 'review' : 'reviews'})
    </p>
  );
}
