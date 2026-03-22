import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { Produto } from '../types';
import CardProduto from '../components/CardProduto';
import Navbar from '../components/Navbar';
import { Search, Filter, ArrowUpDown } from 'lucide-react';

const Catalogo: React.FC = () => {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [busca, setBusca] = useState(searchParams.get('busca') || '');

  const fetchProdutos = () => {
    const params = Object.fromEntries(searchParams.entries());
    api.get('/produtos', { params }).then(res => setProdutos(res.data));
  };

  useEffect(() => {
    fetchProdutos();
  }, [searchParams]);

  const handleFiltro = (key: string, value: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (value === '') {
      newParams.delete(key);
    } else {
      newParams.set(key, value);
    }
    setSearchParams(newParams);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <h1 className="text-4xl font-black italic uppercase tracking-tighter">Catálogo</h1>
          
          <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
            <div className="relative w-full md:w-80">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
              <input 
                type="text" 
                placeholder="Buscar camisa..."
                className="w-full bg-zinc-900 border border-white/10 rounded-full py-3 pl-12 pr-4 focus:outline-none focus:border-emerald-400 transition"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleFiltro('busca', busca)}
              />
            </div>
            
            <div className="relative">
              <ArrowUpDown className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
              <select 
                className="bg-zinc-900 border border-white/10 rounded-full py-3 pl-12 pr-8 focus:outline-none focus:border-emerald-400 transition text-sm appearance-none uppercase font-bold tracking-widest"
                value={searchParams.get('ordenar') || 'recente'}
                onChange={(e) => handleFiltro('ordenar', e.target.value)}
              >
                <option value="recente">Lançamentos</option>
                <option value="preco_asc">Menor Preço</option>
                <option value="preco_desc">Maior Preço</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[250px_1fr] gap-12">
          {/* Filtros */}
          <aside className="space-y-8 sticky top-24 h-fit">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-4 flex items-center gap-2">
                <Filter size={14} /> Filtros
              </h3>
              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-600 mb-2">Time</label>
                  <select 
                    className="w-full bg-zinc-900 border border-white/10 rounded-xl p-3 text-sm focus:outline-none focus:border-emerald-500"
                    value={searchParams.get('time') || ''}
                    onChange={(e) => handleFiltro('time', e.target.value)}
                  >
                    <option value="">Todos</option>
                    <option value="Real Madrid">Real Madrid</option>
                    <option value="Barcelona">Barcelona</option>
                    <option value="Manchester City">Manchester City</option>
                    <option value="Brasil">Brasil</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-600 mb-2">Liga</label>
                  <select 
                    className="w-full bg-zinc-900 border border-white/10 rounded-xl p-3 text-sm focus:outline-none focus:border-emerald-500"
                    value={searchParams.get('liga') || ''}
                    onChange={(e) => handleFiltro('liga', e.target.value)}
                  >
                    <option value="">Todas</option>
                    <option value="La Liga">La Liga</option>
                    <option value="Premier League">Premier League</option>
                    <option value="Serie A">Serie A</option>
                    <option value="Seleções">Seleções</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-600 mb-2">Tipo</label>
                  <select 
                    className="w-full bg-zinc-900 border border-white/10 rounded-xl p-3 text-sm focus:outline-none focus:border-emerald-500"
                    value={searchParams.get('tipo') || ''}
                    onChange={(e) => handleFiltro('tipo', e.target.value)}
                  >
                    <option value="">Todos</option>
                    <option value="RETRO">Retrô</option>
                    <option value="ATUAL">Atual</option>
                    <option value="REPLICA">Réplica</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-600 mb-2">Tamanho</label>
                  <div className="grid grid-cols-4 gap-2">
                    {['P', 'M', 'G', 'GG'].map(t => (
                      <button
                        key={t}
                        onClick={() => handleFiltro('tamanho', searchParams.get('tamanho') === t ? '' : t)}
                        className={`py-2 rounded-lg border text-xs font-mono transition ${searchParams.get('tamanho') === t ? 'bg-white text-black border-white' : 'border-white/10 text-zinc-500 hover:border-white/20'}`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-600 mb-2">Preço Máximo</label>
                  <input 
                    type="range" 
                    min="0" 
                    max="500" 
                    step="50"
                    className="w-full accent-emerald-400"
                    value={searchParams.get('precoMax') || '500'}
                    onChange={(e) => handleFiltro('precoMax', e.target.value)}
                  />
                  <div className="flex justify-between text-xs text-zinc-500 mt-1">
                    <span>R$ 0</span>
                    <span>R$ {searchParams.get('precoMax') || '500'}</span>
                  </div>
                </div>
                <button 
                  onClick={() => setSearchParams({})}
                  className="w-full py-3 text-[10px] font-bold uppercase tracking-widest border border-white/10 rounded-xl hover:bg-white hover:text-black transition"
                >
                  Limpar Filtros
                </button>
              </div>
            </div>
          </aside>

          {/* Grid */}
          <main>
            {produtos.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {produtos.map(produto => (
                  <CardProduto key={produto.id} produto={produto} />
                ))}
              </div>
            ) : (
              <div className="text-center py-24 border border-dashed border-white/10 rounded-3xl">
                <p className="text-zinc-500">Nenhum produto encontrado.</p>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default Catalogo;
