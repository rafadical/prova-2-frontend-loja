import { DataTypes } from 'sequelize'
import sequelize from '../../database/connections/sequelize.js'

const ProductModel = sequelize.define('ProductModel', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    id_user: { type: DataTypes.INTEGER, allowNull: false },
    name: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    // NUMERIC volta como string no pg: o get devolve número para o frontend
    price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
        get() {
            return Number(this.getDataValue('price'))
        }
    },
    picture: { type: DataTypes.TEXT, allowNull: true }
}, {
    tableName: 'products',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
})

export default ProductModel
