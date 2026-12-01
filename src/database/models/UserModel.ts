import { DataTypes, Sequelize } from 'sequelize';
const BaseModel = require('./BaseModel');

export class UserModel extends BaseModel {
  declare id: string;
  declare fullName: string;
  declare email: string;
  declare passwordHash: string;
  declare role: 'admin' | 'staff';
  declare isActive: boolean;

  static initModel(sequelize: Sequelize): typeof UserModel {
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
        email: {
          type: DataTypes.STRING,
          allowNull: false,
          unique: true,
          validate: { isEmail: true }
        },
        passwordHash: {
          type: DataTypes.STRING,
          allowNull: false
        },
        role: {
          type: DataTypes.ENUM('admin', 'staff'),
          defaultValue: 'admin'
        },
        isActive: {
          type: DataTypes.BOOLEAN,
          defaultValue: true
        }
      },
      {
        sequelize,
        modelName: 'User',
        tableName: 'Users',
        timestamps: true
      }
    ) as typeof UserModel;
  }

  static associate(models: any): void {
    // Associations if any
  }
}

module.exports = UserModel;
