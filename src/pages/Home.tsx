import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Produto } from '../types';
import CardProduto from '../components/CardProduto';
import Navbar from '../components/Navbar';
import { motion } from 'motion/react';

const Home: React.FC = () => {
  const [destaques, setDestaques] = useState<Produto[]>([]);

  useEffect(() => {
    api.get('/produtos').then(res => setDestaques(res.data.slice(0, 4)));
  }, []);

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative h-[80vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&q=80&w=2000" 
            className="w-full h-full object-cover opacity-40"
            alt="Hero"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-2xl"
          >
            <span className="text-emerald-400 font-mono text-sm uppercase tracking-widest mb-4 block">Nova Coleção 2026</span>
            <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter leading-[0.9] mb-8">
              A HISTÓRIA <br /> EM CAMPO.
            </h1>
            <p className="text-zinc-400 text-lg mb-10 max-w-md">
              De clássicos retrô a lançamentos atuais. Vista o manto do seu time com a qualidade que ele merece.
            </p>
            <Link 
              to="/catalogo" 
              className="inline-block bg-white text-black font-black px-10 py-4 rounded-full hover:bg-emerald-400 transition-colors uppercase tracking-widest text-sm"
            >
              Explorar Catálogo
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Destaques */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-3xl font-bold italic uppercase tracking-tighter">Destaques da Semana</h2>
            <p className="text-zinc-500">As camisas mais procuradas do momento.</p>
          </div>
          <Link to="/catalogo" className="text-emerald-400 text-sm font-bold uppercase tracking-widest hover:underline">Ver tudo</Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {destaques.map(produto => (
            <CardProduto key={produto.id} produto={produto} />
          ))}
        </div>
      </section>

      {/* Categorias */}
      <section className="py-24 bg-zinc-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <Link to="/catalogo?tipo=RETRO" className="group relative h-96 overflow-hidden rounded-3xl">
            <img src="https://picsum.photos/seed/retro-cat/600/800" className="w-full h-full object-cover opacity-60 group-hover:scale-110 transition duration-700" alt="Retro" referrerPolicy="no-referrer" />
            <div className="absolute inset-0 flex flex-col justify-end p-8 bg-gradient-to-t from-black to-transparent">
              <h3 className="text-3xl font-black italic uppercase">Retrô</h3>
              <p className="text-zinc-400">Relíquias inesquecíveis.</p>
            </div>
          </Link>
          <Link to="/catalogo?tipo=ATUAL" className="group relative h-96 overflow-hidden rounded-3xl">
            <img src="https://picsum.photos/seed/atual-cat/600/800" className="w-full h-full object-cover opacity-60 group-hover:scale-110 transition duration-700" alt="Atual" referrerPolicy="no-referrer" />
            <div className="absolute inset-0 flex flex-col justify-end p-8 bg-gradient-to-t from-black to-transparent">
              <h3 className="text-3xl font-black italic uppercase">Atuais</h3>
              <p className="text-zinc-400">O que há de novo.</p>
            </div>
          </Link>
          <Link to="/catalogo?tipo=REPLICA" className="group relative h-96 overflow-hidden rounded-3xl">
            <img src="https://picsum.photos/seed/replica-cat/600/800" className="w-full h-full object-cover opacity-60 group-hover:scale-110 transition duration-700" alt="Replica" referrerPolicy="no-referrer" />
            <div className="absolute inset-0 flex flex-col justify-end p-8 bg-gradient-to-t from-black to-transparent">
              <h3 className="text-3xl font-black italic uppercase">Réplicas</h3>
              <p className="text-zinc-400">Custo-benefício real.</p>
            </div>
          </Link>
        </div>
      </section>

      <footer className="py-12 border-t border-white/5 text-center text-zinc-600 text-sm">
        <p>&copy; 2026 JerseyStore. Todos os direitos reservados.</p>
      </footer>
    </div>
  );
};

export default Home;
