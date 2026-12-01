import { DataTypes, Sequelize } from 'sequelize';
const BaseModel = require('./BaseModel');

export class CategoryModel extends BaseModel {
  declare id: string;
  declare name: string;
  declare slug: string;
  declare description: string;
  declare isActive: boolean;

  static initModel(sequelize: Sequelize): typeof CategoryModel {
    return super.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true
        },
        name: {
          type: DataTypes.STRING,
          allowNull: false
        },
        slug: {
          type: DataTypes.STRING,
          unique: true
        },
        description: {
          type: DataTypes.TEXT
        },
        isActive: {
          type: DataTypes.BOOLEAN,
          defaultValue: true
        }
      },
      {
        sequelize,
        modelName: 'Category',
        tableName: 'Categories',
        timestamps: true
      }
    ) as typeof CategoryModel;
  }

  static associate(models: any): void {
    this.hasMany(models.Product, {
      foreignKey: 'categoryId',
      as: 'products'
    });
  }
}

module.exports = CategoryModel;
