import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { type Product } from '../data/products';
import { useSelection } from '../context/SelectionContext';
import { cn } from '../lib/utils';

export const ProductDetail = ({ product, onClose }: { product: Product, onClose: () => void }) => {
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>(product.colors[0]?.name || '');
  const { addItem } = useSelection();

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = 'unset'; };
  }, []);

  const handleAdd = () => {
    if (!selectedSize || !selectedColor) return;
    addItem({
      product,
      size: selectedSize,
      color: selectedColor,
      quantity: 1
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-12">
       <div className="absolute inset-0 bg-dark/60 backdrop-blur-sm" onClick={onClose} />
       
       <div className="relative bg-background w-full max-w-5xl h-[90vh] md:h-[80vh] flex flex-col md:flex-row overflow-hidden shadow-2xl z-10 animate-in fade-in zoom-in-95 duration-300">
          <button onClick={onClose} className="absolute top-4 right-4 z-20 p-2 bg-background/80 md:bg-transparent rounded-full hover:bg-dark/5 transition-colors">
            <X size={24} />
          </button>

          <div className="w-full md:w-1/2 h-[50vh] md:h-full bg-warmNeutral/20">
             <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
          </div>
          
          <div className="w-full md:w-1/2 h-[40vh] md:h-full overflow-y-auto p-6 md:p-12 flex flex-col">
             <div className="mb-8">
               <p className="text-xs tracking-widest text-dark/60 uppercase mb-4">{product.category}</p>
               <h2 className="font-serif text-3xl mb-4">{product.name}</h2>
               <p className="text-xl">R$ {product.price.toFixed(2).replace('.', ',')}</p>
             </div>
             
             <p className="text-dark/80 text-sm leading-relaxed mb-8">{product.description}</p>
             
             <div className="mb-8">
               <h3 className="text-xs tracking-widest uppercase mb-4">Cor</h3>
               <div className="flex gap-3">
                 {product.colors.map(color => (
                   <button 
                     key={color.name}
                     onClick={() => setSelectedColor(color.name)}
                     className={cn(
                       "border px-4 py-2 text-sm transition-colors",
                       selectedColor === color.name ? "border-dark bg-dark text-background" : "border-dark/20 hover:border-dark"
                     )}
                   >
                     {color.name}
                   </button>
                 ))}
               </div>
             </div>

             <div className="mb-12">
               <div className="flex justify-between mb-4">
                 <h3 className="text-xs tracking-widest uppercase">Tamanho</h3>
                 <button className="text-xs text-dark/60 underline">Guia de Medidas</button>
               </div>
               <div className="flex gap-3 flex-wrap">
                 {product.sizes.map(size => (
                   <button 
                     key={size.size}
                     disabled={!size.available}
                     onClick={() => setSelectedSize(size.size)}
                     className={cn(
                       "w-12 h-12 border flex items-center justify-center text-sm transition-colors",
                       !size.available && "opacity-30 cursor-not-allowed border-dark/10 bg-dark/5 relative after:absolute after:w-full after:h-px after:bg-dark/20 after:rotate-45",
                       size.available && selectedSize === size.size && "border-dark bg-dark text-background",
                       size.available && selectedSize !== size.size && "border-dark/20 hover:border-dark"
                     )}
                   >
                     {size.size}
                   </button>
                 ))}
               </div>
             </div>

             <button 
               onClick={handleAdd}
               disabled={!selectedSize || !selectedColor}
               className="mt-auto w-full bg-dark text-background py-5 uppercase tracking-widest text-sm hover:bg-secondaryDark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
             >
               {(!selectedSize || !selectedColor) ? "Selecione Cor e Tamanho" : "Adicionar à Minha Seleção"}
             </button>
          </div>
       </div>
    </div>
  );
};
