import React, { useEffect } from 'react';
import { X, Ruler } from 'lucide-react';

interface SizeGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  gender?: 'feminino' | 'masculino' | string;
  category?: string;
}

export const SizeGuideModal: React.FC<SizeGuideModalProps> = ({ isOpen, onClose, gender = 'feminino' }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isMasculine = gender === 'masculino';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative bg-background w-full max-w-xl rounded shadow-2xl border border-dark/10 p-6 md:p-8 overflow-hidden z-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center border-b border-dark/10 pb-4 mb-6">
          <div className="flex items-center gap-2">
            <Ruler size={20} className="text-dark/80" />
            <h2 className="text-lg font-semibold tracking-wide uppercase">
              Guia de Medidas ({isMasculine ? 'Masculino' : 'Feminino'})
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Fechar guia de medidas"
            className="p-1 hover:bg-dark/5 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <p className="text-xs text-dark/70 mb-6 leading-relaxed">
          Tabela orientativa de medidas em centímetros para as peças N & K Store. Para garantir o caimento perfeito,
          meça diretamente no corpo com uma fita métrica.
        </p>

        {/* Measurements Table */}
        <div className="border border-dark/10 rounded overflow-hidden mb-6">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface border-b border-dark/10 uppercase tracking-wider font-semibold text-dark">
              <tr>
                <th className="p-3">Tamanho</th>
                <th className="p-3">{isMasculine ? 'Tórax (cm)' : 'Busto (cm)'}</th>
                <th className="p-3">Cintura (cm)</th>
                <th className="p-3">Quadril (cm)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark/5">
              {isMasculine ? (
                <>
                  <tr className="hover:bg-surface/50">
                    <td className="p-3 font-bold">P (38)</td>
                    <td className="p-3">92 - 96</td>
                    <td className="p-3">78 - 82</td>
                    <td className="p-3">94 - 98</td>
                  </tr>
                  <tr className="hover:bg-surface/50">
                    <td className="p-3 font-bold">M (40-42)</td>
                    <td className="p-3">98 - 104</td>
                    <td className="p-3">84 - 90</td>
                    <td className="p-3">100 - 106</td>
                  </tr>
                  <tr className="hover:bg-surface/50">
                    <td className="p-3 font-bold">G (44)</td>
                    <td className="p-3">106 - 112</td>
                    <td className="p-3">92 - 98</td>
                    <td className="p-3">108 - 114</td>
                  </tr>
                  <tr className="hover:bg-surface/50">
                    <td className="p-3 font-bold">GG (46)</td>
                    <td className="p-3">114 - 120</td>
                    <td className="p-3">100 - 106</td>
                    <td className="p-3">116 - 122</td>
                  </tr>
                </>
              ) : (
                <>
                  <tr className="hover:bg-surface/50">
                    <td className="p-3 font-bold">PP (34)</td>
                    <td className="p-3">80 - 84</td>
                    <td className="p-3">62 - 66</td>
                    <td className="p-3">88 - 92</td>
                  </tr>
                  <tr className="hover:bg-surface/50">
                    <td className="p-3 font-bold">P (36-38)</td>
                    <td className="p-3">86 - 90</td>
                    <td className="p-3">68 - 72</td>
                    <td className="p-3">94 - 98</td>
                  </tr>
                  <tr className="hover:bg-surface/50">
                    <td className="p-3 font-bold">M (40)</td>
                    <td className="p-3">92 - 96</td>
                    <td className="p-3">74 - 78</td>
                    <td className="p-3">100 - 104</td>
                  </tr>
                  <tr className="hover:bg-surface/50">
                    <td className="p-3 font-bold">G (42-44)</td>
                    <td className="p-3">98 - 104</td>
                    <td className="p-3">80 - 86</td>
                    <td className="p-3">106 - 112</td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>

        <div className="bg-surface p-4 rounded text-[11px] text-dark/70 border border-dark/5 space-y-1">
          <p className="font-semibold text-dark uppercase">Dicas de Medição:</p>
          <p>• <strong>Busto/Tórax:</strong> Passe a fita métrica sobre a parte mais volumosa do peito.</p>
          <p>• <strong>Cintura:</strong> Meça ao redor da parte mais fina do tronco (linha do umbigo).</p>
          <p>• <strong>Quadril:</strong> Passe a fita ao redor da maior circunferência do bumbum.</p>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="bg-dark text-background px-6 py-2.5 text-xs font-semibold uppercase tracking-wider hover:bg-dark/90 transition-colors"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};
