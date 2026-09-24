import React, { useState, useEffect } from 'react';
import { storeService } from '../../services/storeService';
import { imageService } from '../../services/imageService';
import type { DbProduct, ProductVariant } from '../../types/store';
import { Tag, Plus, Edit2, Sparkles, Image as ImageIcon, Check, Loader2, RefreshCw, Trash2 } from 'lucide-react';

export const AdminProducts = () => {
  const [products, setProducts] = useState<DbProduct[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<DbProduct | null>(null);

  // Background removal modal state
  const [bgModalOpen, setBgModalOpen] = useState(false);
  const [targetImage, setTargetImage] = useState<string>('');
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [isProcessingBg, setIsProcessingBg] = useState(false);

  const reloadProducts = () => {
    setProducts(storeService.getProducts());
  };

  useEffect(() => {
    reloadProducts();
  }, []);

  const handleProcessBackground = async () => {
    if (!targetImage) return;
    setIsProcessingBg(true);
    try {
      const resultDataUrl = await imageService.processWhiteBackground(targetImage);
      setProcessedImage(resultDataUrl);
    } catch (err) {
      console.error('Background removal failed:', err);
      alert('Não foi possível remover o fundo da imagem.');
    } finally {
      setIsProcessingBg(false);
    }
  };

  const handleSaveProcessedImage = () => {
    if (!selectedProduct || !processedImage) return;
    const updatedImages = [processedImage, ...selectedProduct.images.filter((img) => img !== targetImage)];
    const updatedProd = { ...selectedProduct, images: updatedImages };

    storeService.saveProduct(updatedProd, selectedProduct.variants || []);
    setSelectedProduct(updatedProd);
    setBgModalOpen(false);
    setProcessedImage(null);
    reloadProducts();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-dark flex items-center gap-2">
            <Tag size={24} /> Produtos & Galeria de Imagens
          </h1>
          <p className="text-xs text-dark/60">
            Cadastre roupas e acessórios masculinos/femininos, gerencie galeria e aplique tratamento com fundo branco.
          </p>
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => (
          <div key={product.id} className="bg-background rounded shadow-sm border border-dark/10 overflow-hidden flex flex-col justify-between">
            <div>
              <div className="aspect-[4/3] bg-surface relative overflow-hidden group">
                <img
                  src={product.images[0] || '/logo nek.svg'}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-2 left-2 bg-dark text-background text-[10px] uppercase tracking-wider font-semibold px-2 py-1 rounded">
                  {product.gender} | {product.category}
                </span>
              </div>

              <div className="p-4 space-y-2">
                <h3 className="font-semibold text-sm leading-tight text-dark">{product.name}</h3>
                <p className="text-xs text-dark/60 line-clamp-2">{product.description}</p>
                <div className="flex justify-between items-center pt-2">
                  <span className="font-bold text-base text-dark">R$ {product.price.toFixed(2).replace('.', ',')}</span>
                  <span className="text-[11px] text-dark/70 font-medium">
                    {product.variants?.length || 0} variantes
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-dark/10 bg-surface flex gap-2">
              <button
                onClick={() => {
                  setSelectedProduct(product);
                  setTargetImage(product.images[0] || '');
                  setBgModalOpen(true);
                }}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded text-xs font-semibold uppercase flex items-center justify-center gap-1 transition-colors"
              >
                <Sparkles size={14} /> Remover Fundo
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Background Removal Workflow Modal */}
      {bgModalOpen && selectedProduct && (
        <div className="fixed inset-0 bg-dark/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-background max-w-2xl w-full rounded shadow-xl border border-dark/10 p-6 space-y-6 animate-in fade-in duration-200">
            <div className="flex justify-between items-center border-b border-dark/10 pb-3">
              <div>
                <h3 className="font-bold text-base uppercase flex items-center gap-2 text-indigo-700">
                  <Sparkles size={18} /> Processar Imagem com Fundo Branco
                </h3>
                <p className="text-xs text-dark/60">Produto: {selectedProduct.name}</p>
              </div>
              <button
                onClick={() => {
                  setBgModalOpen(false);
                  setProcessedImage(null);
                }}
                className="text-dark/60 hover:text-dark font-bold text-lg"
              >
                ✕
              </button>
            </div>

            {/* Before / After Preview Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <span className="block text-xs font-semibold uppercase text-dark/70 mb-2">Original</span>
                <div className="aspect-[3/4] bg-surface rounded border border-dark/10 overflow-hidden flex items-center justify-center">
                  <img src={targetImage} alt="Original" className="w-full h-full object-contain" />
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold uppercase text-dark/70 mb-2">
                  Resultado (Fundo Branco #FFFFFF)
                </span>
                <div className="aspect-[3/4] bg-white rounded border border-dark/20 overflow-hidden flex items-center justify-center relative shadow-inner">
                  {isProcessingBg ? (
                    <div className="flex flex-col items-center gap-2 text-indigo-600 text-xs">
                      <Loader2 size={24} className="animate-spin" />
                      <span>Processando pixels...</span>
                    </div>
                  ) : processedImage ? (
                    <img src={processedImage} alt="Resultado" className="w-full h-full object-contain" />
                  ) : (
                    <div className="text-center text-xs text-dark/40 p-4">
                      Clique no botão abaixo para processar e isolar o produto.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex justify-between items-center pt-2 border-t border-dark/10">
              <span className="text-[11px] text-dark/50">* Não consome a cota mensal de Geração IA.</span>
              <div className="flex gap-2">
                {!processedImage ? (
                  <button
                    onClick={handleProcessBackground}
                    disabled={isProcessingBg}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded font-semibold uppercase text-xs flex items-center gap-1.5 transition-colors disabled:opacity-50"
                  >
                    {isProcessingBg ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
                    Remover Fundo Agora
                  </button>
                ) : (
                  <button
                    onClick={handleSaveProcessedImage}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded font-semibold uppercase text-xs flex items-center gap-1.5 transition-colors"
                  >
                    <Check size={16} /> Salvar Imagem Trata
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
