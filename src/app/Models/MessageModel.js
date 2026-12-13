import { DataTypes } from 'sequelize'
import sequelize from '../../database/connections/sequelize.js'

const MessageModel = sequelize.define('MessageModel', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    id_store: { type: DataTypes.INTEGER, allowNull: false },
    id_user: { type: DataTypes.INTEGER, allowNull: false },
    text: { type: DataTypes.TEXT, allowNull: false }
}, {
    tableName: 'messages',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
})

export default MessageModel
