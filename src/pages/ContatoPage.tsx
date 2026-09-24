import React, { useState } from 'react';
import { Send, Phone, MapPin, Camera, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { storeService } from '../services/storeService';
import { STORE_CONFIG } from '../config/store';

export const ContatoPage = () => {
  const settings = storeService.getSettings();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [sentSuccess, setSentSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;

    const formattedPhone = settings.whatsapp_phone.replace(/\D/g, '');
    const text = `*Contato pelo Site — N & K Store*\n\n*Nome:* ${name}\n*Telefone:* ${phone || 'Não informado'}\n*Mensagem:* ${message}`;
    const url = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(text)}`;

    setSentSuccess(true);
    setTimeout(() => {
      window.open(url, '_blank');
      setSentSuccess(false);
      setName('');
      setPhone('');
      setMessage('');
    }, 800);
  };

  return (
    <div className="flex flex-col w-full py-12 bg-background min-h-screen">
      <div className="container mx-auto px-4 md:px-6 max-w-4xl">
        <nav className="text-xs uppercase tracking-widest text-dark/50 mb-6">
          <Link to="/" className="hover:text-dark">Início</Link> / Contato
        </nav>

        <div className="mb-10 text-center md:text-left">
          <span className="text-xs font-semibold uppercase tracking-widest text-dark/60">Fale Conosco</span>
          <h1 className="text-3xl md:text-4xl font-semibold mt-1 mb-4">Central de Atendimento</h1>
          <p className="text-dark/70 text-sm max-w-2xl leading-relaxed">
            Estamos prontos para atender você. Tire suas dúvidas sobre peças, tamanhos, entregas ou trocas diretamente com nossa equipe.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Direct Channels */}
          <div className="space-y-6">
            <div className="bg-surface p-6 rounded border border-dark/10 space-y-4">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-dark border-b border-dark/10 pb-2">
                Canais Diretos
              </h2>

              <div className="space-y-4 text-xs">
                <a
                  href={`https://wa.me/${settings.whatsapp_phone.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 p-3 bg-background hover:bg-emerald-50 text-dark border border-dark/10 rounded transition-colors group"
                >
                  <Send size={18} className="text-emerald-600 group-hover:scale-110 transition-transform" />
                  <div>
                    <span className="font-semibold block text-sm">WhatsApp Oficial</span>
                    <span className="text-dark/60">+{settings.whatsapp_phone}</span>
                  </div>
                </a>

                <a
                  href={STORE_CONFIG.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 p-3 bg-background hover:bg-pink-50 text-dark border border-dark/10 rounded transition-colors group"
                >
                  <Camera size={18} className="text-pink-600 group-hover:scale-110 transition-transform" />
                  <div>
                    <span className="font-semibold block text-sm">Instagram</span>
                    <span className="text-dark/60">{STORE_CONFIG.instagram}</span>
                  </div>
                </a>

                <div className="flex items-center gap-3 p-3 bg-background border border-dark/10 rounded">
                  <MapPin size={18} className="text-dark/60" />
                  <div>
                    <span className="font-semibold block text-sm">Endereço da Loja</span>
                    <span className="text-dark/60">
                      Av. Rafael Bastos Pereira, 141 - Centro, {settings.main_city}/{settings.main_state}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-surface p-6 rounded border border-dark/10 text-xs text-dark/70 space-y-2">
              <p className="font-semibold text-dark uppercase">Aviso Comercial:</p>
              <p>
                Mensagens enviadas fora do horário comercial serão respondidas no próximo dia útil por ordem de chegada.
              </p>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-surface p-6 md:p-8 rounded border border-dark/10">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-dark border-b border-dark/10 pb-4 mb-6">
              Enviar Mensagem Rápida
            </h2>

            {sentSuccess && (
              <div className="mb-6 bg-emerald-50 border-l-4 border-emerald-500 p-4 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 size={18} />
                <span>Direcionando para o WhatsApp...</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold uppercase text-dark/70 mb-1">Seu Nome *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Seu nome completo"
                  className="w-full p-3 border border-dark/20 bg-background rounded outline-none focus:border-dark"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase text-dark/70 mb-1">Celular / WhatsApp</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(38) 99999-9999"
                  className="w-full p-3 border border-dark/20 bg-background rounded outline-none focus:border-dark"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase text-dark/70 mb-1">Mensagem *</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Escreva sua dúvida ou solicitação..."
                  className="w-full p-3 border border-dark/20 bg-background rounded outline-none focus:border-dark resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-dark text-background hover:bg-dark/90 py-3.5 px-6 font-semibold uppercase tracking-wider text-xs flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <Send size={16} /> Enviar Mensagem via WhatsApp
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
