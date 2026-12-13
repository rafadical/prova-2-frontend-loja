import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import MessageService from '../Services/MessageService.js'

export default createTool({
    name: 'ultimas_mensagens_da_loja',
    description:
        'Devolve as mensagens mais recentes do chat de UMA loja (autor, texto e horário), da mais nova para a mais antiga. ' +
        'Use quando perguntarem o que foi dito no chat de uma loja, quem falou por último ou quais dúvidas os clientes têm. ' +
        'Precisa do id da loja: se só tiver o nome, chame listar_lojas antes. NÃO use para buscar produtos.',
    input: {
        loja_id: z.number().int().min(1).describe('Id da loja (a sala do chat). Veja em listar_lojas.'),
        limite: z.number().int().min(1).max(50).default(10).describe('Quantas mensagens devolver (1 a 50). Padrão: 10.')
    },
    handle: async ({ loja_id, limite }) => {
        const messages = await MessageService.latest(loja_id, limite)
        return messages.map(({ store, name, text, sentAt }) => ({
            loja: store,
            autor: name,
            mensagem: text,
            horario: new Date(sentAt).toISOString()
        }))
    }
})
