import React, { useState } from 'react';
import { storeService, type StoreProductUI } from '../services/storeService';
import { ProductDetail } from './ProductDetail';

export const ProductGrid = () => {
  const [selectedProduct, setSelectedProduct] = useState<StoreProductUI | null>(null);
  const products = storeService.getProducts().filter((p) => p.new_arrival);

  return (
    <section id="novidades" className="py-24 bg-background">
      <div className="container mx-auto px-6">
        <div className="mb-16">
          <p className="text-xs uppercase tracking-widest text-dark/60 mb-4">Novidades</p>
          <h2 className="font-serif text-4xl md:text-5xl">Acabaram de chegar.</h2>
          <p className="text-dark/70 mt-4 max-w-xl">Uma seleção das peças mais recentes da N & K.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-12 md:gap-x-8">
          {products.map((product) => {
            const currentPrice =
              product.promotional_price && product.promotional_price > 0 ? product.promotional_price : product.price;

            return (
              <div key={product.id} className="group cursor-pointer" onClick={() => setSelectedProduct(product)}>
                <div className="relative aspect-[4/5] overflow-hidden bg-warmNeutral/20 mb-4">
                  <img
                    src={product.images[0] || '/logo nek.svg'}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-dark/0 group-hover:bg-dark/10 transition-colors duration-300" />
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-4 group-hover:translate-y-0 text-xs tracking-widest uppercase bg-background text-dark px-6 py-3">
                    Ver Peça
                  </div>
                </div>
                <h3 className="font-medium text-sm mb-1">{product.name}</h3>
                <p className="text-xs text-dark/60 uppercase tracking-widest mb-2">
                  {product.gender} • {product.category}
                </p>
                <p className="text-sm">R$ {currentPrice.toFixed(2).replace('.', ',')}</p>
              </div>
            );
          })}
        </div>
      </div>

      {selectedProduct && <ProductDetail product={selectedProduct} onClose={() => setSelectedProduct(null)} />}
    </section>
  );
};
