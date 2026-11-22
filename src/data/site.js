// Todo o conteúdo do site. Itens marcados "confirmar" devem ser validados com o cliente.
export const site = {
  nome: 'First Connection',
  whatsapp: '244947939000',
  telefone: '+244 947 939 000',
  telefoneLink: 'tel:+244947939000',
  email: 'firconlda@gmail.com', // confirmar
  morada: 'Comandante Nzanji (antes do Desvio da N’gola), Lubango',
  mapa: 'https://www.google.com/maps/search/?api=1&query=First+Connection+Comandante+Nzanji+Lubango',
  instagram: 'https://www.instagram.com/firstconnection/',
  tiktok: 'https://www.tiktok.com/@oficialfirst.connection',
}

export function getBrandLogoPath(date = new Date()) {
  const month = date.getMonth()
  const day = date.getDate()
  const festiveSeason = (month === 10 && day >= 22) || month === 11 || (month === 0 && day <= 10)
  return festiveSeason ? '/first-natal.png' : '/first-connection-logo.svg'
}

export const menu = [
  ['Serviços', '#servicos'], ['Produtos', '#produtos'], ['Sobre', '#sobre'],
  ['Formação e Estágios', '#formacao'], ['Novidades', '#novidades'], ['Contacto', '#contacto'],
]

export const hero = {
  titulo: 'Soluções que conectam o seu negócio',
  subtitulo: 'Redes, videovigilância e equipamentos de tecnologia para empresas e residências no Lubango e em toda a Huíla.',
  destaques: ['Instalação profissional', 'Equipamentos das melhores marcas', 'Apoio depois da instalação'],
}

export const servicos = [
  { icone: '📹', titulo: 'Câmaras de videovigilância', texto: 'Projeto, instalação e configuração de CCTV e câmaras IP para casas, lojas e empresas.', pontos: ['Monitorização 24 horas', 'Acesso pelo telemóvel', 'Gravação e consulta de imagens'] },
  { icone: '📶', titulo: 'Redes e Wi-Fi', texto: 'Redes cabladas e sem fios, com cobertura estável em todo o espaço.', pontos: ['Cobertura Wi-Fi completa', 'Cablagem organizada', 'Redes para empresas e hotéis'] },
  { icone: '🛡', titulo: 'Segurança em redes', texto: 'Proteção da rede da sua empresa contra acessos indevidos.', pontos: ['Controlo de acessos', 'Configuração segura', 'Prevenção de falhas'] },
  { icone: '📈', titulo: 'Gestão e monitorização', texto: 'Acompanhamento e manutenção para detetar problemas antes de pararem o seu negócio.', pontos: ['Manutenção preventiva', 'Resposta rápida', 'Relatórios simples'] },
  { icone: '☎', titulo: 'Redes de telefonia', texto: 'Instalação e configuração de sistemas de telefonia para empresas.', pontos: ['Centrais telefónicas', 'Linhas internas', 'Integração com a rede'] },
  { icone: '🔗', titulo: 'Redes integradas', texto: 'Uma só infraestrutura para dados, voz e videovigilância.', pontos: ['Tudo numa só rede', 'Menos custos de manutenção', 'Fácil de expandir'] },
  { icone: '📦', titulo: 'Venda de equipamentos', texto: 'Câmaras, gravadores, routers, cabos e ferramentas disponíveis na nossa loja.', pontos: ['Marcas conhecidas', 'Aconselhamento técnico', 'Instalação opcional'] },
  { icone: '🎓', titulo: 'Formação profissional', texto: 'Formação prática em redes e tecnologia, incluindo estágios para estudantes.', pontos: ['Aulas práticas', 'Estágios', 'Acompanhamento'] },
]

// Categorias de produtos. Os artigos são tipos genéricos (sem modelos nem preços): confirmar com o cliente.
export const categorias = [
  { id: 'cameras', icone: '📹', titulo: 'Câmaras IP e CCTV', texto: 'Para interior e exterior.', marcas: ['Hikvision', 'Dahua'],
    artigos: ['Câmaras tipo domo', 'Câmaras tipo bullet', 'Câmaras PTZ (rotativas)', 'Câmaras Wi-Fi para interior'] },
  { id: 'gravadores', icone: '💾', titulo: 'Gravadores (NVR e DVR)', texto: 'Para guardar e consultar as imagens.', marcas: ['Hikvision', 'Dahua'],
    artigos: ['NVR para câmaras IP', 'DVR para câmaras analógicas', 'Discos rígidos de videovigilância'] },
  { id: 'routers', icone: '📶', titulo: 'Routers e Wi-Fi mesh', texto: 'Cobertura Wi-Fi para casa e empresa.', marcas: ['Mercusys', 'TP-Link'],
    artigos: ['Routers Wi-Fi', 'Sistemas Wi-Fi mesh', 'Pontos de acesso', 'Switches de rede'] }, // marcas: confirmar
  { id: 'acessorios', icone: '🔌', titulo: 'Cabos, conectores e ferramentas', texto: 'Material para instalação e manutenção de redes.', marcas: [],
    artigos: ['Cabo de rede UTP', 'Conectores RJ45', 'Ferramentas de crimpagem e teste', 'Fontes e acessórios de instalação'] },
  { id: 'acessos', icone: '🔐', titulo: 'Controlo de acessos e assiduidade', texto: 'Leitores e terminais para portas e registo de presenças.', marcas: [],
    artigos: ['Leitores de cartão e biométricos', 'Terminais de assiduidade', 'Fechaduras elétricas'] }, // disponibilidade: confirmar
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
  texto: 'Recebemos estudantes de institutos da região para estágio profissional, incluindo do Instituto Politécnico da Humpata. Quer fazer o seu estágio connosco?',
  mensagem: 'Olá, tenho interesse em estágio na First Connection.',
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
  { src: '/hero/background.png', duracaoMs: 5000 },
  { src: '/hero/torre.jpg', duracaoMs: 5000 },
  { src: '/hero/antenas.png', duracaoMs: 5000 },
  { src: '/hero/showroom.png', duracaoMs: 10000 },
]
