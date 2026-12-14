# 🐦 Bem-te-ouvi — Aplicação Desktop de Observação de Aves

Aplicação **desktop** (Unidade 3) para catalogar, pesquisar e registrar observações de aves.
Construída com **React + Vite** e empacotada com **Electron**. Consome a API REST em
`https://bem-te-ouvi-steel.vercel.app/api/aves`.

## Tecnologias e por que foram escolhidas
| Tecnologia | Papel |
|---|---|
| **React** | Interface reativa, dividida em componentes controlados por estado |
| **Vite** | Compila o projeto (`dist/`) de forma rápida, com caminhos relativos para rodar via `file://` |
| **React Router (HashRouter)** | Troca de telas sem recarregar a janela; o modo *hash* funciona com arquivos locais |
| **Tailwind CSS** | Estilos utilitários + classes de componente (`.btn-primario`, `.campo`...) como guia de estilo |
| **Electron** | Janela nativa do sistema, sem barra de endereço, e geração do instalador |
| **Vitest** | Testes unitários das regras de negócio (validação, ordenação, CSV, resumo) e do serviço de dados com a API simulada |

## Guia de estilo
| Item | Definição |
|---|---|
| Cores | Primary `#1B4332` (verde), Secondary `#7D4F39` (marrom), Tertiary `#A8DADC` (azul-água), Neutral `#F8F9F1` (fundo), erro `#BA1A1A`. Cada cor tem escala 50-950 em `tailwind.config.js` |
| Tipografia | Headline: Plus Jakarta Sans. Body e Label: Be Vietnam Pro (fontes embutidas, funcionam offline) |
| Botões | Primary, Secondary, Inverted, Outlined e botão de ícone circular (`src/styles/index.css`) |
| Componentes | Cartões em `neutral-100` com cantos `rounded-3xl`, navegação em pílula, campo de pesquisa com ícone, barras de progresso, ícones SVG |
| Acessibilidade | Rótulos sempre visíveis, contraste mínimo de 4,5:1 nos pares de cores usados, foco visível, `aria-label` nos botões de ícone |

## Arquitetura em camadas
```
src/
├── pages/          Telas: Explorar, Cadastro (também edição), Detalhes
├── components/     Reutilizáveis: Layout, Header, Footer, CardAve, Campo,
│                   ModalConfirmacao, Toast, Spinner, BannerErro, LimiteDeErro, Icone
├── assets/         Logo do aplicativo
├── hooks/          useAves (carregamento, erro e tentar de novo)
├── dominio/        Regras puras (validacao, formatacao, ordenacao, csv, biomas) + testes
├── servicos/       api.js (GET/POST/PUT/DELETE), avesService.js (API + dados locais),
│                   verificadorAudio.js, imagem.js, exportacao.js
└── adaptadores/    armazenamento.js (único lugar que usa localStorage)
api/aves.js         API simulada (Vercel): GET, POST, PUT, DELETE. Cópia de referência;
                    o deploy da API é feito no repositório que a Vercel publica
electron/           main.js (janela, chamadas HTTP e janela Salvar como) e preload.js (ponte segura)
```
A interface nunca chama `fetch` nem `localStorage` diretamente: ela usa os serviços,
e as validações não dependem de React.

## Requisitos da disciplina
- **3 telas com navegação:** Explorar (`/`), Novo registro (`/cadastro`), Detalhes (`/detalhes/:id`).
  Em Detalhes dá para trocar de registro sem voltar à lista (seletor e botões Anterior/Próximo).
  Quando o registro tem gravação, Detalhes mostra um reprodutor com tempo atual, duração total e barra de andamento.
- **Interações:** busca em tempo real, filtro por bioma, ordenação (mais recentes, mais antigas, A-Z), navegação entre registros em Detalhes, edição de registro, exportação CSV e exclusão com modal de confirmação.
- **Formulário (7 campos):** nome, bioma, data, local, notas, link de áudio (opcional) e foto da ave (opcional, JPG/PNG/WebP até 5 MB, reduzida automaticamente).
  Regras: obrigatórios, nome ≥ 2 caracteres, notas entre 5 e 1000, data não futura, link de áudio direto (`.mp3`, `.ogg`, `.wav`...) que ainda é testado antes de salvar.
  Erros aparecem abaixo de cada campo.
- **HTTP:** `GET` (listar), `POST` (cadastrar), `PUT` (editar), `DELETE` (apagar).
- **Indicadores nos cards:** foto, ícone de áudio e local do registro.
- **Exportar CSV:** botão na tela Explorar abre a janela "Salvar como" do sistema (Electron) e salva os registros filtrados em planilha (`;`, UTF-8).
- **Carregamento, sucesso e erro:** spinner, botões bloqueados durante o envio, *toasts* de sucesso/erro.
- **Falha de comunicação:** se a API não responde, aparece um aviso com **Tentar novamente** e o
  app continua funcionando com os dados salvos no computador:
  - cadastro e edição ficam salvos no computador, com aviso de que o servidor não respondeu;
  - a exclusão é feita no computador e fica numa fila; quando a conexão volta, o app envia
    as exclusões pendentes ao servidor;
  - se o servidor responder com erro (ex.: HTTP 400), a exclusão não é feita e o erro é mostrado.

## Como executar
```bash
npm install      # instala tudo, inclusive Electron e electron-builder
npm start        # compila e abre o app
npm test         # testes unitários (Vitest)
npm run dist     # gera o instalador e a versão portátil para Windows em release/
npm run dev      # (opcional) abre só a interface no navegador
```

## Decisões técnicas
- **Electron** para reaproveitar React e gerar instalador; a desvantagem é o tamanho do app e o uso de memória.
- **Chamadas HTTP no processo principal** (`electron/main.js`): evitam problemas de CORS e mantêm a interface sem acesso ao Node (`contextIsolation`, `preload.js`).
- **HashRouter**, porque o app abre como arquivo local (`file://`).
- **Dados locais com prioridade:** a API é simulada e não guarda nada, então o registro salvo no computador vale sobre o da API.
- **Política de segurança (CSP)** no build: só scripts do próprio app; imagens e fontes embutidas liberadas.

## Integrantes
Lucas Sauer · Mateus · João Schraiber
