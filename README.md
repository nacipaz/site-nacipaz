# Site Institucional — Associação NACIPAZ (Versão Estática)

Versão estática sob medida (HTML, CSS e JavaScript puros — custo zero de hospedagem), criada para a **Associação Espaço Comunitário Natureza, Cidadania e Paz (NACIPAZ)** com o módulo de **Cursos e Oficinas** integrado e pronto para conexão com o **Google Workspace (Google Sheets + Apps Script)**.

## Estrutura do projeto

- `index.html` — Página inicial (hero luminoso, 4 marcos, destaque dinâmico de cursos, projetos, trajetória e CTA)
- `quem-somos.html` — História documentada (SECIPAZ 1996, 2000–2001, fundação 2003, Biblioteca 2004, Incluindo Cidadãos 2007–2008) e eixos do Estatuto
- `projetos.html` — Atuação atual, carrosséis nativos e acervo histórico
- `cursos.html` — Vitrine dinâmica de cursos com filtros, cálculo automático de datas/vagas, lista de espera e modal de inscrição
- `participe.html` — Formulário 100% nativo (sem iframe e sem Erro 401 no celular) + mapa responsivo
- `css/style.css` — Design system completo (paleta verde `#07552D`, terracota `#B85214`, âmbar `#E8A325`, areia `#F5F3EE` e animações de rolagem)
- `js/config.js` — Arquivo único de configuração (links das redes sociais + URLs dos Web Apps do Google Workspace)
- `js/main.js` — Menu responsivo, scroll reveal e carrosséis
- `js/cursos.js` — Motor de leitura/inscrição dos cursos
- `js/participe.js` — Lógica condicional e envio do formulário Participe

## Como testar agora no seu computador

1. Extraia o arquivo `.zip` em uma pasta no seu computador.
2. Dê um duplo clique em `index.html` para abrir direto no Google Chrome.
3. Navegue por todas as páginas e teste os filtros e a inscrição nos cursos em modo demonstração.

## Como adicionar as fotos reais da NACIPAZ

Consulte a lista em `assets/img/LEIA-ME-FOTOS.txt` e copie as imagens reais da associação para dentro de `assets/img/` com os nomes indicados. Não é necessário alterar nenhuma linha de código HTML.

## Como publicar de graça com o domínio `nacipaz.com`

### Opção recomendada: Cloudflare Pages ou GitHub Pages
1. Suba esta pasta para um repositório no GitHub (ex.: `site-nacipaz`).
2. Ative o **GitHub Pages** (Settings > Pages > Branch `main`) ou conecte o repositório no **Cloudflare Pages** (gratuito).
3. Aponte o DNS do domínio `nacipaz.com` (registros A/CNAME) para a plataforma escolhida — com HTTPS automático e custo R$ 0.

## Próxima etapa: Conectar ao Google Workspace

Abra `js/config.js` e preencha:
- `SOCIAL.instagram` e `SOCIAL.facebook` com os endereços oficiais;
- `SOCIAL.whatsapp` com o número da associação (DDI + DDD, só números, ex.: `5551999999999`). Enquanto estiver vazio, o botão de WhatsApp não aparece;
- `CURSOS_API_URL` com a URL do Web App do Apps Script da planilha de Cursos;
- `PARTICIPE_API_URL` com a URL do Web App do Apps Script de Participe (com `doPost` retornando JSON).


## Foto nos cards de cursos (opcional)

Na planilha de Cursos, crie uma coluna `imagem` e escreva o nome de um arquivo que esteja em `assets/img/` (ex.: `costura.jpeg`, `saboaria.jpg`, `madeira.jpg`). O Apps Script precisa devolver esse campo junto com os demais. Cursos sem imagem continuam aparecendo normalmente.
