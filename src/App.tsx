import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { SelectionProvider } from './context/SelectionContext';
import { Navbar } from './components/Navbar';
import { SelectionDrawer } from './components/SelectionDrawer';
import { Footer } from './components/Footer';

// Pages
import { Home } from './pages/Home';
import { CategoryPage } from './pages/CategoryPage';
import { ProductPage } from './pages/ProductPage';
import { Checkout } from './pages/Checkout';

// Admin
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminOrders } from './pages/admin/AdminOrders';
import { AdminInventory } from './pages/admin/AdminInventory';
import { AdminLedger } from './pages/admin/AdminLedger';
import { AdminProducts } from './pages/admin/AdminProducts';
import { AdminSettings } from './pages/admin/AdminSettings';

function App() {
  return (
    <SelectionProvider>
      <Router>
        <Routes>
          {/* Admin Nested Routes */}
          <Route path="/admin" element={<AdminLayout />}>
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
                    <Route path="*" element={<Home />} />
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
