import React, { useState, useEffect } from 'react';
import { storeService } from '../../services/storeService';
import type { StoreSettings } from '../../types/store';
import { Settings, Save, CheckCircle2 } from 'lucide-react';

export const AdminSettings = () => {
  const [settings, setSettings] = useState<StoreSettings>(storeService.getSettings());
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    setSettings(storeService.getSettings());
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = storeService.saveSettings(settings);
    setSettings(updated);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-dark flex items-center gap-2">
          <Settings size={24} /> Configurações Comerciais & Parâmetros da Loja
        </h1>
        <p className="text-xs text-dark/60">
          Gerencie número do WhatsApp, regras de desconto Pix por cidade, tempo de reserva e limites de estoque sem alterar código.
        </p>
      </div>

      {savedSuccess && (
        <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 size={18} />
          <span>Configurações salvas e aplicadas com sucesso!</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Loja & WhatsApp */}
        <div className="bg-background p-6 rounded shadow-sm border border-dark/10 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-dark border-b border-dark/10 pb-2">
            1. Dados da Loja & WhatsApp
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold uppercase text-dark/70 mb-1">WhatsApp da Loja (com DDD e DDI) *</label>
              <input
                type="text"
                required
                value={settings.whatsapp_phone}
                onChange={(e) => setSettings({ ...settings, whatsapp_phone: e.target.value })}
                placeholder="5538900000000"
                className="w-full p-2.5 border border-dark/20 rounded outline-none focus:border-dark font-mono"
              />
              <span className="text-[11px] text-dark/50 mt-1 block">Ex: 5538999999999 (Apenas números).</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="block font-semibold uppercase text-dark/70 mb-1">Cidade Principal *</label>
                <input
                  type="text"
                  required
                  value={settings.main_city}
                  onChange={(e) => setSettings({ ...settings, main_city: e.target.value })}
                  placeholder="Rio Pardo de Minas"
                  className="w-full p-2.5 border border-dark/20 rounded outline-none focus:border-dark"
                />
              </div>
              <div>
                <label className="block font-semibold uppercase text-dark/70 mb-1">Estado *</label>
                <input
                  type="text"
                  required
                  maxLength={2}
                  value={settings.main_state}
                  onChange={(e) => setSettings({ ...settings, main_state: e.target.value.toUpperCase() })}
                  placeholder="MG"
                  className="w-full p-2.5 border border-dark/20 rounded outline-none focus:border-dark text-center uppercase"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Descontos Pix por Localidade */}
        <div className="bg-background p-6 rounded shadow-sm border border-dark/10 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-dark border-b border-dark/10 pb-2">
            2. Regras de Desconto Pix
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold uppercase text-dark/70 mb-1">
                Desconto Pix Local ({settings.main_city} - {settings.main_state}) % *
              </label>
              <input
                type="number"
                min={0}
                max={100}
                required
                value={settings.pix_discount_local}
                onChange={(e) => setSettings({ ...settings, pix_discount_local: parseFloat(e.target.value) || 0 })}
                className="w-full p-2.5 border border-dark/20 rounded outline-none focus:border-dark text-base font-bold text-emerald-700"
              />
              <span className="text-[11px] text-dark/50 mt-1 block">Valor padrão inicial: 10%.</span>
            </div>

            <div>
              <label className="block font-semibold uppercase text-dark/70 mb-1">Desconto Pix Outras Cidades % *</label>
              <input
                type="number"
                min={0}
                max={100}
                required
                value={settings.pix_discount_other}
                onChange={(e) => setSettings({ ...settings, pix_discount_other: parseFloat(e.target.value) || 0 })}
                className="w-full p-2.5 border border-dark/20 rounded outline-none focus:border-dark text-base font-bold text-emerald-700"
              />
              <span className="text-[11px] text-dark/50 mt-1 block">Valor padrão inicial: 5%.</span>
            </div>
          </div>
        </div>

        {/* Estoque e Reservas */}
        <div className="bg-background p-6 rounded shadow-sm border border-dark/10 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-dark border-b border-dark/10 pb-2">
            3. Reservas Temporárias & Alertas de Estoque
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold uppercase text-dark/70 mb-1">Tempo de Reserva (Minutos) *</label>
              <input
                type="number"
                min={1}
                required
                value={settings.reservation_duration_minutes}
                onChange={(e) => setSettings({ ...settings, reservation_duration_minutes: parseInt(e.target.value) || 30 })}
                className="w-full p-2.5 border border-dark/20 rounded outline-none focus:border-dark font-bold"
              />
              <span className="text-[11px] text-dark/50 mt-1 block">
                Duração da reserva temporária de estoque ao finalizar no WhatsApp. Sugestão: 30 min.
              </span>
            </div>

            <div>
              <label className="block font-semibold uppercase text-dark/70 mb-1">Limite para Alerta de "Estoque Baixo" *</label>
              <input
                type="number"
                min={1}
                required
                value={settings.low_stock_threshold}
                onChange={(e) => setSettings({ ...settings, low_stock_threshold: parseInt(e.target.value) || 2 })}
                className="w-full p-2.5 border border-dark/20 rounded outline-none focus:border-dark font-bold"
              />
              <span className="text-[11px] text-dark/50 mt-1 block">
                Quantidade a partir da qual o painel exibe aviso de estoque baixo. Sugestão: 2 un.
              </span>
            </div>
          </div>
        </div>

        {/* Limites de Inteligência Artificial */}
        <div className="bg-background p-6 rounded shadow-sm border border-dark/10 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-dark border-b border-dark/10 pb-2">
            4. Cotas Mensais de Tratamento de Imagens
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold uppercase text-dark/70 mb-1">Limite Mensal Geração IA *</label>
              <input
                type="number"
                min={1}
                required
                value={settings.ai_monthly_limit}
                onChange={(e) => setSettings({ ...settings, ai_monthly_limit: parseInt(e.target.value) || 40 })}
                className="w-full p-2.5 border border-dark/20 rounded outline-none focus:border-dark font-bold text-indigo-700"
              />
              <span className="text-[11px] text-dark/50 mt-1 block">Referência inicial: 40 fotos/mês.</span>
            </div>

            <div>
              <label className="block font-semibold uppercase text-dark/70 mb-1">Limite Remoção de Fundo *</label>
              <input
                type="number"
                min={1}
                required
                value={settings.bg_removal_monthly_limit}
                onChange={(e) => setSettings({ ...settings, bg_removal_monthly_limit: parseInt(e.target.value) || 100 })}
                className="w-full p-2.5 border border-dark/20 rounded outline-none focus:border-dark font-bold text-indigo-700"
              />
              <span className="text-[11px] text-dark/50 mt-1 block">Cota separada e independente da Geração IA.</span>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-8 rounded text-xs uppercase tracking-wider flex items-center gap-2 shadow-md transition-all"
          >
            <Save size={16} /> Salvar Configurações
          </button>
        </div>
      </form>
    </div>
  );
};
