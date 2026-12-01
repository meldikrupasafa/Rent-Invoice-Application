import { BaseRepository } from './BaseRepository';

export class UserRepository extends BaseRepository<any> {
  async findByEmail(email: string): Promise<any> {
    return this.findOne({ email });
  }
}

module.exports = UserRepository;
