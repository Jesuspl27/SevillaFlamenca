// Cabecera: logo, buscador, enlaces según el rol, carrito y sesión. Menú desplegable en móvil.
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { useCart } from '../../hooks/useCart.js';
import { ROLES } from '../../utils/constants.js';

const navClass = ({ isActive }) =>
  `rounded-md px-3 py-2 text-sm font-bold transition-colors ${isActive ? 'text-oro' : 'text-crema hover:text-oro'}`;

export default function Header() {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');

  const isSeller = user?.role === ROLES.SELLER;
  const isBuyer = user?.role === ROLES.BUYER;

  const closeMenu = () => setMenuOpen(false);

  const handleSearch = (event) => {
    event.preventDefault();
    const text = query.trim();
    navigate(text ? `/tienda?search=${encodeURIComponent(text)}` : '/tienda');
    closeMenu();
  };

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate('/');
  };

  return (
    <header className="relative bg-granate text-crema shadow-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link to="/" onClick={closeMenu} className="font-display text-2xl font-bold tracking-wide text-crema">
          Sevilla <span className="text-oro">Flamenca</span>
        </Link>

        <button
          type="button"
          className="rounded-md p-2 text-crema hover:bg-white/10 md:hidden"
          aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={menuOpen}
          aria-controls="menu-principal"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>

        <nav
          id="menu-principal"
          aria-label="Principal"
          className={`${menuOpen ? 'flex' : 'hidden'} absolute left-0 right-0 top-full z-40 flex-col gap-2 bg-granate px-4 pb-4 md:static md:flex md:flex-1 md:flex-row md:items-center md:justify-end md:gap-1 md:p-0`}
        >
          <form onSubmit={handleSearch} role="search" className="md:mr-2">
            <label htmlFor="buscador" className="sr-only">
              Buscar productos
            </label>
            <input
              id="buscador"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar..."
              className="w-full rounded-md border-0 bg-crema px-3 py-1.5 text-sm text-tinta placeholder:text-tinta/50 md:w-44"
            />
          </form>

          <NavLink to="/tienda" className={navClass} onClick={closeMenu}>
            Tienda
          </NavLink>
          {isBuyer && (
            <>
              <NavLink to="/favoritos" className={navClass} onClick={closeMenu}>
                Favoritos
              </NavLink>
              <NavLink to="/mis-pedidos" className={navClass} onClick={closeMenu}>
                Mis pedidos
              </NavLink>
            </>
          )}
          {isSeller && (
            <>
              <NavLink to="/vendedor/productos" className={navClass} onClick={closeMenu}>
                Mis productos
              </NavLink>
              <NavLink to="/vendedor/pedidos" className={navClass} onClick={closeMenu}>
                Pedidos
              </NavLink>
            </>
          )}

          {/* El vendedor no compra, así que no ve el carrito */}
          {!isSeller && (
            <NavLink to="/carrito" className={navClass} onClick={closeMenu} aria-label={`Carrito, ${totalItems} artículos`}>
              Carrito
              {totalItems > 0 && (
                <span className="ml-1 rounded-full bg-oro px-2 py-0.5 text-xs font-bold text-tinta">{totalItems}</span>
              )}
            </NavLink>
          )}

          {user ? (
            <div className="flex items-center gap-2 md:ml-2">
              <NavLink to="/perfil" className={navClass} onClick={closeMenu}>
                {user.name.split(' ')[0]}
              </NavLink>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-md border border-crema/60 px-3 py-1.5 text-sm font-bold hover:bg-crema hover:text-granate"
              >
                Salir
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 md:ml-2">
              <NavLink to="/login" className={navClass} onClick={closeMenu}>
                Entrar
              </NavLink>
              <Link
                to="/registro"
                onClick={closeMenu}
                className="rounded-md bg-oro px-3 py-1.5 text-sm font-bold text-tinta hover:bg-crema"
              >
                Registrarse
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
