import React, { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  PackageCheck,
  History,
  Tag,
  Settings,
  Menu,
  X,
  Store,
  Sparkles
} from 'lucide-react';

export const AdminLayout = () => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { label: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { label: 'Pedidos', path: '/admin/pedidos', icon: ShoppingBag },
    { label: 'Estoque & Baixa Rápida', path: '/admin/estoque', icon: PackageCheck },
    { label: 'Histórico / Ledger', path: '/admin/historico', icon: History },
    { label: 'Produtos & Imagens', path: '/admin/produtos', icon: Tag },
    { label: 'Configurações', path: '/admin/configuracoes', icon: Settings }
  ];

  return (
    <div className="min-h-screen bg-surface flex flex-col md:flex-row">
      {/* Sidebar for Desktop */}
      <aside className="w-64 bg-dark text-background hidden md:flex flex-col justify-between flex-shrink-0 min-h-screen">
        <div>
          <div className="p-6 border-b border-background/10 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <Store size={22} className="text-amber-400" />
              <span className="font-semibold tracking-wider text-sm uppercase">NEK Admin</span>
            </Link>
          </div>

          <nav className="p-4 flex flex-col gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.path === '/admin'
                  ? location.pathname === '/admin'
                  : location.pathname.startsWith(item.path);

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded text-xs uppercase tracking-wider font-medium transition-colors ${
                    isActive ? 'bg-background/20 text-background' : 'text-background/70 hover:bg-background/10 hover:text-background'
                  }`}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-background/10 text-[11px] text-background/50 text-center">
          <Link to="/" className="hover:underline flex items-center justify-center gap-1">
            Ver Loja Virtual &rarr;
          </Link>
        </div>
      </aside>

      {/* Header for Mobile */}
      <div className="md:hidden bg-dark text-background p-4 flex items-center justify-between sticky top-0 z-40">
        <Link to="/" className="flex items-center gap-2">
          <Store size={20} className="text-amber-400" />
          <span className="font-semibold tracking-wider text-xs uppercase">NEK Store Admin</span>
        </Link>

        <button onClick={() => setMobileNavOpen(!mobileNavOpen)} className="p-2">
          {mobileNavOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileNavOpen && (
        <div className="md:hidden fixed inset-0 top-14 bg-dark z-50 p-6 flex flex-col gap-4 text-background">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileNavOpen(false)}
                className="flex items-center gap-3 p-3 text-sm font-medium border-b border-background/10"
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 p-6 lg:p-10 overflow-x-hidden">
        <Outlet />
      </main>
    </div>
  );
};
