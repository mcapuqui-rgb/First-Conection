// Todo o conteúdo do site. Itens marcados "confirmar" devem ser validados com o cliente.
export const site = {
  nome: 'First Connection',
  whatsapp: '244947939000',
  telefone: '+244 947 939 000',
  telefoneLink: 'tel:+244947939000',
  email: 'firconlda@gmail.com', // confirmar
  morada: 'Comandante Nzanji (antes do Desvio da N’gola), Lubango',
  mapa: 'https://www.google.com/maps/search/?api=1&query=First+Connection+Comandante+Nzanji+Lubango',
  mapaEmbed: 'https://maps.google.com/maps?q=First+Connection+Comandante+Nzanji+Lubango&output=embed',
  facebook: 'https://web.facebook.com/profile.php?id=61580058802339',
  instagram: 'https://www.instagram.com/firstconnection/',
  tiktok: 'https://www.tiktok.com/@oficialfirst.connection',
}

// Multiplicador: 1 = normal, 2 = duas vezes mais rápida, 0.5 = metade.
export const loadingAnimationSpeed = 1

export function isFestiveSeason(date = new Date()) {
  const month = date.getMonth()
  const day = date.getDate()
  return (month === 10 && day >= 22) || month === 11 || (month === 0 && day <= 10)
}

export function getBrandLogoPath(date = new Date()) {
  return isFestiveSeason(date) ? '/first-natal.png' : '/first-connection-logo.svg'
}

export const menu = [
  ['Serviços', '#servicos'], ['Produtos', '#produtos'], ['Sobre', '#sobre'],
  ['Formação técnica', '#formacao'], ['Novidades', '#novidades'], ['Contacto', '#contacto'],
]

export const hero = {
  titulo: 'Tecnologia, conectividade e segurança.',
  subtitulo: 'Redes, videovigilância e equipamentos de tecnologia para empresas e residências no Lubango e em toda a Huíla.',
}

export const servicos = [
  { icone: '📹', imagem: '/hero/Camara.png', titulo: 'Câmaras de videovigilância', texto: 'Projeto, instalação e configuração de CCTV e câmaras IP para casas, lojas e empresas.', pontos: ['Monitorização 24 horas', 'Acesso pelo telemóvel', 'Gravação e consulta de imagens'] },
  { icone: '📶', imagem: '/hero/Router.jpg', titulo: 'Redes e Wi-Fi', texto: 'Redes cabladas e sem fios, com cobertura estável em todo o espaço.', pontos: ['Cobertura Wi-Fi completa', 'Cablagem organizada', 'Redes para empresas e hotéis'] },
  { icone: '🛡', imagem: '/hero/showroom.png', titulo: 'Segurança em redes', texto: 'Proteção da rede da sua empresa contra acessos indevidos.', pontos: ['Controlo de acessos', 'Configuração segura', 'Prevenção de falhas'] },
  { icone: '📈', imagem: '/hero/First2.jpg', titulo: 'Gestão e monitorização', texto: 'Acompanhamento e manutenção para detetar problemas antes de pararem o seu negócio.', pontos: ['Manutenção preventiva', 'Resposta rápida', 'Relatórios simples'] },
  { icone: '☎', imagem: '/hero/Telefone de mesa.jpg', titulo: 'Redes de telefonia', texto: 'Instalação e configuração de sistemas de telefonia para empresas.', pontos: ['Centrais telefónicas', 'Linhas internas', 'Integração com a rede'] },
  { icone: '🔗', imagem: '/hero/antenas.png', titulo: 'Redes integradas', texto: 'Uma só infraestrutura para dados, voz e videovigilância.', pontos: ['Tudo numa só rede', 'Menos custos de manutenção', 'Fácil de expandir'] },
  { icone: '📦', imagem: '/hero/background.png', titulo: 'Venda de equipamentos', texto: 'Câmaras, gravadores, routers, cabos e ferramentas disponíveis na nossa loja.', pontos: ['Marcas conhecidas', 'Aconselhamento técnico', 'Instalação opcional'] },
  { icone: '🎓', imagem: '/hero/First.jpg', titulo: 'Formação profissional', texto: 'Formação prática em redes e tecnologia, incluindo estágios para estudantes.', pontos: ['Aulas práticas', 'Estágios', 'Acompanhamento'] },
]

