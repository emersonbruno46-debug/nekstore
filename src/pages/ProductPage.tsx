import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelection } from '../context/SelectionContext';
import { storeService, type StoreProductUI } from '../services/storeService';
import { SizeGuideModal } from '../components/SizeGuideModal';
import { cn } from '../lib/utils';
import { AlertCircle, Ruler } from 'lucide-react';

export const ProductPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addItem } = useSelection();

  const [product, setProduct] = useState<StoreProductUI | undefined>(undefined);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (slug) {
      const prod = storeService.getProductBySlug(slug);
      setProduct(prod);
      if (prod && prod.colors.length > 0) {
        setSelectedColor(prod.colors[0].name);
      }
    }
  }, [slug]);

  if (!product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6 bg-background">
        <AlertCircle size={48} className="text-dark/40 mb-4" />
        <h1 className="text-2xl font-semibold mb-2">Produto não encontrado</h1>
        <p className="text-sm text-dark/60 mb-6">O item consultado pode estar indisponível ou ter sido removido.</p>
        <button
          onClick={() => navigate(-1)}
          className="bg-dark text-background px-6 py-2.5 text-xs font-semibold uppercase tracking-wider hover:bg-dark/90 transition-colors"
        >
          Voltar para a Loja
        </button>
      </div>
    );
  }

  const isSizeAvailable = (sizeName: string) => {
    const variant = product.variants.find((v) => v.size === sizeName && v.color_name === selectedColor);
    if (!variant) return false;
    return storeService.getAvailableStock(variant.id) > 0;
  };

  const handleAdd = () => {
    if (!selectedSize || !selectedColor) return;

    if (!isSizeAvailable(selectedSize)) {
      alert(`A variante ${selectedColor} no tamanho ${selectedSize} está esgotada no momento.`);
      return;
    }

    addItem({
      product,
      size: selectedSize,
      color: selectedColor,
      quantity: 1
    });
  };

  const currentPrice =
    product.promotional_price && product.promotional_price > 0 ? product.promotional_price : product.price;
  const hasPromo = product.promotional_price && product.promotional_price > 0 && product.promotional_price < product.price;

  return (
    <div className="container mx-auto px-4 md:px-6 py-8 md:py-12 bg-background">
      <SizeGuideModal
        isOpen={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        gender={product.gender}
        category={product.category}
      />

      <div className="flex flex-col md:flex-row gap-8 lg:gap-16">
        {/* Images */}
        <div className="w-full md:w-3/5 flex flex-col gap-4">
          <div className="aspect-[3/4] bg-surface w-full overflow-hidden relative border border-dark/5">
            <img
              src={product.images[selectedImageIndex] || product.images[0] || '/logo nek.svg'}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImageIndex(idx)}
                  className={cn(
                    'w-20 aspect-[3/4] bg-surface border overflow-hidden transition-all flex-shrink-0',
                    selectedImageIndex === idx ? 'border-dark ring-1 ring-dark' : 'border-dark/20 opacity-70 hover:opacity-100'
                  )}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="w-full md:w-2/5 flex flex-col">
          <div className="md:sticky md:top-24">
            <nav className="text-xs uppercase tracking-widest text-dark/50 mb-6">
              <Link to="/" className="hover:text-dark">
                Início
              </Link>{' '}
              /{' '}
              <Link to={`/${product.gender}`} className="hover:text-dark">
                {product.gender}
              </Link>{' '}
              / {product.category}
            </nav>

            <h1 className="text-2xl md:text-3xl font-semibold mb-3">{product.name}</h1>

            <div className="flex items-center gap-3 mb-8">
              <span className="text-2xl font-bold text-dark">R$ {currentPrice.toFixed(2).replace('.', ',')}</span>
              {hasPromo && (
                <span className="text-base text-dark/40 line-through">
                  R$ {product.price.toFixed(2).replace('.', ',')}
                </span>
              )}
            </div>

            {/* Colors */}
            <div className="mb-8">
              <h3 className="text-xs font-semibold uppercase tracking-wider mb-3">
                Cor: <span className="font-normal text-dark/70">{selectedColor}</span>
              </h3>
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

            {/* Sizes */}
            <div className="mb-10">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider">Tamanho</h3>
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
              className="w-full bg-dark text-background py-4 uppercase tracking-widest text-xs font-semibold hover:bg-dark/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
            >
              {!selectedSize || !selectedColor
                ? 'Selecione Cor e Tamanho'
                : !isSizeAvailable(selectedSize)
                ? 'Variante Esgotada'
                : 'Adicionar à Minha Seleção'}
            </button>

            <div className="mt-12 space-y-6 text-xs text-dark/80 border-t border-dark/10 pt-6">
              <div>
                <h4 className="font-semibold uppercase tracking-wider mb-2 text-dark">Descrição</h4>
                <p className="leading-relaxed">{product.description}</p>
              </div>
              <div>
                <h4 className="font-semibold uppercase tracking-wider mb-2 text-dark">Composição & Atendimento</h4>
                <p className="leading-relaxed">
                  Moda casual premium com acabamento diferenciado. Reservas online garantem prioridade de atendimento e
                  estoque temporário pelo WhatsApp.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
