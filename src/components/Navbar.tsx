import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Menu, X, Search } from 'lucide-react';
import { useSelection } from '../context/SelectionContext';
import { storeService, type StoreProductUI } from '../services/storeService';
import { cn } from '../lib/utils';

export const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<StoreProductUI[]>([]);

  const { setDrawerOpen, items } = useSelection();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const q = searchQuery.toLowerCase().trim();
    const allProds = storeService.getProducts();
    const matches = allProds.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.gender.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
    setSearchResults(matches.slice(0, 5));
  }, [searchQuery]);

  const handleEscapeKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      setSearchOpen(false);
      setMobileMenuOpen(false);
    }
  };

  useEffect(() => {
    window.addEventListener('keydown', handleEscapeKey);
    return () => window.removeEventListener('keydown', handleEscapeKey);
  }, []);

  const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);

  const handleSelectProduct = (slug: string) => {
    setSearchOpen(false);
    setSearchQuery('');
    navigate(`/produto/${slug}`);
  };

  return (
    <>
      <div className="bg-background text-dark border-b border-dark/10 text-[11px] md:text-xs text-center py-2 px-4 uppercase tracking-wider font-medium">
        Reserva pelo WhatsApp • Retirada na Loja Física em Rio Pardo de Minas/MG
      </div>

      <header
        className={cn(
          'sticky top-0 w-full z-40 transition-all duration-300 bg-dark text-background border-b',
          scrolled ? 'border-background/10 py-3 shadow-md' : 'border-transparent py-5'
        )}
      >
        <div className="container mx-auto px-4 md:px-6 flex items-center justify-between">
          <div className="flex items-center gap-4 lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menu principal"
              className="p-2 -ml-2 hover:bg-background/10 rounded-full transition-colors"
            >
              <Menu size={24} />
            </button>
          </div>

          <div className="hidden lg:flex items-center gap-6 text-sm font-medium tracking-wide">
            <Link to="/feminino" className="hover:text-background/70 transition-colors">
              FEMININO
            </Link>
            <Link to="/masculino" className="hover:text-background/70 transition-colors">
              MASCULINO
            </Link>
            <Link to="/novidades" className="hover:text-background/70 transition-colors">
              NOVIDADES
            </Link>
          </div>

          <Link to="/" className="absolute left-1/2 -translate-x-1/2 flex items-center justify-center">
            <img src="/logo nek.svg" alt="N & K Store" className="h-6 md:h-8 object-contain" />
          </Link>

          <div className="flex items-center gap-6 justify-end text-sm font-medium tracking-wide hidden lg:flex">
            <Link to="/colecoes" className="hover:text-background/70 transition-colors">
              COLEÇÕES
            </Link>
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              aria-label="Abrir busca do catálogo"
              className="hover:text-background/70 transition-colors p-1"
            >
              <Search size={20} />
            </button>
            <button
              onClick={() => setDrawerOpen(true)}
              aria-label={`Ver minha seleção (${itemCount} itens)`}
              className="relative hover:text-background/70 transition-colors flex items-center gap-2"
            >
              <span>CARRINHO</span>
              <ShoppingBag size={20} />
              {itemCount > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-background text-dark text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                  {itemCount}
                </span>
              )}
            </button>
          </div>

          <div className="flex items-center gap-2 md:gap-4 lg:hidden">
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              aria-label="Abrir busca do catálogo"
              className="hover:text-background/70 transition-colors p-2"
            >
              <Search size={20} />
            </button>
            <button
              onClick={() => setDrawerOpen(true)}
              aria-label={`Ver minha seleção (${itemCount} itens)`}
              className="relative hover:text-background/70 transition-colors p-2"
            >
              <ShoppingBag size={22} />
              {itemCount > 0 && (
                <span className="absolute top-0 right-0 bg-background text-dark text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Header Search Bar Overlay */}
        {searchOpen && (
          <div className="absolute top-full left-0 w-full bg-background text-dark border-b border-dark/10 shadow-xl py-4 px-4 md:px-6 z-50 animate-in slide-in-from-top-2 duration-200">
            <div className="container mx-auto max-w-3xl">
              <div className="relative flex items-center">
                <Search size={18} className="absolute left-3 text-dark/40" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por nome, categoria, masculino, feminino..."
                  className="w-full pl-10 pr-10 py-2.5 bg-surface border border-dark/20 rounded text-sm outline-none focus:border-dark"
                />
                <button
                  onClick={() => {
                    setSearchOpen(false);
                    setSearchQuery('');
                  }}
                  aria-label="Fechar busca"
                  className="absolute right-3 p-1 hover:bg-dark/5 rounded-full text-dark/60 hover:text-dark"
                >
                  <X size={18} />
                </button>
              </div>

              {searchResults.length > 0 && (
                <div className="mt-3 bg-background border border-dark/10 rounded shadow-lg overflow-hidden divide-y divide-dark/5">
                  {searchResults.map((prod) => (
                    <button
                      key={prod.id}
                      onClick={() => handleSelectProduct(prod.slug)}
                      className="w-full p-3 text-left hover:bg-surface flex items-center gap-3 transition-colors text-xs"
                    >
                      {prod.images[0] && (
                        <img src={prod.images[0]} alt="" className="w-9 h-11 object-cover rounded bg-surface" />
                      )}
                      <div className="flex-1">
                        <span className="font-semibold block text-dark text-sm">{prod.name}</span>
                        <span className="text-dark/60 uppercase">
                          {prod.gender} • {prod.category}
                        </span>
                      </div>
                      <span className="font-bold text-dark text-sm">
                        R$ {prod.price.toFixed(2).replace('.', ',')}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {searchQuery.trim() !== '' && searchResults.length === 0 && (
                <p className="mt-3 text-xs text-dark/60 text-center py-2">
                  Nenhum produto encontrado para "{searchQuery}".
                </p>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Mobile Menu Drawer */}
      <div
        className={cn(
          'fixed inset-0 z-50 bg-dark text-background transition-transform duration-300 ease-in-out lg:hidden',
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex justify-between items-center p-6 border-b border-background/10">
          <img src="/logo nek.svg" alt="N & K Store" className="h-6" />
          <button
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Fechar menu mobile"
            className="p-2 hover:bg-background/10 rounded-full"
          >
            <X size={20} />
          </button>
        </div>
        <nav className="p-6 flex flex-col gap-6 text-lg font-medium">
          <Link to="/feminino" onClick={() => setMobileMenuOpen(false)}>
            Feminino
          </Link>
          <Link to="/masculino" onClick={() => setMobileMenuOpen(false)}>
            Masculino
          </Link>
          <Link to="/novidades" onClick={() => setMobileMenuOpen(false)}>
            Novidades
          </Link>
          <Link to="/colecoes" onClick={() => setMobileMenuOpen(false)}>
            Coleções
          </Link>
          <Link to="/loja" onClick={() => setMobileMenuOpen(false)}>
            Nossa Loja
          </Link>
          <Link to="/contato" onClick={() => setMobileMenuOpen(false)}>
            Contato
          </Link>
        </nav>
      </div>
    </>
  );
};
