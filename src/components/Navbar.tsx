import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, LogOut, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Navbar: React.FC = () => {
  const { usuario, logout } = useAuth();
  const { itens } = useCart();
  const navigate = useNavigate();

  return (
    <nav className="bg-black text-white sticky top-0 z-50 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="text-2xl font-bold tracking-tighter italic">JERSEYSTORE</Link>
          
          <div className="hidden md:flex space-x-8 text-sm font-medium uppercase tracking-widest">
            <Link to="/catalogo" className="hover:text-emerald-400 transition">Catálogo</Link>
            <Link to="/catalogo?tipo=RETRO" className="hover:text-emerald-400 transition">Retrô</Link>
            <Link to="/catalogo?tipo=REPLICA" className="hover:text-emerald-400 transition">Réplicas</Link>
          </div>

          <div className="flex items-center space-x-6">
            <Link to="/carrinho" className="relative hover:text-emerald-400 transition">
              <ShoppingCart size={22} />
              {itens.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-emerald-500 text-black text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                  {itens.length}
                </span>
              )}
            </Link>

            {usuario ? (
              <div className="flex items-center space-x-4">
                {usuario.role === 'ADMIN' && (
                  <Link to="/admin" className="hover:text-emerald-400 transition">
                    <Shield size={22} />
                  </Link>
                )}
                <Link to="/perfil" className="hover:text-emerald-400 transition">
                  <User size={22} />
                </Link>
                <button onClick={() => { logout(); navigate('/'); }} className="hover:text-red-400 transition">
                  <LogOut size={22} />
                </button>
              </div>
            ) : (
              <Link to="/login" className="text-sm font-bold border border-white/20 px-4 py-2 rounded-full hover:bg-white hover:text-black transition">
                LOGIN
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
