import React, { useEffect, useState } from 'react';
import api from '../services/api';
import SidebarAdmin from '../components/SidebarAdmin';
import { Pedido } from '../types';
import { Package, Calendar, User, CreditCard, QrCode, ChevronRight, Search, Filter, ExternalLink, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PedidoAdmin extends Pedido {
  cliente: {
    nome: string;
    email: string;
  };
}

const AdminPedidos: React.FC = () => {
  const [pedidos, setPedidos] = useState<PedidoAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [pedidoSelecionado, setPedidoSelecionado] = useState<PedidoAdmin | null>(null);
  const [filtroStatus, setFiltroStatus] = useState<string>('TODOS');
  const [busca, setBusca] = useState('');

  const fetchPedidos = async () => {
    try {
      const res = await api.get('/admin/pedidos');
      setPedidos(res.data.sort((a: any, b: any) => new Date(b.data).getTime() - new Date(a.data).getTime()));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPedidos();
  }, []);

  const handleUpdateStatus = async (id: string, novoStatus: string) => {
    try {
      await api.patch(`/admin/pedidos/${id}/status`, { status: novoStatus });
      fetchPedidos();
      if (pedidoSelecionado?.id === id) {
        setPedidoSelecionado(prev => prev ? { ...prev, status: novoStatus as any } : null);
      }
    } catch (err) {
      console.error(err);
      alert('Erro ao atualizar status');
    }
  };

  const pedidosFiltrados = pedidos.filter(p => {
    const matchesStatus = filtroStatus === 'TODOS' || p.status === filtroStatus;
    const matchesBusca = p.id.toLowerCase().includes(busca.toLowerCase()) || 
                        p.cliente.nome.toLowerCase().includes(busca.toLowerCase()) ||
                        p.cliente.email.toLowerCase().includes(busca.toLowerCase());
    return matchesStatus && matchesBusca;
  });

  const statusCores: Record<string, string> = {
    CRIADO: 'bg-zinc-800 text-zinc-400',
    PAGAMENTO_PENDENTE: 'bg-amber-500/10 text-amber-500',
    PAGAMENTO_APROVADO: 'bg-emerald-500/10 text-emerald-500',
    PREPARANDO: 'bg-blue-500/10 text-blue-500',
    ENVIADO: 'bg-purple-500/10 text-purple-500',
    ENTREGUE: 'bg-emerald-500 text-black',
    CANCELADO: 'bg-red-500/10 text-red-500',
  };

  if (loading) return <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-white font-black uppercase tracking-widest text-xs animate-pulse">Carregando Pedidos...</div>;

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex">
      <SidebarAdmin />
      <main className="flex-1 p-12">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h1 className="text-4xl font-black italic uppercase tracking-tighter mb-2">Pedidos</h1>
            <p className="text-zinc-500 text-sm font-medium">Gerencie as vendas da sua loja.</p>
          </div>
          
          <div className="flex gap-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
              <input 
                type="text" 
                placeholder="Buscar por ID ou Cliente..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                className="bg-zinc-900 border border-white/5 rounded-full py-3 pl-12 pr-6 text-sm focus:outline-none focus:border-emerald-500 transition w-64"
              />
            </div>
            <select 
              value={filtroStatus}
              onChange={(e) => setFiltroStatus(e.target.value)}
              className="bg-zinc-900 border border-white/5 rounded-full py-3 px-6 text-sm focus:outline-none focus:border-emerald-500 transition appearance-none cursor-pointer"
            >
              <option value="TODOS">Todos os Status</option>
              <option value="CRIADO">Criado</option>
              <option value="PAGAMENTO_PENDENTE">Pagamento Pendente</option>
              <option value="PAGAMENTO_APROVADO">Pagamento Aprovado</option>
              <option value="PREPARANDO">Preparando</option>
              <option value="ENVIADO">Enviado</option>
              <option value="ENTREGUE">Entregue</option>
              <option value="CANCELADO">Cancelado</option>
            </select>
          </div>
        </div>

        <div className="bg-zinc-900/50 rounded-3xl border border-white/5 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5">
                <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-zinc-500">ID</th>
                <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-zinc-500">Cliente</th>
                <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-zinc-500">Data</th>
                <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-zinc-500">Total</th>
                <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-zinc-500">Status</th>
                <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-zinc-500 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {pedidosFiltrados.map(pedido => (
                <tr key={pedido.id} className="border-b border-white/5 hover:bg-white/5 transition group">
                  <td className="p-6">
                    <span className="font-mono text-xs text-zinc-400">#{pedido.id.slice(-6)}</span>
                  </td>
                  <td className="p-6">
                    <div>
                      <p className="font-bold text-sm">{pedido.cliente.nome}</p>
                      <p className="text-[10px] text-zinc-500">{pedido.cliente.email}</p>
                    </div>
                  </td>
                  <td className="p-6 text-sm text-zinc-400">
                    {new Date(pedido.data).toLocaleDateString()}
                  </td>
                  <td className="p-6 font-mono text-emerald-400 font-bold">
                    R$ {pedido.totalFinal.toFixed(2)}
                  </td>
                  <td className="p-6">
                    <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${statusCores[pedido.status]}`}>
                      {pedido.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="p-6 text-right">
                    <button 
                      onClick={() => setPedidoSelecionado(pedido)}
                      className="p-2 bg-zinc-800 rounded-xl hover:bg-emerald-500 hover:text-black transition"
                    >
                      <ExternalLink size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {pedidosFiltrados.length === 0 && (
            <div className="p-24 text-center">
              <Package size={48} className="mx-auto text-zinc-800 mb-6" />
              <p className="text-zinc-500 font-bold uppercase tracking-widest text-xs">Nenhum pedido encontrado.</p>
            </div>
          )}
        </div>

        {/* Modal de Detalhes */}
        <AnimatePresence>
          {pedidoSelecionado && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setPedidoSelecionado(null)}
                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative bg-zinc-900 border border-white/10 rounded-[40px] w-full max-w-4xl max-h-[90vh] overflow-y-auto p-12"
              >
                <button 
                  onClick={() => setPedidoSelecionado(null)}
                  className="absolute right-8 top-8 p-2 text-zinc-500 hover:text-white transition"
                >
                  <X size={24} />
                </button>

                <div className="grid md:grid-cols-2 gap-16">
                  <div className="space-y-12">
                    <section>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-2">Pedido #{pedidoSelecionado.id}</p>
                      <h2 className="text-4xl font-black italic uppercase tracking-tighter">Detalhes</h2>
                    </section>

                    <section className="space-y-6">
                      <h3 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Itens</h3>
                      <div className="space-y-4">
                        {pedidoSelecionado.itens.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center bg-zinc-950 p-4 rounded-2xl border border-white/5">
                            <div>
                              <p className="font-bold text-sm">{item.nome}</p>
                              <p className="text-[10px] text-zinc-500">{item.quantidade}x R$ {item.precoUnitario.toFixed(2)}</p>
                            </div>
                            <p className="font-mono text-sm font-bold">R$ {(item.precoUnitario * item.quantidade).toFixed(2)}</p>
                          </div>
                        ))}
                        <div className="flex justify-between items-center pt-4 border-t border-white/5">
                          <span className="text-xl font-black italic uppercase tracking-tighter">Total</span>
                          <span className="text-2xl font-black italic tracking-tighter text-emerald-400 font-mono">R$ {pedidoSelecionado.totalFinal.toFixed(2)}</span>
                        </div>
                      </div>
                    </section>

                    <section className="space-y-6">
                      <h3 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Pagamento</h3>
                      <div className="bg-zinc-950 p-6 rounded-2xl border border-white/5 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          {pedidoSelecionado.metodoPagamento === 'PIX' ? <QrCode className="text-emerald-400" /> : <CreditCard className="text-emerald-400" />}
                          <span className="font-bold uppercase tracking-widest text-xs">{pedidoSelecionado.metodoPagamento}</span>
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600">Asaas Gateway</span>
                      </div>
                    </section>
                  </div>

                  <div className="space-y-12">
                    <section className="space-y-6">
                      <h3 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Status Atual</h3>
                      <div className="flex flex-wrap gap-2">
                        {Object.keys(statusCores).map(status => (
                          <button
                            key={status}
                            onClick={() => handleUpdateStatus(pedidoSelecionado.id, status)}
                            className={`text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-full transition ${pedidoSelecionado.status === status ? statusCores[status] : 'bg-zinc-800 text-zinc-600 hover:bg-zinc-700'}`}
                          >
                            {status.replace('_', ' ')}
                          </button>
                        ))}
                      </div>
                    </section>

                    <section className="space-y-6">
                      <h3 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Entrega</h3>
                      <div className="bg-zinc-950 p-8 rounded-3xl border border-white/5 space-y-4">
                        <div className="flex items-center gap-3 text-zinc-400">
                          <User size={16} />
                          <span className="text-sm font-bold">{pedidoSelecionado.cliente.nome}</span>
                        </div>
                        <div className="space-y-1 text-sm text-zinc-500">
                          <p className="font-bold text-white">{pedidoSelecionado.endereco.rua}, {pedidoSelecionado.endereco.numero}</p>
                          {pedidoSelecionado.endereco.complemento && <p>{pedidoSelecionado.endereco.complemento}</p>}
                          <p>{pedidoSelecionado.endereco.bairro}</p>
                          <p>{pedidoSelecionado.endereco.cidade} - {pedidoSelecionado.endereco.estado}</p>
                          <p className="font-mono text-xs mt-2">CEP: {pedidoSelecionado.endereco.cep}</p>
                        </div>
                      </div>
                    </section>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default AdminPedidos;
