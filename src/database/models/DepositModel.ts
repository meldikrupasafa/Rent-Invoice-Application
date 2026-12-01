import { DataTypes, Sequelize } from 'sequelize';
const BaseModel = require('./BaseModel');

export class DepositModel extends BaseModel {
  declare id: string;
  declare invoiceId: string;
  declare customerId: string;
  declare transactionType: 'received' | 'refunded';
  declare amount: number;
  declare paymentMode: 'CASH IN HAND' | 'BANK AC' | 'UPI';
  declare transactionDate: Date;
  declare notes: string | null;
  declare deletedAt: Date | null;

  static initModel(sequelize: Sequelize): typeof DepositModel {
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
        customerId: {
          type: DataTypes.UUID,
          allowNull: false
        },
        transactionType: {
          type: DataTypes.ENUM('received', 'refunded'),
          defaultValue: 'received'
        },
        amount: {
          type: DataTypes.DECIMAL(10, 2),
          defaultValue: 0.0
        },
        paymentMode: {
          type: DataTypes.ENUM('CASH IN HAND', 'BANK AC', 'UPI'),
          defaultValue: 'CASH IN HAND'
        },
        transactionDate: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW
        },
        notes: {
          type: DataTypes.TEXT,
          allowNull: true
        }
      },
      {
        sequelize,
        modelName: 'Deposit',
        tableName: 'Deposits',
        timestamps: true,
        paranoid: true
      }
    ) as typeof DepositModel;
  }

  static associate(models: any): void {
    this.belongsTo(models.Invoice, {
      foreignKey: 'invoiceId',
      as: 'invoice'
    });
    this.belongsTo(models.Customer, {
      foreignKey: 'customerId',
      as: 'customer'
    });
  }
}

module.exports = DepositModel;
