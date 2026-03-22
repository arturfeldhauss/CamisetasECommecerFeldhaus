import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import api from '../services/api';
import { Pedido } from '../types';
import { Package, Calendar, CreditCard, QrCode, ChevronRight, Truck, Tag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import StatusPagamento from '../components/StatusPagamento';

const MeusPedidos: React.FC = () => {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [pedidoAberto, setPedidoAberto] = useState<string | null>(null);

  useEffect(() => {
    const fetchPedidos = async () => {
      try {
        const res = await api.get('/meus-pedidos');
        setPedidos(res.data.sort((a: Pedido, b: Pedido) => new Date(b.data).getTime() - new Date(a.data).getTime()));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPedidos();
  }, []);

  if (loading) return <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-white font-black uppercase tracking-widest text-xs animate-pulse">Carregando...</div>;

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-black italic uppercase tracking-tighter mb-12">Meus Pedidos</h1>

        <div className="space-y-6">
          {pedidos.length === 0 ? (
            <div className="text-center py-24 border border-dashed border-white/10 rounded-3xl">
              <Package size={48} className="mx-auto text-zinc-700 mb-6" />
              <p className="text-zinc-500 font-bold uppercase tracking-widest text-xs">Você ainda não realizou nenhum pedido.</p>
            </div>
          ) : (
            pedidos.map(pedido => (
              <div key={pedido.id} className="bg-zinc-900/50 rounded-3xl border border-white/5 overflow-hidden transition hover:border-white/10">
                <div 
                  className="p-6 cursor-pointer hover:bg-white/5 transition flex items-center justify-between"
                  onClick={() => setPedidoAberto(pedidoAberto === pedido.id ? null : pedido.id)}
                >
                  <div className="flex items-center gap-6">
                    <div className="w-12 h-12 bg-zinc-800 rounded-2xl flex items-center justify-center text-zinc-500">
                      <Package size={24} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-1">Pedido #{pedido.id.slice(-6)}</p>
                      <div className="flex items-center gap-4 text-sm font-bold">
                        <span className="flex items-center gap-1 text-zinc-400"><Calendar size={14} /> {new Date(pedido.data).toLocaleDateString()}</span>
                        <span className="text-emerald-400 font-mono">R$ {pedido.totalFinal.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${pedido.status === 'PAGAMENTO_APROVADO' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-zinc-800 text-zinc-500'}`}>
                      {pedido.status.replace('_', ' ')}
                    </span>
                    <ChevronRight size={20} className={`text-zinc-500 transition-transform ${pedidoAberto === pedido.id ? 'rotate-90' : ''}`} />
                  </div>
                </div>

                <AnimatePresence>
                  {pedidoAberto === pedido.id && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="border-t border-white/5"
                    >
                      <div className="p-8 space-y-12">
                        <StatusPagamento status={pedido.status} />

                        <div className="grid md:grid-cols-2 gap-12">
                          <div className="space-y-6">
                            <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Itens do Pedido</h4>
                            <div className="space-y-4">
                              {pedido.itens.map((item, idx) => (
                                <div key={idx} className="flex gap-4 p-4 bg-zinc-950 rounded-2xl border border-white/5">
                                  <div className="flex-1">
                                    <p className="text-xs font-bold uppercase tracking-widest leading-tight mb-1">{item.nome}</p>
                                    <p className="text-[10px] text-zinc-500 uppercase font-mono">{item.quantidade}x {item.tamanho}</p>
                                    {item.personalizacaoAtiva && (
                                      <p className="text-[10px] text-emerald-400 uppercase font-mono mt-1">
                                        {item.nomePersonalizado} | {item.numeroPersonalizado}
                                      </p>
                                    )}
                                  </div>
                                  <span className="font-mono text-xs text-zinc-500">R$ {((item.precoUnitario + (item.personalizacaoAtiva ? 15 : 0)) * item.quantidade).toFixed(2)}</span>
                                </div>
                              ))}
                            </div>

                            <div className="space-y-3 pt-4 border-t border-white/5">
                              <div className="flex justify-between text-[10px] uppercase tracking-widest text-zinc-500">
                                <span>Subtotal</span>
                                <span className="font-mono text-white">R$ {pedido.totalProdutos.toFixed(2)}</span>
                              </div>
                              <div className="flex justify-between text-[10px] uppercase tracking-widest text-zinc-500">
                                <span className="flex items-center gap-2"><Truck size={12} /> Frete</span>
                                <span className="font-mono text-white">{pedido.frete === 0 ? 'Grátis' : `R$ ${pedido.frete.toFixed(2)}`}</span>
                              </div>
                              {pedido.desconto > 0 && (
                                <div className="flex justify-between text-[10px] uppercase tracking-widest text-emerald-400">
                                  <span className="flex items-center gap-2"><Tag size={12} /> Desconto ({pedido.cupomCodigo})</span>
                                  <span className="font-mono">- R$ {pedido.desconto.toFixed(2)}</span>
                                </div>
                              )}
                              <div className="flex justify-between text-sm font-black uppercase tracking-widest text-emerald-400 pt-2">
                                <span>Total Final</span>
                                <span className="font-mono">R$ {pedido.totalFinal.toFixed(2)}</span>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-6">
                            <div className="space-y-4">
                              <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Informações de Pagamento</h4>
                              <div className="bg-zinc-950 p-4 rounded-2xl border border-white/5 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  {pedido.metodoPagamento === 'PIX' ? <QrCode size={18} className="text-emerald-400" /> : <CreditCard size={18} className="text-emerald-400" />}
                                  <span className="font-bold uppercase tracking-widest text-xs">{pedido.metodoPagamento}</span>
                                </div>
                                <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600">Processado via Asaas</span>
                              </div>
                            </div>

                            <div className="space-y-4">
                              <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Endereço de Entrega</h4>
                              <div className="bg-zinc-950 p-6 rounded-2xl border border-white/5 text-xs text-zinc-400 space-y-1">
                                <p className="font-bold text-white mb-2">{pedido.endereco.rua}, {pedido.endereco.numero}</p>
                                {pedido.endereco.complemento && <p>{pedido.endereco.complemento}</p>}
                                <p>{pedido.endereco.bairro}</p>
                                <p>{pedido.endereco.cidade} - {pedido.endereco.estado}</p>
                                <p className="font-mono mt-2">CEP: {pedido.endereco.cep}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default MeusPedidos;
