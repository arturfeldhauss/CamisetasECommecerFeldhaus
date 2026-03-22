import React from 'react';
import { Link } from 'react-router-dom';
import { LayoutDashboard, ShoppingBag, ListOrdered, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const SidebarAdmin: React.FC = () => {
  const { logout } = useAuth();

  return (
    <aside className="w-64 bg-zinc-900 border-r border-white/10 h-screen sticky top-0 p-6 flex flex-col">
      <div className="mb-12">
        <h2 className="text-xl font-black italic tracking-tighter uppercase">Admin Panel</h2>
        <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">JerseyStore</p>
      </div>

      <nav className="flex-1 space-y-2">
        <Link to="/admin" className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition text-sm font-bold uppercase tracking-widest">
          <LayoutDashboard size={18} /> Dashboard
        </Link>
        <Link to="/admin/produtos" className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition text-sm font-bold uppercase tracking-widest">
          <ShoppingBag size={18} /> Produtos
        </Link>
        <Link to="/admin/pedidos" className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition text-sm font-bold uppercase tracking-widest">
          <ListOrdered size={18} /> Pedidos
        </Link>
      </nav>

      <button onClick={logout} className="flex items-center gap-3 p-3 rounded-xl hover:bg-red-500/10 text-red-400 transition text-sm font-bold uppercase tracking-widest mt-auto">
        <LogOut size={18} /> Sair
      </button>
    </aside>
  );
};

export default SidebarAdmin;
