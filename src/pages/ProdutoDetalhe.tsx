import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Produto } from '../types';
import Navbar from '../components/Navbar';
import { useCart } from '../context/CartContext';
import { ShoppingBag, ChevronLeft, ShieldCheck, Truck, RefreshCw, Heart, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const ProdutoDetalhe: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { adicionarItem } = useCart();
  const [produto, setProduto] = useState<Produto | null>(null);
  const [quantidade, setQuantidade] = useState(1);
  const [tamanho, setTamanho] = useState('M');
  const [personalizacao, setPersonalizacao] = useState({ nome: '', numero: '', ativa: false });
  const [isFavorito, setIsFavorito] = useState(false);

  useEffect(() => {
    api.get(`/produtos/${id}`).then(res => setProduto(res.data));
    api.get('/favoritos').then(res => {
      const favs = res.data;
      setIsFavorito(favs.some((f: any) => f.id === id));
    }).catch(() => {});
  }, [id]);

  const toggleFavorito = async () => {
    try {
      if (isFavorito) {
        await api.delete(`/favoritos/${id}`);
      } else {
        await api.post('/favoritos', { produtoId: id });
      }
      setIsFavorito(!isFavorito);
    } catch (err) {
      console.error(err);
    }
  };

  if (!produto) return null;

  const precoFinal = personalizacao.ativa ? produto.preco + 15 : produto.preco;

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex justify-between items-center mb-8">
          <button 
            onClick={() => navigate(-1)} 
            className="flex items-center gap-2 text-zinc-500 hover:text-white transition uppercase text-xs font-bold tracking-widest"
          >
            <ChevronLeft size={16} /> Voltar
          </button>
          <button 
            onClick={toggleFavorito}
            className={`p-3 rounded-full border transition ${isFavorito ? 'bg-red-500 border-red-500 text-white' : 'border-white/10 text-zinc-500 hover:text-white hover:border-white/20'}`}
          >
            <Heart size={20} fill={isFavorito ? 'currentColor' : 'none'} />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Imagem */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="aspect-[4/5] bg-zinc-900 rounded-3xl overflow-hidden sticky top-24"
          >
            <img 
              src={produto.imagem} 
              alt={produto.nome} 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </motion.div>

          {/* Info */}
          <div className="flex flex-col">
            <div className="mb-8">
              <span className="text-emerald-400 font-mono text-sm uppercase tracking-widest mb-2 block">
                {produto.tipo} | {produto.time}
              </span>
              <h1 className="text-5xl font-black italic uppercase tracking-tighter leading-none mb-4">
                {produto.nome}
              </h1>
              <div className="flex items-baseline gap-4">
                <p className="text-3xl font-mono text-white">R$ {precoFinal.toFixed(2)}</p>
                {personalizacao.ativa && <span className="text-xs text-emerald-400 uppercase font-bold">+ R$ 15,00 Personalização</span>}
              </div>
            </div>

            <div className="prose prose-invert mb-10">
              <p className="text-zinc-400 leading-relaxed">{produto.descricao}</p>
            </div>

            {/* Tamanhos */}
            <div className="mb-10">
              <h3 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-4">Escolha o Tamanho</h3>
              <div className="flex gap-3">
                {['P', 'M', 'G', 'GG'].map(t => (
                  <button
                    key={t}
                    onClick={() => setTamanho(t)}
                    className={`w-14 h-14 rounded-2xl border font-mono text-sm transition flex items-center justify-center ${tamanho === t ? 'bg-white text-black border-white' : 'border-white/10 text-zinc-400 hover:border-white/20'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Personalização */}
            <div className="mb-10 p-8 bg-zinc-900/50 rounded-3xl border border-white/5">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Personalização (+ R$ 15)</h3>
                <button 
                  onClick={() => setPersonalizacao(prev => ({ ...prev, ativa: !prev.ativa }))}
                  className={`w-12 h-6 rounded-full transition-colors relative ${personalizacao.ativa ? 'bg-emerald-500' : 'bg-zinc-800'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${personalizacao.ativa ? 'left-7' : 'left-1'}`} />
                </button>
              </div>

              <AnimatePresence>
                {personalizacao.ativa && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden space-y-4"
                  >
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-600 mb-2 block">Nome</label>
                        <input 
                          type="text" 
                          maxLength={15}
                          value={personalizacao.nome}
                          onChange={(e) => setPersonalizacao(prev => ({ ...prev, nome: e.target.value.toUpperCase() }))}
                          placeholder="EX: NEYMAR JR"
                          className="w-full bg-zinc-950 border border-white/10 rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:border-emerald-500 transition"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-600 mb-2 block">Número</label>
                        <input 
                          type="text" 
                          maxLength={2}
                          value={personalizacao.numero}
                          onChange={(e) => setPersonalizacao(prev => ({ ...prev, numero: e.target.value.replace(/\D/g, '') }))}
                          placeholder="EX: 10"
                          className="w-full bg-zinc-950 border border-white/10 rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:border-emerald-500 transition"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="space-y-6 mb-12">
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-white/10 rounded-full px-4 py-2">
                  <button onClick={() => setQuantidade(Math.max(1, quantidade - 1))} className="px-2 hover:text-emerald-400">-</button>
                  <span className="px-4 font-mono w-12 text-center">{quantidade}</span>
                  <button onClick={() => setQuantidade(quantidade + 1)} className="px-2 hover:text-emerald-400">+</button>
                </div>
                <button 
                  onClick={() => { adicionarItem(produto, quantidade, tamanho, personalizacao); navigate('/carrinho'); }}
                  disabled={produto.estoque === 0}
                  className="flex-1 bg-white text-black font-black py-4 rounded-full flex items-center justify-center gap-3 hover:bg-emerald-400 transition disabled:opacity-50 disabled:hover:bg-white uppercase tracking-widest text-sm"
                >
                  <ShoppingBag size={20} />
                  {produto.estoque === 0 ? 'Esgotado' : 'Adicionar ao Carrinho'}
                </button>
              </div>
              <p className="text-xs text-zinc-500 uppercase tracking-widest">
                {produto.estoque} unidades disponíveis em estoque
              </p>
            </div>

            {/* Benefícios */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-12 border-t border-white/10">
              <div className="flex flex-col items-center text-center gap-3">
                <Truck className="text-emerald-400" size={24} />
                <span className="text-[10px] font-bold uppercase tracking-widest">Frete Grátis acima de R$ 300</span>
              </div>
              <div className="flex flex-col items-center text-center gap-3">
                <ShieldCheck className="text-emerald-400" size={24} />
                <span className="text-[10px] font-bold uppercase tracking-widest">Garantia de Autenticidade</span>
              </div>
              <div className="flex flex-col items-center text-center gap-3">
                <RefreshCw className="text-emerald-400" size={24} />
                <span className="text-[10px] font-bold uppercase tracking-widest">Troca Grátis em 7 dias</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProdutoDetalhe;
