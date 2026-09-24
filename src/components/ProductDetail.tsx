import React, { useState, useEffect } from 'react';
import { X, Ruler } from 'lucide-react';
import { storeService, type StoreProductUI } from '../services/storeService';
import { useSelection } from '../context/SelectionContext';
import { SizeGuideModal } from './SizeGuideModal';
import { cn } from '../lib/utils';

export const ProductDetail = ({ product, onClose }: { product: StoreProductUI; onClose: () => void }) => {
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>(product.colors[0]?.name || '');
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const { addItem } = useSelection();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !sizeGuideOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [onClose, sizeGuideOpen]);

  const isSizeAvailable = (sizeName: string) => {
    const variant = product.variants.find((v) => v.size === sizeName && v.color_name === selectedColor);
    if (!variant) return false;
    return storeService.getAvailableStock(variant.id) > 0;
  };

  const handleAdd = () => {
    if (!selectedSize || !selectedColor) return;
    if (!isSizeAvailable(selectedSize)) return;

    addItem({
      product,
      size: selectedSize,
      color: selectedColor,
      quantity: 1
    });
    onClose();
  };

  const currentPrice =
    product.promotional_price && product.promotional_price > 0 ? product.promotional_price : product.price;

  return (
    <>
      <SizeGuideModal
        isOpen={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        gender={product.gender}
        category={product.category}
      />

      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-12">
        <div className="absolute inset-0 bg-dark/60 backdrop-blur-sm" onClick={onClose} />

        <div className="relative bg-background w-full max-w-5xl h-[90vh] md:h-[80vh] flex flex-col md:flex-row overflow-hidden shadow-2xl z-10 animate-in fade-in zoom-in-95 duration-300">
          <button
            onClick={onClose}
            aria-label="Fechar modal do produto"
            className="absolute top-4 right-4 z-20 p-2 bg-background/80 md:bg-transparent rounded-full hover:bg-dark/5 transition-colors"
          >
            <X size={24} />
          </button>

          <div className="w-full md:w-1/2 h-[50vh] md:h-full bg-warmNeutral/20">
            <img src={product.images[0] || '/logo nek.svg'} alt={product.name} className="w-full h-full object-cover" />
          </div>

          <div className="w-full md:w-1/2 h-[40vh] md:h-full overflow-y-auto p-6 md:p-12 flex flex-col">
            <div className="mb-8">
              <p className="text-xs tracking-widest text-dark/60 uppercase mb-4">{product.category}</p>
              <h2 className="font-serif text-3xl mb-4">{product.name}</h2>
              <p className="text-xl font-bold">R$ {currentPrice.toFixed(2).replace('.', ',')}</p>
            </div>

            <p className="text-dark/80 text-sm leading-relaxed mb-8">{product.description}</p>

            <div className="mb-8">
              <h3 className="text-xs tracking-widest uppercase mb-4">Cor</h3>
              <div className="flex gap-3 flex-wrap">
                {product.colors.map((color) => (
                  <button
                    key={color.name}
                    onClick={() => {
                      setSelectedColor(color.name);
                      setSelectedSize('');
                    }}
                    className={cn(
                      'border px-4 py-2 text-xs font-medium transition-colors uppercase',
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

            <div className="mb-12">
              <div className="flex justify-between mb-4">
                <h3 className="text-xs tracking-widest uppercase font-semibold">Tamanho</h3>
                <button
                  onClick={() => setSizeGuideOpen(true)}
                  className="text-xs text-dark/70 hover:text-dark underline flex items-center gap-1"
                >
                  <Ruler size={14} /> Guia de Medidas
                </button>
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
                        'w-12 h-12 border flex items-center justify-center text-xs font-semibold transition-colors',
                        !available &&
                          'opacity-30 cursor-not-allowed border-dark/10 bg-dark/5 relative after:absolute after:w-full after:h-px after:bg-dark/20 after:rotate-45',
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
              className="mt-auto w-full bg-dark text-background py-5 uppercase tracking-widest text-xs font-semibold hover:bg-dark/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
            >
              {!selectedSize || !selectedColor
                ? 'Selecione Cor e Tamanho'
                : !isSizeAvailable(selectedSize)
                ? 'Variante Esgotada'
                : 'Adicionar à Minha Seleção'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
