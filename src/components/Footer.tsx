import React from 'react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer className="bg-dark text-background pt-16 md:pt-24 pb-8 mt-auto">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1 md:col-span-1 flex flex-col items-start">
            <img src="/logo nek.svg" alt="N & K Store" className="h-8 mb-6 object-contain" />
            <p className="text-background/70 text-sm leading-relaxed max-w-xs">
              Moda casual premium. Masculino e feminino com qualidade para o seu dia a dia.
            </p>
          </div>
          
          <div className="flex flex-col gap-4">
            <h3 className="text-sm font-semibold mb-2 text-background">COMPRE</h3>
            <Link to="/feminino" className="text-sm text-background/70 hover:text-background transition-colors">Feminino</Link>
            <Link to="/masculino" className="text-sm text-background/70 hover:text-background transition-colors">Masculino</Link>
            <Link to="/novidades" className="text-sm text-background/70 hover:text-background transition-colors">Novidades</Link>
            <Link to="/colecoes" className="text-sm text-background/70 hover:text-background transition-colors">Coleções</Link>
          </div>
          
          <div className="flex flex-col gap-4">
            <h3 className="text-sm font-semibold mb-2 text-background">ATENDIMENTO</h3>
            <a href="https://wa.me/5538900000000" target="_blank" rel="noreferrer" className="text-sm text-background/70 hover:text-background transition-colors">WhatsApp</a>
            <button className="text-sm text-background/70 hover:text-background transition-colors text-left">Minha Seleção</button>
            <Link to="/loja" className="text-sm text-background/70 hover:text-background transition-colors">Como chegar</Link>
          </div>

          <div className="flex flex-col gap-4">
            <h3 className="text-sm font-semibold mb-2 text-background">N & K</h3>
            <Link to="/loja" className="text-sm text-background/70 hover:text-background transition-colors">Nossa Loja</Link>
            <a href="https://www.instagram.com/nek_store" target="_blank" rel="noreferrer" className="text-sm text-background/70 hover:text-background transition-colors">Instagram</a>
            <Link to="/contato" className="text-sm text-background/70 hover:text-background transition-colors">Contato</Link>
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-background/10 text-xs text-background/50 gap-4">
          <p>Rio Pardo de Minas — MG</p>
          <a href="https://www.instagram.com/nek_store" target="_blank" rel="noreferrer" className="hover:text-background transition-colors">@nek_store</a>
        </div>
      </div>
    </footer>
  );
};
