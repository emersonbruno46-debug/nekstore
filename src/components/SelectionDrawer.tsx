import React from 'react';
import { X, Minus, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSelection } from '../context/SelectionContext';
import { cn } from '../lib/utils';
import { STORE_CONFIG } from '../config/store';

export const SelectionDrawer = () => {
  const { isDrawerOpen, setDrawerOpen, items, removeItem, updateQuantity, total } = useSelection();

  const handleWhatsApp = () => {
    let message = `Olá! Estive no site da N & K Store e gostaria de reservar as seguintes peças:\n\n`;
    items.forEach((item, index) => {
      message += `${index + 1}. ${item.product.name}\n`;
      message += `Tamanho: ${item.size}\n`;
      message += `Cor: ${item.color}\n`;
      message += `Quantidade: ${item.quantity}\n`;
      message += `Valor: R$ ${item.product.price.toFixed(2).replace('.', ',')}\n\n`;
    });
    message += `Valor total informado no site: R$ ${total.toFixed(2).replace('.', ',')}\n\n`;
    message += `Gostaria de confirmar a disponibilidade dessas peças.`;

    const url = `https://wa.me/${STORE_CONFIG.phone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  return (
    <>
      {/* Overlay */}
      <div 
        className={cn(
          "fixed inset-0 bg-dark/40 backdrop-blur-sm z-50 transition-opacity duration-300",
          isDrawerOpen ? "opacity-100 visible" : "opacity-0 invisible"
        )}
        onClick={() => setDrawerOpen(false)}
      />
      
      {/* Drawer */}
      <div className={cn(
        "fixed top-0 right-0 h-full w-full sm:w-[450px] bg-background shadow-2xl z-50 transform transition-transform duration-500 ease-in-out flex flex-col",
        isDrawerOpen ? "translate-x-0" : "translate-x-full"
      )}>
        <div className="flex justify-between items-center p-6 border-b border-dark/10">
           <h2 className="font-semibold tracking-widest text-lg">SEU CARRINHO</h2>
           <button onClick={() => setDrawerOpen(false)} className="p-2 hover:bg-dark/5 rounded-full transition-colors">
              <X size={24} />
           </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center gap-4 text-dark/60">
               <p className="text-lg">Sua seleção ainda está vazia.</p>
               <p className="text-sm max-w-[250px]">Explore a coleção e adicione suas peças favoritas para reservar pelo WhatsApp.</p>
               <button onClick={() => setDrawerOpen(false)} className="mt-4 uppercase tracking-widest text-xs border border-dark px-6 py-3 hover:bg-dark hover:text-background transition-colors">
                 Explorar Peças
               </button>
            </div>
          ) : (
            items.map((item, idx) => (
              <div key={idx} className="flex gap-4 group">
                <div className="w-24 aspect-[4/5] bg-warmNeutral/30 relative overflow-hidden">
                  <img src={item.product.images[0]} alt={item.product.name} className="object-cover w-full h-full" />
                </div>
                <div className="flex-1 flex flex-col justify-between py-1">
                  <div>
                    <div className="flex justify-between items-start">
                      <h3 className="font-medium text-sm leading-tight pr-4">{item.product.name}</h3>
                      <button onClick={() => removeItem(item.product.id, item.size, item.color)} className="text-dark/40 hover:text-dark">
                        <X size={16} />
                      </button>
                    </div>
                    <p className="text-xs text-dark/60 mt-1 uppercase tracking-wider">{item.color} | {item.size}</p>
                    <p className="text-sm mt-2">R$ {item.product.price.toFixed(2).replace('.', ',')}</p>
                  </div>
                  
                  <div className="flex items-center gap-4 mt-4">
                    <div className="flex items-center border border-dark/20 w-max">
                      <button onClick={() => updateQuantity(item.product.id, item.size, item.color, item.quantity - 1)} className="p-1 px-2 hover:bg-dark/5">
                        <Minus size={14} />
                      </button>
                      <span className="text-xs w-6 text-center">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.product.id, item.size, item.color, item.quantity + 1)} className="p-1 px-2 hover:bg-dark/5">
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-dark/10 bg-background">
            <div className="flex justify-between items-end mb-6">
              <span className="text-sm uppercase tracking-widest text-dark/70 font-semibold">Valor Total</span>
              <span className="font-semibold text-xl">R$ {total.toFixed(2).replace('.', ',')}</span>
            </div>
            <Link to="/checkout" onClick={() => setDrawerOpen(false)} className="w-full bg-dark text-background py-4 uppercase tracking-widest text-sm hover:bg-secondaryDark transition-colors flex items-center justify-center gap-2 font-semibold">
              Finalizar Compra
            </Link>
          </div>
        )}
      </div>
    </>
  );
};
