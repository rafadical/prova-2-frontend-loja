// Dados de teste da Loja. O primeiro usuário é o de login do README
export const users = [
    { name: 'Usuário Teste', email: 'teste@exemplo.com' },
    { name: 'Ana Pereira', email: 'ana@exemplo.com' },
    { name: 'Bruno Lima', email: 'bruno@exemplo.com' },
    { name: 'Carla Mendes', email: 'carla@exemplo.com' },
    { name: 'Diego Fontes', email: 'diego@exemplo.com' }
]

export const PASSWORD = '123456'

export const stores = [
    { name: 'Tech Center', description: 'Eletrônicos, informática e acessórios', city: 'Atibaia' },
    { name: 'Casa & Cozinha', description: 'Utensílios, decoração e eletroportáteis', city: 'Bragança Paulista' },
    { name: 'Esporte Total', description: 'Artigos esportivos e roupas fitness', city: 'São Paulo' },
    { name: 'Livraria Página', description: 'Livros, papelaria e jogos de tabuleiro', city: 'Campinas' },
    { name: 'Moda Urbana', description: 'Roupas, calçados e acessórios', city: 'Atibaia' },
    { name: 'Pet Feliz', description: 'Rações, brinquedos e acessórios para pets', city: 'Jundiaí' }
]

// [nome, descrição, preço]: distribuídos entre os vendedores pela posição
export const products = [
    ['Notebook 15 polegadas', 'Notebook com 16 GB de RAM e SSD de 512 GB', 3899.9],
    ['Mouse sem fio', 'Mouse óptico sem fio com 3 botões', 79.9],
    ['Teclado mecânico', 'Teclado mecânico ABNT2 com iluminação', 349],
    ['Fone de ouvido bluetooth', 'Fone sem fio com cancelamento de ruído', 499],
    ['Monitor 24 polegadas', 'Monitor Full HD IPS de 75 Hz', 899],
    ['Cafeteira elétrica', 'Cafeteira para 30 xícaras com jarra de vidro', 189.9],
    ['Jogo de panelas', 'Jogo com 5 panelas antiaderentes', 459],
    ['Liquidificador', 'Liquidificador de 1200 W com 12 velocidades', 229],
    ['Tênis de corrida', 'Tênis leve com amortecimento para corrida', 399.9],
    ['Bola de futebol', 'Bola oficial de campo tamanho 5', 149],
    ['Garrafa térmica', 'Garrafa térmica de aço inox de 1 litro', 99],
    ['Tapete de yoga', 'Tapete antiderrapante de 6 mm', 119],
    ['Livro de JavaScript', 'Guia prático de JavaScript moderno', 89.9],
    ['Caderno universitário', 'Caderno de 10 matérias com 200 folhas', 34.5],
    ['Jogo de tabuleiro', 'Jogo de estratégia para 2 a 4 jogadores', 219],
    ['Camiseta básica', 'Camiseta 100% algodão', 49.9],
    ['Calça jeans', 'Calça jeans masculina de corte reto', 159.9],
    ['Mochila escolar', 'Mochila com compartimento para notebook', 189],
    ['Ração para cães', 'Ração premium para cães adultos, 15 kg', 249.9],
    ['Arranhador para gatos', 'Arranhador com 3 andares', 179],
    ['Webcam Full HD', 'Webcam 1080p com microfone embutido', 259],
    ['Cadeira gamer', 'Cadeira reclinável com apoio de braço', 1199],
    ['Smartwatch', 'Relógio inteligente com monitor cardíaco', 699],
    ['Luminária de mesa', 'Luminária LED com 3 tons de luz', 129]
]

// [índice do usuário, índices das lojas que ele segue]
export const follows = [
    [0, [0, 1, 2]],
    [1, [0, 3]],
    [2, [0, 2, 4]],
    [3, [1, 5]],
    [4, [0, 4, 5]]
]

// [índice da loja, índice do usuário, texto]
export const messages = [
    [0, 1, 'Alguém sabe se o notebook vem com Windows?'],
    [0, 2, 'Vem sim, eu comprei semana passada'],
    [0, 0, 'Tem o mouse sem fio na cor preta?'],
    [2, 2, 'A bola de futebol é oficial mesmo?']
]
