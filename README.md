<div align="center"> <br>
  <img align="center" alt="quorum-react" height="150" width="150" src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg" />
</div>

<br>

<div align="center">
  <strong>Quorum</strong> é o frontend de uma aplicação para monitorar, analisar e administrar bancos de dados (hoje, o PostgreSQL), que leva quem desenvolve de um número fora do normal até a consulta, o plano ou o objeto que o causou: <em>toda lentidão tem uma origem</em>. O backend ainda não existe: o login, a conexão e os dados são simulados.
</div>

<br> <br>

## 🚀 Ferramentas Utilizadas

* ⚡ Vite 5

* ⚛️ React 18

* 🧪 Vitest 2

* 📊 Recharts 2

* 🎬 Remotion 4

* 🎨 CSS Modules

* 🖼️ Lucide React

* 🔷 TypeScript 5

* 🧭 React Router 6

* 🔤 Geist e Geist Mono, com Archivo e Instrument Sans na marca

<br>

## 🎬 Apresentação

<div align="center">
  <img alt="Apresentação do Quorum: as telas do app, do login às configurações" src="video/apresentacao.gif" width="640" />
</div>

<br>

O vídeo tem 2 min 22 s, em 4K (3840×2160) a 60 fps, com trilha sintetizada, e passa por todas as telas. É
feito com Remotion na pasta `video`, que tem `package.json` próprio e fica fora do build do app.

```bash
# Instala as dependências do vídeo
npm install --prefix video

# Gera a trilha e renderiza video/out/quorum-apresentacao.mp4 em 4K a 60 fps
npm run render --prefix video

# Renderiza a prévia em video/out/quorum-apresentacao-1080p.mp4 (1080p, 60 fps)
npm run render:previa --prefix video

# Gera o video/apresentacao.gif deste README a partir do vídeo em 4K
npm run gif --prefix video

# Abre o Remotion Studio para editar as cenas
npm run estudio --prefix video
```

<br>

## 🧭 Telas

| Tela | O que faz |
|---|---|
| 🔑 **Login** | Entrada com bloqueio após tentativas erradas e recuperação de senha em três etapas |
| 🔌 **Conexão** | Dados do PostgreSQL preenchidos a partir de uma URL, com teste e conexões salvas na conta |
| 📊 **Dashboard** | Consultas, tempo médio, consultas lentas, conexões e pontos de atenção em 1 h, 24 h, 7 dias ou 30 dias |
| 📝 **Relatórios › Resumo** | Um dia, uma semana ou um mês fechado em poucas frases, comparado com o período anterior |
| 📤 **Relatórios › Exportação** | O resumo em CSV, JSON ou Markdown, com prévia antes de baixar |
| ⚖️ **Relatórios › Comparação** | Dois períodos lado a lado e as consultas que mais pioraram e mais melhoraram |
| 🔍 **Consultas SQL › Todas** | As consultas do período, com tempo médio, execuções e peso no tempo do banco |
| 📈 **Consultas SQL › Histórico** | Execuções e tempo médio de uma consulta ao longo do tempo |
| 🌳 **Consultas SQL › Planos de execução** | A etapa do plano que pesa, o motivo e o índice sugerido |
| 👁️ **Objetos do banco › Views** | Quando cada view materializada foi atualizada e quantas vezes cada view foi lida |
| 🗂️ **Objetos do banco › Índices** | Espaço e leituras, com os índices inválidos, duplicados e sem uso |
| 🧱 **Objetos do banco › Tabelas** | Espaço, linhas mortas, tabelas lidas inteiras e idade das transações |
| ⚙️ **Objetos do banco › Funções** | O tempo de cada função e procedimento, quem depende deles e os riscos de segurança |
| 👥 **Usuários e permissões › Papéis** | Grupos, membros e sessões, com criação, alteração e exclusão de papéis |
| 🔒 **Usuários e permissões › Sessões** | As conexões de agora e as cadeias de bloqueio |
| 🛡️ **Usuários e permissões › Permissões** | GRANT e REVOKE, sempre revisados antes de rodar |
| 🕘 **Usuários e permissões › Alterações** | O histórico das mudanças feitas no banco, com o comando inverso para desfazer |
| 💾 **Backup › Resumo** | Indicadores, pontos de atenção e o backup baixado para o computador, com o progresso em qualquer tela |
| 🗃️ **Backup › Histórico** | Cada backup feito, com duração, tamanho e resultado |
| ⏰ **Backup › Agendamentos** | Lembretes de backup, que só avisam com o Quorum aberto |
| 🧑‍💼 **Administração › Usuários** | As contas do Quorum, com perfil, permissões e convite por e-mail |
| 📜 **Administração › Auditoria** | O que cada conta acessou e fez, sem edição nem exclusão |
| 🎛️ **Configurações** | Tema, versões, conexões salvas e as telas que aparecem no menu |

<br>

## ⚙️ Pré-requisitos

* Node.js 20 ou superior

<br>

## ▶️ Como Executar

```bash
# Instala as dependências
npm install

# Sobe o servidor de desenvolvimento em http://localhost:5176
npm run dev
```

Sem um arquivo `.env`, o app usa os dados simulados e não precisa de backend. O login de demonstração é
`demo@quorum.local` com a senha `quorum-demo`, e a própria tela de login tem um botão que preenche os
campos. Qualquer conjunto de dados válido no modal de conexão conecta.

<br>

## 📜 Scripts Disponíveis

| Script | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento na porta 5176 |
| `npm test` | Testes com Vitest |
| `npm run typecheck` | Checagem de tipos |
| `npm run build` | Checagem de tipos e build de produção em `dist` |
| `npm run preview` | Serve o build de produção na porta 4176 |

<br>

## 🖥️ Desenvolvedor

### 🔵 LinkedIn: [Gustavo Correa](https://www.linkedin.com/in/gustavo-chauar-correa-946168269/)
