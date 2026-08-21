import React, { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';

export const Hero = () => {
  const container = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    let ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      
      tl.from(".hero-img", {
        scale: 1.05,
        opacity: 0,
        duration: 1.8,
        transformOrigin: "center center",
      })
      .from(".hero-text-mask > *", {
        yPercent: 100,
        opacity: 0,
        stagger: 0.15,
        duration: 1,
      }, "-=1.2")
      .from(".hero-cta", {
        opacity: 0,
        y: 20,
        duration: 0.8,
        stagger: 0.1,
      }, "-=0.8");
    }, container);
    
    return () => ctx.revert();
  }, []);

  return (
    <section ref={container} className="relative h-screen min-h-[600px] w-full flex items-center justify-center overflow-hidden bg-dark text-background">
      {/* Background Image */}
      <div className="absolute inset-0 w-full h-full">
        <div className="absolute inset-0 bg-dark/40 z-10" />
        <img 
          src="https://images.unsplash.com/photo-1445205170230-053b83016050?w=1600&q=80" 
          alt="N & K Fashion Campaign" 
          className="hero-img w-full h-full object-cover"
        />
      </div>

      <div className="container mx-auto px-6 relative z-20 flex flex-col items-center text-center mt-16">
        <div className="hero-text-mask overflow-hidden mb-6">
          <p className="text-sm md:text-base uppercase tracking-[0.3em] font-medium text-background/80 mb-4">
            N & K Store
          </p>
        </div>
        <div className="hero-text-mask overflow-hidden mb-8">
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif max-w-4xl leading-tight">
            Elegância em cada escolha.
          </h1>
        </div>
        <div className="hero-text-mask overflow-hidden mb-12">
          <p className="text-sm md:text-base md:text-lg max-w-xl text-background/80 font-light leading-relaxed">
            Uma curadoria de moda feminina e masculina para quem valoriza estilo, qualidade e presença.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-6 items-center">
          <a href="#colecoes" className="hero-cta bg-background text-dark px-8 py-4 uppercase tracking-widest text-sm hover:bg-background/90 transition-colors">
            Explorar Coleção
          </a>
          <a href="#novidades" className="hero-cta text-background border-b border-background/30 pb-1 uppercase tracking-widest text-sm hover:border-background transition-colors">
            Ver Novidades
          </a>
        </div>
      </div>
    </section>
  );
};
