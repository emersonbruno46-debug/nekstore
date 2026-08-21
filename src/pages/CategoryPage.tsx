import React from 'react';
import { Link } from 'react-router-dom';
import { products } from '../data/products';

export const CategoryPage = ({ category }: { category: string }) => {
  const isGender = category === 'feminino' || category === 'masculino';
  const title = category === 'colecoes' ? 'Coleções' : category.charAt(0).toUpperCase() + category.slice(1);
  
  const filteredProducts = isGender 
    ? products.filter(p => p.gender === category)
    : category === 'novidades' 
      ? products.filter(p => p.newArrival)
      : products;

  return (
    <div className="flex flex-col w-full py-8 md:py-12 bg-background">
      <div className="container mx-auto px-4 md:px-6 mb-8 md:mb-12 text-center md:text-left">
         <h1 className="text-3xl md:text-4xl font-semibold mb-2">{title}</h1>
         <p className="text-dark/60 text-sm">{filteredProducts.length} produtos encontrados</p>
      </div>

      <div className="container mx-auto px-4 md:px-6 flex flex-col md:flex-row gap-8">
         {/* Filters Sidebar */}
         <aside className="w-full md:w-64 hidden md:block">
            <h3 className="font-semibold text-sm uppercase mb-6">Filtros</h3>
            <div className="space-y-6">
              <div>
                <h4 className="text-xs uppercase text-dark/60 font-medium mb-3">Tamanho</h4>
                <div className="flex gap-2 flex-wrap">
                   {['PP','P','M','G','GG'].map(size => (
                     <button key={size} className="w-10 h-10 border border-dark/20 text-xs hover:border-dark transition-colors">{size}</button>
                   ))}
                </div>
              </div>
              <div>
                <h4 className="text-xs uppercase text-dark/60 font-medium mb-3">Ordem</h4>
                <select className="w-full border border-dark/20 p-3 text-sm bg-transparent cursor-pointer">
                   <option>Relevância</option>
                   <option>Menor Preço</option>
                   <option>Maior Preço</option>
                   <option>Novidades</option>
                </select>
              </div>
            </div>
         </aside>

         {/* Product Grid */}
         <div className="flex-1">
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-10">
              {filteredProducts.map(product => (
                 <Link to={`/produto/${product.slug}`} key={product.id} className="group flex flex-col cursor-pointer">
                    <div className="relative aspect-[3/4] bg-surface mb-4 overflow-hidden">
                       <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    </div>
                    <h3 className="text-sm font-medium leading-tight mb-1">{product.name}</h3>
                    <p className="text-sm text-dark/70">R$ {product.price.toFixed(2).replace('.', ',')}</p>
                 </Link>
              ))}
              {filteredProducts.length === 0 && (
                 <div className="col-span-full py-16 text-center text-dark/60 text-sm">
                   Nenhum produto encontrado nesta categoria no momento.
                 </div>
              )}
            </div>
         </div>
      </div>
    </div>
  );
};
