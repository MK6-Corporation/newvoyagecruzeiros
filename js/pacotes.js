/* =========================================================================
   NEW VOYAGES CRUZEIROS: OFERTAS E DESTINOS
   -------------------------------------------------------------------------
   Cada pacote vira uma seção própria em "Ofertas" e uma opção no
   formulário. Para atualizar uma oferta, edite apenas este arquivo.

   valor      -> número (sem R$) usado na animação do preço
   imagem     -> foto do card (assets/img/fotos/...)
   video      -> se o arquivo existir em assets/videos/, toca por cima da foto
   internacional -> true mostra a pergunta de passaporte no formulário
   ========================================================================= */

window.NV_PACOTES = [
  {
    id: "msc-virtuosa-fev27",
    selo: "Experiência Aurea",
    navio: "MSC Virtuosa",
    companhia: "MSC Cruzeiros",
    titulo: "Nordeste em varanda Aurea Deluxe",
    roteiro: ["Santos", "Búzios", "Salvador", "Maceió", "Santos"],
    noites: 7,
    data: "06/02/2027",
    embarque: "Santos (SP)",
    cabine: "Varanda Aurea Deluxe · 11º–13º andar",
    inclui: [
      "Cabine Varanda Aurea Deluxe com os benefícios da experiência Aurea",
      "Refeições nos restaurantes incluídos e no buffet, com entretenimento a bordo",
      "Uma massagem balinesa de 50 minutos",
      "Internet para navegação e streaming em até 2 dispositivos",
      "Taxas portuárias, operacionais e taxa de serviço de hotelaria"
    ],
    valor: 17676,
    precoLabel: "por cabine · 2 adultos",
    observacao: "Seguro viagem à parte.",
    internacional: false,
    imagem: "assets/img/fotos/navio-msc-virtuosa.webp",
    video: "assets/videos/pacote-msc-virtuosa.mp4"
  },
  {
    id: "msc-divina-fev27",
    selo: "Suíte + bebidas",
    navio: "MSC Divina",
    companhia: "MSC Cruzeiros",
    titulo: "Mini-férias em suíte com Easy Package",
    roteiro: ["Santos", "Búzios", "Ilha Grande", "Santos"],
    noites: 4,
    data: "15/02/2027",
    embarque: "Santos (SP)",
    cabine: "Suíte Aurea Premium · 10º andar",
    inclui: [
      "Suíte Aurea Premium com os benefícios da suíte e da experiência Aurea",
      "Refeições nos restaurantes incluídos e no buffet, com entretenimento a bordo",
      "Pacote de bebidas Easy para os dois adultos",
      "Internet para navegação e streaming em até 2 dispositivos",
      "Taxas portuárias, operacionais e taxa de serviço de hotelaria"
    ],
    valor: 11222,
    precoLabel: "por cabine · 2 adultos",
    observacao: "Seguro viagem à parte.",
    internacional: false,
    imagem: "assets/img/fotos/navio-msc-divina.webp",
    video: "assets/videos/pacote-msc-divina.mp4"
  },
  {
    id: "costa-diadema-brasil-mar27",
    selo: "Melhor preço",
    navio: "Costa Diadema",
    companhia: "Costa Cruzeiros",
    titulo: "Litoral de São Paulo e Santa Catarina",
    roteiro: ["Santos", "Ilhabela", "Itajaí", "Santos"],
    noites: null,
    data: "21/03/2027",
    embarque: "Santos (SP)",
    cabine: "Cabine externa · categoria EV",
    inclui: [
      "Café da manhã, almoço e jantar",
      "Água, sucos, café solúvel e chá",
      "Serviço de quarto",
      "Shows, entretenimento e estrutura do navio",
      "Taxas e taxa de serviço inclusas no total"
    ],
    valor: 6520,
    precoLabel: "por cabine · 2 adultos",
    observacao: "Duração a confirmar com o consultor.",
    internacional: false,
    imagem: "assets/img/fotos/navio-costa-diadema.webp",
    video: "assets/videos/pacote-costa-diadema-brasil.mp4"
  },
  {
    id: "costa-diadema-travessia-abr27",
    selo: "Travessia atlântica",
    navio: "Costa Diadema",
    companhia: "Costa Cruzeiros",
    titulo: "Do Brasil à Europa em 20 noites",
    roteiro: ["Fortaleza", "Cabo Verde", "Las Palmas", "Casablanca", "Málaga", "Leixões", "Vigo", "Le Havre", "Dover", "Aarhus", "Kiel"],
    noites: 20,
    data: "10/04/2027",
    embarque: "Fortaleza (CE)",
    cabine: "Cabine externa garantida · tarifa Economy",
    inclui: [
      "Embarque no Brasil, sem voo de ida",
      "Cabo Verde, Ilhas Canárias, Marrocos, Espanha e Portugal",
      "França, Grã-Bretanha, Dinamarca e Alemanha",
      "Café da manhã, almoço, lanche da tarde e jantar nos locais incluídos",
      "Taxas de R$ 8.000 já no valor total"
    ],
    valor: 23500.80,
    precoLabel: "valor total da cotação",
    observacao: "Ocupação a confirmar. Bebidas, internet e excursões podem ser cotados à parte.",
    internacional: true,
    imagem: "assets/img/fotos/navio-costa-diadema-2.webp",
    video: "assets/videos/pacote-costa-travessia.mp4"
  },
  {
    id: "grandeur-caribe-dez27",
    selo: "Caribe Sul",
    navio: "Grandeur of the Seas",
    companhia: "Royal Caribbean",
    titulo: "Colômbia, Aruba e Curaçao",
    roteiro: ["Colón", "Cartagena", "Aruba", "Curaçao", "Colón"],
    noites: 7,
    data: "11/12/2027",
    embarque: "Colón (Panamá)",
    cabine: "Vista Mar Conectada · categoria CO",
    inclui: [
      "Café da manhã, almoço e jantar",
      "Água, sucos, café solúvel e chá",
      "Serviço de quarto, shows e entretenimento",
      "Desconto de R$ 7.839 já aplicado",
      "Taxas e encargos de R$ 1.226 inclusos"
    ],
    valor: 15925,
    precoLabel: "por cabine · 2 adultos",
    observacao: "Taxa de serviço (gorjetas) não incluída. Cotação apenas do cruzeiro.",
    internacional: true,
    imagem: "assets/img/fotos/navio-grandeur.webp",
    video: "assets/videos/pacote-grandeur-caribe.mp4"
  }
];

