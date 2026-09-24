import React, { useState, useEffect } from 'react';
import { useSelection } from '../context/SelectionContext';
import { Link } from 'react-router-dom';
import { storeService } from '../services/storeService';
import type { PaymentMethod, Order } from '../types/store';
import { CheckCircle2, AlertTriangle, Loader2, ArrowLeft, Send, MapPin } from 'lucide-react';

export const Checkout = () => {
  const { items, total: cartSubtotal, removeItem } = useSelection();

  // Personal Info State
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientCpf, setClientCpf] = useState('');
  const [clientPhone, setClientPhone] = useState('');

  // Address State — Pre-filled defaults for frequent local buyers (Rio Pardo de Minas - Sede)
  const [cep, setCep] = useState('39530-000');
  const [address, setAddress] = useState('');
  const [number, setNumber] = useState('');
  const [complement, setComplement] = useState('');
  const [bairro, setBairro] = useState('Centro');
  const [city, setCity] = useState('Rio Pardo de Minas');
  const [state, setState] = useState('MG');
  const [cepValidated, setCepValidated] = useState(true);
  const [cepLoading, setCepLoading] = useState(false);
  const [cepNotice, setCepNotice] = useState<string | null>(null);

  // Delivery & Payment State
  const [deliveryOption, setDeliveryOption] = useState('retirada_ou_envio');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix');

  // Order Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  // Auto ViaCEP lookup
  const handleCepBlur = async () => {
    const cleanCep = cep.replace(/\D/g, '');
    if (cleanCep.length !== 8) return;

    setCepLoading(true);
    setCepNotice(null);

    const result = await storeService.lookupCep(cleanCep);
    setCepLoading(false);

    if (result.success && result.data) {
      setAddress(result.data.logradouro || address);
      setBairro(result.data.bairro || bairro);
      setCity(result.data.localidade || city);
      setState(result.data.uf || state);
      setCepValidated(true);
    } else {
      setCepValidated(false);
      setCepNotice(
        result.message ||
          'A localização não pôde ser validada automaticamente. Preencha os campos e o pedido passará por conferência administrativa.'
      );
    }
  };

  useEffect(() => {
    const cleanCep = cep.replace(/\D/g, '');
    if (cleanCep.length === 8 && cep !== '39530-000' && cep !== '39550-000' && cep !== '39560-000') {
      handleCepBlur();
    }
  }, [cep]);

  // Recalculate discount
  const { discountPercentage, discountAmount, total } = storeService.calculateDiscount(
    cartSubtotal,
    paymentMethod,
    city,
    state,
    cepValidated
  );

  // Handle Order Submit & WhatsApp Dispatch
  const handleFinalizeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!clientName.trim() || !clientPhone.trim()) {
      setErrorMessage('Por favor, informe seu Nome Completo e Celular / WhatsApp.');
      return;
    }

    if (!cep.trim() || !address.trim() || !city.trim() || !state.trim()) {
      setErrorMessage('Por favor, informe o CEP e Endereço de entrega.');
      return;
    }

    if (items.length === 0) {
      setErrorMessage('Seu carrinho está vazio.');
      return;
    }

    setIsSubmitting(true);

    try {
      const orderItems = items.map((i) => ({
        product_id: i.product.id,
        size: i.size,
        color: i.color,
        quantity: i.quantity,
        unit_price: i.product.price,
        product_name: i.product.name
      }));

      // 1. Create order & reserve stock in DB FIRST
      const result = storeService.createOrderWithReservation({
        client_name: clientName,
        client_email: clientEmail,
        client_cpf: clientCpf,
        client_phone: clientPhone,
        cep,
        address,
        number,
        complement,
        bairro,
        city,
        state,
        cep_validated: cepValidated,
        delivery_option: deliveryOption,
        payment_method: paymentMethod,
        items: orderItems
      });

      if (!result.success || !result.order) {
        setErrorMessage(result.message || 'Erro ao registrar pedido. Tente novamente.');
        setIsSubmitting(false);
        return;
      }

      const order = result.order;
      setCreatedOrder(order);

      // 2. Format WhatsApp URL with encoded payload
      const whatsappUrl = storeService.formatWhatsAppMessage(order);

      // 3. Clear cart items
      items.forEach((item) => removeItem(item.product.id, item.size, item.color));

      // 4. Open WhatsApp
      window.open(whatsappUrl, '_blank');
    } catch (err) {
      console.error('Error during checkout:', err);
      setErrorMessage('Ocorreu um erro inesperado. Por favor tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Render Confirmation State if order created
  if (createdOrder) {
    const waUrl = storeService.formatWhatsAppMessage(createdOrder);
    return (
      <div className="min-h-screen bg-surface pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-2xl text-center bg-background p-8 lg:p-12 shadow-lg border border-dark/10">
          <CheckCircle2 size={64} className="mx-auto text-emerald-600 mb-4 animate-bounce" />
          <span className="text-xs uppercase tracking-widest text-dark/60 font-semibold">Pedido Registrado com Sucesso!</span>
          <h1 className="text-3xl font-semibold mt-2 mb-4">Pedido #{createdOrder.id}</h1>

          <p className="text-sm text-dark/80 mb-6 leading-relaxed">
            Seu pedido foi registrado em nosso banco de dados e suas peças já foram <strong>reservadas temporariamente</strong>.
          </p>

          <div className="bg-surface p-4 text-left rounded mb-6 text-xs space-y-2 border border-dark/10">
            <p><strong>Cliente:</strong> {createdOrder.client_name}</p>
            <p><strong>Telefone:</strong> {createdOrder.client_phone}</p>
            <p><strong>Forma de Pagamento:</strong> {createdOrder.payment_method.toUpperCase()}</p>
            <p><strong>Total:</strong> R$ {createdOrder.total.toFixed(2).replace('.', ',')}</p>
            <p><strong>Endereço:</strong> {createdOrder.address}, {createdOrder.number} - {createdOrder.city}/{createdOrder.state}</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              className="bg-emerald-600 hover:bg-emerald-700 text-white py-4 px-8 font-semibold uppercase tracking-wider text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <Send size={18} />
              Reabrir WhatsApp
            </a>
            <Link
              to="/"
              className="border border-dark text-dark hover:bg-dark hover:text-background py-4 px-8 font-semibold uppercase tracking-wider text-sm transition-colors"
            >
              Voltar à Loja
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="flex items-center gap-2 mb-6">
          <Link to="/" className="text-xs uppercase tracking-widest text-dark/60 hover:text-dark flex items-center gap-1">
            <ArrowLeft size={14} /> Voltar para a loja
          </Link>
        </div>

        <h1 className="text-3xl font-semibold mb-8 text-dark">Finalizar Compra</h1>

        {errorMessage && (
          <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 text-red-700 text-sm flex items-center gap-3">
            <AlertTriangle size={20} className="flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleFinalizeOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
          {/* Form Side */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* Dados Pessoais */}
            <section className="bg-background p-6 lg:p-8 shadow-sm border border-dark/5">
              <h2 className="text-lg font-semibold mb-6 uppercase tracking-wider border-b border-dark/10 pb-3">
                1. Dados Pessoais
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-dark/70 mb-1">Nome Completo *</label>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Ex: Maria da Silva"
                    className="border border-dark/20 p-3 w-full outline-none focus:border-dark text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-dark/70 mb-1">Celular / WhatsApp *</label>
                  <input
                    type="tel"
                    required
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="(38) 99999-9999"
                    className="border border-dark/20 p-3 w-full outline-none focus:border-dark text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-dark/70 mb-1">E-mail</label>
                  <input
                    type="email"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="seuemail@exemplo.com"
                    className="border border-dark/20 p-3 w-full outline-none focus:border-dark text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-dark/70 mb-1">CPF (opcional)</label>
                  <input
                    type="text"
                    value={clientCpf}
                    onChange={(e) => setClientCpf(e.target.value)}
                    placeholder="000.000.000-00"
                    className="border border-dark/20 p-3 w-full outline-none focus:border-dark text-sm"
                  />
                </div>
              </div>
            </section>

            {/* Endereço de Entrega */}
            <section className="bg-background p-6 lg:p-8 shadow-sm border border-dark/5">
              <h2 className="text-lg font-semibold mb-6 uppercase tracking-wider border-b border-dark/10 pb-3">
                2. Entrega e Endereço
              </h2>

              {/* Seleção Rápida de Cidades Frequentes */}
              <div className="mb-6 bg-surface p-4 rounded border border-dark/10">
                <label className="block text-xs font-semibold uppercase tracking-wider text-dark/80 mb-2.5 flex items-center gap-1.5">
                  <MapPin size={14} className="text-emerald-600" />
                  Cidades Frequentes (Clique para selecionar rapidamente):
                </label>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCep('39530-000');
                      setCity('Rio Pardo de Minas');
                      setState('MG');
                      setBairro('Centro');
                      setCepValidated(true);
                      setCepNotice(null);
                    }}
                    className={`px-3 py-2 rounded text-xs font-semibold transition-all border ${
                      storeService.normalizeText(city) === 'rio pardo de minas'
                        ? 'bg-dark text-background border-dark shadow-sm'
                        : 'bg-background text-dark border-dark/20 hover:border-dark'
                    }`}
                  >
                    Rio Pardo de Minas (10% OFF Pix)
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setCep('39550-000');
                      setCity('Taiobeiras');
                      setState('MG');
                      setBairro('Centro');
                      setCepValidated(true);
                      setCepNotice(null);
                    }}
                    className={`px-3 py-2 rounded text-xs font-semibold transition-all border ${
                      storeService.normalizeText(city) === 'taiobeiras'
                        ? 'bg-dark text-background border-dark shadow-sm'
                        : 'bg-background text-dark border-dark/20 hover:border-dark'
                    }`}
                  >
                    Taiobeiras (5% OFF Pix)
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setCep('39560-000');
                      setCity('Salinas');
                      setState('MG');
                      setBairro('Centro');
                      setCepValidated(true);
                      setCepNotice(null);
                    }}
                    className={`px-3 py-2 rounded text-xs font-semibold transition-all border ${
                      storeService.normalizeText(city) === 'salinas'
                        ? 'bg-dark text-background border-dark shadow-sm'
                        : 'bg-background text-dark border-dark/20 hover:border-dark'
                    }`}
                  >
                    Salinas (5% OFF Pix)
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setCep('');
                      setCity('');
                      setState('');
                      setBairro('');
                      setCepValidated(false);
                      setCepNotice(null);
                    }}
                    className={`px-3 py-2 rounded text-xs font-semibold transition-all border ${
                      !['rio pardo de minas', 'taiobeiras', 'salinas'].includes(storeService.normalizeText(city))
                        ? 'bg-dark text-background border-dark shadow-sm'
                        : 'bg-background text-dark border-dark/20 hover:border-dark'
                    }`}
                  >
                    Outra Cidade (Digitar CEP)
                  </button>
                </div>
              </div>

              {cepNotice && (
                <div className="mb-4 bg-amber-50 border-l-4 border-amber-500 p-3 text-amber-800 text-xs flex items-center gap-2">
                  <AlertTriangle size={16} className="flex-shrink-0" />
                  <span>{cepNotice}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="relative">
                  <label className="block text-xs font-semibold uppercase text-dark/70 mb-1">CEP *</label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={cep}
                      maxLength={9}
                      onChange={(e) => setCep(e.target.value)}
                      onBlur={handleCepBlur}
                      placeholder="39530-000"
                      className="border border-dark/20 p-3 w-full outline-none focus:border-dark text-sm pr-10"
                    />
                    {cepLoading && (
                      <Loader2 size={18} className="absolute right-3 top-3.5 animate-spin text-dark/50" />
                    )}
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold uppercase text-dark/70 mb-1">Logradouro / Endereço *</label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Rua, Avenida, etc."
                    className="border border-dark/20 p-3 w-full outline-none focus:border-dark text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-dark/70 mb-1">Número *</label>
                  <input
                    type="text"
                    required
                    value={number}
                    onChange={(e) => setNumber(e.target.value)}
                    placeholder="123"
                    className="border border-dark/20 p-3 w-full outline-none focus:border-dark text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-dark/70 mb-1">Complemento</label>
                  <input
                    type="text"
                    value={complement}
                    onChange={(e) => setComplement(e.target.value)}
                    placeholder="Apto 101, Bloco B"
                    className="border border-dark/20 p-3 w-full outline-none focus:border-dark text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-dark/70 mb-1">Bairro *</label>
                  <input
                    type="text"
                    required
                    value={bairro}
                    onChange={(e) => setBairro(e.target.value)}
                    placeholder="Centro"
                    className="border border-dark/20 p-3 w-full outline-none focus:border-dark text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-dark/70 mb-1">Cidade / UF *</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Rio Pardo de Minas"
                      className="border border-dark/20 p-3 w-3/4 outline-none focus:border-dark text-sm"
                    />
                    <input
                      type="text"
                      required
                      value={state}
                      maxLength={2}
                      onChange={(e) => setState(e.target.value.toUpperCase())}
                      placeholder="MG"
                      className="border border-dark/20 p-3 w-1/4 outline-none focus:border-dark text-sm text-center uppercase"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Forma de Pagamento */}
            <section className="bg-background p-6 lg:p-8 shadow-sm border border-dark/5">
              <h2 className="text-lg font-semibold mb-6 uppercase tracking-wider border-b border-dark/10 pb-3">
                3. Forma de Pagamento
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <label
                  className={`border p-4 flex flex-col justify-between cursor-pointer transition-all ${
                    paymentMethod === 'pix' ? 'border-dark bg-dark/5 ring-1 ring-dark' : 'border-dark/20 hover:border-dark'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'pix'}
                      onChange={() => setPaymentMethod('pix')}
                      className="accent-dark"
                    />
                    <span className="font-semibold text-sm">PIX</span>
                  </div>
                  <span className="text-xs text-emerald-700 font-medium bg-emerald-50 px-2 py-1 rounded border border-emerald-200">
                    {city && state && storeService.normalizeText(city) === 'rio pardo de minas' && storeService.normalizeText(state) === 'mg'
                      ? '10% OFF (Rio Pardo)'
                      : '5% OFF (Outros CEPs)'}
                  </span>
                </label>

                <label
                  className={`border p-4 flex flex-col justify-between cursor-pointer transition-all ${
                    paymentMethod === 'cartao' ? 'border-dark bg-dark/5 ring-1 ring-dark' : 'border-dark/20 hover:border-dark'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'cartao'}
                      onChange={() => setPaymentMethod('cartao')}
                      className="accent-dark"
                    />
                    <span className="font-semibold text-sm">Cartão de Crédito</span>
                  </div>
                  <span className="text-[11px] text-dark/60 mt-2">Sem desconto adicional</span>
                </label>

                <label
                  className={`border p-4 flex flex-col justify-between cursor-pointer transition-all ${
                    paymentMethod === 'dinheiro' ? 'border-dark bg-dark/5 ring-1 ring-dark' : 'border-dark/20 hover:border-dark'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'dinheiro'}
                      onChange={() => setPaymentMethod('dinheiro')}
                      className="accent-dark"
                    />
                    <span className="font-semibold text-sm">Dinheiro</span>
                  </div>
                  <span className="text-[11px] text-dark/60 mt-2">Pagamento na entrega/retirada</span>
                </label>
              </div>
            </section>
          </div>

          {/* Resumo Side */}
          <div className="lg:col-span-1">
            <div className="bg-background p-6 lg:p-8 shadow-sm border border-dark/10 sticky top-24">
              <h2 className="text-lg font-semibold mb-6 uppercase tracking-wider border-b border-dark/10 pb-3">
                Resumo do Pedido
              </h2>

              <div className="flex flex-col gap-4 mb-6 max-h-[280px] overflow-y-auto pr-1">
                {items.length === 0 ? (
                  <p className="text-sm text-dark/60 text-center py-4">Seu carrinho está vazio.</p>
                ) : (
                  items.map((item, idx) => (
                    <div key={idx} className="flex gap-3 text-xs border-b border-dark/5 pb-3">
                      <div className="w-14 aspect-[3/4] bg-surface flex-shrink-0">
                        <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 flex flex-col justify-between py-0.5">
                        <div>
                          <p className="font-medium text-dark leading-tight">{item.product.name}</p>
                          <p className="text-[11px] text-dark/60 uppercase mt-0.5">
                            {item.color} | {item.size} | Qtd: {item.quantity}
                          </p>
                        </div>
                        <p className="font-semibold text-dark">
                          R$ {(item.product.price * item.quantity).toFixed(2).replace('.', ',')}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="border-t border-dark/10 pt-4 mb-6 flex flex-col gap-2 text-sm">
                <div className="flex justify-between text-dark/70">
                  <span>Subtotal</span>
                  <span>R$ {cartSubtotal.toFixed(2).replace('.', ',')}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium bg-emerald-50 p-2 rounded">
                    <span>Desconto Pix ({discountPercentage}%)</span>
                    <span>- R$ {discountAmount.toFixed(2).replace('.', ',')}</span>
                  </div>
                )}

                <div className="flex justify-between text-xs text-dark/60">
                  <span>Entrega</span>
                  <span>A combinar no WhatsApp</span>
                </div>

                <div className="flex justify-between text-lg font-bold mt-3 pt-3 border-t border-dark/10 text-dark">
                  <span>Total Final</span>
                  <span>R$ {total.toFixed(2).replace('.', ',')}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={items.length === 0 || isSubmitting}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-4 font-semibold uppercase tracking-widest text-xs flex items-center justify-center gap-2 transition-all disabled:opacity-50 shadow-md"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Reservando Pedido...
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    Finalizar Pedido pelo WhatsApp
                  </>
                )}
              </button>

              <p className="text-[11px] text-center text-dark/50 mt-3">
                * Seu pedido será registrado e o estoque reservado antes de abrir o WhatsApp.
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
