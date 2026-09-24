import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Home as HomeIcon } from 'lucide-react';

export const NotFound = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 py-16 bg-background">
      <span className="text-6xl font-bold tracking-widest text-dark/20 mb-4">404</span>
      <h1 className="text-2xl md:text-3xl font-semibold text-dark mb-2">Página Não Encontrada</h1>
      <p className="text-dark/60 text-sm max-w-md mb-8 leading-relaxed">
        O endereço que você tentou acessar não foi encontrado ou não está mais disponível em nosso catálogo.
      </p>

      <div className="flex flex-col sm:flex-row gap-4">
        <Link
          to="/"
          className="bg-dark text-background hover:bg-dark/90 px-6 py-3 text-xs font-semibold uppercase tracking-widest flex items-center justify-center gap-2 transition-colors"
        >
          <HomeIcon size={16} /> Voltar ao Início
        </Link>
        <Link
          to="/novidades"
          className="border border-dark text-dark hover:bg-dark hover:text-background px-6 py-3 text-xs font-semibold uppercase tracking-widest flex items-center justify-center gap-2 transition-colors"
        >
          <ShoppingBag size={16} /> Explorar Novidades
        </Link>
      </div>
    </div>
  );
};
