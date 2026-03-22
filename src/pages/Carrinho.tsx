import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import Navbar from '../components/Navbar';
import { Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const Carrinho: React.FC = () => {
  const { itens, removerItem, total } = useCart();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl font-black italic uppercase tracking-tighter mb-12">Seu Carrinho</h1>

        {itens.length === 0 ? (
          <div className="text-center py-24 border border-dashed border-white/10 rounded-3xl">
            <ShoppingBag size={48} className="mx-auto text-zinc-700 mb-6" />
            <p className="text-zinc-500 mb-8">Seu carrinho está vazio.</p>
            <Link to="/catalogo" className="bg-white text-black font-black px-8 py-3 rounded-full hover:bg-emerald-400 transition uppercase tracking-widest text-xs">
              Explorar Catálogo
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-12">
            {/* Lista */}
            <div className="space-y-6">
              <AnimatePresence>
                {itens.map(item => (
                  <motion.div 
                    key={(item as any).idUnico}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="flex items-center gap-6 bg-zinc-900/50 p-4 rounded-2xl border border-white/5"
                  >
                    <img src={item.imagem} className="w-24 h-32 object-cover rounded-xl" alt={item.nome} referrerPolicy="no-referrer" />
                    <div className="flex-1">
                      <h3 className="font-bold text-lg leading-tight mb-1">{item.nome}</h3>
                      <div className="flex gap-2 mb-2">
                        <span className="text-[10px] font-bold uppercase tracking-widest bg-zinc-800 px-2 py-1 rounded text-zinc-400">Tam: {item.tamanho}</span>
                        {item.personalizacaoAtiva && (
                          <span className="text-[10px] font-bold uppercase tracking-widest bg-emerald-500/10 px-2 py-1 rounded text-emerald-400">Personalizado</span>
                        )}
                      </div>
                      {item.personalizacaoAtiva && (
                        <p className="text-[10px] font-mono text-zinc-500 mb-2 uppercase">
                          {item.nomePersonalizado} | {item.numeroPersonalizado}
                        </p>
                      )}
                      <p className="text-zinc-500 text-sm mb-2">Qtd: {item.quantidade}</p>
                      <p className="text-emerald-400 font-mono">
                        R$ {((item.precoUnitario + (item.personalizacaoAtiva ? 15 : 0)) * item.quantidade).toFixed(2)}
                      </p>
                    </div>
                    <button 
                      onClick={() => removerItem((item as any).idUnico)}
                      className="p-3 text-zinc-500 hover:text-red-400 transition"
                    >
                      <Trash2 size={20} />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Resumo */}
            <aside className="h-fit sticky top-24">
              <div className="bg-zinc-900 p-8 rounded-3xl border border-white/10">
                <h2 className="text-xl font-bold italic uppercase tracking-tighter mb-6">Resumo</h2>
                <div className="space-y-4 mb-8">
                  <div className="flex justify-between text-zinc-400">
                    <span>Subtotal</span>
                    <span className="font-mono">R$ {total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Frete</span>
                    <span className="font-mono text-emerald-400">Grátis</span>
                  </div>
                  <div className="h-px bg-white/10" />
                  <div className="flex justify-between text-xl font-bold">
                    <span>Total</span>
                    <span className="font-mono">R$ {total.toFixed(2)}</span>
                  </div>
                </div>
                <button 
                  onClick={() => navigate('/checkout')}
                  className="w-full bg-emerald-500 text-black font-black py-4 rounded-full flex items-center justify-center gap-3 hover:bg-emerald-400 transition uppercase tracking-widest text-sm"
                >
                  Finalizar Compra <ArrowRight size={18} />
                </button>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};

export default Carrinho;
