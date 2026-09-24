import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { storeService } from '../services/storeService';
import { cn } from '../lib/utils';

export const CategoryPage = ({ category }: { category: string }) => {
  const [sizeFilter, setSizeFilter] = useState<string>('');
  const [sortOption, setSortOption] = useState<string>('relevancia');

  const allProducts = storeService.getProducts();

  const isGender = category === 'feminino' || category === 'masculino';
  const title = category === 'colecoes' ? 'Coleções' : category.charAt(0).toUpperCase() + category.slice(1);

  let filteredProducts = isGender
    ? allProducts.filter((p) => p.gender === category)
    : category === 'novidades'
    ? allProducts.filter((p) => p.new_arrival)
    : allProducts;

  // Filter by size if selected
  if (sizeFilter) {
    filteredProducts = filteredProducts.filter((p) => p.sizes.some((s) => s.size === sizeFilter && s.available));
  }

  // Sorting
  if (sortOption === 'menor-preco') {
    filteredProducts.sort((a, b) => (a.promotional_price || a.price) - (b.promotional_price || b.price));
  } else if (sortOption === 'maior-preco') {
    filteredProducts.sort((a, b) => (b.promotional_price || b.price) - (a.promotional_price || a.price));
  } else if (sortOption === 'novidades') {
    filteredProducts.sort((a, b) => (b.new_arrival ? 1 : 0) - (a.new_arrival ? 1 : 0));
  }

  return (
    <div className="flex flex-col w-full py-8 md:py-12 bg-background min-h-[70vh]">
      <div className="container mx-auto px-4 md:px-6 mb-8 md:mb-12 text-center md:text-left">
        <h1 className="text-3xl md:text-4xl font-semibold mb-2">{title}</h1>
        <p className="text-dark/60 text-sm">{filteredProducts.length} produtos encontrados</p>
      </div>

      <div className="container mx-auto px-4 md:px-6 flex flex-col md:flex-row gap-8">
        {/* Filters Sidebar */}
        <aside className="w-full md:w-64 hidden md:block">
          <h3 className="font-semibold text-sm uppercase mb-6 tracking-wider">Filtros</h3>
          <div className="space-y-6">
            <div>
              <div className="flex justify-between items-center mb-3">
                <h4 className="text-xs uppercase text-dark/60 font-medium">Tamanho</h4>
                {sizeFilter && (
                  <button
                    onClick={() => setSizeFilter('')}
                    className="text-[10px] text-dark/60 underline hover:text-dark"
                  >
                    Limpar
                  </button>
                )}
              </div>
              <div className="flex gap-2 flex-wrap">
                {['PP', 'P', 'M', 'G', 'GG', '36', '38', '40', '42'].map((size) => (
                  <button
                    key={size}
                    onClick={() => setSizeFilter(sizeFilter === size ? '' : size)}
                    className={cn(
                      'w-10 h-10 border text-xs font-semibold transition-colors',
                      sizeFilter === size ? 'border-dark bg-dark text-background' : 'border-dark/20 hover:border-dark'
                    )}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-xs uppercase text-dark/60 font-medium mb-3">Ordem de Exibição</h4>
              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
                className="w-full border border-dark/20 p-3 text-xs bg-transparent outline-none focus:border-dark cursor-pointer rounded"
              >
                <option value="relevancia">Relevância</option>
                <option value="menor-preco">Menor Preço</option>
                <option value="maior-preco">Maior Preço</option>
                <option value="novidades">Novidades Primeiro</option>
              </select>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1">
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-10">
            {filteredProducts.map((product) => {
              const currentPrice = product.promotional_price && product.promotional_price > 0 ? product.promotional_price : product.price;
              const hasPromo = product.promotional_price && product.promotional_price > 0 && product.promotional_price < product.price;

              return (
                <Link to={`/produto/${product.slug}`} key={product.id} className="group flex flex-col cursor-pointer">
                  <div className="relative aspect-[3/4] bg-surface mb-4 overflow-hidden">
                    <img
                      src={product.images[0] || '/logo nek.svg'}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    {hasPromo && (
                      <span className="absolute top-2 left-2 bg-emerald-700 text-white text-[10px] uppercase font-bold px-2 py-0.5 rounded">
                        Oferta
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-medium leading-tight mb-1">{product.name}</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-dark">
                      R$ {currentPrice.toFixed(2).replace('.', ',')}
                    </span>
                    {hasPromo && (
                      <span className="text-xs text-dark/40 line-through">
                        R$ {product.price.toFixed(2).replace('.', ',')}
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}

            {filteredProducts.length === 0 && (
              <div className="col-span-full py-16 text-center text-dark/60 text-sm bg-surface rounded border border-dark/5 p-8">
                Nenhum produto encontrado nesta categoria no momento.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