/* Destinos (galeria horizontal). Cada card abre o formulário com o destino marcado. */
window.NV_DESTINOS = [
  { id: "brasil",     tag: "Perto de você",          nome: "Brasil & América do Sul", texto: "O encanto da nossa costa e novos destinos sem ir tão longe.", imagem: "assets/img/fotos/destino-brasil.webp", internacional: false },
  { id: "caribe",     tag: "Dias de sol",            nome: "Caribe",                  texto: "Águas cristalinas, ilhas cheias de personalidade e tempo para desacelerar.", imagem: "assets/img/fotos/destino-caribe.webp", internacional: true },
  { id: "grecia",     tag: "Novas descobertas",      nome: "Grécia & Ilhas Gregas",   texto: "O azul do mar, vilas brancas e a história da Grécia em cada porto.", imagem: "assets/img/fotos/destino-grecia.webp", internacional: true },
  { id: "fiordes",    tag: "Natureza grandiosa",     nome: "Fiordes da Noruega",      texto: "Montanhas que mergulham no mar pelo Norte da Europa.", imagem: "assets/img/fotos/destino-fiordes.webp", internacional: true },
  { id: "antartica",  tag: "Espírito de exploração", nome: "Ushuaia & Antártica",     texto: "Paisagens polares para quem sonha com uma expedição de verdade.", imagem: "assets/img/fotos/destino-antartica.webp", internacional: true }
];
