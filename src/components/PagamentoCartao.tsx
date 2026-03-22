import React, { useState } from 'react';
import { CreditCard, Loader2 } from 'lucide-react';
import api from '../services/api';

interface PagamentoCartaoProps {
  pedidoId: string;
  userEmail?: string;
  onSuccess: () => void;
}

const PagamentoCartao: React.FC<PagamentoCartaoProps> = ({ pedidoId, userEmail, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');
  const [cartao, setCartao] = useState({
    holderName: '',
    number: '',
    expiryMonth: '',
    expiryYear: '',
    ccv: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErro('');

    try {
      const res = await api.post('/pagamentos/cartao', {
        pedidoId,
        creditCard: {
          holderName: cartao.holderName,
          number: cartao.number.replace(/\s/g, ''),
          expiryMonth: cartao.expiryMonth,
          expiryYear: cartao.expiryYear,
          ccv: cartao.ccv
        },
        creditCardHolderInfo: {
          name: cartao.holderName,
          email: userEmail || 'cliente@exemplo.com',
          cpfCnpj: '12345678909', // Sandbox aceita qualquer um
          postalCode: '01234567',
          addressNumber: '123',
          phone: '11999999999'
        }
      });

      if (res.data.status === 'CONFIRMED' || res.data.status === 'RECEIVED' || res.data.status === 'PAGAMENTO_APROVADO') {
        onSuccess();
      } else {
        setErro('Pagamento pendente de aprovação.');
      }
    } catch (err: any) {
      setErro(err.response?.data?.mensagem || 'Erro ao processar cartão.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-2">Nome no Cartão</label>
          <input 
            type="text" 
            required
            className="w-full bg-zinc-950 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-emerald-400 transition"
            value={cartao.holderName}
            onChange={(e) => setCartao({ ...cartao, holderName: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-2">Número do Cartão</label>
          <div className="relative">
            <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
            <input 
              type="text" 
              required
              placeholder="0000 0000 0000 0000"
              className="w-full bg-zinc-950 border border-white/10 rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:border-emerald-400 transition"
              value={cartao.number}
              onChange={(e) => setCartao({ ...cartao, number: e.target.value })}
            />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-2">Mês</label>
            <input 
              type="text" 
              required
              placeholder="MM"
              maxLength={2}
              className="w-full bg-zinc-950 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-emerald-400 transition text-center"
              value={cartao.expiryMonth}
              onChange={(e) => setCartao({ ...cartao, expiryMonth: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-2">Ano</label>
            <input 
              type="text" 
              required
              placeholder="AAAA"
              maxLength={4}
              className="w-full bg-zinc-950 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-emerald-400 transition text-center"
              value={cartao.expiryYear}
              onChange={(e) => setCartao({ ...cartao, expiryYear: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-2">CVV</label>
            <input 
              type="text" 
              required
              placeholder="000"
              maxLength={4}
              className="w-full bg-zinc-950 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-emerald-400 transition text-center"
              value={cartao.ccv}
              onChange={(e) => setCartao({ ...cartao, ccv: e.target.value })}
            />
          </div>
        </div>
      </div>

      {erro && <p className="text-red-400 text-xs font-bold uppercase tracking-widest text-center">{erro}</p>}

      <button 
        type="submit"
        disabled={loading}
        className="w-full bg-white text-black font-black py-4 rounded-full flex items-center justify-center gap-3 hover:bg-emerald-400 transition uppercase tracking-widest text-sm disabled:opacity-50"
      >
        {loading ? <Loader2 className="animate-spin" /> : 'Pagar Agora'}
      </button>
    </form>
  );
};

export default PagamentoCartao;
