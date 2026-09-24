import React, { useState } from 'react';
import { useSelection } from '../context/SelectionContext';
import { Link } from 'react-router-dom';
import { storeService } from '../services/storeService';
import type { PaymentMethod, Order } from '../types/store';
import { CheckCircle2, AlertTriangle, Loader2, ArrowLeft, Send, MapPin, Store, Truck } from 'lucide-react';

export const Checkout = () => {
  const { items, total: cartSubtotal, clearSelection } = useSelection();

  // Delivery Choice: 'retirada_loja' | 'entrega_domicilio'
  const [deliveryOption, setDeliveryOption] = useState<'retirada_loja' | 'entrega_domicilio'>('retirada_loja');

  // Personal Info State
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientCpf, setClientCpf] = useState('');
  const [clientPhone, setClientPhone] = useState('');

  // Address State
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

  // Payment Method State
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix');

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  // Auto ViaCEP lookup
  const handleCepBlur = async () => {
    if (deliveryOption !== 'entrega_domicilio') return;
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

  // Recalculate discount
  const targetCity = deliveryOption === 'retirada_loja' ? 'Rio Pardo de Minas' : city;
  const targetState = deliveryOption === 'retirada_loja' ? 'MG' : state;

  const { discountPercentage, discountAmount, total } = storeService.calculateDiscount(
    cartSubtotal,
    paymentMethod,
    targetCity,
    targetState,
    deliveryOption === 'retirada_loja' ? true : cepValidated
  );

  // Submit Handler
  const handleFinalizeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!clientName.trim() || !clientPhone.trim()) {
      setErrorMessage('Por favor, informe seu Nome Completo e Celular / WhatsApp.');
      return;
    }

    if (deliveryOption === 'entrega_domicilio') {
      if (!cep.trim() || !address.trim() || !city.trim() || !state.trim()) {
        setErrorMessage('Por favor, informe o CEP e o Endereço completo para entrega.');
        return;
      }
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
        quantity: i.quantity
      }));

      // 1. Save order & reserve stock BEFORE clearing cart
      const result = storeService.createOrderWithReservation({
        client_name: clientName,
        client_email: clientEmail,
        client_cpf: clientCpf,
        client_phone: clientPhone,
        cep: deliveryOption === 'retirada_loja' ? '39530-000' : cep,
        address: deliveryOption === 'retirada_loja' ? 'Retirada na Loja Física (Centro)' : address,
        number: deliveryOption === 'retirada_loja' ? '141' : number,
        complement: deliveryOption === 'retirada_loja' ? 'Balcão de Atendimento' : complement,
        bairro: deliveryOption === 'retirada_loja' ? 'Centro' : bairro,
        city: deliveryOption === 'retirada_loja' ? 'Rio Pardo de Minas' : city,
        state: deliveryOption === 'retirada_loja' ? 'MG' : state,
        cep_validated: deliveryOption === 'retirada_loja' ? true : cepValidated,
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

      // 2. Format WhatsApp URL
      const whatsappUrl = storeService.formatWhatsAppMessage(order);

      // 3. Clear cart AFTER success confirmation
      clearSelection();

      // 4. Open WhatsApp
      window.open(whatsappUrl, '_blank');
    } catch (err) {
      console.error('Error during checkout:', err);
      setErrorMessage('Ocorreu um erro inesperado ao salvar seu pedido. O carrinho foi preservado.');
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
          <span className="text-xs uppercase tracking-widest text-dark/60 font-semibold">
            Solicitação de Reserva Registrada!
          </span>
          <h1 className="text-3xl font-semibold mt-2 mb-4">Pedido #{createdOrder.id}</h1>

          <p className="text-sm text-dark/80 mb-6 leading-relaxed">
            Seu pedido foi salvo com sucesso em nosso sistema e as peças foram <strong>reservadas no estoque</strong>.
            Siga no WhatsApp para instrução de pagamento e retirada.
          </p>

          <div className="bg-surface p-4 text-left rounded mb-6 text-xs space-y-2 border border-dark/10">
            <p>
              <strong>Cliente:</strong> {createdOrder.client_name}
            </p>
            <p>
              <strong>WhatsApp:</strong> {createdOrder.client_phone}
            </p>
            <p>
              <strong>Pagamento:</strong> {createdOrder.payment_method.toUpperCase()}
            </p>
            <p>
              <strong>Total Final:</strong> R$ {createdOrder.total.toFixed(2).replace('.', ',')}
            </p>
            <p>
              <strong>Modalidade:</strong>{' '}
              {createdOrder.delivery_option === 'retirada_loja'
                ? 'Retirada em Loja Física (Rio Pardo de Minas)'
                : `${createdOrder.address}, ${createdOrder.number} - ${createdOrder.city}/${createdOrder.state}`}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              className="bg-emerald-600 hover:bg-emerald-700 text-white py-4 px-8 font-semibold uppercase tracking-wider text-xs flex items-center justify-center gap-2 transition-colors shadow-md"
            >
              <Send size={18} />
              Reabrir WhatsApp
            </a>
            <Link
              to="/"
              className="border border-dark text-dark hover:bg-dark hover:text-background py-4 px-8 font-semibold uppercase tracking-wider text-xs transition-colors"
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
          <Link
            to="/"
            className="text-xs uppercase tracking-widest text-dark/60 hover:text-dark flex items-center gap-1"
          >
            <ArrowLeft size={14} /> Voltar para a loja
          </Link>
        </div>

        <h1 className="text-3xl font-semibold mb-8 text-dark">Finalizar Pedido</h1>

        {errorMessage && (
          <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 text-red-700 text-xs flex items-center gap-3">
            <AlertTriangle size={20} className="flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleFinalizeOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
          {/* Form Side */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* Modalidade de Entrega/Retirada */}
            <section className="bg-background p-6 lg:p-8 shadow-sm border border-dark/5">
              <h2 className="text-base font-semibold mb-6 uppercase tracking-wider border-b border-dark/10 pb-3 text-dark">
                1. Modalidade de Recebimento
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label
                  className={`border p-4 rounded flex flex-col justify-between cursor-pointer transition-all ${
                    deliveryOption === 'retirada_loja'
                      ? 'border-dark bg-dark/5 ring-1 ring-dark'
                      : 'border-dark/20 hover:border-dark'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <input
                      type="radio"
                      name="deliveryOption"
                      checked={deliveryOption === 'retirada_loja'}
                      onChange={() => setDeliveryOption('retirada_loja')}
                      className="accent-dark"
                    />
                    <Store size={20} className="text-dark/80" />
                    <span className="font-semibold text-xs uppercase">Retirada na Loja</span>
                  </div>
                  <span className="text-[11px] text-dark/60 leading-relaxed">
                    Retire na Av. Rafael Bastos Pereira, 141 (Centro, Rio Pardo de Minas). Sem custo de frete.
                  </span>
                </label>

                <label
                  className={`border p-4 rounded flex flex-col justify-between cursor-pointer transition-all ${
                    deliveryOption === 'entrega_domicilio'
                      ? 'border-dark bg-dark/5 ring-1 ring-dark'
                      : 'border-dark/20 hover:border-dark'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <input
                      type="radio"
                      name="deliveryOption"
                      checked={deliveryOption === 'entrega_domicilio'}
                      onChange={() => setDeliveryOption('entrega_domicilio')}
                      className="accent-dark"
                    />
                    <Truck size={20} className="text-dark/80" />
                    <span className="font-semibold text-xs uppercase">Entrega em Domicílio</span>
                  </div>
                  <span className="text-[11px] text-dark/60 leading-relaxed">
                    Receba em seu endereço. Custo de envio a combinar/confirmar via WhatsApp.
                  </span>
                </label>
              </div>
            </section>

            {/* Dados Pessoais */}
            <section className="bg-background p-6 lg:p-8 shadow-sm border border-dark/5">
              <h2 className="text-base font-semibold mb-6 uppercase tracking-wider border-b border-dark/10 pb-3 text-dark">
                2. Dados Pessoais
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold uppercase text-dark/70 mb-1">Nome Completo *</label>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Ex: Maria da Silva"
                    className="border border-dark/20 p-3 w-full outline-none focus:border-dark text-xs rounded"
                  />
                </div>
                <div>
                  <label className="block font-semibold uppercase text-dark/70 mb-1">Celular / WhatsApp *</label>
                  <input
                    type="tel"
                    required
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="(38) 99999-9999"
                    className="border border-dark/20 p-3 w-full outline-none focus:border-dark text-xs rounded"
                  />
                </div>
                <div>
                  <label className="block font-semibold uppercase text-dark/70 mb-1">E-mail (opcional)</label>
                  <input
                    type="email"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="seuemail@exemplo.com"
                    className="border border-dark/20 p-3 w-full outline-none focus:border-dark text-xs rounded"
                  />
                </div>
                <div>
                  <label className="block font-semibold uppercase text-dark/70 mb-1">CPF (opcional)</label>
                  <input
                    type="text"
                    value={clientCpf}
                    onChange={(e) => setClientCpf(e.target.value)}
                    placeholder="000.000.000-00"
                    className="border border-dark/20 p-3 w-full outline-none focus:border-dark text-xs rounded"
                  />
                </div>
              </div>
            </section>

            {/* Endereço de Entrega (se escolhido entrega) */}
            {deliveryOption === 'entrega_domicilio' && (
              <section className="bg-background p-6 lg:p-8 shadow-sm border border-dark/5 animate-in fade-in duration-200">
                <h2 className="text-base font-semibold mb-6 uppercase tracking-wider border-b border-dark/10 pb-3 text-dark">
                  3. Endereço de Entrega
                </h2>

                {/* Seleção Rápida Cidades */}
                <div className="mb-6 bg-surface p-4 rounded border border-dark/10">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-dark/80 mb-2.5 flex items-center gap-1.5">
                    <MapPin size={14} className="text-emerald-600" />
                    Cidades Frequentes (Clique para selecionar):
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
                      Outra Cidade
                    </button>
                  </div>
                </div>

                {cepNotice && (
                  <div className="mb-4 bg-amber-50 border-l-4 border-amber-500 p-3 text-amber-800 text-xs flex items-center gap-2">
                    <AlertTriangle size={16} className="flex-shrink-0" />
                    <span>{cepNotice}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 text-xs">
                  <div className="relative">
                    <label className="block font-semibold uppercase text-dark/70 mb-1">CEP *</label>
                    <div className="relative">
                      <input
                        type="text"
                        required={deliveryOption === 'entrega_domicilio'}
                        value={cep}
                        maxLength={9}
                        onChange={(e) => setCep(e.target.value)}
                        onBlur={handleCepBlur}
                        placeholder="39530-000"
                        className="border border-dark/20 p-3 w-full outline-none focus:border-dark text-xs rounded pr-10"
                      />
                      {cepLoading && (
                        <Loader2 size={18} className="absolute right-3 top-3 animate-spin text-dark/50" />
                      )}
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block font-semibold uppercase text-dark/70 mb-1">Endereço / Logradouro *</label>
                    <input
                      type="text"
                      required={deliveryOption === 'entrega_domicilio'}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Rua, Avenida, etc."
                      className="border border-dark/20 p-3 w-full outline-none focus:border-dark text-xs rounded"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold uppercase text-dark/70 mb-1">Número *</label>
                    <input
                      type="text"
                      required={deliveryOption === 'entrega_domicilio'}
                      value={number}
                      onChange={(e) => setNumber(e.target.value)}
                      placeholder="123"
                      className="border border-dark/20 p-3 w-full outline-none focus:border-dark text-xs rounded"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold uppercase text-dark/70 mb-1">Complemento</label>
                    <input
                      type="text"
                      value={complement}
                      onChange={(e) => setComplement(e.target.value)}
                      placeholder="Apto 101, Bloco B"
                      className="border border-dark/20 p-3 w-full outline-none focus:border-dark text-xs rounded"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold uppercase text-dark/70 mb-1">Bairro *</label>
                    <input
                      type="text"
                      required={deliveryOption === 'entrega_domicilio'}
                      value={bairro}
                      onChange={(e) => setBairro(e.target.value)}
                      placeholder="Centro"
                      className="border border-dark/20 p-3 w-full outline-none focus:border-dark text-xs rounded"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold uppercase text-dark/70 mb-1">Cidade / UF *</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        required={deliveryOption === 'entrega_domicilio'}
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Rio Pardo de Minas"
                        className="border border-dark/20 p-3 w-3/4 outline-none focus:border-dark text-xs rounded"
                      />
                      <input
                        type="text"
                        required={deliveryOption === 'entrega_domicilio'}
                        value={state}
                        maxLength={2}
                        onChange={(e) => setState(e.target.value.toUpperCase())}
                        placeholder="MG"
                        className="border border-dark/20 p-3 w-1/4 outline-none focus:border-dark text-xs rounded text-center uppercase"
                      />
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Forma de Pagamento */}
            <section className="bg-background p-6 lg:p-8 shadow-sm border border-dark/5">
              <h2 className="text-base font-semibold mb-6 uppercase tracking-wider border-b border-dark/10 pb-3 text-dark">
                {deliveryOption === 'entrega_domicilio' ? '4.' : '3.'} Forma de Pagamento
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 text-xs">
                <label
                  className={`border p-4 rounded flex flex-col justify-between cursor-pointer transition-all ${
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
                    <span className="font-semibold text-xs uppercase">PIX</span>
                  </div>
                  <span className="text-[11px] text-emerald-700 font-medium bg-emerald-50 px-2 py-1 rounded border border-emerald-200">
                    {targetCity && storeService.normalizeText(targetCity) === 'rio pardo de minas'
                      ? '10% OFF (Local)'
                      : '5% OFF (Demais Cidades)'}
                  </span>
                </label>

                <label
                  className={`border p-4 rounded flex flex-col justify-between cursor-pointer transition-all ${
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
                    <span className="font-semibold text-xs uppercase">Cartão de Crédito</span>
                  </div>
                  <span className="text-[11px] text-dark/60 mt-2">Instruções no WhatsApp</span>
                </label>

                <label
                  className={`border p-4 rounded flex flex-col justify-between cursor-pointer transition-all ${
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
                    <span className="font-semibold text-xs uppercase">Dinheiro</span>
                  </div>
                  <span className="text-[11px] text-dark/60 mt-2">Pagamento na retirada/entrega</span>
                </label>
              </div>
            </section>
          </div>

          {/* Resumo Side */}
          <div className="lg:col-span-1">
            <div className="bg-background p-6 lg:p-8 shadow-sm border border-dark/10 sticky top-24">
              <h2 className="text-base font-semibold mb-6 uppercase tracking-wider border-b border-dark/10 pb-3 text-dark">
                Resumo do Pedido
              </h2>

              <div className="flex flex-col gap-4 mb-6 max-h-[280px] overflow-y-auto pr-1">
                {items.length === 0 ? (
                  <p className="text-xs text-dark/60 text-center py-4">Seu carrinho está vazio.</p>
                ) : (
                  items.map((item, idx) => {
                    const price = item.product.promotional_price && item.product.promotional_price > 0 ? item.product.promotional_price : item.product.price;
                    return (
                      <div key={idx} className="flex gap-3 text-xs border-b border-dark/5 pb-3">
                        <div className="w-14 aspect-[3/4] bg-surface flex-shrink-0 border border-dark/10">
                          <img
                            src={item.product.images[0] || '/logo nek.svg'}
                            alt={item.product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 flex flex-col justify-between py-0.5">
                          <div>
                            <p className="font-medium text-dark leading-tight">{item.product.name}</p>
                            <p className="text-[11px] text-dark/60 uppercase mt-0.5">
                              {item.color} | {item.size} | Qtd: {item.quantity}
                            </p>
                          </div>
                          <p className="font-semibold text-dark">
                            R$ {(price * item.quantity).toFixed(2).replace('.', ',')}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="border-t border-dark/10 pt-4 mb-6 flex flex-col gap-2 text-xs">
                <div className="flex justify-between text-dark/70">
                  <span>Subtotal</span>
                  <span>R$ {cartSubtotal.toFixed(2).replace('.', ',')}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium bg-emerald-50 p-2 rounded border border-emerald-200">
                    <span>Desconto Pix ({discountPercentage}%)</span>
                    <span>- R$ {discountAmount.toFixed(2).replace('.', ',')}</span>
                  </div>
                )}

                <div className="flex justify-between text-[11px] text-dark/60">
                  <span>Envio / Retirada</span>
                  <span>
                    {deliveryOption === 'retirada_loja' ? 'Grátis (Retirada)' : 'A combinar via WhatsApp'}
                  </span>
                </div>

                <div className="flex justify-between text-base font-bold mt-3 pt-3 border-t border-dark/10 text-dark">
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

              <p className="text-[11px] text-center text-dark/50 mt-3 leading-tight">
                * O pedido será salvo e o estoque reservado antes do envio das instruções via WhatsApp.
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
