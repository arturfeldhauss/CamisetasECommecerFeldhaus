export interface Usuario {
  id: string;
  nome: string;
  email: string;
  role: 'ADMIN' | 'CLIENTE';
}

export interface Produto {
  id: string;
  nome: string;
  time: string;
  liga: string;
  temporada: string;
  tipo: 'RETRO' | 'ATUAL' | 'REPLICA';
  preco: number;
  estoque: number;
  imagem: string;
  descricao: string;
  tamanhos: string[];
}

export interface ItemPedido {
  produtoId: string;
  quantidade: number;
  precoUnitario: number;
  nome?: string;
  tamanho: string;
  nomePersonalizado?: string;
  numeroPersonalizado?: string;
  personalizacaoAtiva: boolean;
}

export interface Endereco {
  cep: string;
  rua: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  estado: string;
  pais: string;
}

export interface Cupom {
  codigo: string;
  valorDesconto: number;
  ativo: boolean;
  dataExpiracao: string;
}

export interface Pedido {
  id: string;
  usuarioId: string;
  itens: ItemPedido[];
  totalProdutos: number;
  frete: number;
  desconto: number;
  totalFinal: number;
  status: 'CRIADO' | 'PAGAMENTO_PENDENTE' | 'PAGAMENTO_APROVADO' | 'PREPARANDO' | 'ENVIADO' | 'ENTREGUE' | 'CANCELADO';
  data: string;
  metodoPagamento: 'PIX' | 'CARTAO';
  endereco: Endereco;
  cupomCodigo?: string;
  asaasId?: string;
  pixQrCode?: string;
  pixCopiaECola?: string;
}

export interface CartaoCredito {
  holderName: string;
  number: string;
  expiryMonth: string;
  expiryYear: string;
  ccv: string;
}
