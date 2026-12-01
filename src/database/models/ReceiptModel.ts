import { DataTypes, Sequelize } from 'sequelize';
const BaseModel = require('./BaseModel');

export class ReceiptModel extends BaseModel {
  declare id: string;
  declare receiptSeries: string;
  declare receiptNo: number;
  declare entryDate: Date;
  declare customerId: string;
  declare invoiceId: string | null;
  declare receivedAmount: number;
  declare discountAllowed: number;
  declare paymentMode: 'CASH IN HAND' | 'BANK AC' | 'UPI';
  declare transactionRef: string | null;
  declare notes: string | null;
  declare deletedAt: Date | null;

  static initModel(sequelize: Sequelize): typeof ReceiptModel {
    return super.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true
        },
        receiptSeries: {
          type: DataTypes.STRING,
          defaultValue: 'RC'
        },
        receiptNo: {
          type: DataTypes.INTEGER,
          allowNull: false
        },
        entryDate: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW
        },
        customerId: {
          type: DataTypes.UUID,
          allowNull: false
        },
        invoiceId: {
          type: DataTypes.UUID,
          allowNull: true
        },
        receivedAmount: {
          type: DataTypes.DECIMAL(10, 2),
          defaultValue: 0.0
        },
        discountAllowed: {
          type: DataTypes.DECIMAL(10, 2),
          defaultValue: 0.0
        },
        paymentMode: {
          type: DataTypes.ENUM('CASH IN HAND', 'BANK AC', 'UPI'),
          defaultValue: 'CASH IN HAND'
        },
        transactionRef: {
          type: DataTypes.STRING,
          allowNull: true
        },
        notes: {
          type: DataTypes.TEXT,
          allowNull: true
        }
      },
      {
        sequelize,
        modelName: 'Receipt',
        tableName: 'Receipts',
        timestamps: true,
        paranoid: true
      }
    ) as typeof ReceiptModel;
  }

  static associate(models: any): void {
    this.belongsTo(models.Customer, {
      foreignKey: 'customerId',
      as: 'customer'
    });
    this.belongsTo(models.Invoice, {
      foreignKey: 'invoiceId',
      as: 'invoice'
    });
  }
}

module.exports = ReceiptModel;
