import React, { useState, useEffect } from 'react';
import { Copy, CheckCircle2, QrCode as QrIcon } from 'lucide-react';
import api from '../services/api';

interface PagamentoPixProps {
  pedidoId: string;
  onSuccess: () => void;
}

const PagamentoPix: React.FC<PagamentoPixProps> = ({ pedidoId, onSuccess }) => {
  const [pixData, setPixData] = useState<{ qrCode: string; copiaECola: string; id: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    const gerarPix = async () => {
      try {
        const res = await api.post('/pagamentos/pix', { pedidoId });
        setPixData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    gerarPix();
  }, [pedidoId]);

  useEffect(() => {
    if (!pixData) return;

    const interval = setInterval(async () => {
      try {
        const res = await api.get(`/pagamentos/${pixData.id}`);
        if (res.data.status === 'RECEIVED' || res.data.status === 'CONFIRMED' || res.data.status === 'PAGAMENTO_APROVADO') {
          onSuccess();
          clearInterval(interval);
        }
      } catch (err) {
        console.error(err);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [pixData, onSuccess]);

  const copiarPix = () => {
    if (pixData) {
      navigator.clipboard.writeText(pixData.copiaECola);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    }
  };

  if (loading) return <div className="text-center py-8">Gerando QR Code...</div>;

  return (
    <div className="space-y-6 text-center">
      <div className="bg-white p-4 rounded-2xl inline-block mx-auto">
        {pixData?.qrCode === 'mock_qr_code' ? (
          <div className="w-48 h-48 bg-zinc-100 flex items-center justify-center text-zinc-400">
            <QrIcon size={64} />
          </div>
        ) : (
          <img src={`data:image/png;base64,${pixData?.qrCode}`} alt="Pix QR Code" className="w-48 h-48" />
        )}
      </div>

      <div className="space-y-2">
        <p className="text-sm font-bold uppercase tracking-widest text-zinc-500">Copia e Cola</p>
        <div className="flex items-center gap-2 bg-zinc-950 p-3 rounded-xl border border-white/10">
          <input 
            type="text" 
            readOnly 
            value={pixData?.copiaECola} 
            className="bg-transparent flex-1 text-xs outline-none truncate"
          />
          <button onClick={copiarPix} className="text-emerald-400 hover:text-emerald-300 transition">
            {copiado ? <CheckCircle2 size={18} /> : <Copy size={18} />}
          </button>
        </div>
      </div>

      <div className="flex items-center justify-center gap-2 text-zinc-500 text-xs animate-pulse">
        <div className="w-2 h-2 bg-emerald-500 rounded-full" />
        Aguardando pagamento...
      </div>
    </div>
  );
};

export default PagamentoPix;
