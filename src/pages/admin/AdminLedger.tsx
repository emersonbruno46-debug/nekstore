import React, { useState, useEffect } from 'react';
import { storeService } from '../../services/storeService';
import type { InventoryMovement, DbProduct, ProductVariant } from '../../types/store';
import { Search, History, ArrowRightLeft, User, FileText } from 'lucide-react';

export const AdminLedger = () => {
  const [ledger, setLedger] = useState<InventoryMovement[]>([]);
  const [products, setProducts] = useState<DbProduct[]>([]);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('todos');

  useEffect(() => {
    setLedger(storeService.getLedger());
    setProducts(storeService.getProducts());
    setVariants(storeService.getVariants());
  }, []);

  const filteredLedger = ledger.filter((item) => {
    const p = products.find((prod) => prod.id === item.product_id);
    const v = variants.find((varItem) => varItem.id === item.variant_id);

    const searchBlob = `${p?.name || ''} ${v?.sku || ''} ${item.related_order_id || ''} ${item.user_admin} ${item.observation || ''}`.toLowerCase();
    const matchesSearch = searchBlob.includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'todos' || item.type === typeFilter;

    return matchesSearch && matchesType;
  });

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'venda_online':
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-100 text-blue-800 uppercase">Venda Online</span>;
      case 'venda_presencial':
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800 uppercase">Venda Presencial</span>;
      case 'conversao_reserva':
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-purple-100 text-purple-800 uppercase">Conversão Reserva</span>;
      case 'cancelamento':
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-red-100 text-red-800 uppercase">Cancelamento</span>;
      case 'entrada':
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-teal-100 text-teal-800 uppercase">Entrada</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-gray-100 text-gray-800 uppercase">{type.replace(/_/g, ' ')}</span>;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-dark flex items-center gap-2">
          <History size={24} /> Histórico de Movimentações de Estoque (Ledger)
        </h1>
        <p className="text-xs text-dark/60">
          Registro de auditoria para todas as entradas, saídas, vendas presenciais, vendas online e cancelamentos.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-background p-4 rounded shadow-sm border border-dark/10 flex flex-col md:flex-row gap-4 justify-between">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-3 text-dark/40" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por produto, SKU, pedido (NEK-000125), atendente ou observação..."
            className="w-full pl-10 pr-4 py-2 border border-dark/20 text-xs rounded outline-none focus:border-dark"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="border border-dark/20 py-2 px-3 text-xs rounded outline-none bg-background cursor-pointer"
        >
          <option value="todos">Todos os Tipos de Movimentação</option>
          <option value="venda_online">Venda Online</option>
          <option value="venda_presencial">Venda Presencial</option>
          <option value="conversao_reserva">Conversão de Reserva</option>
          <option value="cancelamento">Cancelamento</option>
          <option value="entrada">Entrada de Estoque</option>
          <option value="ajuste_manual">Ajuste Manual</option>
          <option value="correcao_admin">Correção Admin</option>
        </select>
      </div>

      {/* Ledger Table */}
      <div className="bg-background rounded shadow-sm border border-dark/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-dark/10 uppercase tracking-wider text-dark/60 bg-surface">
              <tr>
                <th className="p-3">Data / Hora</th>
                <th className="p-3">Produto / Variante</th>
                <th className="p-3">Tipo</th>
                <th className="p-3 text-center">Quantidade</th>
                <th className="p-3 text-center">Estoque Ant. &rarr; Novo</th>
                <th className="p-3">Usuário / Admin</th>
                <th className="p-3">Pedido Relacionado</th>
                <th className="p-3">Observação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark/5">
              {filteredLedger.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-dark/60">
                    Nenhum registro de movimentação encontrado.
                  </td>
                </tr>
              ) : (
                filteredLedger.map((item) => {
                  const p = products.find((prod) => prod.id === item.product_id);
                  const v = variants.find((varItem) => varItem.id === item.variant_id);

                  return (
                    <tr key={item.id} className="hover:bg-surface/50">
                      <td className="p-3 font-mono">{new Date(item.created_at).toLocaleString('pt-BR')}</td>
                      <td className="p-3">
                        <p className="font-semibold text-dark">{p?.name || item.product_name || 'Produto'}</p>
                        <p className="text-[11px] text-dark/60 uppercase">
                          SKU: {v?.sku || '-'} | {v?.color_name || ''} {v?.size ? `(${v.size})` : ''}
                        </p>
                      </td>
                      <td className="p-3">{getTypeBadge(item.type)}</td>
                      <td className="p-3 text-center font-bold text-dark">{item.quantity}</td>
                      <td className="p-3 text-center font-mono">
                        {item.previous_stock} &rarr; <span className="font-bold">{item.new_stock}</span>
                      </td>
                      <td className="p-3 font-medium text-dark/80">{item.user_admin}</td>
                      <td className="p-3 font-mono font-semibold text-dark">{item.related_order_id || '-'}</td>
                      <td className="p-3 text-dark/70">{item.observation || '-'}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
