import React, { useEffect, useState } from 'react';
import api from '../services/api';
import SidebarAdmin from '../components/SidebarAdmin';
import { ShoppingBag, Users, DollarSign, TrendingUp, Clock, ArrowRight, Package } from 'lucide-react';
import { Link } from 'react-router-dom';

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState({ produtos: 0, pedidos: 0, faturamento: 0, pendentes: 0 });
  const [recentes, setRecentes] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      api.get('/produtos'),
      api.get('/admin/pedidos')
    ]).then(([prodRes, pedRes]) => {
      const faturamento = pedRes.data.reduce((acc: number, p: any) => acc + p.total, 0);
      const pendentes = pedRes.data.filter((p: any) => p.status === 'CRIADO' || p.status === 'PAGAMENTO_PENDENTE').length;
      
      setStats({
        produtos: prodRes.data.length,
        pedidos: pedRes.data.length,
        faturamento,
        pendentes
      });
      
      setRecentes(pedRes.data.slice(0, 5));
    });
  }, []);

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex">
      <SidebarAdmin />
      <main className="flex-1 p-12">
        <h1 className="text-4xl font-black italic uppercase tracking-tighter mb-12">Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="bg-zinc-900 p-8 rounded-3xl border border-white/5">
            <div className="flex justify-between items-start mb-4">
              <ShoppingBag className="text-emerald-400" size={24} />
              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Produtos</span>
            </div>
            <p className="text-4xl font-black italic tracking-tighter">{stats.produtos}</p>
          </div>
          <div className="bg-zinc-900 p-8 rounded-3xl border border-white/5">
            <div className="flex justify-between items-start mb-4">
              <TrendingUp className="text-blue-400" size={24} />
              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Total Pedidos</span>
            </div>
            <p className="text-4xl font-black italic tracking-tighter">{stats.pedidos}</p>
          </div>
          <div className="bg-zinc-900 p-8 rounded-3xl border border-white/5">
            <div className="flex justify-between items-start mb-4">
              <Clock className="text-amber-400" size={24} />
              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Pendentes</span>
            </div>
            <p className="text-4xl font-black italic tracking-tighter">{stats.pendentes}</p>
          </div>
          <div className="bg-zinc-900 p-8 rounded-3xl border border-white/5">
            <div className="flex justify-between items-start mb-4">
              <DollarSign className="text-emerald-400" size={24} />
              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Faturamento</span>
            </div>
            <p className="text-4xl font-black italic tracking-tighter font-mono">R$ {stats.faturamento.toFixed(2)}</p>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="bg-zinc-900 p-12 rounded-3xl border border-white/5">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-xl font-black italic uppercase tracking-tighter">Pedidos Recentes</h2>
              <Link to="/admin/pedidos" className="text-emerald-400 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 hover:translate-x-1 transition">
                Ver Todos <ArrowRight size={14} />
              </Link>
            </div>
            
            <div className="space-y-4">
              {recentes.length === 0 ? (
                <p className="text-zinc-500 italic text-center py-8">Nenhum pedido realizado ainda.</p>
              ) : (
                recentes.map(pedido => (
                  <div key={pedido.id} className="flex items-center justify-between p-4 bg-zinc-950 rounded-2xl border border-white/5">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-zinc-900 rounded-xl flex items-center justify-center text-zinc-500">
                        <Package size={18} />
                      </div>
                      <div>
                        <p className="text-sm font-bold uppercase tracking-widest">#{pedido.id.slice(-6)}</p>
                        <p className="text-[10px] text-zinc-500">{pedido.cliente?.nome || 'Cliente'}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold font-mono text-emerald-400">R$ {pedido.total.toFixed(2)}</p>
                      <p className="text-[10px] text-zinc-500 uppercase tracking-widest">{pedido.status.replace('_', ' ')}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-zinc-900 p-12 rounded-3xl border border-white/5 flex flex-col items-center justify-center text-center">
            <TrendingUp size={48} className="text-zinc-800 mb-6" />
            <h2 className="text-xl font-black italic uppercase tracking-tighter mb-4">Análise de Vendas</h2>
            <p className="text-zinc-500 text-sm max-w-xs">Gráficos detalhados e relatórios de desempenho estarão disponíveis em breve.</p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
