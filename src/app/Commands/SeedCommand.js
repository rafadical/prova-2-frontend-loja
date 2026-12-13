import bcrypt from 'bcrypt'
import app from '../../bootstrap/app.js'
import sequelize from '../../database/connections/sequelize.js'
import UserModel from '../Models/UserModel.js'
import StoreModel from '../Models/StoreModel.js'
import ProductModel from '../Models/ProductModel.js'
import UserStoreModel from '../Models/UserStoreModel.js'
import MessageModel from '../Models/MessageModel.js'
import { users, PASSWORD, stores, products, follows, messages } from '../../database/seeds/data.js'

export default {
    name: 'seed',
    description: 'Apaga e popula todas as tabelas com dados de teste (inclusive a N×N e o usuário de login)',

    async handle() {
        app()

        await sequelize.transaction(async (transaction) => {
            await sequelize.query('TRUNCATE messages, user_stores, products, stores, users RESTART IDENTITY CASCADE', { transaction })

            const password = await bcrypt.hash(PASSWORD, 10)
            const createdUsers = await UserModel.bulkCreate(users.map((user) => ({ ...user, password })), { transaction })
            const createdStores = await StoreModel.bulkCreate(stores, { transaction })

            await ProductModel.bulkCreate(products.map(([name, description, price], index) => ({
                name,
                description,
                price,
                id_user: createdUsers[index % createdUsers.length].id
            })), { transaction })

            await UserStoreModel.bulkCreate(follows.flatMap(([userIndex, storeIndexes]) => storeIndexes.map((storeIndex) => ({
                id_user: createdUsers[userIndex].id,
                id_store: createdStores[storeIndex].id
            }))), { transaction })

            await MessageModel.bulkCreate(messages.map(([storeIndex, userIndex, text]) => ({
                id_store: createdStores[storeIndex].id,
                id_user: createdUsers[userIndex].id,
                text
            })), { transaction })
        })

        console.log(`✓ ${users.length} usuários, ${stores.length} lojas, ${products.length} produtos, seguidores e mensagens criados`)
        console.log(`✓ Login de teste: ${users[0].email} / ${PASSWORD}`)
        console.log('Rode o reindex para mandar os produtos ao Elasticsearch')

        await sequelize.close()
    }
}
