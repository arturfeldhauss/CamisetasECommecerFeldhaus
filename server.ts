import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import axios from 'axios';
import multer from 'multer';

// --- CONFIGURAÇÕES E TIPOS ---
const PORT = 3000;
const JWT_SECRET = 'jersey-store-secret-key-2026';

// Uploads config
const UPLOADS_DIR = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// Asaas Config
const ASAAS_API_KEY = process.env.ASAAS_API_KEY || 'mock_key';
const ASAAS_API_URL = process.env.ASAAS_API_URL || 'https://sandbox.asaas.com/api/v3';

declare global {
  namespace Express {
    interface Request {
      usuario?: { id: string; role: string };
    }
  }
}

interface Usuario {
  id: string;
  nome: string;
  email: string;
  senha: string;
  role: 'ADMIN' | 'CLIENTE';
  endereco?: string;
  asaasCustomerId?: string;
}

interface Produto {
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
  tamanhos: string[]; // ['P', 'M', 'G', 'GG']
}

interface ItemPedido {
  produtoId: string;
  nome: string;
  quantidade: number;
  precoUnitario: number;
  tamanho: string;
  nomePersonalizado?: string;
  numeroPersonalizado?: string;
  personalizacaoAtiva: boolean;
}

interface Endereco {
  cep: string;
  rua: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  estado: string;
  pais: string;
}

interface Cupom {
  codigo: string;
  valorDesconto: number;
  ativo: boolean;
  dataExpiracao: string;
}

interface Favorito {
  usuarioId: string;
  produtoId: string;
}

