// Página 404 (requisito del enunciado).
import { Link } from 'react-router-dom';
import EmptyState from '../components/ui/EmptyState.jsx';
import { buttonClasses } from '../components/ui/Button.jsx';

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <EmptyState
        title="Página no encontrada"
        text="La página que buscas no existe o ha cambiado de sitio."
        action={
          <Link to="/tienda" className={buttonClasses('primary')}>
            Ir a la tienda
          </Link>
        }
      />
    </div>
  );
}
