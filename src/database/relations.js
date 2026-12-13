import UserModel from '../app/Models/UserModel.js'
import StoreModel from '../app/Models/StoreModel.js'
import ProductModel from '../app/Models/ProductModel.js'
import UserStoreModel from '../app/Models/UserStoreModel.js'
import MessageModel from '../app/Models/MessageModel.js'

export default function initRelations() {
    // 1×N: um usuário (vendedor) tem muitos produtos
    UserModel.hasMany(ProductModel, { foreignKey: 'id_user', as: 'products' })
    ProductModel.belongsTo(UserModel, { foreignKey: 'id_user', as: 'seller' })

    // N×N: usuário ↔ loja, pela pivô user_stores
    UserModel.belongsToMany(StoreModel, { through: UserStoreModel, foreignKey: 'id_user', otherKey: 'id_store', as: 'stores' })
    StoreModel.belongsToMany(UserModel, { through: UserStoreModel, foreignKey: 'id_store', otherKey: 'id_user', as: 'followers' })

    // Mensagens do chat: de uma loja (sala), escritas por um usuário
    MessageModel.belongsTo(UserModel, { foreignKey: 'id_user', as: 'author' })
    MessageModel.belongsTo(StoreModel, { foreignKey: 'id_store', as: 'store' })
}
