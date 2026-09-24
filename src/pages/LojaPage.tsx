import React from 'react';
import { MapPin, Phone, Clock, ShoppingBag, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { storeService } from '../services/storeService';

export const LojaPage = () => {
  const settings = storeService.getSettings();

  return (
    <div className="flex flex-col w-full py-12 bg-background min-h-screen">
      <div className="container mx-auto px-4 md:px-6 max-w-4xl">
        <nav className="text-xs uppercase tracking-widest text-dark/50 mb-6">
          <Link to="/" className="hover:text-dark">Início</Link> / Nossa Loja
        </nav>

        <div className="mb-10 text-center md:text-left">
          <span className="text-xs font-semibold uppercase tracking-widest text-dark/60">Atendimento Físico & Presencial</span>
          <h1 className="text-3xl md:text-4xl font-semibold mt-1 mb-4">Loja N & K Store</h1>
          <p className="text-dark/70 text-sm max-w-2xl leading-relaxed">
            Venha conhecer nosso espaço físico, experimentar as peças da nova coleção e contar com atendimento exclusivo e personalizado.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {/* Card Endereço */}
          <div className="bg-surface p-6 md:p-8 rounded border border-dark/10 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 text-dark mb-4">
                <MapPin className="text-emerald-700" size={24} />
                <h2 className="font-semibold text-lg uppercase tracking-wide">Endereço Físico</h2>
              </div>
              <p className="text-sm font-medium text-dark leading-relaxed mb-2">
                Av. Rafael Bastos Pereira, 141 — Centro
              </p>
              <p className="text-sm text-dark/70">
                {settings.main_city} — {settings.main_state}, CEP 39530-000
              </p>

              <div className="mt-6 pt-6 border-t border-dark/10 space-y-3 text-xs text-dark/80">
                <div className="flex items-center gap-2">
                  <Phone size={16} className="text-dark/60" />
                  <span>WhatsApp: +{settings.whatsapp_phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShoppingBag size={16} className="text-dark/60" />
                  <span>Modalidade: Retirada de Pedidos & Venda no Balcão</span>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <a
                href={`https://wa.me/${settings.whatsapp_phone.replace(/\D/g, '')}?text=${encodeURIComponent('Olá! Como faço para chegar à loja física da N & K?')}`}
                target="_blank"
                rel="noreferrer"
                className="w-full bg-dark text-background hover:bg-dark/90 py-3 px-6 text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
              >
                Solicitar Localização no WhatsApp <ArrowRight size={16} />
              </a>
            </div>
          </div>

          {/* Card Horários e Pendências */}
          <div className="bg-surface p-6 md:p-8 rounded border border-dark/10 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 text-dark mb-4">
                <Clock className="text-amber-700" size={24} />
                <h2 className="font-semibold text-lg uppercase tracking-wide">Horário de Funcionamento</h2>
              </div>

              <div className="space-y-3 text-xs text-dark/80 mb-6">
                <div className="flex justify-between border-b border-dark/5 pb-2">
                  <span>Segunda a Sexta-feira:</span>
                  <span className="font-medium">08:30 às 18:00</span>
                </div>
                <div className="flex justify-between border-b border-dark/5 pb-2">
                  <span>Sábado:</span>
                  <span className="font-medium">08:30 às 12:30</span>
                </div>
                <div className="flex justify-between pb-2">
                  <span>Domingos e Feriados:</span>
                  <span className="font-medium text-dark/60">Fechado</span>
                </div>
              </div>

              <div className="bg-amber-50 p-4 rounded border border-amber-200 text-xs text-amber-900 leading-relaxed">
                <p className="font-semibold mb-1">Nota Informativa Comercial:</p>
                <p>
                  Horários de atendimento especial em feriados e eventos comerciais passará por confirmação administrativa.
                  Dúvidas podem ser sanadas diretamente com a equipe.
                </p>
              </div>
            </div>

            <div className="mt-8">
              <Link
                to="/novidades"
                className="w-full border border-dark text-dark hover:bg-dark hover:text-background py-3 px-6 text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
              >
                Ver Novidades da Loja
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