// Categorias de produtos. Os artigos são tipos genéricos (sem modelos nem preços): confirmar com o cliente.
export const categorias = [
  { id: 'cameras', icone: '📹', imagem: '/hero/camera.jpg', titulo: 'Câmaras IP e CCTV', texto: 'Para interior e exterior.', marcas: ['Hikvision', 'Dahua'],
    artigos: [
      { nome: 'Câmaras tipo domo', imagem: '/products/camera-dome.jpg', descricao: 'Formato discreto para vigilância de espaços interiores e exteriores.' },
      { nome: 'Câmaras tipo bullet', imagem: '/products/camera-bullet.jpg', descricao: 'Formato cilíndrico indicado para monitorizar entradas e áreas exteriores.' },
      { nome: 'Câmaras PTZ (rotativas)', imagem: '/products/camera-ptz.jpg', descricao: 'Câmara motorizada para acompanhar áreas amplas com rotação e aproximação.' },
      { nome: 'Câmaras Wi-Fi para interior', imagem: '/products/camera-wifi.jpg', descricao: 'Câmara sem fios para monitorização remota através da rede Wi-Fi.' },
    ] },
  { id: 'gravadores', icone: '💾', imagem: '/hero/background.png', titulo: 'Gravadores (NVR e DVR)', texto: 'Para guardar e consultar as imagens.', marcas: ['Hikvision', 'Dahua'],
    artigos: [
      { nome: 'NVR para câmaras IP', imagem: '/products/nvr-ip.jpg', descricao: 'Gravador para gerir e guardar imagens de câmaras IP.' },
      { nome: 'DVR para câmaras analógicas', imagem: '/products/dvr.jpg', descricao: 'Gravador para centralizar a gravação e consulta de câmaras analógicas.' },
      { nome: 'Discos rígidos de videovigilância', imagem: '/products/surveillance-hdd.jpg', descricao: 'Armazenamento dedicado às gravações contínuas de videovigilância.' },
    ] },
  { id: 'routers', icone: '📶', imagem: '/hero/torre.jpg', titulo: 'Routers e Wi-Fi mesh', texto: 'Cobertura Wi-Fi para casa e empresa.', marcas: ['Mercusys', 'TP-Link'],
    artigos: [
      { nome: 'Routers Wi-Fi', imagem: '/products/Router.jpg', descricao: 'Liga dispositivos por Wi-Fi e distribui a ligação de internet pelo espaço.' },
      { nome: 'Sistemas Wi-Fi mesh', imagem: '/products/Wifi mesh.jpg', descricao: 'Pontos de rede que ajudam a ampliar a cobertura Wi-Fi em casa ou na empresa.' },
      { nome: 'Pontos de acesso', imagem: '/products/access-point.jpg', descricao: 'Amplia a cobertura Wi-Fi e conecta mais dispositivos à rede.' },
      { nome: 'Switches de rede', imagem: '/products/network-switch.jpg', descricao: 'Conecta equipamentos por cabo e organiza a rede local.' },
    ] }, // marcas: confirmar
  { id: 'acessorios', icone: '🔌', imagem: '/hero/antenas.png', titulo: 'Cabos, conectores e ferramentas', texto: 'Material para instalação e manutenção de redes.', marcas: [],
    artigos: [
      { nome: 'Cabo de rede UTP', imagem: '/products/networking-concept.jpg', descricao: 'Cabo Ethernet para ligar computadores, câmaras e outros equipamentos de rede.' },
      { nome: 'Conectores RJ45', imagem: '/products/Conector RJ-45.jpg', descricao: 'Conectores para terminar cabos de rede e montar ligações Ethernet.' },
      { nome: 'Ferramentas de crimpagem e teste', imagem: '/products/crimping-tools.jpg', descricao: 'Ferramentas para montar conectores e verificar cabos de rede.' },
      { nome: 'Fontes e acessórios de instalação', imagem: '/products/network-installation-tools.jpg', descricao: 'Acessórios de apoio à alimentação, montagem e manutenção de redes.' },
    ] },
]

