# CRM3 Accounts - Frontend

Este é o frontend para o sistema de gerenciamento de contas do CRM3, construído com Next.js 14, TypeScript, e Tailwind CSS.

## Stack de Tecnologias

- **Framework:** [Next.js](https://nextjs.org/) (com App Router)
- **Linguagem:** [TypeScript](https://www.typescriptlang.org/)
- **Estilização:** [Tailwind CSS](https://tailwindcss.com/)
- **Data Fetching:** [SWR](https://swr.vercel.app/)
- **Gerenciamento de Formulários:** [React Hook Form](https://react-hook-form.com/)
- **Validação de Schema:** [Zod](https://zod.dev/)
- **Componentes de UI:** Baseado em [shadcn/ui](https://ui.shadcn.com/) (Radix UI + Tailwind)
- **Notificações:** [Sonner](https://sonner.emilkowal.ski/)
- **Ícones:** [Lucide React](https://lucide.dev/)

## Configuração do Ambiente

1. **Clone o repositório:**
   ```bash
   git clone <url-do-repositorio>
   cd crm3-accounts-web
   ```

2. **Instale as dependências:**
   ```bash
   npm install
   ```

3. **Configure as variáveis de ambiente:**
   - Crie um arquivo `.env.local` na raiz do projeto.
   - Adicione as seguintes variáveis:
     ```
     NEXT_PUBLIC_API_BASE_CRM3=https://crm3.example.com/api
     NEXT_PUBLIC_API_KEY_CRM3=sua-chave-de-api-secreta
     ```
   - Substitua os valores pelos endpoints e chaves corretos do seu ambiente de desenvolvimento.

4. **Rode o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```

   Abra [http://localhost:3000](http://localhost:3000) no seu navegador para ver a aplicação.

## Funcionalidades

### 1. Dashboard de Contas (`/accounts`)

- **KPI Card:** Exibe o número de contas com data de renovação nos próximos 30 dias.
- **Filtros:**
  - **Busca textual (`q`):** Filtra por nome da conta ou nome do gerente.
  - **Região (`region`):** Filtra por uma das 5 regiões do Brasil.
  - **Categoria (`contractCategory`):** Filtra por SMB, MidMarket, ou Corporate.
  - **Status (`status`):** Filtra por Ativo, Risco, ou Churned.
- **Ordenação:** Clique nos cabeçalhos da tabela (Nome, Região, Categoria, Renovação, Status) para ordenar de forma ascendente ou descendente.
- **Paginação:** Navegue entre as páginas de resultados.
- **Ações Rápidas:** Edite ou exclua uma conta diretamente da lista.

### 2. Criação de Conta (`/accounts/new`)

- Formulário com validação em tempo real para adicionar uma nova conta.
- Redireciona para a lista de contas após o sucesso.

### 3. Edição de Conta (`/accounts/[id]/edit`)

- Formulário pré-preenchido com os dados da conta selecionada.
- Permite a atualização de todas as informações.

## Scripts Disponíveis

- `npm run dev`: Inicia o servidor de desenvolvimento.
- `npm run build`: Compila a aplicação para produção.
- `npm run start`: Inicia um servidor de produção.
- `npm run lint`: Executa o ESLint para analisar o código.
- `npm run type-check`: Executa o compilador do TypeScript para verificar os tipos.