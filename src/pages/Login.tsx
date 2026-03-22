import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { motion } from 'motion/react';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, senha);
      navigate('/');
    } catch (err: any) {
      setErro(err.response?.data?.mensagem || 'Erro ao fazer login');
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <Navbar />
      <div className="flex items-center justify-center p-4 py-24">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-zinc-900 p-10 rounded-3xl border border-white/10"
        >
          <h1 className="text-4xl font-black italic uppercase tracking-tighter mb-8 text-center">Login</h1>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">Email</label>
              <input 
                type="email" 
                required
                className="w-full bg-zinc-950 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-emerald-400 transition"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">Senha</label>
              <input 
                type="password" 
                required
                className="w-full bg-zinc-950 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-emerald-400 transition"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
              />
            </div>

            {erro && <p className="text-red-400 text-xs font-bold uppercase tracking-widest text-center">{erro}</p>}

            <button 
              type="submit"
              className="w-full bg-white text-black font-black py-4 rounded-full hover:bg-emerald-400 transition uppercase tracking-widest text-sm"
            >
              Entrar
            </button>
          </form>

          <p className="mt-8 text-center text-zinc-500 text-sm">
            Não tem uma conta? <Link to="/cadastro" className="text-white font-bold hover:text-emerald-400 transition">Cadastre-se</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
