import React, { useState, useEffect } from 'react';
import { storeService } from '../../services/storeService';
import type { Order, ProductVariant } from '../../types/store';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Clock,
  CheckCircle2,
  AlertTriangle,
  PackageX,
  Sparkles,
  ArrowRight,
  TrendingUp
} from 'lucide-react';

export const AdminDashboard = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [settings, setSettings] = useState(storeService.getSettings());
  const [aiUsage, setAiUsage] = useState(storeService.getAiUsage());

  useEffect(() => {
    setOrders(storeService.getOrders());
    setVariants(storeService.getVariants());
    setSettings(storeService.getSettings());
    setAiUsage(storeService.getAiUsage());
  }, []);

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayOrders = orders.filter((o) => o.created_at.slice(0, 10) === todayStr);

  const pendingPaymentsCount = orders.filter(
    (o) => o.status === 'aguardando_contato' || o.status === 'aguardando_pagamento'
  ).length;

  const confirmedSalesCount = orders.filter(
    (o) => o.status === 'pagamento_confirmado' || o.status === 'pedido_confirmado' || o.status === 'concluido'
  ).length;

  const activeReservationsCount = orders.filter((o) => o.status === 'aguardando_contato').length;

  const lowStockVariants = variants.filter((v) => {
    const available = storeService.getAvailableStock(v.id);
    return available > 0 && available <= settings.low_stock_threshold;
  });

  const outOfStockVariants = variants.filter((v) => storeService.getAvailableStock(v.id) === 0);

  const totalSalesRevenue = orders
    .filter((o) => o.status === 'pagamento_confirmado' || o.status === 'concluido')
    .reduce((acc, o) => acc + o.total, 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-dark">Painel Visão Geral</h1>
        <p className="text-xs text-dark/60">Acompanhamento das vendas, reservas, estoque e inteligência artificial.</p>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-background p-6 rounded shadow-sm border border-dark/10 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold uppercase text-dark/60">Pedidos Hoje</span>
            <p className="text-2xl font-bold mt-1">{todayOrders.length}</p>
          </div>
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded flex items-center justify-center">
            <ShoppingBag size={24} />
          </div>
        </div>

        <div className="bg-background p-6 rounded shadow-sm border border-dark/10 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold uppercase text-dark/60">Aguardando Pagamento</span>
            <p className="text-2xl font-bold mt-1 text-amber-600">{pendingPaymentsCount}</p>
          </div>
          <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded flex items-center justify-center">
            <Clock size={24} />
          </div>
        </div>

        <div className="bg-background p-6 rounded shadow-sm border border-dark/10 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold uppercase text-dark/60">Vendas Confirmadas</span>
            <p className="text-2xl font-bold mt-1 text-emerald-600">{confirmedSalesCount}</p>
          </div>
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded flex items-center justify-center">
            <CheckCircle2 size={24} />
          </div>
        </div>

        <div className="bg-background p-6 rounded shadow-sm border border-dark/10 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold uppercase text-dark/60">Faturamento Real</span>
            <p className="text-2xl font-bold mt-1 text-dark">
              R$ {totalSalesRevenue.toFixed(2).replace('.', ',')}
            </p>
          </div>
          <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded flex items-center justify-center">
            <TrendingUp size={24} />
          </div>
        </div>
      </div>

      {/* Second Row: Stock Alerts & AI Usage */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Low Stock Warning */}
        <div className="bg-background p-6 rounded shadow-sm border border-dark/10 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-sm uppercase text-dark">Alerta de Estoque Baixo</h3>
            <AlertTriangle size={20} className="text-amber-500" />
          </div>
          <div className="text-3xl font-bold text-amber-600 mb-2">{lowStockVariants.length} variantes</div>
          <p className="text-xs text-dark/60 mb-4">
            Variantes com quantidade igual ou inferior a {settings.low_stock_threshold} unidades.
          </p>
          <Link
            to="/admin/estoque"
            className="text-xs font-semibold uppercase tracking-wider text-dark hover:underline flex items-center gap-1"
          >
            Ver no estoque &rarr;
          </Link>
        </div>

        {/* Esgotados */}
        <div className="bg-background p-6 rounded shadow-sm border border-dark/10 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-sm uppercase text-dark">Variantes Esgotadas</h3>
            <PackageX size={20} className="text-red-500" />
          </div>
          <div className="text-3xl font-bold text-red-600 mb-2">{outOfStockVariants.length} variantes</div>
          <p className="text-xs text-dark/60 mb-4">Variantes sem unidades disponíveis para venda online e presencial.</p>
          <Link
            to="/admin/estoque"
            className="text-xs font-semibold uppercase tracking-wider text-dark hover:underline flex items-center gap-1"
          >
            Repor estoque &rarr;
          </Link>
        </div>

        {/* AI Usage Card */}
        <div className="bg-background p-6 rounded shadow-sm border border-dark/10 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-sm uppercase text-dark">Cota de Fotos IA (Mensal)</h3>
            <Sparkles size={20} className="text-indigo-600" />
          </div>
          <div>
            <div className="flex justify-between items-baseline mb-2">
              <span className="text-2xl font-bold">
                {aiUsage.aiUsed} / {settings.ai_monthly_limit}
              </span>
              <span className="text-xs text-dark/60">
                {settings.ai_monthly_limit - aiUsage.aiUsed} restantes
              </span>
            </div>
            <div className="w-full bg-surface h-2 rounded-full overflow-hidden mb-4">
              <div
                className="bg-indigo-600 h-full rounded-full transition-all"
                style={{
                  width: `${Math.min(100, (aiUsage.aiUsed / settings.ai_monthly_limit) * 100)}%`
                }}
              />
            </div>
          </div>
          <p className="text-xs text-dark/60">Remoção de fundo: {aiUsage.bgRemovalUsed} efetuadas este mês.</p>
        </div>
      </div>

      {/* Recent Orders Section */}
      <div className="bg-background p-6 rounded shadow-sm border border-dark/10">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-semibold text-base uppercase text-dark">Últimos Pedidos Recebidos</h3>
          <Link
            to="/admin/pedidos"
            className="text-xs font-semibold uppercase text-dark/70 hover:text-dark flex items-center gap-1"
          >
            Ver todos &rarr;
          </Link>
        </div>

        {orders.length === 0 ? (
          <p className="text-sm text-dark/60 text-center py-8">Nenhum pedido cadastrado até o momento.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-dark/10 uppercase tracking-wider text-dark/60 bg-surface">
                <tr>
                  <th className="p-3">Número</th>
                  <th className="p-3">Cliente</th>
                  <th className="p-3">Telefone</th>
                  <th className="p-3">Data</th>
                  <th className="p-3">Total</th>
                  <th className="p-3">Pagamento</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark/5">
                {orders.slice(0, 5).map((order) => (
                  <tr key={order.id} className="hover:bg-surface/50">
                    <td className="p-3 font-semibold">{order.id}</td>
                    <td className="p-3 font-medium">{order.client_name}</td>
                    <td className="p-3">{order.client_phone}</td>
                    <td className="p-3">{new Date(order.created_at).toLocaleString('pt-BR')}</td>
                    <td className="p-3 font-semibold">R$ {order.total.toFixed(2).replace('.', ',')}</td>
                    <td className="p-3 uppercase">{order.payment_method}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-1 rounded-full text-[10px] font-semibold uppercase ${
                          order.status === 'pagamento_confirmado' || order.status === 'concluido'
                            ? 'bg-emerald-100 text-emerald-800'
                            : order.status === 'aguardando_contato'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {order.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
