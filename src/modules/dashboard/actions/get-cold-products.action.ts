import { getColdProducts } from '../api/dashboard.api';
import type { ColdProductsFilters } from '../interfaces/api';

export const getColdProductsAction = async ({ filters }: { filters: ColdProductsFilters }) => {
  return await getColdProducts(filters);
};
