import { BaseRepository } from '../repositories/BaseRepository';

export class BaseService<TRepo extends BaseRepository<any> = any> {
  protected repository: TRepo;

  constructor(repository: TRepo) {
    this.repository = repository;
  }
}

(BaseService as any).BaseService = BaseService;
(BaseService as any).default = BaseService;
module.exports = BaseService;
