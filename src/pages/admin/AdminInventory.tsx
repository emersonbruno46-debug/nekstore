import React, { useState, useEffect } from 'react';
import { storeService } from '../../services/storeService';
import type { DbProduct, ProductVariant } from '../../types/store';
import {
  Search,
  Zap,
  Edit3,
  AlertTriangle,
  PackageCheck,
  CheckCircle2,
  XCircle,
  Plus
} from 'lucide-react';

export const AdminInventory = () => {
  const [products, setProducts] = useState<DbProduct[]>([]);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [settings, setSettings] = useState(storeService.getSettings());
  const [searchTerm, setSearchTerm] = useState('');

  // Quick Sale Modal State
  const [quickSaleOpen, setQuickSaleOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [quickSaleQty, setQuickSaleQty] = useState(1);
  const [quickSaleUser, setQuickSaleUser] = useState('Atendente Balcão');
  const [quickSaleObs, setQuickSaleObs] = useState('');
  const [quickSaleMessage, setQuickSaleMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Manual Adjustment Modal State
  const [adjModalOpen, setAdjModalOpen] = useState(false);
  const [adjVariant, setAdjVariant] = useState<ProductVariant | null>(null);
  const [newStockValue, setNewStockValue] = useState(0);
  const [adjType, setAdjType] = useState<'ajuste_manual' | 'entrada' | 'correcao_admin'>('entrada');
  const [adjObs, setAdjObs] = useState('');

  const reloadData = () => {
    setProducts(storeService.getProducts());
    setVariants(storeService.getVariants());
    setSettings(storeService.getSettings());
  };

  useEffect(() => {
    reloadData();
  }, []);

  const filteredVariants = variants.filter((v) => {
    const p = products.find((prod) => prod.id === v.product_id);
    const text = `${p?.name || ''} ${v.sku} ${v.color_name} ${v.size} ${p?.category || ''}`.toLowerCase();
    return text.includes(searchTerm.toLowerCase());
  });

  const handleQuickSaleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setQuickSaleMessage(null);

    if (!selectedVariantId) {
      setQuickSaleMessage({ type: 'error', text: 'Selecione uma variante.' });
      return;
    }

    const res = storeService.registerQuickSale({
      variant_id: selectedVariantId,
      quantity: quickSaleQty,
      user_admin: quickSaleUser,
      observation: quickSaleObs
    });

    if (res.success) {
      setQuickSaleMessage({ type: 'success', text: 'Venda presencial (Baixa Rápida) registrada com sucesso!' });
      reloadData();
      setTimeout(() => {
        setQuickSaleOpen(false);
        setQuickSaleMessage(null);
        setQuickSaleQty(1);
        setQuickSaleObs('');
      }, 1500);
    } else {
      setQuickSaleMessage({ type: 'error', text: res.message || 'Erro ao realizar baixa rápida.' });
    }
  };

  const handleManualAdjustmentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjVariant) return;

    storeService.updateVariantStock(
      adjVariant.id,
      newStockValue,
      adjType,
      'Admin Presencial',
      adjObs || 'Ajuste manual de estoque no painel'
    );

    setAdjModalOpen(false);
    setAdjVariant(null);
    reloadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-dark">Estoque Unificado & Baixa Rápida</h1>
          <p className="text-xs text-dark/60">
            Fonte única de verdade para a loja online e presencial. Controle por SKU e variante.
          </p>
        </div>

        <button
          onClick={() => {
            setQuickSaleOpen(true);
            setSelectedProductId(products[0]?.id || '');
          }}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 px-4 rounded text-xs uppercase tracking-wider flex items-center gap-2 shadow-sm transition-all"
        >
          <Zap size={16} /> Venda Presencial / Baixa Rápida
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-background p-4 rounded shadow-sm border border-dark/10 flex items-center gap-4">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-3 text-dark/40" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Pesquisar por nome do produto, SKU, cor, tamanho ou categoria..."
            className="w-full pl-10 pr-4 py-2 border border-dark/20 text-xs rounded outline-none focus:border-dark"
          />
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-background rounded shadow-sm border border-dark/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-dark/10 uppercase tracking-wider text-dark/60 bg-surface">
              <tr>
                <th className="p-3">Produto</th>
                <th className="p-3">SKU</th>
                <th className="p-3">Cor</th>
                <th className="p-3">Tamanho</th>
                <th className="p-3 text-center">Físico</th>
                <th className="p-3 text-center">Reservado</th>
                <th className="p-3 text-center">Disponível Online</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark/5">
              {filteredVariants.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-dark/60">
                    Nenhuma variante encontrada com os termos buscados.
                  </td>
                </tr>
              ) : (
                filteredVariants.map((variant) => {
                  const product = products.find((p) => p.id === variant.product_id);
                  const activeRes = storeService.getActiveReservationsForVariant(variant.id);
                  const available = storeService.getAvailableStock(variant.id);

                  let statusBadge = (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                      Em estoque
                    </span>
                  );

                  if (available === 0) {
                    statusBadge = (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-100 text-red-800">
                        Esgotado
                      </span>
                    );
                  } else if (available === 1) {
                    statusBadge = (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-900 border border-amber-300">
                        Última Unidade
                      </span>
                    );
                  } else if (available <= settings.low_stock_threshold) {
                    statusBadge = (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-800">
                        Estoque Baixo
                      </span>
                    );
                  }

                  return (
                    <tr key={variant.id} className="hover:bg-surface/50">
                      <td className="p-3 font-medium flex items-center gap-2">
                        {product?.images[0] && (
                          <img src={product.images[0]} alt="" className="w-8 h-10 object-cover rounded bg-surface" />
                        )}
                        <span>{product?.name || 'Produto'}</span>
                      </td>
                      <td className="p-3 font-mono text-dark/70">{variant.sku}</td>
                      <td className="p-3">{variant.color_name}</td>
                      <td className="p-3 font-bold">{variant.size}</td>
                      <td className="p-3 text-center font-bold text-dark">{variant.physical_stock}</td>
                      <td className="p-3 text-center text-amber-600 font-semibold">{activeRes}</td>
                      <td className="p-3 text-center font-bold text-emerald-700">{available}</td>
                      <td className="p-3">{statusBadge}</td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => {
                            setAdjVariant(variant);
                            setNewStockValue(variant.physical_stock);
                            setAdjModalOpen(true);
                          }}
                          className="border border-dark/20 hover:border-dark px-2.5 py-1 rounded text-[11px] font-semibold uppercase flex items-center gap-1 ml-auto"
                        >
                          <Edit3 size={12} /> Ajustar
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Baixa Rápida / Venda Presencial */}
      {quickSaleOpen && (
        <div className="fixed inset-0 bg-dark/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-background max-w-md w-full rounded shadow-xl border border-dark/10 p-6 space-y-4 animate-in fade-in duration-200">
            <div className="flex justify-between items-center border-b border-dark/10 pb-3">
              <h3 className="font-bold text-base uppercase flex items-center gap-2 text-emerald-700">
                <Zap size={18} /> Venda Presencial / Baixa Rápida
              </h3>
              <button onClick={() => setQuickSaleOpen(false)} className="text-dark/60 hover:text-dark font-bold text-lg">
                ✕
              </button>
            </div>

            {quickSaleMessage && (
              <div
                className={`p-3 rounded text-xs flex items-center gap-2 ${
                  quickSaleMessage.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}
              >
                {quickSaleMessage.type === 'success' ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                <span>{quickSaleMessage.text}</span>
              </div>
            )}

            <form onSubmit={handleQuickSaleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold uppercase text-dark/70 mb-1">Selecione o Produto *</label>
                <select
                  value={selectedProductId}
                  onChange={(e) => {
                    setSelectedProductId(e.target.value);
                    const prodVariants = variants.filter((v) => v.product_id === e.target.value);
                    setSelectedVariantId(prodVariants[0]?.id || '');
                  }}
                  className="w-full p-2.5 border border-dark/20 rounded outline-none focus:border-dark bg-background"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (R$ {p.price.toFixed(2).replace('.', ',')})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold uppercase text-dark/70 mb-1">Selecione a Variante / Tamanho *</label>
                <select
                  value={selectedVariantId}
                  onChange={(e) => setSelectedVariantId(e.target.value)}
                  className="w-full p-2.5 border border-dark/20 rounded outline-none focus:border-dark bg-background"
                >
                  {variants
                    .filter((v) => v.product_id === selectedProductId)
                    .map((v) => {
                      const available = storeService.getAvailableStock(v.id);
                      return (
                        <option key={v.id} value={v.id} disabled={available <= 0}>
                          {v.color_name} - Tamanho {v.size} (Estoque Disp: {available})
                        </option>
                      );
                    })}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold uppercase text-dark/70 mb-1">Quantidade *</label>
                  <input
                    type="number"
                    min={1}
                    value={quickSaleQty}
                    onChange={(e) => setQuickSaleQty(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full p-2.5 border border-dark/20 rounded outline-none focus:border-dark"
                  />
                </div>

                <div>
                  <label className="block font-semibold uppercase text-dark/70 mb-1">Atendente / Admin</label>
                  <input
                    type="text"
                    value={quickSaleUser}
                    onChange={(e) => setQuickSaleUser(e.target.value)}
                    className="w-full p-2.5 border border-dark/20 rounded outline-none focus:border-dark"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold uppercase text-dark/70 mb-1">Observação</label>
                <input
                  type="text"
                  value={quickSaleObs}
                  onChange={(e) => setQuickSaleObs(e.target.value)}
                  placeholder="Ex: Venda física com cartão no balcão"
                  className="w-full p-2.5 border border-dark/20 rounded outline-none focus:border-dark"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setQuickSaleOpen(false)}
                  className="px-4 py-2 border border-dark/20 hover:border-dark text-dark rounded font-semibold uppercase text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-semibold uppercase text-xs flex items-center gap-1"
                >
                  <Zap size={14} /> Confirmar Baixa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Ajuste Manual de Estoque */}
      {adjModalOpen && adjVariant && (
        <div className="fixed inset-0 bg-dark/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-background max-w-md w-full rounded shadow-xl border border-dark/10 p-6 space-y-4 animate-in fade-in duration-200">
            <div className="flex justify-between items-center border-b border-dark/10 pb-3">
              <h3 className="font-bold text-base uppercase text-dark">Ajustar Estoque Físico</h3>
              <button onClick={() => setAdjModalOpen(false)} className="text-dark/60 hover:text-dark font-bold text-lg">
                ✕
              </button>
            </div>

            <form onSubmit={handleManualAdjustmentSubmit} className="space-y-4 text-xs">
              <p className="font-medium text-dark">
                Variante: <strong>{adjVariant.sku}</strong> ({adjVariant.color_name} - Tamanho {adjVariant.size})
              </p>

              <div>
                <label className="block font-semibold uppercase text-dark/70 mb-1">Tipo de Movimentação</label>
                <select
                  value={adjType}
                  onChange={(e) => setAdjType(e.target.value as any)}
                  className="w-full p-2.5 border border-dark/20 rounded outline-none focus:border-dark bg-background"
                >
                  <option value="entrada">Entrada de Mercadoria / Reposição</option>
                  <option value="ajuste_manual">Ajuste Manual / Inventário</option>
                  <option value="correcao_admin">Correção Administrativa</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold uppercase text-dark/70 mb-1">Novo Estoque Físico *</label>
                <input
                  type="number"
                  min={0}
                  value={newStockValue}
                  onChange={(e) => setNewStockValue(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full p-2.5 border border-dark/20 rounded outline-none focus:border-dark text-lg font-bold"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase text-dark/70 mb-1">Observação do Ajuste</label>
                <input
                  type="text"
                  value={adjObs}
                  onChange={(e) => setAdjObs(e.target.value)}
                  placeholder="Ex: Chegada de lote da fábrica"
                  className="w-full p-2.5 border border-dark/20 rounded outline-none focus:border-dark"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAdjModalOpen(false)}
                  className="px-4 py-2 border border-dark/20 hover:border-dark text-dark rounded font-semibold uppercase text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-dark hover:bg-secondaryDark text-background rounded font-semibold uppercase text-xs"
                >
                  Salvar Ajuste
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
