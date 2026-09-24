import React, { useState, useEffect } from 'react';
import { storeService } from '../../services/storeService';
import { imageService } from '../../services/imageService';
import type { DbProduct, ProductVariant } from '../../types/store';
import {
  Tag,
  Plus,
  Edit2,
  Sparkles,
  Check,
  Loader2,
  RefreshCw,
  Trash2,
  X,
  PackageCheck
} from 'lucide-react';

export const AdminProducts = () => {
  const [products, setProducts] = useState<DbProduct[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<DbProduct | null>(null);

  // Background removal modal state
  const [bgModalOpen, setBgModalOpen] = useState(false);
  const [targetImage, setTargetImage] = useState<string>('');
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [isProcessingBg, setIsProcessingBg] = useState(false);

  // Product Edit/Create Modal State
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [isNewProduct, setIsNewProduct] = useState(false);
  const [prodForm, setProdForm] = useState<Partial<DbProduct>>({
    name: '',
    slug: '',
    gender: 'feminino',
    category: 'Blusas',
    price: 99.9,
    promotional_price: 0,
    description: '',
    images: ['/Nova pasta/fem.png'],
    featured: false,
    new_arrival: true,
    active: true
  });
  const [variantsForm, setVariantsForm] = useState<ProductVariant[]>([]);

  const reloadProducts = () => {
    setProducts(storeService.getRawProducts());
  };

  useEffect(() => {
    reloadProducts();
  }, []);

  const handleOpenNewProduct = () => {
    setIsNewProduct(true);
    const newId = `p-${Date.now()}`;
    setProdForm({
      id: newId,
      slug: 'novo-produto-' + Date.now().toString().slice(-4),
      name: '',
      gender: 'feminino',
      category: 'Blusas',
      price: 149.9,
      promotional_price: 0,
      description: 'Descrição do produto...',
      images: ['/Nova pasta/fem.png'],
      featured: false,
      new_arrival: true,
      active: true
    });
    setVariantsForm([
      {
        id: `v-${newId}-Preto-M`,
        product_id: newId,
        sku: `PROD-PRE-M`,
        color_name: 'Preto',
        color_value: '#000000',
        size: 'M',
        physical_stock: 5
      }
    ]);
    setEditModalOpen(true);
  };

  const handleOpenEditProduct = (prod: DbProduct) => {
    setIsNewProduct(false);
    setProdForm({ ...prod });
    const vars = storeService.getVariants().filter((v) => v.product_id === prod.id);
    setVariantsForm(vars.length > 0 ? vars : []);
    setEditModalOpen(true);
  };

  const handleAddVariantRow = () => {
    const pId = prodForm.id || `p-${Date.now()}`;
    const newVar: ProductVariant = {
      id: `v-${pId}-${Date.now().toString().slice(-4)}`,
      product_id: pId,
      sku: `${(prodForm.slug || 'ITEM').toUpperCase().slice(0, 4)}-VAR-${Date.now().toString().slice(-3)}`,
      color_name: 'Preto',
      color_value: '#000000',
      size: 'M',
      physical_stock: 5
    };
    setVariantsForm([...variantsForm, newVar]);
  };

  const handleRemoveVariantRow = (idx: number) => {
    setVariantsForm(variantsForm.filter((_, i) => i !== idx));
  };

  const handleSaveProductForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodForm.name || !prodForm.slug || !prodForm.price) {
      alert('Preencha Nome, Slug e Preço.');
      return;
    }

    const finalProd: DbProduct = {
      id: prodForm.id || `p-${Date.now()}`,
      slug: storeService.normalizeText(prodForm.slug).replace(/\s+/g, '-'),
      name: prodForm.name,
      gender: prodForm.gender || 'feminino',
      category: prodForm.category || 'Geral',
      price: Number(prodForm.price),
      promotional_price: prodForm.promotional_price ? Number(prodForm.promotional_price) : undefined,
      description: prodForm.description || '',
      images: prodForm.images && prodForm.images.length > 0 ? prodForm.images : ['/Nova pasta/fem.png'],
      featured: !!prodForm.featured,
      new_arrival: !!prodForm.new_arrival,
      active: prodForm.active !== undefined ? prodForm.active : true,
      created_at: prodForm.created_at || new Date().toISOString()
    };

    storeService.saveProduct(finalProd, variantsForm);
    setEditModalOpen(false);
    reloadProducts();
  };

  const handleDeleteProduct = (productId: string) => {
    if (window.confirm('Tem certeza de que deseja excluir este produto do catálogo?')) {
      storeService.deleteProduct(productId);
      reloadProducts();
    }
  };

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

    const vars = storeService.getVariants().filter((v) => v.product_id === selectedProduct.id);
    storeService.saveProduct(updatedProd, vars);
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
            <Tag size={24} /> Catálogo de Produtos & Imagens
          </h1>
          <p className="text-xs text-dark/60">
            Cadastre, edite produtos e variantes (cor, tamanho, estoque físico) ou aplique tratamento de fundo branco.
          </p>
        </div>

        <button
          onClick={handleOpenNewProduct}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 px-4 rounded text-xs uppercase tracking-wider flex items-center gap-2 shadow-sm transition-all"
        >
          <Plus size={16} /> Cadastrar Novo Produto
        </button>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => (
          <div
            key={product.id}
            className={`bg-background rounded shadow-sm border overflow-hidden flex flex-col justify-between transition-all ${
              !product.active ? 'opacity-60 border-amber-300 bg-amber-50/20' : 'border-dark/10'
            }`}
          >
            <div>
              <div className="aspect-[4/3] bg-surface relative overflow-hidden group">
                <img
                  src={product.images[0] || '/logo nek.svg'}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-2 left-2 flex gap-1">
                  <span className="bg-dark text-background text-[10px] uppercase tracking-wider font-semibold px-2 py-1 rounded">
                    {product.gender} | {product.category}
                  </span>
                  {!product.active && (
                    <span className="bg-amber-600 text-white text-[10px] uppercase font-bold px-2 py-1 rounded">
                      Inativo
                    </span>
                  )}
                </div>
              </div>

              <div className="p-4 space-y-2">
                <h3 className="font-semibold text-sm leading-tight text-dark">{product.name}</h3>
                <p className="text-xs text-dark/60 line-clamp-2">{product.description}</p>
                <div className="flex justify-between items-center pt-2">
                  <div>
                    <span className="font-bold text-base text-dark">R$ {product.price.toFixed(2).replace('.', ',')}</span>
                    {product.promotional_price && product.promotional_price > 0 && (
                      <span className="text-xs text-emerald-700 ml-2 font-medium">
                        (Promo: R$ {product.promotional_price.toFixed(2).replace('.', ',')})
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-3 border-t border-dark/10 bg-surface flex gap-2">
              <button
                onClick={() => handleOpenEditProduct(product)}
                className="flex-1 bg-dark hover:bg-dark/90 text-background py-2 rounded text-xs font-semibold uppercase flex items-center justify-center gap-1 transition-colors"
              >
                <Edit2 size={14} /> Editar
              </button>
              <button
                onClick={() => {
                  setSelectedProduct(product);
                  setTargetImage(product.images[0] || '');
                  setBgModalOpen(true);
                }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-3 rounded text-xs font-semibold uppercase flex items-center justify-center gap-1 transition-colors"
                title="Remover Fundo"
              >
                <Sparkles size={14} /> Fundo Branco
              </button>
              <button
                onClick={() => handleDeleteProduct(product.id)}
                className="bg-red-50 border border-red-200 text-red-700 hover:bg-red-100 p-2 rounded text-xs transition-colors"
                title="Excluir produto"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Product Registration & Edition Form Modal */}
      {editModalOpen && (
        <div className="fixed inset-0 bg-dark/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-background max-w-3xl w-full max-h-[90vh] rounded shadow-xl border border-dark/10 flex flex-col overflow-hidden animate-in fade-in duration-200">
            <div className="p-6 border-b border-dark/10 flex justify-between items-center bg-surface">
              <h2 className="text-lg font-bold text-dark uppercase flex items-center gap-2">
                <PackageCheck size={20} />
                {isNewProduct ? 'Cadastrar Novo Produto' : `Editar Produto (${prodForm.name})`}
              </h2>
              <button
                onClick={() => setEditModalOpen(false)}
                className="text-dark/60 hover:text-dark font-bold text-lg p-1"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveProductForm} className="p-6 overflow-y-auto flex-1 space-y-6 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold uppercase text-dark/70 mb-1">Nome do Produto *</label>
                  <input
                    type="text"
                    required
                    value={prodForm.name || ''}
                    onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                    placeholder="Ex: Jaqueta Bomber Suede"
                    className="w-full p-2.5 border border-dark/20 rounded outline-none focus:border-dark"
                  />
                </div>

                <div>
                  <label className="block font-semibold uppercase text-dark/70 mb-1">Slug de URL *</label>
                  <input
                    type="text"
                    required
                    value={prodForm.slug || ''}
                    onChange={(e) => setProdForm({ ...prodForm, slug: e.target.value })}
                    placeholder="jaqueta-bomber-suede"
                    className="w-full p-2.5 border border-dark/20 rounded outline-none focus:border-dark font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold uppercase text-dark/70 mb-1">Gênero / Público *</label>
                  <select
                    value={prodForm.gender || 'feminino'}
                    onChange={(e) => setProdForm({ ...prodForm, gender: e.target.value as any })}
                    className="w-full p-2.5 border border-dark/20 rounded outline-none focus:border-dark bg-background"
                  >
                    <option value="feminino">Feminino</option>
                    <option value="masculino">Masculino</option>
                    <option value="unissex">Unissex</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold uppercase text-dark/70 mb-1">Categoria *</label>
                  <input
                    type="text"
                    required
                    value={prodForm.category || ''}
                    onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}
                    placeholder="Ex: Jaquetas, Suéteres, Conjuntos, Camisas"
                    className="w-full p-2.5 border border-dark/20 rounded outline-none focus:border-dark"
                  />
                </div>

                <div>
                  <label className="block font-semibold uppercase text-dark/70 mb-1">Preço Normal (R$) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={prodForm.price || 0}
                    onChange={(e) => setProdForm({ ...prodForm, price: parseFloat(e.target.value) || 0 })}
                    className="w-full p-2.5 border border-dark/20 rounded outline-none focus:border-dark font-bold text-sm"
                  />
                </div>

                <div>
                  <label className="block font-semibold uppercase text-dark/70 mb-1">Preço Promocional (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={prodForm.promotional_price || 0}
                    onChange={(e) => setProdForm({ ...prodForm, promotional_price: parseFloat(e.target.value) || 0 })}
                    placeholder="0.00 (Opcional)"
                    className="w-full p-2.5 border border-dark/20 rounded outline-none focus:border-dark font-bold text-sm text-emerald-700"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold uppercase text-dark/70 mb-1">Descrição</label>
                <textarea
                  rows={3}
                  value={prodForm.description || ''}
                  onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                  placeholder="Detalhes, corte, estilo e orientações do produto..."
                  className="w-full p-2.5 border border-dark/20 rounded outline-none focus:border-dark"
                />
              </div>

              {/* Status Flags */}
              <div className="flex flex-wrap gap-6 bg-surface p-4 rounded border border-dark/5">
                <label className="flex items-center gap-2 cursor-pointer font-semibold uppercase">
                  <input
                    type="checkbox"
                    checked={prodForm.active !== false}
                    onChange={(e) => setProdForm({ ...prodForm, active: e.target.checked })}
                    className="accent-dark"
                  />
                  <span>Produto Ativo na Vitrine</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer font-semibold uppercase">
                  <input
                    type="checkbox"
                    checked={!!prodForm.new_arrival}
                    onChange={(e) => setProdForm({ ...prodForm, new_arrival: e.target.checked })}
                    className="accent-dark"
                  />
                  <span>Destaque Novidade</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer font-semibold uppercase">
                  <input
                    type="checkbox"
                    checked={!!prodForm.featured}
                    onChange={(e) => setProdForm({ ...prodForm, featured: e.target.checked })}
                    className="accent-dark"
                  />
                  <span>Destaque Home</span>
                </label>
              </div>

              {/* Variantes Section */}
              <div className="space-y-3 pt-2">
                <div className="flex justify-between items-center border-b border-dark/10 pb-2">
                  <h3 className="font-bold uppercase tracking-wider text-dark">Variantes (Cores, Tamanhos & Estoque Físico)</h3>
                  <button
                    type="button"
                    onClick={handleAddVariantRow}
                    className="bg-dark text-background hover:bg-dark/90 px-3 py-1.5 rounded text-[11px] font-semibold uppercase flex items-center gap-1"
                  >
                    <Plus size={14} /> Adicionar Variante
                  </button>
                </div>

                <div className="border border-dark/10 rounded overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-surface border-b border-dark/10 uppercase tracking-wider text-dark/60">
                      <tr>
                        <th className="p-2">SKU</th>
                        <th className="p-2">Nome Cor</th>
                        <th className="p-2">Tamanho</th>
                        <th className="p-2">Estoque Físico</th>
                        <th className="p-2 text-right">Ação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dark/5">
                      {variantsForm.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="p-4 text-center text-dark/60">
                            Nenhuma variante configurada. Clique no botão para adicionar.
                          </td>
                        </tr>
                      ) : (
                        variantsForm.map((v, idx) => (
                          <tr key={idx}>
                            <td className="p-2">
                              <input
                                type="text"
                                value={v.sku}
                                onChange={(e) => {
                                  const copy = [...variantsForm];
                                  copy[idx].sku = e.target.value;
                                  setVariantsForm(copy);
                                }}
                                className="w-full p-1 border border-dark/20 rounded font-mono text-[11px]"
                              />
                            </td>
                            <td className="p-2">
                              <input
                                type="text"
                                value={v.color_name}
                                onChange={(e) => {
                                  const copy = [...variantsForm];
                                  copy[idx].color_name = e.target.value;
                                  setVariantsForm(copy);
                                }}
                                className="w-full p-1 border border-dark/20 rounded text-[11px]"
                              />
                            </td>
                            <td className="p-2">
                              <input
                                type="text"
                                value={v.size}
                                onChange={(e) => {
                                  const copy = [...variantsForm];
                                  copy[idx].size = e.target.value;
                                  setVariantsForm(copy);
                                }}
                                className="w-20 p-1 border border-dark/20 rounded text-[11px]"
                              />
                            </td>
                            <td className="p-2">
                              <input
                                type="number"
                                min={0}
                                value={v.physical_stock}
                                onChange={(e) => {
                                  const copy = [...variantsForm];
                                  copy[idx].physical_stock = Math.max(0, parseInt(e.target.value) || 0);
                                  setVariantsForm(copy);
                                }}
                                className="w-20 p-1 border border-dark/20 rounded text-[11px] font-bold"
                              />
                            </td>
                            <td className="p-2 text-right">
                              <button
                                type="button"
                                onClick={() => handleRemoveVariantRow(idx)}
                                className="text-red-600 hover:text-red-800 p-1"
                              >
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="pt-4 border-t border-dark/10 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="px-4 py-2 border border-dark/20 hover:border-dark rounded text-xs font-semibold uppercase text-dark"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-semibold uppercase shadow-sm"
                >
                  Salvar Produto & Estoque
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Background Removal Modal */}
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
                      Clique no botão abaixo para processar e isolar a peça.
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center pt-2 border-t border-dark/10 text-xs">
              <span className="text-dark/50">* Isolamento automático de fundo com enquadramento.</span>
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
