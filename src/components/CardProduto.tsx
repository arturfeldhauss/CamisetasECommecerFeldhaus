import React from 'react';
import { Link } from 'react-router-dom';
import { Produto } from '../types';
import { motion } from 'motion/react';

interface CardProdutoProps {
  produto: Produto;
}

const CardProduto: React.FC<CardProdutoProps> = ({ produto }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="group"
    >
      <Link to={`/produto/${produto.id}`}>
        <div className="relative aspect-[4/5] overflow-hidden bg-zinc-900 rounded-2xl">
          <img 
            src={produto.imagem} 
            alt={produto.nome}
            className="w-full h-full object-cover transition duration-700 group-hover:scale-110"
            referrerPolicy="no-referrer"
          />
          <div className="absolute top-4 left-4">
            <span className="bg-black/80 backdrop-blur-md text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-widest">
              {produto.tipo}
            </span>
          </div>
          {produto.estoque === 0 && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
              <span className="text-white font-bold uppercase tracking-widest">Esgotado</span>
            </div>
          )}
        </div>
        <div className="mt-4 space-y-1">
          <h3 className="text-sm font-medium text-zinc-400 uppercase tracking-tight">{produto.time}</h3>
          <p className="text-lg font-bold leading-tight">{produto.nome}</p>
          <p className="text-emerald-400 font-mono">R$ {produto.preco.toFixed(2)}</p>
        </div>
      </Link>
    </motion.div>
  );
};

export default CardProduto;
