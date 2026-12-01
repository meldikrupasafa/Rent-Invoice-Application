const DatabaseConnection = require('../DatabaseConnection');

const UserModel = require('./UserModel');
const BusinessProfileModel = require('./BusinessProfileModel');
const CategoryModel = require('./CategoryModel');
const ProductModel = require('./ProductModel');
const CustomerModel = require('./CustomerModel');
const InvoiceModel = require('./InvoiceModel');
const InvoiceItemModel = require('./InvoiceItemModel');
const ReceiptModel = require('./ReceiptModel');
const DepositModel = require('./DepositModel');
const ExpenseModel = require('./ExpenseModel');

export class ModelRegistry {
  static initModels() {
    const sequelize = DatabaseConnection.getInstance();

    const models: any = {
      User: UserModel.initModel(sequelize),
      BusinessProfile: BusinessProfileModel.initModel(sequelize),
      Category: CategoryModel.initModel(sequelize),
      Product: ProductModel.initModel(sequelize),
      Customer: CustomerModel.initModel(sequelize),
      Invoice: InvoiceModel.initModel(sequelize),
      InvoiceItem: InvoiceItemModel.initModel(sequelize),
      Receipt: ReceiptModel.initModel(sequelize),
      Deposit: DepositModel.initModel(sequelize),
      Expense: ExpenseModel.initModel(sequelize)
    };

    // Run associations
    Object.values(models).forEach((model: any) => {
      if (typeof model?.associate === 'function') {
        model.associate(models);
      }
    });

    models.sequelize = sequelize;
    models.Sequelize = require('sequelize');

    return models;
  }
}

module.exports = ModelRegistry.initModels();
