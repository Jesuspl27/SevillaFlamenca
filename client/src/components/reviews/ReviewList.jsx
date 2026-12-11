// Lista de reseñas de un producto. Cada usuario puede borrar solo la suya.
import { formatDate } from '../../utils/formatPrice.js';
import Button from '../ui/Button.jsx';
import StarRating from '../ui/StarRating.jsx';

export default function ReviewList({ reviews, currentUserId, onDelete }) {
  if (reviews.length === 0) {
    return <p className="text-tinta/70">Todavía no hay valoraciones de este producto.</p>;
  }

  return (
    <ul className="space-y-4">
      {reviews.map((review) => (
        <li key={review.id} className="rounded-lg border-2 border-oro/40 bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-bold text-tinta">{review.author.name}</p>
              <p className="text-xs text-tinta/60">{formatDate(review.createdAt)}</p>
            </div>
            <StarRating value={review.rating} />
          </div>
          {review.comment && <p className="mt-2 text-tinta/80">{review.comment}</p>}
          {review.author.id === currentUserId && (
            <Button variant="ghost" className="mt-2 !px-2 !py-1 text-xs" onClick={() => onDelete(review.id)}>
              Borrar mi valoración
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}
