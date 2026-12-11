// Protege rutas. Se usa como ruta padre:
//   <Route element={<ProtectedRoute role="seller" />}> ...rutas hijas... </Route>
// - Sin sesión: lleva a /login y recuerda a dónde quería ir.
// - Con sesión pero rol incorrecto: muestra "acceso denegado".
// OJO: esto solo mejora la experiencia. La seguridad real está en el servidor.
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import EmptyState from '../ui/EmptyState.jsx';
import Spinner from '../ui/Spinner.jsx';
import { buttonClasses } from '../ui/Button.jsx';
import { useAuth } from '../../hooks/useAuth.js';

export default function ProtectedRoute({ role, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Mientras se comprueba el token guardado no se decide nada (evita un parpadeo a /login).
  if (loading) return <Spinner label="Comprobando sesión..." />;

  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;

  if (role && user.role !== role) {
    return (
      <EmptyState
        title="Acceso denegado"
        text="Tu perfil no tiene permiso para ver esta página."
        action={
          <Link to="/" className={buttonClasses('primary')}>
            Volver al inicio
          </Link>
        }
      />
    );
  }

  return children ?? <Outlet />;
}
