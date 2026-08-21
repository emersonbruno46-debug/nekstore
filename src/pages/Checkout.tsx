import React from 'react';
import { useSelection } from '../context/SelectionContext';
import { Link } from 'react-router-dom';

export const Checkout = () => {
  const { items, total } = useSelection();

  return (
    <div className="min-h-screen bg-surface pt-32 pb-16">
      <div className="container mx-auto px-4 max-w-5xl">
        <h1 className="text-3xl font-semibold mb-8 text-dark">Finalizar Compra</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Form */}
          <div className="lg:col-span-2 flex flex-col gap-8">
            <section className="bg-background p-6 lg:p-8 shadow-sm">
              <h2 className="text-xl font-semibold mb-6">Dados Pessoais</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input type="text" placeholder="Nome Completo" className="border border-dark/20 p-3 w-full outline-none focus:border-dark" />
                <input type="email" placeholder="E-mail" className="border border-dark/20 p-3 w-full outline-none focus:border-dark" />
                <input type="text" placeholder="CPF" className="border border-dark/20 p-3 w-full outline-none focus:border-dark" />
                <input type="text" placeholder="Celular / WhatsApp" className="border border-dark/20 p-3 w-full outline-none focus:border-dark" />
              </div>
            </section>

            <section className="bg-background p-6 lg:p-8 shadow-sm">
              <h2 className="text-xl font-semibold mb-6">Entrega</h2>
              <div className="grid grid-cols-1 gap-4 mb-4">
                <input type="text" placeholder="CEP" className="border border-dark/20 p-3 w-full md:w-1/2 outline-none focus:border-dark" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <input type="text" placeholder="Endereço" className="border border-dark/20 p-3 w-full md:col-span-2 outline-none focus:border-dark" />
                <input type="text" placeholder="Número" className="border border-dark/20 p-3 w-full outline-none focus:border-dark" />
                <input type="text" placeholder="Complemento" className="border border-dark/20 p-3 w-full outline-none focus:border-dark" />
                <input type="text" placeholder="Bairro" className="border border-dark/20 p-3 w-full outline-none focus:border-dark" />
                <input type="text" placeholder="Cidade" className="border border-dark/20 p-3 w-full outline-none focus:border-dark" />
              </div>
            </section>

            <section className="bg-background p-6 lg:p-8 shadow-sm">
              <h2 className="text-xl font-semibold mb-6">Pagamento</h2>
              <div className="flex gap-4 mb-6">
                <label className="flex-1 border border-dark p-4 flex items-center gap-3 cursor-pointer">
                  <input type="radio" name="payment" defaultChecked className="accent-dark" />
                  <span className="font-medium">PIX (5% OFF)</span>
                </label>
                <label className="flex-1 border border-dark/20 p-4 flex items-center gap-3 cursor-pointer hover:border-dark transition-colors">
                  <input type="radio" name="payment" className="accent-dark" />
                  <span className="font-medium">Cartão de Crédito</span>
                </label>
              </div>
            </section>
          </div>

          {/* Resumo */}
          <div className="lg:col-span-1">
            <div className="bg-background p-6 lg:p-8 shadow-sm sticky top-32">
              <h2 className="text-xl font-semibold mb-6">Resumo do Pedido</h2>
              
              <div className="flex flex-col gap-4 mb-6 max-h-[300px] overflow-y-auto pr-2">
                {items.length === 0 ? (
                  <p className="text-sm text-dark/60">Seu carrinho está vazio.</p>
                ) : (
                  items.map((item, idx) => (
                    <div key={idx} className="flex gap-4 text-sm">
                      <div className="w-16 aspect-[4/5] bg-surface flex-shrink-0">
                        <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 flex flex-col justify-between py-1">
                        <div>
                          <p className="font-medium leading-tight">{item.product.name}</p>
                          <p className="text-xs text-dark/60 mt-1 uppercase">{item.color} | {item.size} | Qtd: {item.quantity}</p>
                        </div>
                        <p className="font-medium">R$ {(item.product.price * item.quantity).toFixed(2).replace('.', ',')}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="border-t border-dark/10 pt-4 mb-6 flex flex-col gap-2">
                <div className="flex justify-between text-sm text-dark/70">
                  <span>Subtotal</span>
                  <span>R$ {total.toFixed(2).replace('.', ',')}</span>
                </div>
                <div className="flex justify-between text-sm text-dark/70">
                  <span>Frete</span>
                  <span>Calculando...</span>
                </div>
                <div className="flex justify-between text-lg font-semibold mt-2 pt-2 border-t border-dark/10">
                  <span>Total</span>
                  <span>R$ {total.toFixed(2).replace('.', ',')}</span>
                </div>
              </div>

              <button 
                onClick={() => alert("Checkout MOCK finalizado!")}
                disabled={items.length === 0}
                className="w-full bg-dark text-background py-4 font-semibold uppercase tracking-widest text-sm hover:bg-secondaryDark transition-colors disabled:opacity-50"
              >
                Efetuar Pagamento
              </button>
              
              <div className="mt-4 text-center">
                <Link to="/" className="text-xs text-dark/60 hover:text-dark underline">
                  Voltar para a loja
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
