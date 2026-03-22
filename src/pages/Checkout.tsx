import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Navbar from '../components/Navbar';
import { CreditCard, QrCode as QrIcon, CheckCircle2, Loader2, ShoppingBag, ArrowRight, Tag, Truck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import PagamentoPix from '../components/PagamentoPix';
import PagamentoCartao from '../components/PagamentoCartao';
import FormularioEndereco from '../components/FormularioEndereco';
import { Endereco, Cupom } from '../types';

const Checkout: React.FC = () => {
  const { itens, total: totalProdutos, limparCarrinho } = useCart();
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const [metodo, setMetodo] = useState<'PIX' | 'CARTAO'>('PIX');
  const [passo, setPasso] = useState<'DADOS' | 'PAGAMENTO' | 'SUCESSO'>('DADOS');
  const [loading, setLoading] = useState(false);
  const [pedidoId, setPedidoId] = useState<string | null>(null);
  const [endereco, setEndereco] = useState<Endereco | null>(null);
  
  // Cupom e Frete
  const [cupomCodigo, setCupomCodigo] = useState('');
  const [cupom, setCupom] = useState<Cupom | null>(null);
  const [validandoCupom, setValidandoCupom] = useState(false);
  const [erroCupom, setErroCupom] = useState('');

  const frete = totalProdutos >= 300 ? 0 : 20;
  const desconto = cupom ? cupom.valorDesconto : 0;
  const totalFinal = Math.max(0, totalProdutos + frete - desconto);

  const handleValidarCupom = async () => {
    if (!cupomCodigo) return;
    setValidandoCupom(true);
    setErroCupom('');
    try {
      const res = await api.get(`/cupons/${cupomCodigo}`);
      setCupom(res.data);
    } catch (err: any) {
      setErroCupom(err.response?.data?.error || 'Cupom inválido ou expirado.');
      setCupom(null);
    } finally {
      setValidandoCupom(false);
    }
  };

  const handleFinalizar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuario) return navigate('/login');
    if (!endereco) return alert('Por favor, preencha o endereço de entrega corretamente.');
    
    setLoading(true);
    try {
      const res = await api.post('/pedidos', {
        itens: itens.map(i => ({ 
          produtoId: i.produtoId, 
          nome: i.nome,
          quantidade: i.quantidade, 
          precoUnitario: i.precoUnitario,
          tamanho: i.tamanho,
          nomePersonalizado: i.nomePersonalizado,
          numeroPersonalizado: i.numeroPersonalizado,
          personalizacaoAtiva: i.personalizacaoAtiva
        })),
        totalProdutos,
        frete,
        desconto,
        totalFinal,
        cupomCodigo: cupom?.codigo,
        metodoPagamento: metodo,
        endereco
      });
      setPedidoId(res.data.id);
      setPasso('PAGAMENTO');
    } catch (err) {
      console.error(err);
      alert('Erro ao criar pedido. Verifique o estoque dos itens.');
    } finally {
      setLoading(false);
    }
  };

  const handlePagamentoSucesso = () => {
    limparCarrinho();
    setPasso('SUCESSO');
  };

  if (itens.length === 0 && passo !== 'SUCESSO') {
    return (
      <div className="min-h-screen bg-zinc-950 text-white">
        <Navbar />
        <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-8">
          <ShoppingBag size={64} className="text-zinc-800 mb-6" />
          <h2 className="text-2xl font-black uppercase tracking-tighter mb-4">Seu carrinho está vazio</h2>
          <button onClick={() => navigate('/catalogo')} className="bg-white text-black font-black py-4 px-8 rounded-full hover:bg-emerald-400 transition uppercase tracking-widest text-sm">
            Ver Produtos
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <AnimatePresence mode="wait">
          {passo === 'DADOS' && (
            <motion.div 
              key="dados"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-12"
            >
              <div className="space-y-12">
                <section>
                  <h1 className="text-4xl font-black italic uppercase tracking-tighter mb-2">Checkout</h1>
                  <p className="text-zinc-500 text-sm font-medium">Finalize sua compra com segurança.</p>
                </section>

                <section className="space-y-6">
                  <h2 className="text-xl font-bold italic uppercase tracking-tighter flex items-center gap-2">
                    <span className="bg-emerald-500 text-black w-6 h-6 rounded-full flex items-center justify-center text-[10px] not-italic">1</span>
                    Método de Pagamento
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button 
                      onClick={() => setMetodo('PIX')}
                      className={`flex items-center gap-4 p-6 rounded-2xl border transition ${metodo === 'PIX' ? 'border-emerald-500 bg-emerald-500/5' : 'border-white/10 bg-zinc-900/50 hover:border-white/20'}`}
                    >
                      <QrIcon size={24} className={metodo === 'PIX' ? 'text-emerald-400' : 'text-zinc-500'} />
                      <div className="text-left">
                        <p className="font-bold uppercase tracking-widest text-xs">Pix</p>
                        <p className="text-[10px] text-zinc-500">Aprovação instantânea</p>
                      </div>
                    </button>
                    <button 
                      onClick={() => setMetodo('CARTAO')}
                      className={`flex items-center gap-4 p-6 rounded-2xl border transition ${metodo === 'CARTAO' ? 'border-emerald-500 bg-emerald-500/5' : 'border-white/10 bg-zinc-900/50 hover:border-white/20'}`}
                    >
                      <CreditCard size={24} className={metodo === 'CARTAO' ? 'text-emerald-400' : 'text-zinc-500'} />
                      <div className="text-left">
                        <p className="font-bold uppercase tracking-widest text-xs">Cartão de Crédito</p>
                        <p className="text-[10px] text-zinc-500">Até 12x sem juros</p>
                      </div>
                    </button>
                  </div>
                </section>

                <section className="space-y-6">
                  <h2 className="text-xl font-bold italic uppercase tracking-tighter flex items-center gap-2">
                    <span className="bg-emerald-500 text-black w-6 h-6 rounded-full flex items-center justify-center text-[10px] not-italic">2</span>
                    Endereço de Entrega
                  </h2>
                  <FormularioEndereco onEnderecoChange={setEndereco} />
                </section>

                <button 
                  onClick={handleFinalizar}
                  disabled={loading || !endereco}
                  className="w-full bg-white text-black font-black py-6 rounded-full flex items-center justify-center gap-3 hover:bg-emerald-400 transition uppercase tracking-widest text-sm group disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? <Loader2 className="animate-spin" /> : (
                    <>
                      Confirmar Pedido
                      <ArrowRight className="group-hover:translate-x-2 transition" />
                    </>
                  )}
                </button>
              </div>

              <aside className="h-fit sticky top-24 space-y-6">
                <div className="bg-zinc-900 p-8 rounded-3xl border border-white/10">
                  <h2 className="text-xl font-bold italic uppercase tracking-tighter mb-6">Seu Pedido</h2>
                  
                  <div className="space-y-6 mb-8">
                    {itens.map(item => (
                      <div key={(item as any).idUnico} className="flex gap-4">
                        <img src={item.imagem} className="w-12 h-16 object-cover rounded-lg" alt={item.nome} />
                        <div className="flex-1">
                          <p className="text-xs font-bold uppercase tracking-widest leading-tight mb-1">{item.nome}</p>
                          <p className="text-[10px] text-zinc-500 uppercase font-mono">{item.quantidade}x {item.tamanho}</p>
                          <p className="text-xs font-mono text-emerald-400">R$ {((item.precoUnitario + (item.personalizacaoAtiva ? 15 : 0)) * item.quantidade).toFixed(2)}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-4 mb-8">
                    <div className="flex justify-between text-xs uppercase tracking-widest text-zinc-500">
                      <span>Subtotal</span>
                      <span className="font-mono text-white">R$ {totalProdutos.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-xs uppercase tracking-widest text-zinc-500">
                      <span className="flex items-center gap-2"><Truck size={14} /> Frete</span>
                      <span className="font-mono text-white">{frete === 0 ? 'Grátis' : `R$ ${frete.toFixed(2)}`}</span>
                    </div>
                    {cupom && (
                      <div className="flex justify-between text-xs uppercase tracking-widest text-emerald-400">
                        <span className="flex items-center gap-2"><Tag size={14} /> Desconto ({cupom.codigo})</span>
                        <span className="font-mono">- R$ {desconto.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="h-px bg-white/10" />
                    <div className="flex justify-between text-xl font-bold italic uppercase tracking-tighter">
                      <span>Total</span>
                      <span className="font-mono text-emerald-400">R$ {totalFinal.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Cupom Input */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-600 block">Possui um cupom?</label>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        value={cupomCodigo}
                        onChange={(e) => setCupomCodigo(e.target.value.toUpperCase())}
                        placeholder="CÓDIGO"
                        className="flex-1 bg-zinc-950 border border-white/10 rounded-xl px-4 py-2 text-xs font-mono focus:outline-none focus:border-emerald-500 transition"
                      />
                      <button 
                        onClick={handleValidarCupom}
                        disabled={validandoCupom || !cupomCodigo}
                        className="bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition disabled:opacity-50"
                      >
                        {validandoCupom ? <Loader2 size={14} className="animate-spin" /> : 'Aplicar'}
                      </button>
                    </div>
                    {erroCupom && <p className="text-[10px] text-red-400 font-bold uppercase tracking-widest">{erroCupom}</p>}
                  </div>
                </div>
              </aside>
            </motion.div>
          )}

          {passo === 'PAGAMENTO' && pedidoId && (
            <motion.div 
              key="pagamento"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-md mx-auto bg-zinc-900 border border-white/10 rounded-3xl p-8 space-y-8"
            >
              <div className="text-center space-y-2">
                <h2 className="text-2xl font-black italic uppercase tracking-tighter">Pagamento</h2>
                <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">Pedido #{pedidoId.slice(-6)}</p>
              </div>

              {metodo === 'PIX' ? (
                <PagamentoPix pedidoId={pedidoId} onSuccess={handlePagamentoSucesso} />
              ) : (
                <PagamentoCartao pedidoId={pedidoId} userEmail={usuario?.email} onSuccess={handlePagamentoSucesso} />
              )}

              <button 
                onClick={() => setPasso('DADOS')}
                className="w-full text-zinc-500 text-[10px] font-bold uppercase tracking-widest hover:text-white transition"
              >
                Voltar e alterar método
              </button>
            </motion.div>
          )}

          {passo === 'SUCESSO' && (
            <motion.div 
              key="sucesso"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-md mx-auto text-center space-y-8 py-12"
            >
              <div className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-[0_0_50px_rgba(16,185,129,0.3)]">
                <CheckCircle2 size={48} className="text-black" />
              </div>
              <div className="space-y-4">
                <h2 className="text-4xl font-black italic uppercase tracking-tighter">Pedido Confirmado!</h2>
                <p className="text-zinc-500 text-sm leading-relaxed">
                  Seu pagamento foi aprovado e seu pedido já está sendo processado. Você receberá atualizações por e-mail.
                </p>
              </div>
              <div className="flex flex-col gap-4">
                <button 
                  onClick={() => navigate('/meus-pedidos')}
                  className="w-full bg-white text-black font-black py-4 rounded-full hover:bg-emerald-400 transition uppercase tracking-widest text-sm"
                >
                  Ver Meus Pedidos
                </button>
                <button 
                  onClick={() => navigate('/')}
                  className="w-full text-zinc-500 text-[10px] font-bold uppercase tracking-widest hover:text-white transition"
                >
                  Voltar para a Loja
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Checkout;
