import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Produto } from '../types';
import SidebarAdmin from '../components/SidebarAdmin';
import { Plus, Edit2, Trash2, X, Upload, Loader2 } from 'lucide-react';

const AdminProdutos: React.FC = () => {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState<Partial<Produto> | null>(null);
  const [uploading, setUploading] = useState(false);

  const fetchProdutos = () => api.get('/produtos').then(res => setProdutos(res.data));

  useEffect(() => {
    fetchProdutos();
  }, []);

  const handleSalvar = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editando?.id) {
        await api.put(`/admin/produtos/${editando.id}`, editando);
      } else {
        await api.post('/admin/produtos', {
          ...editando,
          tamanhos: editando?.tamanhos || ['P', 'M', 'G', 'GG']
        });
      }
      setModalAberto(false);
      setEditando(null);
      fetchProdutos();
    } catch (err) {
      console.error(err);
      alert('Erro ao salvar produto.');
    }
  };

  const handleExcluir = async (id: string) => {
    if (confirm('Deseja excluir este produto?')) {
      await api.delete(`/admin/produtos/${id}`);
      fetchProdutos();
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('imagem', file);

    setUploading(true);
    try {
      const res = await api.post('/admin/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setEditando(prev => ({ ...prev, imagem: res.data.url }));
    } catch (err) {
      console.error(err);
      alert('Erro ao fazer upload da imagem.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex">
      <SidebarAdmin />
      <main className="flex-1 p-12">
        <div className="flex justify-between items-center mb-12">
          <h1 className="text-4xl font-black italic uppercase tracking-tighter">Produtos</h1>
          <button 
            onClick={() => { setEditando({ tamanhos: ['P', 'M', 'G', 'GG'] }); setModalAberto(true); }}
            className="bg-emerald-500 text-black font-black px-6 py-3 rounded-full flex items-center gap-2 hover:bg-emerald-400 transition uppercase tracking-widest text-xs"
          >
            <Plus size={18} /> Novo Produto
          </button>
        </div>

        <div className="bg-zinc-900 rounded-3xl overflow-hidden border border-white/5">
          <table className="w-full text-left">
            <thead className="bg-zinc-800/50 text-xs font-bold uppercase tracking-widest text-zinc-500">
              <tr>
                <th className="p-6">Produto</th>
                <th className="p-6">Tipo</th>
                <th className="p-6">Preço</th>
                <th className="p-6">Estoque</th>
                <th className="p-6">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {produtos.map(p => (
                <tr key={p.id} className="hover:bg-white/5 transition">
                  <td className="p-6 flex items-center gap-4">
                    <img src={p.imagem} className="w-10 h-10 object-cover rounded-lg" alt={p.nome} referrerPolicy="no-referrer" />
                    <div className="flex flex-col">
                      <span className="font-bold">{p.nome}</span>
                      <span className="text-[10px] text-zinc-500 uppercase tracking-widest">{p.time}</span>
                    </div>
                  </td>
                  <td className="p-6 text-sm text-zinc-400">{p.tipo}</td>
                  <td className="p-6 font-mono">R$ {p.preco.toFixed(2)}</td>
                  <td className="p-6">
                    <span className={`text-xs font-mono ${p.estoque < 5 ? 'text-red-400 font-bold' : 'text-zinc-400'}`}>
                      {p.estoque}
                    </span>
                  </td>
                  <td className="p-6">
                    <div className="flex gap-4">
                      <button onClick={() => { setEditando(p); setModalAberto(true); }} className="text-zinc-500 hover:text-white transition"><Edit2 size={18} /></button>
                      <button onClick={() => handleExcluir(p.id)} className="text-zinc-500 hover:text-red-400 transition"><Trash2 size={18} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {modalAberto && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-zinc-900 w-full max-w-2xl p-10 rounded-3xl border border-white/10 relative my-8">
              <button onClick={() => setModalAberto(false)} className="absolute top-6 right-6 text-zinc-500 hover:text-white"><X /></button>
              <h2 className="text-2xl font-black italic uppercase tracking-tighter mb-8">{editando?.id ? 'Editar Produto' : 'Novo Produto'}</h2>
              
              <form onSubmit={handleSalvar} className="grid grid-cols-2 gap-6">
                <div className="col-span-2">
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-2">Nome</label>
                  <input 
                    className="w-full bg-zinc-950 border border-white/10 rounded-xl p-3 focus:border-emerald-400 outline-none"
                    value={editando?.nome || ''}
                    onChange={e => setEditando({...editando, nome: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-2">Time</label>
                  <input 
                    className="w-full bg-zinc-950 border border-white/10 rounded-xl p-3 focus:border-emerald-400 outline-none"
                    value={editando?.time || ''}
                    onChange={e => setEditando({...editando, time: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-2">Tipo</label>
                  <select 
                    className="w-full bg-zinc-950 border border-white/10 rounded-xl p-3 focus:border-emerald-400 outline-none"
                    value={editando?.tipo || 'ATUAL'}
                    onChange={e => setEditando({...editando, tipo: e.target.value as any})}
                  >
                    <option value="ATUAL">Atual</option>
                    <option value="RETRO">Retrô</option>
                    <option value="REPLICA">Réplica</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-2">Preço</label>
                  <input 
                    type="number" step="0.01"
                    className="w-full bg-zinc-950 border border-white/10 rounded-xl p-3 focus:border-emerald-400 outline-none"
                    value={editando?.preco || ''}
                    onChange={e => setEditando({...editando, preco: Number(e.target.value)})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-2">Estoque</label>
                  <input 
                    type="number"
                    className="w-full bg-zinc-950 border border-white/10 rounded-xl p-3 focus:border-emerald-400 outline-none"
                    value={editando?.estoque || ''}
                    onChange={e => setEditando({...editando, estoque: Number(e.target.value)})}
                    required
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-2">Imagem</label>
                  <div className="flex gap-4 items-start">
                    <div className="flex-1 space-y-4">
                      <input 
                        className="w-full bg-zinc-950 border border-white/10 rounded-xl p-3 focus:border-emerald-400 outline-none text-xs"
                        value={editando?.imagem || ''}
                        onChange={e => setEditando({...editando, imagem: e.target.value})}
                        placeholder="URL da imagem ou faça upload"
                        required
                      />
                      <label className="flex items-center justify-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-white py-3 rounded-xl cursor-pointer transition text-[10px] font-bold uppercase tracking-widest">
                        {uploading ? <Loader2 className="animate-spin" size={16} /> : <Upload size={16} />}
                        Upload Imagem
                        <input type="file" className="hidden" accept="image/*" onChange={handleUpload} />
                      </label>
                    </div>
                    {editando?.imagem && (
                      <img src={editando.imagem} className="w-24 h-32 object-cover rounded-xl border border-white/10" alt="Preview" referrerPolicy="no-referrer" />
                    )}
                  </div>
                </div>
                <button type="submit" className="col-span-2 bg-emerald-500 text-black font-black py-4 rounded-full uppercase tracking-widest text-sm mt-4">Salvar Produto</button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminProdutos;