interface Pedido {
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

// --- ASAAS CLIENT & SERVICE ---
const asaasClient = axios.create({
  baseURL: ASAAS_API_URL,
  headers: {
    'access_token': ASAAS_API_KEY,
    'Content-Type': 'application/json'
  }
});

const asaasService = {
  async criarOuBuscarCliente(usuario: Usuario) {
    if (usuario.asaasCustomerId) return usuario.asaasCustomerId;

    try {
      // Buscar por email primeiro
      const search = await asaasClient.get(`/customers?email=${usuario.email}`);
      if (search.data.data.length > 0) {
        usuario.asaasCustomerId = search.data.data[0].id;
        return usuario.asaasCustomerId;
      }

      // Criar novo
      const res = await asaasClient.post('/customers', {
        name: usuario.nome,
        email: usuario.email,
      });
      usuario.asaasCustomerId = res.data.id;
      return usuario.asaasCustomerId;
    } catch (err) {
      console.error('Erro Asaas Cliente:', err);
      return 'mock_customer_id';
    }
  },

  async criarCobrancaPix(pedido: Pedido, customerId: string) {
    if (ASAAS_API_KEY === 'mock_key') {
      return { id: 'pay_mock_pix', invoiceUrl: '#' };
    }
    const res = await asaasClient.post('/payments', {
      customer: customerId,
      billingType: 'PIX',
      value: pedido.totalFinal,
      dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      externalReference: pedido.id
    });
    return res.data;
  },

  async obterQrCodePix(paymentId: string) {
    if (ASAAS_API_KEY === 'mock_key') {
      return { encodedImage: 'mock_qr_code', payload: 'mock_payload' };
    }
    const res = await asaasClient.get(`/payments/${paymentId}/pixQrCode`);
    return res.data;
  },

  async criarCobrancaCartao(pedido: Pedido, customerId: string, creditCard: any, creditCardHolderInfo: any) {
    if (ASAAS_API_KEY === 'mock_key') {
      return { id: 'pay_mock_card', status: 'CONFIRMED' };
    }
    const res = await asaasClient.post('/payments', {
      customer: customerId,
      billingType: 'CREDIT_CARD',
      value: pedido.totalFinal,
      dueDate: new Date().toISOString().split('T')[0],
      externalReference: pedido.id,
      creditCard,
      creditCardHolderInfo
    });
    return res.data;
  }
};

// --- BANCO DE DADOS EM MEMÓRIA (SIMULADO) ---
let usuarios: Usuario[] = [
  {
    id: '1',
    nome: 'Admin',
    email: 'admin@jerseystore.com',
    senha: bcrypt.hashSync('admin123', 10),
    role: 'ADMIN'
  }
];

let produtos: Produto[] = [
  { id: '1', nome: 'Barcelona 2009 Retro', time: 'Barcelona', liga: 'La Liga', temporada: '2008/09', tipo: 'RETRO', preco: 299.90, estoque: 10, imagem: 'https://picsum.photos/seed/barca2009/400/500', descricao: 'A lendária camisa do sextete.', tamanhos: ['P', 'M', 'G', 'GG'] },
  { id: '2', nome: 'Real Madrid 2017', time: 'Real Madrid', liga: 'La Liga', temporada: '2016/17', tipo: 'ATUAL', preco: 249.90, estoque: 15, imagem: 'https://picsum.photos/seed/real2017/400/500', descricao: 'Camisa da conquista da Duodécima.', tamanhos: ['P', 'M', 'G', 'GG'] },
  { id: '3', nome: 'Brasil 2002 Retro', time: 'Brasil', liga: 'Seleções', temporada: '2002', tipo: 'RETRO', preco: 349.90, estoque: 5, imagem: 'https://picsum.photos/seed/brasil2002/400/500', descricao: 'A camisa do Penta.', tamanhos: ['P', 'M', 'G', 'GG'] },
  { id: '4', nome: 'Manchester United 1999 Retro', time: 'Manchester United', liga: 'Premier League', temporada: '1998/99', tipo: 'RETRO', preco: 289.90, estoque: 8, imagem: 'https://picsum.photos/seed/utd1999/400/500', descricao: 'Camisa da Tríplice Coroa.', tamanhos: ['P', 'M', 'G', 'GG'] },
  { id: '5', nome: 'Argentina 2022', time: 'Argentina', liga: 'Seleções', temporada: '2022', tipo: 'ATUAL', preco: 259.90, estoque: 20, imagem: 'https://picsum.photos/seed/arg2022/400/500', descricao: 'Camisa do tricampeonato mundial.', tamanhos: ['P', 'M', 'G', 'GG'] },
  { id: '6', nome: 'AC Milan 2007 Retro', time: 'AC Milan', liga: 'Serie A', temporada: '2006/07', tipo: 'RETRO', preco: 279.90, estoque: 12, imagem: 'https://picsum.photos/seed/milan2007/400/500', descricao: 'Camisa da última Champions de Kaká.', tamanhos: ['P', 'M', 'G', 'GG'] },
  { id: '7', nome: 'Juventus 2015', time: 'Juventus', liga: 'Serie A', temporada: '2014/15', tipo: 'ATUAL', preco: 199.90, estoque: 18, imagem: 'https://picsum.photos/seed/juve2015/400/500', descricao: 'Design clássico bianconero.', tamanhos: ['P', 'M', 'G', 'GG'] },
  { id: '8', nome: 'PSG 2021', time: 'PSG', liga: 'Ligue 1', temporada: '2020/21', tipo: 'REPLICA', preco: 149.90, estoque: 25, imagem: 'https://picsum.photos/seed/psg2021/400/500', descricao: 'Réplica de alta qualidade.', tamanhos: ['P', 'M', 'G', 'GG'] },
];

let pedidos: Pedido[] = [];
let favoritos: Favorito[] = [];
let cupons: Cupom[] = [
  { codigo: 'BEMVINDO', valorDesconto: 20, ativo: true, dataExpiracao: '2026-12-31' },
  { codigo: 'JERSEY10', valorDesconto: 10, ativo: true, dataExpiracao: '2026-12-31' }
];

// --- MIDDLEWARES ---
const autenticar = (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ mensagem: 'Não autorizado' });
  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    req.usuario = payload;
    next();
  } catch (err) {
    res.status(401).json({ mensagem: 'Token inválido' });
  }
};

const isAdmin = (req: any, res: any, next: any) => {
  if (req.usuario?.role !== 'ADMIN') return res.status(403).json({ mensagem: 'Acesso negado' });
  next();
};

