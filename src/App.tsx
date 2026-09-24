import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { SelectionProvider } from './context/SelectionContext';
import { Navbar } from './components/Navbar';
import { SelectionDrawer } from './components/SelectionDrawer';
import { Footer } from './components/Footer';
import { Loader2 } from 'lucide-react';

// Public Storefront Pages
import { Home } from './pages/Home';
import { CategoryPage } from './pages/CategoryPage';
import { ProductPage } from './pages/ProductPage';
import { Checkout } from './pages/Checkout';
import { LojaPage } from './pages/LojaPage';
import { ContatoPage } from './pages/ContatoPage';
import { NotFound } from './pages/NotFound';

// Code-split / Lazy-loaded Admin Section
const AdminLayout = lazy(() =>
  import('./components/admin/AdminLayout').then((m) => ({ default: m.AdminLayout }))
);
const AdminDashboard = lazy(() =>
  import('./pages/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const AdminOrders = lazy(() =>
  import('./pages/admin/AdminOrders').then((m) => ({ default: m.AdminOrders }))
);
const AdminInventory = lazy(() =>
  import('./pages/admin/AdminInventory').then((m) => ({ default: m.AdminInventory }))
);
const AdminLedger = lazy(() =>
  import('./pages/admin/AdminLedger').then((m) => ({ default: m.AdminLedger }))
);
const AdminProducts = lazy(() =>
  import('./pages/admin/AdminProducts').then((m) => ({ default: m.AdminProducts }))
);
const AdminSettings = lazy(() =>
  import('./pages/admin/AdminSettings').then((m) => ({ default: m.AdminSettings }))
);

const AdminFallback = () => (
  <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3 text-dark/60 text-xs">
    <Loader2 size={32} className="animate-spin text-dark" />
    <span>Carregando painel administrativo...</span>
  </div>
);

function App() {
  return (
    <SelectionProvider>
      <Router>
        <Routes>
          {/* Admin Lazy Loaded Routes */}
          <Route
            path="/admin"
            element={
              <Suspense fallback={<AdminFallback />}>
                <AdminLayout />
              </Suspense>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="pedidos" element={<AdminOrders />} />
            <Route path="estoque" element={<AdminInventory />} />
            <Route path="historico" element={<AdminLedger />} />
            <Route path="produtos" element={<AdminProducts />} />
            <Route path="configuracoes" element={<AdminSettings />} />
          </Route>

          {/* Storefront Layout Routes */}
          <Route
            path="*"
            element={
              <div className="flex flex-col min-h-screen">
                <Navbar />
                <SelectionDrawer />
                <main className="flex-1 flex flex-col">
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/feminino" element={<CategoryPage category="feminino" />} />
                    <Route path="/masculino" element={<CategoryPage category="masculino" />} />
                    <Route path="/novidades" element={<CategoryPage category="novidades" />} />
                    <Route path="/colecoes" element={<CategoryPage category="colecoes" />} />
                    <Route path="/produto/:slug" element={<ProductPage />} />
                    <Route path="/checkout" element={<Checkout />} />
                    <Route path="/loja" element={<LojaPage />} />
                    <Route path="/contato" element={<ContatoPage />} />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </main>
                <Footer />
              </div>
            }
          />
        </Routes>
      </Router>
    </SelectionProvider>
  );
}

export default App;
