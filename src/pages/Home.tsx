import React from 'react';
import { Link } from 'react-router-dom';
import { storeService } from '../services/storeService';

export const Home = () => {
  const products = storeService.getProducts();
  const novidades = products.filter((p) => p.new_arrival).slice(0, 4);
  const displayProducts = novidades.length > 0 ? novidades : products.slice(0, 4);

  return (
    <div className="flex flex-col w-full">
      {/* Hero Campaign */}
      <section className="relative w-full aspect-[4/5] md:aspect-[21/9] bg-dark flex items-center justify-center overflow-hidden">
        <img
          src="/Nova pasta/hero.png"
          alt="N & K Casual"
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-dark/30" />
        <div className="relative z-10 flex flex-col items-center text-center text-background px-4">
          <p className="text-xs tracking-[0.2em] uppercase font-medium mb-4 text-background/80">O seu estilo diário</p>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tight max-w-3xl mb-8">
            Básicos premium para o seu dia a dia.
          </h1>
          <div className="flex gap-4">
            <Link
              to="/novidades"
              className="bg-background text-dark px-8 py-3 text-sm font-medium uppercase tracking-wider hover:bg-white/90 transition-colors"
            >
              Ver Novidades
            </Link>
          </div>
        </div>
      </section>

      {/* Benefits Strip */}
      <section className="border-b border-surface py-6 bg-background">
        <div className="container mx-auto px-6 flex flex-wrap justify-center gap-8 md:gap-16 text-xs uppercase tracking-wider font-medium text-dark/70 text-center">
          <span>Reserva pelo WhatsApp</span>
          <span className="hidden md:inline">•</span>
          <span>Retirada na Loja</span>
          <span className="hidden md:inline">•</span>
          <span>Atendimento Personalizado</span>
        </div>
      </section>

      {/* Category Navigation */}
      <section className="py-16 md:py-24 container mx-auto px-6">
        <h2 className="text-2xl md:text-3xl font-semibold text-center mb-12">Navegue por Categoria</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
          <Link
            to="/feminino"
            className="group relative aspect-[4/5] md:aspect-square overflow-hidden bg-surface flex items-center justify-center"
          >
            <img
              src="/Nova pasta/fem (2).png"
              alt="Feminino"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-dark/10 group-hover:bg-dark/20 transition-colors" />
            <div className="relative z-10 bg-background px-8 py-4 text-dark text-sm uppercase tracking-widest font-medium group-hover:bg-dark group-hover:text-background transition-colors">
              Feminino
            </div>
          </Link>
          <Link
            to="/masculino"
            className="group relative aspect-[4/5] md:aspect-square overflow-hidden bg-surface flex items-center justify-center"
          >
            <img
              src="/Nova pasta/masc.png"
              alt="Masculino"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-dark/10 group-hover:bg-dark/20 transition-colors" />
            <div className="relative z-10 bg-background px-8 py-4 text-dark text-sm uppercase tracking-widest font-medium group-hover:bg-dark group-hover:text-background transition-colors">
              Masculino
            </div>
          </Link>
        </div>
      </section>

      {/* Novidades Grid */}
      <section className="pb-16 md:pb-24 container mx-auto px-6">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-2xl md:text-3xl font-semibold mb-2">Novidades</h2>
            <p className="text-dark/60 text-sm">Confira as peças que acabaram de chegar.</p>
          </div>
          <Link to="/novidades" className="hidden md:block text-sm underline hover:text-dark/70">
            Ver Tudo
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-10">
          {displayProducts.map((product) => (
            <Link to={`/produto/${product.slug}`} key={product.id} className="group flex flex-col cursor-pointer">
              <div className="relative aspect-[3/4] bg-surface mb-4 overflow-hidden">
                <img
                  src={product.images[0] || '/logo nek.svg'}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              <h3 className="text-sm font-medium leading-tight mb-1">{product.name}</h3>
              <p className="text-sm text-dark/70">
                R${' '}
                {(product.promotional_price && product.promotional_price > 0 ? product.promotional_price : product.price)
                  .toFixed(2)
                  .replace('.', ',')}
              </p>
            </Link>
          ))}
        </div>
        <div className="mt-8 text-center md:hidden">
          <Link to="/novidades" className="text-sm underline hover:text-dark/70">
            Ver Todas as Novidades
          </Link>
        </div>
      </section>

      {/* Campaign Banner Secundario */}
      <section className="relative w-full aspect-[4/5] md:aspect-[21/9] bg-dark flex items-center justify-center overflow-hidden mb-16">
        <img
          src="/Nova pasta/hero fem.png"
          alt="Estilo Casual"
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-dark/30" />
        <div className="relative z-10 flex flex-col items-center text-center text-background px-4">
          <h2 className="text-3xl md:text-4xl font-semibold mb-6">Estilo Sem Esforço</h2>
          <p className="text-sm md:text-base max-w-md mb-8 text-background/90">
            Conforto e qualidade premium nas peças que não podem faltar no seu armário.
          </p>
          <Link
            to="/colecoes"
            className="border border-background px-8 py-3 text-sm font-medium uppercase tracking-wider hover:bg-background hover:text-dark transition-colors"
          >
            Descobrir Essenciais
          </Link>
        </div>
      </section>
    </div>
  );
};
