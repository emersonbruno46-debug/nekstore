import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Menu, X, Search } from 'lucide-react';
import { useSelection } from '../context/SelectionContext';
import { cn } from '../lib/utils';

export const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { setDrawerOpen, items } = useSelection();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <>
      <div className="bg-background text-dark border-b border-dark/10 text-[11px] md:text-xs text-center py-2 px-4 uppercase tracking-wider font-medium">
        Frete grátis para todo o Brasil nas compras acima de R$ 399
      </div>

      <header className={cn(
        "sticky top-0 w-full z-40 transition-all duration-300 bg-dark text-background border-b",
        scrolled ? "border-background/10 py-3 shadow-md" : "border-transparent py-5"
      )}>
        <div className="container mx-auto px-4 md:px-6 flex items-center justify-between">
          <div className="flex items-center gap-4 lg:hidden">
            <button onClick={() => setMobileMenuOpen(true)} className="p-2 -ml-2">
              <Menu size={24} />
            </button>
          </div>

          <div className="hidden lg:flex items-center gap-6 text-sm font-medium tracking-wide">
            <Link to="/feminino" className="hover:text-background/70 transition-colors">FEMININO</Link>
            <Link to="/masculino" className="hover:text-background/70 transition-colors">MASCULINO</Link>
            <Link to="/novidades" className="hover:text-background/70 transition-colors">NOVIDADES</Link>
          </div>

          <Link to="/" className="absolute left-1/2 -translate-x-1/2 flex items-center justify-center">
             <img src="/logo nek.svg" alt="N & K Store" className="h-6 md:h-8 object-contain" />
          </Link>

          <div className="flex items-center gap-6 justify-end text-sm font-medium tracking-wide hidden lg:flex">
             <Link to="/colecoes" className="hover:text-background/70 transition-colors">COLEÇÕES</Link>
             <button className="hover:text-background/70 transition-colors">
               <Search size={20} />
             </button>
             <button onClick={() => setDrawerOpen(true)} className="relative hover:text-background/70 transition-colors flex items-center gap-2">
               <span>CARRINHO</span>
               <ShoppingBag size={20} />
               {itemCount > 0 && (
                 <span className="absolute -top-1.5 -right-2 bg-background text-dark text-[10px] w-4 h-4 flex items-center justify-center rounded-full">
                   {itemCount}
                 </span>
               )}
             </button>
          </div>

          <div className="flex items-center gap-2 md:gap-4 lg:hidden">
            <button className="hover:text-background/70 transition-colors p-2">
              <Search size={20} />
            </button>
            <button onClick={() => setDrawerOpen(true)} className="relative hover:text-background/70 transition-colors p-2">
               <ShoppingBag size={22} />
               {itemCount > 0 && (
                 <span className="absolute top-0 right-0 bg-background text-dark text-[10px] w-4 h-4 flex items-center justify-center rounded-full">
                   {itemCount}
                 </span>
               )}
             </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Drawer */}
      <div className={cn(
        "fixed inset-0 z-50 bg-dark text-background transition-transform duration-300 ease-in-out lg:hidden",
        mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      )}>
         <div className="flex justify-between items-center p-6 border-b border-background/10">
            <img src="/logo nek.svg" alt="N & K Store" className="h-6" />
            <button onClick={() => setMobileMenuOpen(false)} className="p-2 hover:bg-background/10 rounded-full">
               <X size={20} />
            </button>
         </div>
         <nav className="p-6 flex flex-col gap-6 text-lg font-medium">
            <Link to="/feminino" onClick={() => setMobileMenuOpen(false)}>Feminino</Link>
            <Link to="/masculino" onClick={() => setMobileMenuOpen(false)}>Masculino</Link>
            <Link to="/novidades" onClick={() => setMobileMenuOpen(false)}>Novidades</Link>
            <Link to="/colecoes" onClick={() => setMobileMenuOpen(false)}>Coleções</Link>
            <Link to="/loja" onClick={() => setMobileMenuOpen(false)}>A Loja</Link>
         </nav>
      </div>
    </>
  );
};
