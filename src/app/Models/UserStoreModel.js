import { DataTypes } from 'sequelize'
import sequelize from '../../database/connections/sequelize.js'

// Model da pivô da N×N usuário ↔ loja
const UserStoreModel = sequelize.define('UserStoreModel', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    id_user: { type: DataTypes.INTEGER, allowNull: false },
    id_store: { type: DataTypes.INTEGER, allowNull: false }
}, {
    tableName: 'user_stores',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
})

export default UserStoreModel
