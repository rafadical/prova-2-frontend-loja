import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import ProductService from '../Services/ProductService.js'

export default createTool({
    name: 'buscar_produtos',
    description:
        'Busca produtos da loja por TEXTO livre (nome, descrição ou vendedor), no Elasticsearch, aceitando erro de digitação. ' +
        'Use quando perguntarem se existe um produto, quanto custa algo ("tem notebook?", "preço do fone", "produtos de futebol"). ' +
        'Devolve nome, descrição, preço e vendedor, do mais relevante para o menos. ' +
        'NÃO use para listar lojas (use listar_lojas) nem para ver o que foi dito no chat (use ultimas_mensagens_da_loja).',
    input: {
        termo: z.string().trim().min(1).max(100).describe('O que procurar, por exemplo "notebook" ou "tenis corrida".'),
        limite: z.number().int().min(1).max(20).default(5).describe('Quantos produtos devolver (1 a 20). Padrão: 5.')
    },
    handle: async ({ termo, limite }) => {
        const result = await ProductService.search(termo, { page: 1, limit: limite })
        return {
            total: result.total,
            produtos: result.data.map((product) => ({
                id: product.id,
                nome: product.name,
                descricao: product.description,
                preco: product.price,
                vendedor: product.seller?.name ?? null
            }))
        }
    }
})
