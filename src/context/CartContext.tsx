import React, { createContext, useContext, useState, useEffect } from 'react';
import { Produto, ItemPedido } from '../types';

interface CartItem extends ItemPedido {
  nome: string;
  imagem: string;
}

interface CartContextType {
  itens: CartItem[];
  adicionarItem: (produto: Produto, quantidade: number, tamanho: string, personalizacao?: { nome: string, numero: string, ativa: boolean }) => void;
  removerItem: (idUnico: string) => void;
  limparCarrinho: () => void;
  total: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [itens, setItens] = useState<CartItem[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('carrinho');
    if (saved) setItens(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem('carrinho', JSON.stringify(itens));
  }, [itens]);

  const adicionarItem = (produto: Produto, quantidade: number, tamanho: string, personalizacao?: { nome: string, numero: string, ativa: boolean }) => {
    setItens(prev => {
      const idUnico = `${produto.id}-${tamanho}-${personalizacao?.ativa ? `${personalizacao.nome}-${personalizacao.numero}` : 'no-pers'}`;
      
      const existente = prev.find(i => (i as any).idUnico === idUnico);
      if (existente) {
        return prev.map(i => (i as any).idUnico === idUnico ? { ...i, quantidade: i.quantidade + quantidade } : i);
      }

      const novoItem: CartItem & { idUnico: string } = {
        idUnico,
        produtoId: produto.id,
        nome: produto.nome,
        precoUnitario: produto.preco,
        quantidade,
        imagem: produto.imagem,
        tamanho,
        nomePersonalizado: personalizacao?.nome,
        numeroPersonalizado: personalizacao?.numero,
        personalizacaoAtiva: personalizacao?.ativa || false
      };
      return [...prev, novoItem];
    });
  };

  const removerItem = (idUnico: string) => {
    setItens(prev => prev.filter(i => (i as any).idUnico !== idUnico));
  };

  const limparCarrinho = () => setItens([]);

  const total = itens.reduce((acc, item) => {
    let preco = item.precoUnitario;
    if (item.personalizacaoAtiva) preco += 15;
    return acc + (preco * item.quantidade);
  }, 0);

  return (
    <CartContext.Provider value={{ itens, adicionarItem, removerItem, limparCarrinho, total }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
};
