import { DataTypes, Sequelize } from 'sequelize';
const BaseModel = require('./BaseModel');

export class ExpenseModel extends BaseModel {
  declare id: string;
  declare title: string;
  declare category: string;
  declare amount: number;
  declare paymentMode: 'CASH IN HAND' | 'BANK AC';
  declare expenseDate: Date;
  declare receiptUrl: string | null;
  declare notes: string | null;
  declare deletedAt: Date | null;

  static initModel(sequelize: Sequelize): typeof ExpenseModel {
    return super.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true
        },
        title: {
          type: DataTypes.STRING,
          allowNull: false
        },
        category: {
          type: DataTypes.STRING,
          defaultValue: 'General'
        },
        amount: {
          type: DataTypes.DECIMAL(10, 2),
          defaultValue: 0.0
        },
        paymentMode: {
          type: DataTypes.ENUM('CASH IN HAND', 'BANK AC'),
          defaultValue: 'CASH IN HAND'
        },
        expenseDate: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW
        },
        receiptUrl: {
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
        modelName: 'Expense',
        tableName: 'Expenses',
        timestamps: true,
        paranoid: true
      }
    ) as typeof ExpenseModel;
  }

  static associate(models: any): void {}
}

module.exports = ExpenseModel;