export const sobre = {
  paragrafos: [
    'A First Connection é uma empresa do Lubango dedicada a redes, videovigilância e equipamentos de tecnologia.',
    'Trabalhamos com empresas, hotéis, lojas e famílias que querem comunicação estável e segurança no dia a dia.',
    'Além das instalações, apoiamos a formação de jovens técnicos e recebemos estagiários de institutos da região.',
  ],
  valores: [
    ['Compromisso', 'Cumprimos prazos e explicamos cada passo.'],
    ['Qualidade', 'Equipamentos fiáveis e instalação bem feita.'],
    ['Proximidade', 'Apoio rápido, perto de si.'],
  ],
}

export const processo = [
  ['Contacto', 'Fale connosco pelo WhatsApp ou na loja.'],
  ['Avaliação', 'Percebemos o seu espaço e as suas necessidades.'],
  ['Proposta', 'Enviamos orçamento com prazo e preço claros.'],
  ['Instalação', 'A nossa equipa instala e testa tudo.'],
  ['Apoio', 'Damos suporte depois da entrega.'],
]

export const formacao = {
  texto: 'Desenvolvemos ações de formação e capacitação técnica, com foco na transmissão de conhecimentos, no desenvolvimento de competências práticas e na preparação de profissionais qualificados.',
  pontos: [
    'Fundamentos de redes e endereçamento IP',
    'Montagem, crimpagem e teste de cabos de rede',
    'Instalação e configuração de routers, switches e pontos de acesso Wi-Fi',
    'Instalação e configuração de câmaras CCTV e sistemas IP',
    'Configuração de acesso remoto e boas práticas de segurança',
    'Identificação de falhas, manutenção e suporte técnico',
  ],
  abrangencia: 'E muito mais!',
  mensagem: 'Olá, gostaria de saber mais sobre as ações de formação e capacitação técnica da First Connection.',
}

export const novidades = [
  { data: '4 nov 2026', titulo: 'Novembro Azul', texto: 'A First Connection junta-se à causa da prevenção e cuidado do homem.' },
  { data: '4 nov 2026', titulo: 'Saúde e bem-estar masculino', texto: 'Dicas de atividade física, alimentação e saúde mental.' },
  { data: '26 out 2026', titulo: 'Estágio profissional', texto: 'Convite a estudantes do Instituto Politécnico da Humpata.' },
]

export const faq = [
  ['Fazem instalação no local?', 'Sim. Vamos ao seu espaço, avaliamos e instalamos.'],
  ['Posso ver as câmaras pelo telemóvel?', 'Sim. Configuramos o acesso remoto para ver as imagens a qualquer hora.'],
  ['Como pedir um orçamento?', 'Envie uma mensagem pelo WhatsApp ou preencha o formulário de contacto.'],
  ['Atendem fora do Lubango?', 'Em breve indicaremos as zonas de atendimento na Huíla. Fale connosco para confirmar.'], // confirmar
  ['Têm garantia nos equipamentos?', 'O prazo de garantia depende do tipo de equipamento. Pergunte-nos no orçamento.'], // confirmar
]

export const opcoesServico = ['Câmaras de videovigilância', 'Redes e Wi-Fi', 'Segurança em redes', 'Gestão de redes', 'Telefonia', 'Compra de equipamentos', 'Formação e estágio', 'Outro']

// Adicione novas imagens com src e, se necessário, ajuste duracaoMs (milissegundos).
export const heroImagens = [
  { src: '/hero/showroom.png', duracaoMs: 10000 },
  { src: '/hero/background.png', duracaoMs: 5000 },
  { src: '/hero/torre.jpg', duracaoMs: 5000 },
  { src: '/hero/antenas.png', duracaoMs: 5000 },
  
]
