import type { DatabaseDetail } from '../../../entities/database';

export function databaseListPath({ owner }: DatabaseDetail) {
  return owner.type === 'team' ? `/databases?owner=${encodeURIComponent(owner.id)}` : '/databases';
}