async function startServer() {
  const app = express();
  app.use(express.json());
  app.use(cors());

  // --- API ROUTES ---

  // Auth
  app.post('/api/auth/cadastro', (req, res) => {
    const { nome, email, senha } = req.body;
    if (usuarios.find(u => u.email === email)) return res.status(400).json({ mensagem: 'Email já cadastrado' });
    const novoUsuario: Usuario = {
      id: String(usuarios.length + 1),
      nome,
      email,
      senha: bcrypt.hashSync(senha, 10),
      role: 'CLIENTE'
    };
    usuarios.push(novoUsuario);
    const token = jwt.sign({ id: novoUsuario.id, role: novoUsuario.role }, JWT_SECRET);
    res.json({ token, usuario: { id: novoUsuario.id, nome, email, role: novoUsuario.role } });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, senha } = req.body;
    const usuario = usuarios.find(u => u.email === email);
    if (!usuario || !bcrypt.compareSync(senha, usuario.senha)) {
      return res.status(401).json({ mensagem: 'Credenciais inválidas' });
    }
    const token = jwt.sign({ id: usuario.id, role: usuario.role }, JWT_SECRET);
    res.json({ token, usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email, role: usuario.role } });
  });

  // Produtos
  app.get('/api/produtos', (req, res) => {
    let filtrados = [...produtos];
    const { busca, time, liga, tipo, precoMax, tamanho, ordenar } = req.query;

    if (busca) filtrados = filtrados.filter(p => p.nome.toLowerCase().includes(String(busca).toLowerCase()));
    if (time) filtrados = filtrados.filter(p => p.time === time);
    if (liga) filtrados = filtrados.filter(p => p.liga === liga);
    if (tipo) filtrados = filtrados.filter(p => p.tipo === tipo);
    if (precoMax) filtrados = filtrados.filter(p => p.preco <= Number(precoMax));
    if (tamanho) filtrados = filtrados.filter(p => p.tamanhos.includes(String(tamanho)));

    if (ordenar === 'menor_preco') filtrados.sort((a, b) => a.preco - b.preco);
    if (ordenar === 'maior_preco') filtrados.sort((a, b) => b.preco - a.preco);
    if (ordenar === 'recentes') filtrados.sort((a, b) => Number(b.id) - Number(a.id));

    res.json(filtrados);
  });

  app.get('/api/produtos/:id', (req, res) => {
    const produto = produtos.find(p => p.id === req.params.id);
    if (!produto) return res.status(404).json({ mensagem: 'Produto não encontrado' });
    res.json(produto);
  });

  // Admin Produtos
  app.post('/api/admin/produtos', autenticar, isAdmin, (req, res) => {
    const novoProduto = { 
      ...req.body, 
      id: String(produtos.length + 1),
      tamanhos: req.body.tamanhos || ['P', 'M', 'G', 'GG']
    };
    produtos.push(novoProduto);
    res.status(201).json(novoProduto);
  });

  app.post('/api/admin/upload', autenticar, isAdmin, upload.single('imagem'), (req, res) => {
    if (!req.file) return res.status(400).json({ mensagem: 'Nenhuma imagem enviada' });
    res.json({ url: `/uploads/${req.file.filename}` });
  });

  app.patch('/api/admin/produtos/:id/estoque', autenticar, isAdmin, (req, res) => {
    const produto = produtos.find(p => p.id === req.params.id);
    if (!produto) return res.status(404).json({ mensagem: 'Produto não encontrado' });
    produto.estoque = Number(req.body.estoque);
    res.json(produto);
  });

  app.put('/api/admin/produtos/:id', autenticar, isAdmin, (req, res) => {
    const index = produtos.findIndex(p => p.id === req.params.id);
    if (index === -1) return res.status(404).json({ mensagem: 'Produto não encontrado' });
    produtos[index] = { ...produtos[index], ...req.body };
    res.json(produtos[index]);
  });

  app.delete('/api/admin/produtos/:id', autenticar, isAdmin, (req, res) => {
    produtos = produtos.filter(p => p.id !== req.params.id);
    res.status(204).send();
  });

  // Pedidos
  app.post('/api/pedidos', autenticar, (req, res) => {
    const { itens, metodoPagamento, endereco, cupomCodigo } = req.body;

    if (!endereco || !endereco.cep || !endereco.rua || !endereco.numero || !endereco.bairro || !endereco.cidade || !endereco.estado) {
      return res.status(400).json({ mensagem: 'Endereço incompleto.' });
    }

    // Validar estoque
    for (const item of itens) {
      const p = produtos.find(prod => prod.id === item.produtoId);
      if (!p || p.estoque < item.quantidade) {
        return res.status(400).json({ mensagem: `Estoque insuficiente para o produto: ${item.nome}` });
      }
    }

    let totalProdutos = 0;
    itens.forEach((item: any) => {
      let precoItem = item.precoUnitario;
      if (item.personalizacaoAtiva) {
        precoItem += 15;
      }
      totalProdutos += precoItem * item.quantidade;
    });

    let frete = totalProdutos >= 300 ? 0 : 20;
    let desconto = 0;

    if (cupomCodigo) {
      const cupom = cupons.find(c => c.codigo === cupomCodigo && c.ativo);
      if (cupom) {
        desconto = cupom.valorDesconto;
      }
    }

    const totalFinal = totalProdutos + frete - desconto;
    
    const novoPedido: Pedido = {
      id: String(pedidos.length + 1000),
      usuarioId: req.usuario!.id,
      itens,
      totalProdutos,
      frete,
      desconto,
      totalFinal,
      status: 'CRIADO',
      data: new Date().toISOString(),
      metodoPagamento,
      endereco,
      cupomCodigo
    };

    // Atualizar estoque
    itens.forEach((item: any) => {
      const p = produtos.find(prod => prod.id === item.produtoId);
      if (p) p.estoque -= item.quantidade;
    });

    pedidos.push(novoPedido);
    res.status(201).json(novoPedido);
  });

  // Pagamentos
  app.post('/api/pagamentos/pix', autenticar, async (req, res) => {
    const { pedidoId } = req.body;
    const pedido = pedidos.find(p => p.id === pedidoId);
    const usuario = usuarios.find(u => u.id === req.usuario!.id);

    if (!pedido || !usuario) return res.status(404).json({ mensagem: 'Pedido ou usuário não encontrado' });

    try {
      const customerId = await asaasService.criarOuBuscarCliente(usuario);
      const cobranca = await asaasService.criarCobrancaPix(pedido, customerId);
      const qrCode = await asaasService.obterQrCodePix(cobranca.id);

      pedido.asaasId = cobranca.id;
      pedido.pixQrCode = qrCode.encodedImage;
      pedido.pixCopiaECola = qrCode.payload;
      pedido.status = 'PAGAMENTO_PENDENTE';

      res.json({
        id: cobranca.id,
        qrCode: qrCode.encodedImage,
        copiaECola: qrCode.payload
      });
    } catch (err: any) {
      console.error('Erro Pix:', err.response?.data || err.message);
      res.status(500).json({ mensagem: 'Erro ao gerar Pix' });
    }
  });

  app.post('/api/pagamentos/cartao', autenticar, async (req, res) => {
    const { pedidoId, creditCard, creditCardHolderInfo } = req.body;
    const pedido = pedidos.find(p => p.id === pedidoId);
    const usuario = usuarios.find(u => u.id === req.usuario!.id);

    if (!pedido || !usuario) return res.status(404).json({ mensagem: 'Pedido ou usuário não encontrado' });

    try {
      const customerId = await asaasService.criarOuBuscarCliente(usuario);
      const cobranca = await asaasService.criarCobrancaCartao(pedido, customerId, creditCard, creditCardHolderInfo);

      pedido.asaasId = cobranca.id;
      if (cobranca.status === 'CONFIRMED' || cobranca.status === 'RECEIVED') {
        pedido.status = 'PAGAMENTO_APROVADO';
      } else {
        pedido.status = 'PAGAMENTO_PENDENTE';
      }

      res.json(cobranca);
    } catch (err: any) {
      console.error('Erro Cartão:', err.response?.data || err.message);
      res.status(500).json({ mensagem: 'Erro ao processar cartão' });
    }
  });

  app.get('/api/pagamentos/:id', autenticar, async (req, res) => {
    const pedido = pedidos.find(p => p.asaasId === req.params.id);
    if (!pedido) return res.status(404).json({ mensagem: 'Cobrança não encontrada' });

    try {
      if (ASAAS_API_KEY === 'mock_key') {
        return res.json({ status: pedido.status });
      }
      const response = await asaasClient.get(`/payments/${req.params.id}`);
      const status = response.data.status;

      if (status === 'RECEIVED' || status === 'CONFIRMED') {
        pedido.status = 'PAGAMENTO_APROVADO';
      }

      res.json(response.data);
    } catch (err) {
      res.status(500).json({ mensagem: 'Erro ao consultar pagamento' });
    }
  });

  // Webhook
  app.post('/api/webhooks/asaas', (req, res) => {
    const { event, payment } = req.body;
    console.log('Webhook Asaas:', event, payment.id);

    const pedido = pedidos.find(p => p.asaasId === payment.id || p.id === payment.externalReference);
    if (pedido) {
      if (event === 'PAYMENT_RECEIVED' || event === 'PAYMENT_CONFIRMED') {
        pedido.status = 'PAGAMENTO_APROVADO';
        console.log(`Pedido ${pedido.id} aprovado via Webhook`);
      }
    }

    res.status(200).send('OK');
  });

  app.get('/api/meus-pedidos', autenticar, (req, res) => {
    const meus = pedidos.filter(p => p.usuarioId === req.usuario.id);
    res.json(meus);
  });

  // Admin Pedidos
  app.get('/api/admin/pedidos', autenticar, isAdmin, (req, res) => {
    const pedidosComUsuario = pedidos.map(p => {
      const u = usuarios.find(user => user.id === p.usuarioId);
      return {
        ...p,
        cliente: u ? { nome: u.nome, email: u.email } : { nome: 'Usuário Removido', email: 'N/A' }
      };
    });
    res.json(pedidosComUsuario);
  });

  app.get('/api/admin/pedidos/:id', autenticar, isAdmin, (req, res) => {
    const pedido = pedidos.find(p => p.id === req.params.id);
    if (!pedido) return res.status(404).json({ mensagem: 'Pedido não encontrado' });
    
    const u = usuarios.find(user => user.id === pedido.usuarioId);
    res.json({
      ...pedido,
      cliente: u ? { nome: u.nome, email: u.email } : { nome: 'Usuário Removido', email: 'N/A' }
    });
  });

  app.patch('/api/admin/pedidos/:id/status', autenticar, isAdmin, (req, res) => {
    const pedido = pedidos.find(p => p.id === req.params.id);
    if (!pedido) return res.status(404).json({ mensagem: 'Pedido não encontrado' });
    
    const { status } = req.body;
    const statusValidos = ['CRIADO', 'PAGAMENTO_PENDENTE', 'PAGAMENTO_APROVADO', 'PREPARANDO', 'ENVIADO', 'ENTREGUE', 'CANCELADO'];
    
    if (!statusValidos.includes(status)) {
      return res.status(400).json({ mensagem: 'Status inválido' });
    }

    pedido.status = status;
    res.json(pedido);
  });

  // Favoritos
  app.get('/api/favoritos', autenticar, (req, res) => {
    const meusFavoritos = favoritos
      .filter(f => f.usuarioId === req.usuario!.id)
      .map(f => produtos.find(p => p.id === f.produtoId))
      .filter(Boolean);
    res.json(meusFavoritos);
  });

  app.post('/api/favoritos', autenticar, (req, res) => {
    const { produtoId } = req.body;
    if (!favoritos.find(f => f.usuarioId === req.usuario!.id && f.produtoId === produtoId)) {
      favoritos.push({ usuarioId: req.usuario!.id, produtoId });
    }
    res.status(201).send();
  });

  app.delete('/api/favoritos/:produtoId', autenticar, (req, res) => {
    favoritos = favoritos.filter(f => !(f.usuarioId === req.usuario!.id && f.produtoId === req.params.produtoId));
    res.status(204).send();
  });

  // Cupons
  app.get('/api/cupons/:codigo', (req, res) => {
    const cupom = cupons.find(c => c.codigo === req.params.codigo && c.ativo);
    if (!cupom) return res.status(404).json({ mensagem: 'Cupom inválido ou expirado' });
    res.json(cupom);
  });

  app.post('/api/admin/cupons', autenticar, isAdmin, (req, res) => {
    cupons.push(req.body);
    res.status(201).json(req.body);
  });

  app.get('/api/admin/cupons', autenticar, isAdmin, (req, res) => {
    res.json(cupons);
  });

  // Admin Dashboard Stats
  app.get('/api/admin/stats', autenticar, isAdmin, (req, res) => {
    const totalVendido = pedidos
      .filter(p => p.status !== 'CANCELADO')
      .reduce((acc, p) => acc + p.totalFinal, 0);
    const totalPedidos = pedidos.length;
    const pedidosPendentes = pedidos.filter(p => p.status === 'CRIADO' || p.status === 'PAGAMENTO_PENDENTE').length;
    const produtosSemEstoque = produtos.filter(p => p.estoque <= 0).length;
    const ultimosPedidos = pedidos.slice(-5).reverse();

    res.json({
      totalVendido,
      totalPedidos,
      pedidosPendentes,
      produtosSemEstoque,
      ultimosPedidos
    });
  });

  // Servir uploads
  app.use('/uploads', express.static(UPLOADS_DIR));

  // --- VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
  });
}

startServer();
