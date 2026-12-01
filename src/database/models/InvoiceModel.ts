import { DataTypes, Sequelize } from 'sequelize';
const BaseModel = require('./BaseModel');

export class InvoiceModel extends BaseModel {
  declare id: string;
  declare series: string;
  declare billNo: number;
  declare invoiceNumber: string;
  declare invoiceType: 'rent' | 'sale';
  declare entryDate: Date;
  declare customerId: string;
  declare subTotal: number;
  declare discountType: 'fixed' | 'percentage';
  declare discountValue: number;
  declare totalAmount: number;
  declare advanceAmount: number;
  declare paymentMode: 'CASH IN HAND' | 'BANK AC' | 'RAZORPAY' | 'UPI';
  declare depositAmount: number;
  declare depositReceived: number;
  declare depositPending: number;
  declare pendingAmount: number;
  declare status: 'booked' | 'ready' | 'delivered' | 'returned' | 'completed' | 'cancelled';
  declare notes: string | null;
  declare deletedAt: Date | null;

  static initModel(sequelize: Sequelize): typeof InvoiceModel {
    return super.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true
        },
        series: {
          type: DataTypes.STRING,
          defaultValue: 'RNT'
        },
        billNo: {
          type: DataTypes.INTEGER,
          allowNull: false
        },
        invoiceNumber: {
          type: DataTypes.STRING,
          allowNull: false,
          unique: true
        },
        invoiceType: {
          type: DataTypes.ENUM('rent', 'sale'),
          defaultValue: 'rent'
        },
        entryDate: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW
        },
        customerId: {
          type: DataTypes.UUID,
          allowNull: false
        },
        subTotal: {
          type: DataTypes.DECIMAL(10, 2),
          defaultValue: 0.0
        },
        discountType: {
          type: DataTypes.ENUM('fixed', 'percentage'),
          defaultValue: 'fixed'
        },
        discountValue: {
          type: DataTypes.DECIMAL(10, 2),
          defaultValue: 0.0
        },
        totalAmount: {
          type: DataTypes.DECIMAL(10, 2),
          defaultValue: 0.0
        },
        advanceAmount: {
          type: DataTypes.DECIMAL(10, 2),
          defaultValue: 0.0
        },
        paymentMode: {
          type: DataTypes.ENUM('CASH IN HAND', 'BANK AC', 'RAZORPAY', 'UPI'),
          defaultValue: 'CASH IN HAND'
        },
        depositAmount: {
          type: DataTypes.DECIMAL(10, 2),
          defaultValue: 0.0
        },
        depositReceived: {
          type: DataTypes.DECIMAL(10, 2),
          defaultValue: 0.0
        },
        depositPending: {
          type: DataTypes.DECIMAL(10, 2),
          defaultValue: 0.0
        },
        pendingAmount: {
          type: DataTypes.DECIMAL(10, 2),
          defaultValue: 0.0
        },
        status: {
          type: DataTypes.ENUM(
            'booked',
            'ready',
            'delivered',
            'returned',
            'completed',
            'cancelled'
          ),
          defaultValue: 'booked'
        },
        notes: {
          type: DataTypes.TEXT,
          allowNull: true
        }
      },
      {
        sequelize,
        modelName: 'Invoice',
        tableName: 'Invoices',
        timestamps: true,
        paranoid: true
      }
    ) as typeof InvoiceModel;
  }

  static associate(models: any): void {
    this.belongsTo(models.Customer, {
      foreignKey: 'customerId',
      as: 'customer'
    });
    this.hasMany(models.InvoiceItem, {
      foreignKey: 'invoiceId',
      as: 'items',
      onDelete: 'CASCADE'
    });
    this.hasMany(models.Receipt, {
      foreignKey: 'invoiceId',
      as: 'receipts'
    });
    this.hasMany(models.Deposit, {
      foreignKey: 'invoiceId',
      as: 'deposits'
    });
  }
}

module.exports = InvoiceModel;
