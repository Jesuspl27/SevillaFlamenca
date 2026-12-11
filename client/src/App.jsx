// Definición de todas las rutas de la aplicación (ver docs/ESTRUCTURA.md, sección 6).
import { Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';
import ProtectedRoute from './components/routing/ProtectedRoute.jsx';
import CartPage from './pages/CartPage.jsx';
import CatalogPage from './pages/CatalogPage.jsx';
import CheckoutPage from './pages/CheckoutPage.jsx';
import FavoritesPage from './pages/FavoritesPage.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import MyOrdersPage from './pages/MyOrdersPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import OrderConfirmationPage from './pages/OrderConfirmationPage.jsx';
import OrderDetailPage from './pages/OrderDetailPage.jsx';
import ProductDetailPage from './pages/ProductDetailPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import SellerOrdersPage from './pages/seller/SellerOrdersPage.jsx';
import SellerProductFormPage from './pages/seller/SellerProductFormPage.jsx';
import SellerProductsPage from './pages/seller/SellerProductsPage.jsx';
import { ROLES } from './utils/constants.js';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Públicas */}
        <Route index element={<HomePage />} />
        <Route path="tienda" element={<CatalogPage />} />
        <Route path="producto/:id" element={<ProductDetailPage />} />
        <Route path="carrito" element={<CartPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="registro" element={<RegisterPage />} />

        {/* Cualquier usuario con sesión */}
        <Route element={<ProtectedRoute />}>
          <Route path="perfil" element={<ProfilePage />} />
        </Route>

        {/* Solo compradores */}
        <Route element={<ProtectedRoute role={ROLES.BUYER} />}>
          <Route path="favoritos" element={<FavoritesPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="pedido/confirmado/:id" element={<OrderConfirmationPage />} />
          <Route path="mis-pedidos" element={<MyOrdersPage />} />
          <Route path="mis-pedidos/:id" element={<OrderDetailPage />} />
        </Route>

        {/* Solo vendedor */}
        <Route element={<ProtectedRoute role={ROLES.SELLER} />}>
          <Route path="vendedor/productos" element={<SellerProductsPage />} />
          <Route path="vendedor/productos/nuevo" element={<SellerProductFormPage />} />
          <Route path="vendedor/productos/:id/editar" element={<SellerProductFormPage />} />
          <Route path="vendedor/pedidos" element={<SellerOrdersPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
