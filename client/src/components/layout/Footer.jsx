// Pie de página con una franja de lunares como volante decorativo.
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-12">
      <div className="bg-lunares h-4" aria-hidden="true" />
      <div className="bg-tinta px-4 py-8 text-crema">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-display text-xl font-bold">
              Sevilla <span className="text-oro">Flamenca</span>
            </p>
            <p className="text-sm text-crema/70">Trajes, mantones y complementos de inspiración sevillana.</p>
          </div>
          <nav aria-label="Pie de página" className="flex gap-4 text-sm font-bold">
            <Link to="/tienda" className="hover:text-oro">
              Tienda
            </Link>
            <Link to="/login" className="hover:text-oro">
              Mi cuenta
            </Link>
          </nav>
        </div>
        <p className="mx-auto mt-6 max-w-6xl text-xs text-crema/50">
          Proyecto académico: la tienda es una simulación, no se realiza ningún pago real.
        </p>
      </div>
    </footer>
  );
}
