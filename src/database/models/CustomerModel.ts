import { DataTypes, Sequelize } from 'sequelize';
const BaseModel = require('./BaseModel');

export class CustomerModel extends BaseModel {
  declare id: string;
  declare fullName: string;
  declare mobilePrimary: string;
  declare mobileSecondary: string | null;
  declare whatsappNo: string | null;
  declare billingAddress: string | null;
  declare shippingAddress: string | null;
  declare gstNumber: string | null;
  declare upiId: string | null;
  declare photoUrls: string[];
  declare saveToContacts: boolean;
  declare notes: string | null;
  declare deletedAt: Date | null;

  static initModel(sequelize: Sequelize): typeof CustomerModel {
    return super.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true
        },
        fullName: {
          type: DataTypes.STRING,
          allowNull: false
        },
        mobilePrimary: {
          type: DataTypes.STRING,
          allowNull: false
        },
        mobileSecondary: {
          type: DataTypes.STRING,
          allowNull: true
        },
        whatsappNo: {
          type: DataTypes.STRING,
          allowNull: true
        },
        billingAddress: {
          type: DataTypes.TEXT,
          allowNull: true
        },
        shippingAddress: {
          type: DataTypes.TEXT,
          allowNull: true
        },
        gstNumber: {
          type: DataTypes.STRING,
          allowNull: true
        },
        upiId: {
          type: DataTypes.STRING,
          allowNull: true
        },
        photoUrls: {
          type: DataTypes.JSONB,
          defaultValue: []
        },
        saveToContacts: {
          type: DataTypes.BOOLEAN,
          defaultValue: true
        },
        notes: {
          type: DataTypes.TEXT,
          allowNull: true
        }
      },
      {
        sequelize,
        modelName: 'Customer',
        tableName: 'Customers',
        timestamps: true,
        paranoid: true
      }
    ) as typeof CustomerModel;
  }

  static associate(models: any): void {
    this.hasMany(models.Invoice, {
      foreignKey: 'customerId',
      as: 'invoices'
    });
    this.hasMany(models.Receipt, {
      foreignKey: 'customerId',
      as: 'receipts'
    });
    this.hasMany(models.Deposit, {
      foreignKey: 'customerId',
      as: 'deposits'
    });
  }
}

module.exports = CustomerModel;
