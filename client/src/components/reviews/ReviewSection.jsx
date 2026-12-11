// Sección de reseñas del detalle de producto: lista, formulario (si el usuario puede valorar)
// o el motivo por el que no puede. `onChange` avisa a la página para refrescar la media de estrellas.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { useFetch } from '../../hooks/useFetch.js';
import * as reviewService from '../../services/review.service.js';
import ErrorMessage from '../ui/ErrorMessage.jsx';
import Spinner from '../ui/Spinner.jsx';
import StarRating from '../ui/StarRating.jsx';
import ReviewForm from './ReviewForm.jsx';
import ReviewList from './ReviewList.jsx';

const REASONS = {
  NO_COMPRADO: 'Solo quienes han comprado este producto pueden valorarlo.',
  YA_VALORADO: 'Ya has valorado este producto. ¡Gracias!',
};

export default function ReviewSection({ productId, onChange }) {
  const { user } = useAuth();
  const [actionError, setActionError] = useState('');

  const reviews = useFetch(() => reviewService.listByProduct(productId), [productId]);
  const eligibility = useFetch(
    () => (user ? reviewService.eligibility(productId) : Promise.resolve({ canReview: false, reason: 'SIN_SESION' })),
    [productId, user?.id],
  );

  const refresh = () => {
    reviews.reload();
    eligibility.reload();
    onChange?.();
  };

  const handleCreate = async (data) => {
    await reviewService.create(productId, data); // si falla, ReviewForm muestra el error
    refresh();
  };

  const handleDelete = async (reviewId) => {
    if (!window.confirm('¿Seguro que quieres borrar tu valoración?')) return;
    setActionError('');
    try {
      await reviewService.remove(reviewId);
      refresh();
    } catch (error) {
      setActionError(error.message);
    }
  };

  return (
    <section aria-labelledby="titulo-resenas" className="mt-12">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h2 id="titulo-resenas" className="text-2xl font-bold text-granate">
          Valoraciones
        </h2>
        {reviews.data && reviews.data.reviewCount > 0 && (
          <StarRating value={reviews.data.avgRating} count={reviews.data.reviewCount} />
        )}
      </div>

      {reviews.loading && !reviews.data && <Spinner label="Cargando valoraciones..." />}
      {reviews.error && <ErrorMessage message={reviews.error.message} onRetry={reviews.reload} />}
      {actionError && (
        <p role="alert" className="mb-3 font-bold text-flamenco">
          {actionError}
        </p>
      )}
      {reviews.data && <ReviewList reviews={reviews.data.reviews} currentUserId={user?.id} onDelete={handleDelete} />}

      <div className="mt-6">
        {eligibility.data?.canReview && <ReviewForm onSubmit={handleCreate} />}
        {eligibility.data?.reason === 'SIN_SESION' && (
          <p className="text-tinta/70">
            <Link to="/login" className="font-bold text-flamenco underline">
              Inicia sesión
            </Link>{' '}
            para valorar los productos que hayas comprado.
          </p>
        )}
        {REASONS[eligibility.data?.reason] && <p className="text-tinta/70">{REASONS[eligibility.data.reason]}</p>}
      </div>
    </section>
  );
}
