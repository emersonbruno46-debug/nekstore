import React, { useEffect } from 'react';
import { X, Minus, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSelection } from '../context/SelectionContext';
import { cn } from '../lib/utils';
import { storeService } from '../services/storeService';

export const SelectionDrawer = () => {
  const { isDrawerOpen, setDrawerOpen, items, removeItem, updateQuantity, total } = useSelection();
  const settings = storeService.getSettings();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isDrawerOpen) {
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDrawerOpen, setDrawerOpen]);

  const handleWhatsAppQuickReservation = () => {
    let message = `Olá! Estive na loja virtual da N & K Store e gostaria de consultar a reserva dos seguintes itens:\n\n`;
    items.forEach((item, index) => {
      const price = item.product.promotional_price && item.product.promotional_price > 0 ? item.product.promotional_price : item.product.price;
      message += `${index + 1}. ${item.product.name}\n`;
      message += `   Cor: ${item.color} | Tamanho: ${item.size}\n`;
      message += `   Quantidade: ${item.quantity}x\n`;
      message += `   Valor: R$ ${price.toFixed(2).replace('.', ',')}\n\n`;
    });
    message += `Valor total estimado: R$ ${total.toFixed(2).replace('.', ',')}\n\n`;
    message += `Gostaria de verificar a disponibilidade para retirada ou envio.`;

    const phone = settings.whatsapp_phone.replace(/\D/g, '');
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  return (
    <>
      {/* Overlay */}
      <div
        className={cn(
          'fixed inset-0 bg-dark/40 backdrop-blur-sm z-50 transition-opacity duration-300',
          isDrawerOpen ? 'opacity-100 visible' : 'opacity-0 invisible'
        )}
        onClick={() => setDrawerOpen(false)}
      />

      {/* Drawer */}
      <div
        className={cn(
          'fixed top-0 right-0 h-full w-full sm:w-[450px] bg-background shadow-2xl z-50 transform transition-transform duration-500 ease-in-out flex flex-col',
          isDrawerOpen ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        <div className="flex justify-between items-center p-6 border-b border-dark/10">
          <h2 className="font-semibold tracking-widest text-base uppercase text-dark">MINHA SELEÇÃO</h2>
          <button
            onClick={() => setDrawerOpen(false)}
            aria-label="Fechar carrinho"
            className="p-2 hover:bg-dark/5 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center gap-4 text-dark/60 py-12">
              <p className="text-lg font-medium text-dark">Sua seleção ainda está vazia.</p>
              <p className="text-xs max-w-[260px] leading-relaxed">
                Explore as peças da coleção e adicione seus itens favoritos para reservar online.
              </p>
              <button
                onClick={() => setDrawerOpen(false)}
                className="mt-4 uppercase tracking-widest text-xs border border-dark px-6 py-3 hover:bg-dark hover:text-background transition-colors font-semibold"
              >
                Explorar Peças
              </button>
            </div>
          ) : (
            items.map((item, idx) => {
              const unitPrice = item.product.promotional_price && item.product.promotional_price > 0 ? item.product.promotional_price : item.product.price;

              return (
                <div key={idx} className="flex gap-4 group border-b border-dark/5 pb-4">
                  <div className="w-20 aspect-[3/4] bg-surface relative overflow-hidden flex-shrink-0 border border-dark/10">
                    <img
                      src={item.product.images[0] || '/logo nek.svg'}
                      alt={item.product.name}
                      className="object-cover w-full h-full"
                    />
                  </div>
                  <div className="flex-1 flex flex-col justify-between py-0.5">
                    <div>
                      <div className="flex justify-between items-start">
                        <h3 className="font-medium text-xs leading-tight pr-2 text-dark">{item.product.name}</h3>
                        <button
                          onClick={() => removeItem(item.product.id, item.size, item.color)}
                          aria-label={`Remover ${item.product.name}`}
                          className="text-dark/40 hover:text-dark p-1"
                        >
                          <X size={14} />
                        </button>
                      </div>
                      <p className="text-[11px] text-dark/60 mt-1 uppercase tracking-wider">
                        {item.color} | {item.size}
                      </p>
                      <p className="text-xs font-semibold mt-1">
                        R$ {unitPrice.toFixed(2).replace('.', ',')}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 mt-3">
                      <div className="flex items-center border border-dark/20 w-max rounded overflow-hidden">
                        <button
                          onClick={() => updateQuantity(item.product.id, item.size, item.color, item.quantity - 1)}
                          aria-label="Diminuir quantidade"
                          className="p-1 px-2.5 hover:bg-dark/5 text-dark"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="text-xs w-6 text-center font-bold">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.product.id, item.size, item.color, item.quantity + 1)}
                          aria-label="Aumentar quantidade"
                          className="p-1 px-2.5 hover:bg-dark/5 text-dark"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-dark/10 bg-background space-y-4">
            <div className="flex justify-between items-end">
              <span className="text-xs uppercase tracking-widest text-dark/70 font-semibold">Subtotal da Seleção</span>
              <span className="font-bold text-xl text-dark">R$ {total.toFixed(2).replace('.', ',')}</span>
            </div>

            <Link
              to="/checkout"
              onClick={() => setDrawerOpen(false)}
              className="w-full bg-dark text-background py-4 uppercase tracking-widest text-xs hover:bg-dark/90 transition-colors flex items-center justify-center gap-2 font-semibold shadow-md"
            >
              Ir para o Checkout
            </Link>

            <button
              onClick={handleWhatsAppQuickReservation}
              className="w-full border border-dark/30 hover:border-dark text-dark py-3 uppercase tracking-wider text-[11px] font-semibold transition-colors text-center block"
            >
              Dúvidas Rápidas via WhatsApp
            </button>
          </div>
        )}
      </div>
    </>
  );
};
