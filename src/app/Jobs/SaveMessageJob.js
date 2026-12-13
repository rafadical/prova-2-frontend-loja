import { createJob } from '../../utils/job.js'
import MessageService from '../Services/MessageService.js'

/**
 * Fila save-message. Disparado pelo Event chat:message: o websocket só distribui a mensagem
 * e entrega este Job ao worker, que grava no Postgres fora do túnel.
 */
export default createJob({
    name: 'SaveMessageJob',
    handle: async (payload) => {
        await MessageService.save(payload)
        console.log(`Mensagem do usuário ${payload.userId} na loja ${payload.roomId} salva no Postgres`)
    }
})
