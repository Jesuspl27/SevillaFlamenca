// Formulario de valoración: estrellas obligatorias y comentario opcional.
import { useState } from 'react';
import { fieldErrorsFromApi } from '../../utils/validators.js';
import Button from '../ui/Button.jsx';
import StarRating from '../ui/StarRating.jsx';
import Textarea from '../ui/Textarea.jsx';

export default function ReviewForm({ onSubmit }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');

    if (rating < 1) {
      setErrors({ rating: 'Elige entre 1 y 5 estrellas' });
      return;
    }
    if (comment.length > 1000) {
      setErrors({ comment: 'El comentario no puede superar los 1000 caracteres' });
      return;
    }
    setErrors({});

    setSubmitting(true);
    try {
      await onSubmit({ rating, comment: comment.trim() });
      setRating(0);
      setComment('');
    } catch (error) {
      setErrors(fieldErrorsFromApi(error));
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-lg border-2 border-oro/60 bg-white p-4">
      <h3 className="text-xl font-bold text-granate">Valora este producto</h3>
      {serverError && (
        <p role="alert" className="text-sm font-bold text-flamenco">
          {serverError}
        </p>
      )}
      <div>
        <StarRating value={rating} onChange={setRating} />
        {errors.rating && (
          <p role="alert" className="mt-1 text-sm font-bold text-flamenco">
            {errors.rating}
          </p>
        )}
      </div>
      <Textarea
        label="Comentario (opcional)"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        error={errors.comment}
        maxLength={1100}
      />
      <Button type="submit" loading={submitting}>
        Publicar valoración
      </Button>
    </form>
  );
}
