# Associação NACIPAZ — Site Institucional e Ecossistema Digital

Site institucional e sistema operacional de cursos, inscrições e relacionamento comunitário da **Associação Espaço Comunitário Natureza, Cidadania e Paz — NACIPAZ** (bairro Mário Quintana, Porto Alegre – RS).

Feito com HTML, CSS e JavaScript puros, hospedado a custo zero e operado pela equipe da associação diretamente pelo Google Workspace.

**No ar:** [www.nacipaz.com](https://www.nacipaz.com)

---

## Resumo em 30 segundos

| Dimensão | Detalhes |
| :--- | :--- |
| **Contexto** | A NACIPAZ precisava profissionalizar sua presença digital, divulgar projetos e gerenciar inscrições em cursos comunitários sem orçamento para servidores, bancos de dados pagos ou equipe técnica fixa. |
| **Solução** | Site estático (5 páginas principais + Privacidade + 404) integrado a um back-end *serverless* em **Google Apps Script + Google Sheets + Google Workspace**, com e-mails transacionais em HTML, lembretes automáticos e links rápidos de WhatsApp. |
| **Stack** | HTML5 semântico, CSS3 (design system próprio), JavaScript ES6 Vanilla, Google Apps Script, Google Sheets, Google Workspace (SPF/DKIM/DMARC), GitHub Pages, Squarespace DNS e Google Analytics 4. |
| **Foco técnico** | Confiabilidade de ponta a ponta nas inscrições, entregabilidade de e-mail, acessibilidade, desempenho em dispositivos móveis, SEO técnico e conformidade com a LGPD. |
| **Estado** | Em produção — fluxos de **Cursos** e **Participe** validados ponta a ponta (front-end, planilha, e-mails externos e WhatsApp). |

---

## Arquitetura da Solução

```mermaid
flowchart LR
    U["Visitante / Comunidade"] --> S["Site Estático<br/>GitHub Pages + DNS Squarespace"]
    S -->|"GET / POST"| AC["Apps Script: Cursos<br/>Web App + LockService"]
    S -->|"POST"| AP["Apps Script: Participe<br/>Web App + LockService"]
    AC <--> PC[("Google Sheets<br/>Cursos e Inscrições")]
    AP --> PP[("Google Sheets<br/>Participação")]
    AC -->|"GmailApp HTML"| E["E-mails Autenticados<br/>SPF + DKIM + DMARC"]
    AP -->|"GmailApp HTML"| E
    AC -->|"Gatilho Diário (09h)"| L["Lembretes de Início<br/>Controle de Duplicidade"]
    PC -->|"onEdit + RichTextValue"| W["Links Rápidos<br/>WhatsApp wa.me"]
    PP -->|"onEdit + RichTextValue"| W
```

> **Nota arquitetural:** Os scripts de back-end (`Código.gs`) ficam vinculados diretamente às planilhas no Google Workspace (fora deste repositório público) por isolamento operacional e segurança, expondo apenas endpoints HTTPS de Web Apps para o front-end.

---

## O que o sistema faz

* **Páginas institucionais:** Início, Quem Somos (linha do tempo documentada de 1996 a 2008 e eixos do Estatuto), Projetos (carrosséis nativos e acervo histórico), Cursos, Participe e [Política de Privacidade](https://www.nacipaz.com/privacidade).
* **Módulo dinâmico de cursos e oficinas (`cursos.html` + `js/cursos.js`):**
  * Lê os cursos da planilha via `doGet` e calcula estados no navegador (*aberto*, *lista de espera*, *em breve*, *tenho interesse* ou *encerrado*) a partir de datas, vagas e status manual.
  * *Privacy by Design:* o `GET` expõe apenas dados públicos do curso e contagem agregada de confirmados; nenhum dado pessoal de inscritos trafega na leitura, e a demanda de cursos em planejamento (`tenho interesse`) fica oculta no front-end.
  * *Integridade no `POST`:* controle de concorrência com `LockService`, bloqueio de inscrições duplicadas (e-mail ou telefone normalizado), proteção anti-spam (*honeypot* validado no servidor) e escape de HTML contra injeção de código.
  * *Automação de ponta a ponta:* confirmação em HTML via `GmailApp` (reconhecida pelo Google Agenda), aviso interno para a equipe, gatilho diário às 09h (`America/Sao_Paulo`) para lembretes de início de aulas (com registro de idempotência) e link clicável de WhatsApp (`wa.me`) com mensagem adaptada à situação do inscrito.
* **Fluxo centralizado da página Participe (`participe.html` + `js/participe.js`):**
  * Formulário nativo (sem iframe) com lógica condicional por forma de participação (voluntariado, participação em atividades, parcerias, propostas e apoio) e mapa responsivo.
  * Endpoint próprio na planilha de respostas (`doPost` compatível com JSON e `FormData`), confirmação em HTML para quem escreve, aviso completo para `administracao@nacipaz.com` com `replyTo` direto para o remetente e botão **"Responder no WhatsApp"** no corpo do e-mail e na planilha.

---

## Decisões de Projeto

| Decisão | Por quê |
| :--- | :--- |
| **Zero frameworks e sem etapa de build** | Carregamento leve em conexões móveis, manutenção simples a longo prazo e possibilidade de edições pontuais direto no GitHub. |
| **Google Sheets + Apps Script como back-end** | A equipe já opera no Google Workspace; elimina custo de servidor e permite gerir turmas, vagas e contatos sem mexer em código. |
| **Cálculo dinâmico de estado das turmas** | Reduz erro humano: quando o prazo expira ou as vagas lotam, o site transita automaticamente para encerrado ou lista de espera. |
| **Configuração centralizada (`js/config.js`)** | Redes sociais, WhatsApp e URLs dos Web Apps ficam isolados em um único arquivo; sem URLs configuradas, o site roda em modo demonstração. |
| **Degradação elegante** | Botões sem link configurado permanecem ocultos (sem links mortos); falhas na API exibem aviso claro com caminho alternativo; sem JavaScript, o conteúdo continua visível. |
| **Links de WhatsApp via `RichTextValue` + `onEdit`** | Em vez de fórmulas complexas sujeitas a erro de localidade (`,` vs. `;`), o script gera links nativos sempre atualizados e adiciona menu próprio (**NACIPAZ**) na planilha. |

---

## Revisão Técnica, Depuração e Melhorias Aplicadas

Resumo dos principais problemas reais diagnosticados em código, infraestrutura e produção — e como foram resolvidos:

| Área | Problema encontrado | Solução aplicada |
| :--- | :--- | :--- |
| **Confiabilidade (Fluxo)** | Inscrições vindas da home (`cursos?curso=ID`) reabriam o modal vazio após o envio, escondendo a confirmação e induzindo duplicidades. | Parâmetro lido uma única vez e limpo da URL via `history.replaceState`. |
| **Confiabilidade (Estados)** | Na página inicial, falha ou retorno vazio da planilha mantinha os esqueletos de carregamento infinitamente. | Implementados estados explícitos de erro e de "sem cursos" com orientação alternativa. |
| **Entregabilidade de E-mail** | Disparos via `MailApp` (`autogen-java`) eram devolvidos silenciosamente em 0,13s para contas `@gmail.com` externas (identificado via *Pesquisa de registros de e-mail* no Google Admin). | Publicação do registro **DMARC** (completando SPF + DKIM 2048 bits + DMARC), filtro para relatórios `rua` e migração integral para **`GmailApp`** com HTML + `replyTo`. |
| **Integridade de Dados** | Fórmulas com `LET` geravam `#ERROR!` na planilha pt-BR; telefones `+55...` sofriam conversão numérica; emojis 4-byte quebravam (``) no `htmlBody`. | Migração para links `RichTextValue` com `onEdit`, gravação da coluna de telefone como texto (`setNumberFormat("@")`) e conversão de pares substitutos Unicode para entidades HTML (`&#...;`). |
| **Acessibilidade** | Modal fechado acessível via `Tab`, filtros marcados incorretamente como `tablist`, menu mobile sem `Esc`, página ativa sem marcação e título inicial oculto antes do JS. | `visibility: hidden` + *focus trap* + retorno de foco no modal; `aria-pressed` nos filtros; `aria-current="page"` na navegação; fechamento por `Esc`; topo sem animação bloqueante. |
| **Desempenho** | Fotos em resolução original de câmera (`4608×3456 px`, até `918 KB`), somando ~8,3 MB no site. | Redimensionamento e recompressão em JPEG progressivo mantendo os nomes dos arquivos e `aspect-ratio` no CSS: total caiu de **8,3 MB para 4,9 MB (-41%)** (*Quem somos*: 2,3 MB → 1 MB; *Projetos*: 3 MB → 2 MB; *Início*: 2,2 MB → 1,4 MB). |
| **SEO e LGPD** | Ausência de `sitemap.xml`, `robots.txt`, página `404`, URLs canônicas, dados estruturados e aviso de privacidade. | Adicionados `sitemap.xml`, `robots.txt`, `404.html` (caminhos absolutos), tags canônicas, JSON-LD (`NGO` com endereço) e página de Política de Privacidade linkada no rodapé e formulários. |
| **Conteúdo e UX** | Numeração `01–04` em `Participe` sugeria ordem sequencial inexistente; foto duplicada entre páginas; falta de suporte a foto nos cards de curso e WhatsApp oficial. | Numeração removida, foto exclusiva adicionada em `Participe`, suporte opcional a botão de WhatsApp no `config.js` e preparação do front-end para fotos por curso. |

---

## Como Validei

* **Testes automatizados de fluxo (Playwright):** validação com API simulada cobrindo inscrição via link da home, preservação da mensagem de sucesso, bloqueio de `Tab` no modal fechado, retorno de foco, filtros ativos, comportamento com API fora do ar e renderização sem JavaScript.
* **Testes ponta a ponta em produção:** envios reais pelos formulários de **Cursos** (inscrição confirmada, interesse e lembrete de início) e **Participe**, conferindo gravação na planilha, geração dos links de WhatsApp e entrega na caixa de entrada de contas `@gmail.com` externas.
* **Auditoria de entrega e deploy:** conferência dos registros de e-mail no Google Admin e comparação direta dos arquivos publicados no GitHub com o pacote otimizado (que identificou e corrigiu imagens ainda não substituídas no primeiro upload).

---

## Estrutura do Repositório

```text
site-nacipaz/
├── index.html              # Página inicial (marcos, vitrine dinâmica de cursos, projetos, trajetória)
├── quem-somos.html         # História documentada (1996–2008) e eixos do Estatuto
├── projetos.html           # Atuação atual, carrosséis nativos e acervo histórico
├── cursos.html             # Listagem interativa, filtros e modal de inscrição/interesse
├── participe.html          # Caminhos de engajamento, formulário condicional e mapa
├── privacidade.html        # Política de Privacidade e orientações de dados (LGPD)
├── 404.html                # Página personalizada de erro (caminhos absolutos)
├── CNAME                   # Domínio personalizado ([www.nacipaz.com](https://www.nacipaz.com))
├── sitemap.xml             # Mapa de URLs para motores de busca
├── robots.txt              # Diretrizes de rastreamento
├── css/
│   └── style.css           # Design system próprio (paleta verde, terracota, âmbar e areia)
├── js/
│   ├── config.js           # Configuração única: redes sociais, WhatsApp e URLs das APIs
│   ├── main.js             # Menu responsivo, acessibilidade, animações e carrosséis
│   ├── cursos.js           # Consumo da API de cursos, filtros, estados e modal
│   └── participe.js        # Lógica condicional e submissão do formulário Participe
└── assets/
    └── img/                # Identidade visual e fotos otimizadas (ver LEIA-ME-FOTOS.txt)
```

---

## Como Rodar, Configurar e Operar

### Rodar localmente
Como os links internos seguem o padrão sem `.html` do GitHub Pages, utilize um servidor local em vez de abrir os arquivos diretamente pelo explorador:

```bash
npx serve .
```

### Configurar em `js/config.js`
* `SOCIAL.instagram` e `SOCIAL.facebook`: URLs oficiais da associação.
* `SOCIAL.whatsapp`: DDI + DDD + número, somente dígitos (ex.: `5551999999999`). Em branco, o botão permanece oculto.
* `CURSOS_API_URL` e `PARTICIPE_API_URL`: URLs dos Web Apps do Google Apps Script. Sem eles, o site opera em modo demonstração.

### Operação pela equipe (sem código)
* **Gerir cursos e lembretes:** editar `statusManual`, vagas, datas de inscrição e `dataInicioAulas` (`DD/MM/AAAA`) na aba `Cursos`. O gatilho diário dispara lembretes automaticamente 2 dias antes do início.
* **Atender via WhatsApp:** usar o link **💬 Enviar WhatsApp** na planilha ou o botão **Responder no WhatsApp** nos e-mails de notificação. O menu superior **NACIPAZ** nas planilhas permite disparar lembretes ou regenerar links manualmente.
* **Trocar fotos:** substituir arquivos em `assets/img/` mantendo os nomes de `assets/img/LEIA-ME-FOTOS.txt`.
* **Publicação:** GitHub Pages (`Settings → Pages → branch main`) com HTTPS automático pelo `CNAME`.

---

## Limitações Conhecidas

* **Endpoints públicos do Apps Script:** embora o back-end valide *honeypot*, duplicidade, vagas e concorrência (`LockService`), Web Apps públicos do Google não oferecem *rate limiting* nativo por IP contra rajadas automatizadas.
* **Automação de QA no repositório:** os scripts de teste Playwright e medições formais de Lighthouse ainda não estão versionados em pipeline de CI/CD.
* **Validação formal da Política de Privacidade:** o texto atual foi redigido em linguagem clara para transparência imediata e aguarda revisão formal pela diretoria quanto aos prazos de retenção de dados.
* **Fluxo assistido por IA:** parte da implementação, refatoração e revisão técnica contou com apoio de assistentes de IA. Toda a arquitetura, depuração em produção, validações e decisões operacionais foram conduzidas, testadas e publicadas por mim.

---

## Próximas Evoluções (Roadmap)

### Curto prazo (site e operação atual)
* [ ] **Memória institucional (`quem-somos.html`):** seção dedicada à trajetória dos fundadores e dirigentes históricos, destacando o Presidente de Honra **Sr. Dorval Araújo** (aclamado por unanimidade na ata de fundação) e lideranças comunitárias.
* [ ] **Fotos nos cards de cursos:** expor a coluna `imagem` no `doGet()` do Apps Script para ativar as fotos das oficinas nos cards.
* [ ] **Apoio e atendimento direto:** ativar o número oficial de WhatsApp em `js/config.js` e incluir área de apoio via PIX (QR Code + cópia de chave) em `participe.html`.

### Evoluções futuras (dados, automação e CI/CD)
* [ ] **Qualidade automatizada:** *GitHub Actions* para validar links, textos alternativos (`alt`) e peso de imagens antes do deploy, além de versionar os testes Playwright.
* [ ] **Ferramentas em Python para a equipe:** otimizador local de fotos (`Pillow`), gerador de QR Codes com parâmetros UTM (para medir no GA4 quais cartazes no bairro trazem mais inscritos) e **relatórios mensais de impacto (`pandas`)** por curso e bairro para prestação de contas e editais.
* [ ] **Gestão avançada de turmas:** alertas automáticos de fila de espera em caso de desistência, agenda pública integrada ao Google Calendar e emissão de certificados de cursos livres com código de verificação.

---

## Competências Demonstradas

* **Arquitetura *serverless* pragmática:** solução completa de front-end, API, mensageria e automação com custo zero de infraestrutura.
* **Front-end sem dependências:** HTML semântico, design system responsivo em CSS puro e JavaScript modular com degradação elegante.
* **Acessibilidade e desempenho web:** gestão de foco, atributos ARIA, navegação por teclado e redução mensurável de peso por página.
* **Engenharia de dados e integração:** modelagem operacional em planilhas, controle de concorrência (`LockService`), idempotência em rotinas agendadas e tratamento de bordas (localidade, codificação e tipagem).
* **Infraestrutura e entregabilidade:** diagnóstico por logs administrativos, DNS (SPF, DKIM, DMARC) e governança de comunicação institucional.
* **Documentação e visão de produto:** tradução de requisitos reais de uma organização comunitária em fluxos utilizáveis por pessoas não técnicas.

---

## Autoria e Contato

Projeto concebido, estruturado e mantido voluntariamente para a profissionalização digital da **Associação NACIPAZ**.

* **Ulisses Miranda** — [LinkedIn](https://www.linkedin.com/in/ulisses-miranda/) · `ulissesmiranda.r@gmail.com`
