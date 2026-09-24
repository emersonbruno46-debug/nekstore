import React, { useState, useEffect } from 'react';
import { storeService } from '../../services/storeService';
import type { Order, OrderStatus } from '../../types/store';
import {
  Search,
  Filter,
  Eye,
  Copy,
  Send,
  CheckCircle2,
  XCircle,
  Check,
  AlertTriangle
} from 'lucide-react';

export const AdminOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('todos');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [attendantNotes, setAttendantNotes] = useState('');
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const reloadOrders = () => {
    setOrders(storeService.getOrders());
  };

  useEffect(() => {
    reloadOrders();
  }, []);

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.client_phone.includes(searchTerm) ||
      o.city.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'todos' || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleUpdateStatus = (orderId: string, status: OrderStatus) => {
    setStatusFeedback(null);

    if (status === 'cancelado') {
      if (!window.confirm(`Tem certeza de que deseja cancelar o pedido ${orderId}? As unidades reservadas voltarão ao estoque.`)) {
        return;
      }
    }

    const res = storeService.updateOrderStatus(orderId, status, attendantNotes);
    if (res.success && res.order) {
      setSelectedOrder(res.order);
      reloadOrders();
      setStatusFeedback({ type: 'success', text: `Status do pedido ${orderId} atualizado para ${status.replace(/_/g, ' ')}.` });
    } else {
      setStatusFeedback({ type: 'error', text: res.message || 'Não foi possível alterar o status deste pedido.' });
    }
  };

  const handleCopyPhone = (phone: string) => {
    navigator.clipboard.writeText(phone);
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-dark">Gestão de Pedidos & Reservas</h1>
          <p className="text-xs text-dark/60">Consulte, confirme pagamentos, cancele ou abra conversas no WhatsApp.</p>
        </div>
      </div>

      {statusFeedback && (
        <div
          className={`p-4 rounded text-xs flex items-center gap-2 border font-semibold ${
            statusFeedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-red-50 text-red-800 border-red-200'
          }`}
        >
          {statusFeedback.type === 'success' ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
          <span>{statusFeedback.text}</span>
        </div>
      )}

      {/* Filters Bar */}
      <div className="bg-background p-4 rounded shadow-sm border border-dark/10 flex flex-col md:flex-row gap-4 justify-between">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-3 text-dark/40" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por ID (NEK-000125), cliente, telefone ou cidade..."
            className="w-full pl-10 pr-4 py-2 border border-dark/20 text-xs rounded outline-none focus:border-dark"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter size={16} className="text-dark/60" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-dark/20 py-2 px-3 text-xs rounded outline-none bg-background cursor-pointer"
          >
            <option value="todos">Todos os Status</option>
            <option value="aguardando_contato">Aguardando Contato</option>
            <option value="aguardando_pagamento">Aguardando Pagamento</option>
            <option value="pagamento_confirmado">Pagamento Confirmado</option>
            <option value="pedido_confirmado">Pedido Confirmado</option>
            <option value="em_preparacao">Em Preparação</option>
            <option value="pronto_retirada_envio">Pronto Retirada/Envio</option>
            <option value="concluido">Concluído</option>
            <option value="cancelado">Cancelado</option>
            <option value="reserva_expirada">Reserva Expirada</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-background rounded shadow-sm border border-dark/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-dark/10 uppercase tracking-wider text-dark/60 bg-surface">
              <tr>
                <th className="p-3">Número</th>
                <th className="p-3">Cliente</th>
                <th className="p-3">Telefone</th>
                <th className="p-3">Cidade / UF</th>
                <th className="p-3">Data</th>
                <th className="p-3">Total</th>
                <th className="p-3">Pagamento</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark/5">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-dark/60">
                    Nenhum pedido encontrado com os filtros aplicados.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-surface/50 transition-colors">
                    <td className="p-3 font-semibold text-dark">{order.id}</td>
                    <td className="p-3 font-medium">{order.client_name}</td>
                    <td className="p-3">{order.client_phone}</td>
                    <td className="p-3">
                      {order.city}/{order.state}
                    </td>
                    <td className="p-3">{new Date(order.created_at).toLocaleString('pt-BR')}</td>
                    <td className="p-3 font-semibold text-dark">R$ {order.total.toFixed(2).replace('.', ',')}</td>
                    <td className="p-3 uppercase">{order.payment_method}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-1 rounded-full text-[10px] font-semibold uppercase ${
                          order.status === 'pagamento_confirmado' || order.status === 'concluido'
                            ? 'bg-emerald-100 text-emerald-800'
                            : order.status === 'cancelado' || order.status === 'reserva_expirada'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {order.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => {
                          setSelectedOrder(order);
                          setAttendantNotes(order.attendant_notes || '');
                        }}
                        className="bg-dark text-background hover:bg-dark/90 px-3 py-1.5 rounded text-[11px] font-semibold uppercase flex items-center gap-1 ml-auto"
                      >
                        <Eye size={14} /> Detalhes
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-dark/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-background max-w-3xl w-full max-h-[90vh] rounded shadow-xl border border-dark/10 flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
            {/* Header */}
            <div className="p-6 border-b border-dark/10 flex justify-between items-center bg-surface">
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-bold">Pedido #{selectedOrder.id}</h2>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${
                      selectedOrder.status === 'pagamento_confirmado' || selectedOrder.status === 'concluido'
                        ? 'bg-emerald-100 text-emerald-800'
                        : selectedOrder.status === 'cancelado' || selectedOrder.status === 'reserva_expirada'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {selectedOrder.status.replace(/_/g, ' ')}
                  </span>
                </div>
                <p className="text-xs text-dark/60 mt-1">
                  Criado em: {new Date(selectedOrder.created_at).toLocaleString('pt-BR')}
                </p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-dark/60 hover:text-dark text-xl font-bold p-2"
              >
                ✕
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto flex-1 space-y-6 text-xs">
              {/* Customer & Shipping */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-surface p-4 rounded border border-dark/5">
                <div>
                  <h3 className="font-semibold uppercase text-dark/70 mb-2">Dados do Cliente</h3>
                  <p className="font-medium text-sm text-dark">{selectedOrder.client_name}</p>
                  <p className="text-dark/80 mt-1">Telefone: {selectedOrder.client_phone}</p>
                  {selectedOrder.client_email && <p className="text-dark/80">E-mail: {selectedOrder.client_email}</p>}
                  {selectedOrder.client_cpf && <p className="text-dark/80">CPF: {selectedOrder.client_cpf}</p>}
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => handleCopyPhone(selectedOrder.client_phone)}
                      className="bg-surface border border-dark/20 hover:border-dark px-3 py-1.5 rounded flex items-center gap-1 text-[11px] font-semibold"
                    >
                      {copiedPhone ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                      {copiedPhone ? 'Copiado!' : 'Copiar Telefone'}
                    </button>
                    <a
                      href={storeService.formatWhatsAppMessage(selectedOrder)}
                      target="_blank"
                      rel="noreferrer"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded flex items-center gap-1 text-[11px] font-semibold"
                    >
                      <Send size={14} /> Abrir WhatsApp
                    </a>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold uppercase text-dark/70 mb-2">Modalidade & Endereço</h3>
                  <p className="font-semibold text-dark uppercase mb-1">
                    {selectedOrder.delivery_option === 'retirada_loja'
                      ? 'Retirada em Loja Física (Rio Pardo)'
                      : 'Entrega em Domicílio'}
                  </p>
                  <p className="text-dark/80">
                    {selectedOrder.address}, {selectedOrder.number}
                    {selectedOrder.complement ? ` - ${selectedOrder.complement}` : ''}
                  </p>
                  <p className="text-dark/80">Bairro: {selectedOrder.bairro}</p>
                  <p className="text-dark/80">
                    Cidade/UF: {selectedOrder.city} - {selectedOrder.state}
                  </p>
                  <p className="text-dark/80">CEP: {selectedOrder.cep}</p>
                </div>
              </div>

              {/* Items List */}
              <div>
                <h3 className="font-semibold uppercase text-dark/70 mb-3">Itens do Pedido</h3>
                <div className="border border-dark/10 rounded overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-surface border-b border-dark/10 uppercase tracking-wider text-dark/60">
                      <tr>
                        <th className="p-2.5">Produto</th>
                        <th className="p-2.5">Variação</th>
                        <th className="p-2.5">Qtd</th>
                        <th className="p-2.5 text-right">Preço Un.</th>
                        <th className="p-2.5 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dark/5">
                      {selectedOrder.items.map((item, idx) => (
                        <tr key={idx}>
                          <td className="p-2.5 font-medium">{item.product_name}</td>
                          <td className="p-2.5 uppercase">
                            {item.color_name} | {item.size}
                          </td>
                          <td className="p-2.5">{item.quantity}</td>
                          <td className="p-2.5 text-right">R$ {item.unit_price.toFixed(2).replace('.', ',')}</td>
                          <td className="p-2.5 text-right font-semibold">
                            R$ {(item.unit_price * item.quantity).toFixed(2).replace('.', ',')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Totals & Notes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div>
                  <label className="block font-semibold uppercase text-dark/70 mb-1">Observações do Atendente</label>
                  <textarea
                    rows={3}
                    value={attendantNotes}
                    onChange={(e) => setAttendantNotes(e.target.value)}
                    placeholder="Adicione observações ou histórico de atendimento..."
                    className="w-full p-2.5 border border-dark/20 rounded text-xs outline-none focus:border-dark"
                  />
                </div>

                <div className="bg-surface p-4 rounded border border-dark/10 space-y-2 text-right">
                  <div className="flex justify-between text-dark/70">
                    <span>Subtotal:</span>
                    <span>R$ {selectedOrder.subtotal.toFixed(2).replace('.', ',')}</span>
                  </div>
                  {selectedOrder.discount_amount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-medium">
                      <span>Desconto Pix ({selectedOrder.discount_percentage}%):</span>
                      <span>- R$ {selectedOrder.discount_amount.toFixed(2).replace('.', ',')}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-bold text-dark pt-2 border-t border-dark/10">
                    <span>Total Final:</span>
                    <span>R$ {selectedOrder.total.toFixed(2).replace('.', ',')}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="p-4 bg-surface border-t border-dark/10 flex flex-wrap gap-2 justify-end">
              <button
                onClick={() => handleUpdateStatus(selectedOrder.id, 'aguardando_pagamento')}
                className="px-3 py-2 border border-amber-600 text-amber-700 hover:bg-amber-50 rounded font-semibold uppercase text-[11px]"
              >
                Aguardando Pagamento
              </button>
              <button
                onClick={() => handleUpdateStatus(selectedOrder.id, 'pagamento_confirmado')}
                className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-semibold uppercase text-[11px] flex items-center gap-1"
              >
                <CheckCircle2 size={14} /> Confirmar Pagamento
              </button>
              <button
                onClick={() => handleUpdateStatus(selectedOrder.id, 'concluido')}
                className="px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded font-semibold uppercase text-[11px]"
              >
                Concluir Pedido
              </button>
              <button
                onClick={() => handleUpdateStatus(selectedOrder.id, 'cancelado')}
                className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded font-semibold uppercase text-[11px] flex items-center gap-1"
              >
                <XCircle size={14} /> Cancelar Pedido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
