# Sistema Hospitalar — Frontend

Frontend do **Sistema Hospitalar**, uma aplicação web moderna e robusta construída com **Next.js 14 (App Router)** e **TypeScript**, focada em performance, segurança e escalabilidade.

O sistema consome a API RESTful do backend e entrega uma interface clara, responsiva e segura para **administradores principais, médicos e enfermeiros**, com controle de acesso rigoroso por papéis (RBAC).

---

## 📌 Informações Gerais

- **Versão:** 1.0.0
- **Data:** 05 de Janeiro de 2026
- **Frontend:** http://localhost:3001
- **Backend:** http://localhost:3000
- **Autor:** Douglas Queiroz (Full Stack)

---

## 🚀 Funcionalidades Principais

### 🔐 Autenticação e Segurança

- Login com JWT (via cookies)
- Recuperação de senha
- Criação do primeiro administrador
- Controle de acesso baseado em papéis (RBAC)

### 👥 Papéis do Sistema

- `ADMINISTRADOR_PRINCIPAL`
- `MEDICO`
- `ENFERMEIRO`

### 📊 Dashboard

- Métricas em tempo real
- Pacientes cadastrados
- Consultas do dia
- Triagens críticas
- Último relatório de IA gerado

### 🧍 Gestão de Pacientes

- Listagem completa
- Criação, edição e visualização
- Detalhes clínicos e grupos de risco

### 🩺 Consultas

- Criação, edição e listagem
- Visualização detalhada
- Acesso restrito a médicos e administradores

### 💊 Prescrições

- Criação e edição (médicos)
- Visualização
- Download em PDF

### 📁 Prontuários

- Registro clínico
- Edição e visualização
- Exportação em PDF
- Acesso para todos os profissionais clínicos

### 🚑 Triagens

- Criação e edição (enfermeiros)
- Classificação automática de risco
- Listagem por unidade

### 🏥 Profissionais e Unidades

Gerenciamento exclusivo do administrador principal:

- Médicos
- Enfermeiros
- Unidades de saúde

### 🤖 Inteligência Artificial

**Disponível para administradores e médicos**

- Relatório de surto respiratório (global ou por unidade)
- Análise de paciente recorrente
- Análise de triagens por unidade
- Histórico completo de relatórios gerados
- Relatórios renderizados em Markdown

### 🎨 Interface

- Design moderno e responsivo
- Cards interativos
- Animações sutis
- Dark mode parcial

---

## 🛠 Tecnologias Utilizadas

- **Framework:** Next.js 14 (App Router)
- **Linguagem:** TypeScript
- **Estilização:** Tailwind CSS + Shadcn/ui
- **Formulários:** React Hook Form + Zod
- **Estado e Cache:** TanStack Query (React Query)
- **Ícones:** Lucide React
- **Autenticação:** JWT + Cookies
- **Markdown:** React-Markdown + remark-gfm
- **Outros:** Sonner, clsx, tailwind-merge, date-fns

---

## 📋 Pré-requisitos

- Node.js **v18 ou superior**
- Backend rodando em: http://localhost:3000

---

## ⚙️ Instalação e Execução

### 1️⃣ Clonar o repositório

```bash
git clone https://github.com/seu-usuario/sistema-hospitalar.git
cd sistema-hospitalar/frontend
```

### 2️⃣ Instalar dependências

```bash
npm install
# ou
yarn install
# ou
pnpm install
```

### 3️⃣ Configurar variáveis de ambiente

Crie um arquivo `.env.local` baseado no `.env.example`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

### 4️⃣ Rodar em desenvolvimento

```bash
npm run dev
# ou
yarn dev
# ou
pnpm dev
```

**Acesse:** http://localhost:3001

---

## 🏗 Build e Produção

```bash
npm run build
npm run start
```

---

## 📁 Estrutura de Pastas (Principais)

```
src/
├── app/                      # App Router
│   ├── dashboard/            # Área protegida
│   │   ├── pacientes/
│   │   ├── consultas/
│   │   ├── prescricoes/
│   │   ├── prontuarios/
│   │   ├── triagens/
│   │   ├── medicos/
│   │   ├── enfermeiros/
│   │   ├── unidades/
│   │   └── ia/               # Inteligência Artificial
│   ├── login/
│   ├── register-admin/
│   ├── forgot-password/
│   └── layout.tsx
├── components/               # Componentes reutilizáveis
│   ├── ui/                   # Shadcn/ui
│   ├── Header.tsx
│   ├── Sidebar.tsx
│   ├── RequireRole.tsx
│   └── DataTable.tsx
├── hooks/                    # Custom hooks
├── lib/                      # Utilitários
├── schemas/                  # Schemas Zod
├── services/                 # Serviços (API, IA, Auth)
├── types/                    # Tipos TypeScript
└── queries/                  # TanStack Query
```

---

## 🔒 Rotas Protegidas (RequireRole)

### Admin + Médico + Enfermeiro
- `/dashboard`
- `/dashboard/pacientes`
- `/dashboard/prontuarios`

### Admin + Médico
- `/dashboard/consultas`
- `/dashboard/prescricoes`
- `/dashboard/ia`

### Apenas Admin
- `/dashboard/medicos`
- `/dashboard/enfermeiros`
- `/dashboard/unidades`

### Apenas Enfermeiro
- `/dashboard/triagens`

---

## ☁️ Deploy

### Vercel (Recomendado)

1. Conecte o repositório ao Vercel
2. Configure a variável de ambiente:
   ```
   NEXT_PUBLIC_API_URL
   ```
3. Deploy automático a cada `git push`

### Alternativas

- Render
- Netlify
- Railway

---

## 🤝 Contribuição

1. Fork o repositório
2. Crie uma branch:
   ```bash
   git checkout -b feature/nova-funcionalidade
   ```
3. Commit suas mudanças:
   ```bash
   git commit -m "feat: descrição clara"
   ```
4. Push e abra um Pull Request

---

## 📄 Licença

**Apache License 2.0**

---

## 📞 Contato

[Douglas Queiroz — Full Stack Developer](mailto:queirozdouglas466@gmail.com)

Para dúvidas ou sugestões sobre o projeto, utilize a seção de Issues no GitHub.