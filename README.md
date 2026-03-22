# JerseyStore - E-commerce de Camisetas de Futebol

Este é um projeto full-stack profissional de e-commerce para venda de camisetas de futebol (retrô, atuais e réplicas).

## Tecnologias Utilizadas

- **Backend**: Node.js, Express, TypeScript, JWT, BcryptJS.
- **Frontend**: React, Vite, TypeScript, Tailwind CSS, Motion, Lucide React.
- **Arquitetura**: Camadas (Controllers, Services, Contexts).

## Funcionalidades

- **Loja Pública**: Catálogo com filtros (time, liga, tipo, preço), busca, detalhes do produto, carrinho e checkout.
- **Cliente**: Cadastro, Login (JWT), Histórico de Pedidos.
- **Admin**: Dashboard de vendas, CRUD de produtos, Gestão de status de pedidos.

## Como Rodar

1. Instale as dependências:
   ```bash
   npm install
   ```

2. Inicie o servidor (Backend + Frontend via Vite Middleware):
   ```bash
   npm run dev
   ```

3. Acesse em: `http://localhost:3000`

## Credenciais Admin Padrão

- **Email**: `admin@jerseystore.com`
- **Senha**: `admin123`

## Integração Asaas (Pagamentos Reais)

Este projeto está integrado com o gateway de pagamento **Asaas** para processar pagamentos via **Pix** e **Cartão de Crédito**.

### Configuração Necessária

Para que os pagamentos funcionem corretamente, você deve configurar as seguintes variáveis de ambiente no AI Studio:

1.  **ASAAS_API_KEY**: Sua chave de API gerada no painel do Asaas (Sandbox ou Produção).
2.  **ASAAS_API_URL**: A URL base da API do Asaas.
    -   Sandbox: `https://sandbox.asaas.com/api/v3`
    -   Produção: `https://www.asaas.com/api/v3`

### Webhook

Para que o status do pedido seja atualizado automaticamente quando o pagamento for confirmado, você deve configurar o Webhook no painel do Asaas:

-   **URL do Webhook**: `<App URL>/api/webhooks/asaas`
-   **Eventos**: `PAYMENT_RECEIVED`, `PAYMENT_CONFIRMED`.

### Fluxo de Pagamento

1.  O cliente finaliza o pedido no checkout.
2.  O sistema cria uma cobrança no Asaas.
3.  Para **Pix**, o QR Code e o código "Copia e Cola" são exibidos.
4.  Para **Cartão**, os dados são processados com segurança.
5.  O sistema monitora o status do pagamento em tempo real e atualiza o pedido automaticamente.

## Estrutura do Projeto

- `server.ts`: Servidor Express com API e integração Vite.
- `src/`: Código fonte do frontend React.
- `src/pages/`: Páginas da aplicação.
- `src/components/`: Componentes reutilizáveis.
- `src/context/`: Gerenciamento de estado (Autenticação e Carrinho).
