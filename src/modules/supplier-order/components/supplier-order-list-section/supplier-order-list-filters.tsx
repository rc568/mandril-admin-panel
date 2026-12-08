import { SelectField } from '@/components/common/form';
import { SearchBar } from '@/components/common/search-bar';
import { SUPPLIER_ORDER_STATUS_ENTRIES } from '../../constants/supplier-order.constants';
import type { Supplier, SupplierOrderQueryParams } from '../../interfaces/api';

interface Props {
  filters: SupplierOrderQueryParams;
  suppliers: Supplier[];
  setFilter: (key: keyof SupplierOrderQueryParams, value: string) => void;
}

export const SupplierOrderListFilters = ({ filters, suppliers, setFilter }: Props) => (
  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
    <div className="flex gap-2 sm:col-span-4">
      <SearchBar
        defaultValue={filters.search}
        placeholder="Buscar proveedor, seguimiento o póliza"
        onSearch={(value) => setFilter('search', value)}
      />
    </div>
    <SelectField
      label="Estado"
      value={filters.status ?? 'all'}
      onChange={(value) => setFilter('status', value)}
      options={[
        { id: 'all', label: 'Todos' },
        ...SUPPLIER_ORDER_STATUS_ENTRIES.map((entry) => ({ id: entry.key, label: entry.label }))
      ]}
    />
    <SelectField
      label="Proveedor"
      value={filters.supplierId ?? 'all'}
      onChange={(value) => setFilter('supplierId', value)}
      options={[
        { id: 'all', label: 'Todos' },
        ...suppliers.map((supplier) => ({ id: supplier.id, label: supplier.name }))
      ]}
    />
    <SelectField
      label="Tipo"
      value={filters.type ?? 'all'}
      onChange={(value) => setFilter('type', value)}
      options={[
        { id: 'all', label: 'Todos' },
        { id: 'PURCHASE', label: 'Compra' },
        { id: 'COMPENSATION', label: 'Compensación' }
      ]}
    />
    <SelectField
      label="Moneda"
      value={filters.currency ?? 'all'}
      onChange={(value) => setFilter('currency', value)}
      options={[
        { id: 'all', label: 'Todas' },
        { id: 'PEN', label: 'PEN' },
        { id: 'USD', label: 'USD' }
      ]}
    />
  </div>
);
