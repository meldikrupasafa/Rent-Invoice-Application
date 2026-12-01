import { DataTypes, Sequelize } from 'sequelize';
const BaseModel = require('./BaseModel');

export class ProductModel extends BaseModel {
  declare id: string;
  declare shortCode: string;
  declare title: string | null;
  declare categoryId: string | null;
  declare totalStock: number;
  declare unit: string;
  declare rentPrice: number;
  declare salePrice: number;
  declare description: string | null;
  declare photoUrls: string[];
  declare isActive: boolean;
  declare deletedAt: Date | null;

  static initModel(sequelize: Sequelize): typeof ProductModel {
    return super.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true
        },
        shortCode: {
          type: DataTypes.STRING,
          allowNull: false,
          unique: true
        },
        title: {
          type: DataTypes.STRING,
          allowNull: true
        },
        categoryId: {
          type: DataTypes.UUID,
          allowNull: true
        },
        totalStock: {
          type: DataTypes.INTEGER,
          defaultValue: 1
        },
        unit: {
          type: DataTypes.STRING,
          defaultValue: 'PCS'
        },
        rentPrice: {
          type: DataTypes.DECIMAL(10, 2),
          defaultValue: 0.0
        },
        salePrice: {
          type: DataTypes.DECIMAL(10, 2),
          defaultValue: 0.0
        },
        description: {
          type: DataTypes.TEXT,
          allowNull: true
        },
        photoUrls: {
          type: DataTypes.JSONB,
          defaultValue: []
        },
        isActive: {
          type: DataTypes.BOOLEAN,
          defaultValue: true
        }
      },
      {
        sequelize,
        modelName: 'Product',
        tableName: 'Products',
        timestamps: true,
        paranoid: true
      }
    ) as typeof ProductModel;
  }

  static associate(models: any): void {
    this.belongsTo(models.Category, {
      foreignKey: 'categoryId',
      as: 'category'
    });
    this.hasMany(models.InvoiceItem, {
      foreignKey: 'productId',
      as: 'invoiceItems'
    });
  }
}

module.exports = ProductModel;
