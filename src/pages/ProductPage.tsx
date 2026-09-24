import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { products } from '../data/products';
import { useSelection } from '../context/SelectionContext';
import { storeService } from '../services/storeService';
import { cn } from '../lib/utils';

export const ProductPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addItem } = useSelection();

  const product = products.find((p) => p.slug === slug);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [variants, setVariants] = useState<any[]>([]);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (product) {
      setSelectedColor(product.colors[0]?.name || '');
      const allVars = storeService.getVariants().filter((v) => v.product_id === product.id);
      setVariants(allVars);
    }
  }, [product]);

  if (!product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6">
        <h1 className="text-2xl font-semibold mb-4">Produto não encontrado</h1>
        <button onClick={() => navigate(-1)} className="text-sm underline">
          Voltar
        </button>
      </div>
    );
  }

  const isSizeAvailable = (sizeName: string) => {
    if (variants.length === 0) return true;
    const variant = variants.find((v) => v.size === sizeName && v.color_name === selectedColor);
    if (!variant) return true;
    return storeService.getAvailableStock(variant.id) > 0;
  };

  const handleAdd = () => {
    if (!selectedSize || !selectedColor) return;

    if (!isSizeAvailable(selectedSize)) {
      alert(`Variante ${selectedColor} - Tamanho ${selectedSize} está esgotada no momento.`);
      return;
    }

    addItem({
      product,
      size: selectedSize,
      color: selectedColor,
      quantity: 1
    });
  };

  return (
    <div className="container mx-auto px-4 md:px-6 py-8 md:py-12 bg-background">
      <div className="flex flex-col md:flex-row gap-8 lg:gap-16">
        {/* Images */}
        <div className="w-full md:w-3/5">
          <div className="aspect-[3/4] bg-surface w-full mb-4 overflow-hidden">
            <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
          </div>
        </div>

        {/* Info */}
        <div className="w-full md:w-2/5 flex flex-col">
          <div className="md:sticky md:top-24">
            <nav className="text-xs uppercase tracking-widest text-dark/50 mb-6">
              Inicio / {product.gender} / {product.category}
            </nav>

            <h1 className="text-2xl md:text-3xl font-semibold mb-4">{product.name}</h1>
            <p className="text-xl mb-8">R$ {product.price.toFixed(2).replace('.', ',')}</p>

            <div className="mb-8">
              <h3 className="text-xs font-semibold uppercase mb-3">
                Cor: <span className="font-normal text-dark/70">{selectedColor}</span>
              </h3>
              <div className="flex gap-3">
                {product.colors.map((color) => (
                  <button
                    key={color.name}
                    onClick={() => {
                      setSelectedColor(color.name);
                      setSelectedSize('');
                    }}
                    className={cn(
                      'border px-4 py-2 text-sm transition-colors',
                      selectedColor === color.name
                        ? 'border-dark bg-dark text-background'
                        : 'border-dark/20 hover:border-dark'
                    )}
                  >
                    {color.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-10">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-xs font-semibold uppercase">Tamanho</h3>
                <button className="text-xs text-dark/60 underline">Guia de Medidas</button>
              </div>
              <div className="flex gap-3 flex-wrap">
                {product.sizes.map((size) => {
                  const available = size.available && isSizeAvailable(size.size);
                  return (
                    <button
                      key={size.size}
                      disabled={!available}
                      onClick={() => setSelectedSize(size.size)}
                      className={cn(
                        'w-12 h-12 border flex items-center justify-center text-sm transition-colors',
                        !available &&
                          'opacity-30 cursor-not-allowed border-dark/10 bg-surface relative after:absolute after:w-full after:h-px after:bg-dark/20 after:rotate-45',
                        available && selectedSize === size.size && 'border-dark bg-dark text-background',
                        available && selectedSize !== size.size && 'border-dark/20 hover:border-dark'
                      )}
                    >
                      {size.size}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              onClick={handleAdd}
              disabled={!selectedSize || !selectedColor || !isSizeAvailable(selectedSize)}
              className="w-full bg-dark text-background py-4 uppercase tracking-widest text-sm font-medium hover:bg-dark/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {!selectedSize || !selectedColor
                ? 'Selecione Cor e Tamanho'
                : !isSizeAvailable(selectedSize)
                ? 'Variante Esgotada'
                : 'Adicionar à Minha Seleção'}
            </button>

            <div className="mt-12 space-y-6 text-sm text-dark/80">
              <div>
                <h4 className="font-semibold mb-2">Descrição</h4>
                <p className="leading-relaxed">{product.description}</p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Composição & Cuidados</h4>
                <p className="leading-relaxed">
                  Consulte a etiqueta do produto para instruções completas de lavagem. Reservas sujeitas a disponibilidade
                  em loja.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
