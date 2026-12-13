import app from '../../bootstrap/app.js'
import sequelize from '../../database/connections/sequelize.js'
import rabbit from '../../database/connections/rabbit.js'
import ProductModel from '../Models/ProductModel.js'
import SyncElasticJob from '../Jobs/SyncElasticJob.js'

export default {
    name: 'reindex',
    description: 'Despacha um SyncElasticJob por produto do Postgres (quem indexa é o worker da fila sync-elastic)',

    async handle() {
        app()

        const products = await ProductModel.findAll({ attributes: ['id'], order: [['id', 'ASC']] })

        // Uma conexão para todos os dispatch (o dispatch não fecha a conexão que já estava aberta)
        await rabbit.connect()

        for (const product of products) {
            await SyncElasticJob.dispatch('sync-elastic', { id: product.id })
        }

        console.log(`✓ ${products.length} SyncElasticJob enviados para a fila sync-elastic`)

        await rabbit.close()
        await sequelize.close()
    }
}
