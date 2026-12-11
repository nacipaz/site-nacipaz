/* ==========================================================================
   NACIPAZ — Configurações do Site e Integração com o Google Workspace
   ========================================================================== */

window.NACIPAZ_CONFIG = {
  // 1) Redes sociais (cole os links oficiais da NACIPAZ)
  SOCIAL: {
    instagram: "https://www.instagram.com/nacipazpoa",
    facebook: "https://www.facebook.com/nacipazpoa",
    // WhatsApp da associação com DDI e DDD, só números (ex.: "5551999999999").
    // Enquanto estiver vazio, o botão de WhatsApp não aparece no site.
    whatsapp: ""
  },

  // 2) URL do Web App do Google Apps Script para o formulário "Participe"
  // Enquanto estiver vazio "", o formulário funciona em modo demonstração local.
  PARTICIPE_API_URL: "https://script.google.com/macros/s/AKfycbzFHREfgqdDLdwknmEpfD5b6VuyJ4OELAMJJHN1geXe-YRMkbRj3bKrY_8SBbPX1ZvffA/exec",

  // 3) URL do Web App do Google Apps Script para o módulo "Cursos e Oficinas"
  // Quando preenchido, o site lê os cursos direto da Planilha Google do Workspace
  // e grava as inscrições automaticamente na aba "Inscricoes".
  CURSOS_API_URL: "https://script.google.com/macros/s/AKfycbxIPZQDYapnD3Cj6l22T8Y09a_IGD7yz1YfW5vZuO3ux7wyCJZr2dd04JD1b32VJCBA/exec",

  // 4) Dados de exemplo (exibidos automaticamente apenas enquanto CURSOS_API_URL estiver vazio)
  // Permite testar todas as regras de datas, vagas abertas, lista de espera e encerramento.
  DEMO_CURSOS: [
    {
      id: "corte-costura-2026-2",
      titulo: "Oficina de Corte e Costura Comunitária",
      categoria: "Geração de renda",
      resumo: "Capacitação prática em modelagem básica, acabamento e consertos para fortalecer a autonomia e a geração de renda no bairro.",
      diasHorarios: "Terças e quintas, das 14h às 16h30",
      local: "Sede NACIPAZ — Av. Martim Félix Berta, 2355",
      publico: "Moradores a partir de 16 anos",
      statusManual: "automatico", // "automatico" | "aberto" | "fechado"
      dataAbertura: "2026-01-01",
      dataEncerramento: "2027-12-31",
      vagasTotais: 20,
      inscritos: 14,
      permiteListaEspera: true,
      imagem: "costura.jpeg" // opcional: nome de um arquivo em assets/img/ (ou endereço https://)
    },
    {
      id: "informatica-cidada-2026-2",
      titulo: "Inclusão Digital e Ferramentas de Escritório",
      categoria: "Inclusão digital",
      resumo: "Uso prático de computador, internet segura, elaboração de currículo, serviços públicos digitais e planilhas básicas.",
      diasHorarios: "Quartas e sextas, das 18h30 às 20h30",
      local: "Sala de Informática — Sede NACIPAZ",
      publico: "Jovens, adultos e idosos",
      statusManual: "automatico",
      dataAbertura: "2026-01-01",
      dataEncerramento: "2027-12-31",
      vagasTotais: 15,
      inscritos: 15,
      permiteListaEspera: true,
      imagem: "smartphone.jpg"
    },
    {
      id: "horta-agroecologia-2026-2",
      titulo: "Horta Comunitária e Cuidado Ambiental",
      categoria: "Natureza e bem-estar",
      resumo: "Encontros práticos sobre preparo de canteiros, compostagem doméstica, plantio urbano e educação ambiental no entorno do Parque Chico Mendes.",
      diasHorarios: "Sábados, das 9h às 11h30",
      local: "Espaço Verde NACIPAZ",
      publico: "Aberto a toda a comunidade",
      statusManual: "automatico",
      dataAbertura: "2027-02-01",
      dataEncerramento: "2027-06-30",
      vagasTotais: 25,
      inscritos: 0,
      permiteListaEspera: true
    },
    {
      id: "mediacao-leitura-2026-1",
      titulo: "Rodas de Leitura e Contação de Histórias",
      categoria: "Cultura e educação",
      resumo: "Ciclo concluído com encontros semanais de mediação de leitura e atividades lúdicas voltadas a crianças e famílias.",
      diasHorarios: "Sábados, das 14h às 16h",
      local: "Sede NACIPAZ",
      publico: "Crianças de 7 a 12 anos",
      statusManual: "fechado",
      dataAbertura: "2026-03-01",
      dataEncerramento: "2026-07-30",
      vagasTotais: 30,
      inscritos: 30,
      permiteListaEspera: false
    }
  ]
};
