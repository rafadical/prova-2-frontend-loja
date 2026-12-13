import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import StoreService from '../Services/StoreService.js'

export default createTool({
    name: 'listar_lojas',
    description:
        'Lista as lojas cadastradas (id, nome, descrição e cidade), em ordem alfabética. ' +
        'Use quando perguntarem quais lojas existem, quantas são, quais ficam numa cidade ou o id de uma loja ' +
        '(o id serve para ultimas_mensagens_da_loja). NÃO use para procurar produtos (use buscar_produtos).',
    input: {
        pagina: z.number().int().min(1).default(1).describe('Página da lista (10 lojas por página). Padrão: 1.')
    },
    handle: async ({ pagina }) => {
        const { data } = await StoreService.list({ page: pagina, limit: 10 })
        return data
    }
})
