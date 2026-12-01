import { DataTypes, Sequelize } from 'sequelize';
const BaseModel = require('./BaseModel');

export class InvoiceItemModel extends BaseModel {
  declare id: string;
  declare invoiceId: string;
  declare productId: string | null;
  declare productNameSnapshot: string | null;
  declare productCodeSnapshot: string | null;
  declare photoSnapshot: string | null;
  declare deliveryDateTime: Date | null;
  declare returnDateTime: Date | null;
  declare description: string | null;
  declare quantity: number;
  declare rate: number;
  declare totalAmount: number;
  declare itemStatus: 'booked' | 'ready' | 'delivered' | 'returned';
  declare readyAt: Date | null;
  declare deliveredAt: Date | null;
  declare returnedAt: Date | null;
  declare startKm: number;
  declare remarks: string | null;
  declare deletedAt: Date | null;

  static initModel(sequelize: Sequelize): typeof InvoiceItemModel {
    return super.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true
        },
        invoiceId: {
          type: DataTypes.UUID,
          allowNull: false
        },
        productId: {
          type: DataTypes.UUID,
          allowNull: true
        },
        productNameSnapshot: {
          type: DataTypes.STRING,
          allowNull: true
        },
        productCodeSnapshot: {
          type: DataTypes.STRING,
          allowNull: true
        },
        photoSnapshot: {
          type: DataTypes.STRING,
          allowNull: true
        },
        deliveryDateTime: {
          type: DataTypes.DATE,
          allowNull: true
        },
        returnDateTime: {
          type: DataTypes.DATE,
          allowNull: true
        },
        description: {
          type: DataTypes.TEXT,
          allowNull: true
        },
        quantity: {
          type: DataTypes.INTEGER,
          defaultValue: 1
        },
        rate: {
          type: DataTypes.DECIMAL(10, 2),
          defaultValue: 0.0
        },
        totalAmount: {
          type: DataTypes.DECIMAL(10, 2),
          defaultValue: 0.0
        },
        itemStatus: {
          type: DataTypes.ENUM('booked', 'ready', 'delivered', 'returned'),
          defaultValue: 'booked'
        },
        readyAt: {
          type: DataTypes.DATE,
          allowNull: true
        },
        deliveredAt: {
          type: DataTypes.DATE,
          allowNull: true
        },
        returnedAt: {
          type: DataTypes.DATE,
          allowNull: true
        },
        startKm: {
          type: DataTypes.INTEGER,
          defaultValue: 0
        },
        remarks: {
          type: DataTypes.TEXT,
          allowNull: true
        }
      },
      {
        sequelize,
        modelName: 'InvoiceItem',
        tableName: 'InvoiceItems',
        timestamps: true,
        paranoid: true
      }
    ) as typeof InvoiceItemModel;
  }

  static associate(models: any): void {
    this.belongsTo(models.Invoice, {
      foreignKey: 'invoiceId',
      as: 'invoice'
    });
    this.belongsTo(models.Product, {
      foreignKey: 'productId',
      as: 'product'
    });
  }
}

module.exports = InvoiceItemModel;
