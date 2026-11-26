import { CustomPagination } from '@/components/common/custom-pagination';
import { InputField, SelectField } from '@/components/common/form';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useSuppliers } from '@/hooks/query/supplier-order';
import { Pencil, Plus, Search } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { SupplierFormDialog } from '../components/supplier-form-dialog';
import type { Supplier } from '../interfaces/api';

export const SuppliersPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchValue, setSearchValue] = useState(searchParams.get('search') ?? '');
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const activeParam = searchParams.get('isActive');
  const isActive = activeParam === 'true' || activeParam === 'false' ? activeParam : undefined;
  const query = searchParams.get('search')?.trim() || undefined;
  const { data, isLoading, isFetching, isError, refetch } = useSuppliers({ page, limit: 24, search: query, isActive });

  const updateParams = (values: { page?: number; search?: string; isActive?: string }) => {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      if (values.page !== undefined) {
        if (values.page === 1) next.delete('page');
        else next.set('page', String(values.page));
      }
      if (values.search !== undefined) {
        if (values.search) next.set('search', values.search);
        else next.delete('search');
      }
      if (values.isActive !== undefined) {
        if (values.isActive === 'all') next.delete('isActive');
        else next.set('isActive', values.isActive);
      }
      return next;
    });
  };

  return (
    <div className="space-y-5">
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Proveedores</h1>
          <p className="text-muted-foreground">Administra proveedores para las órdenes de compra.</p>
        </div>
        <Button type="button" onClick={() => setIsCreateOpen(true)}>
          <Plus className="size-4" />
          Crear proveedor
        </Button>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex flex-1 gap-2">
          <InputField
            label="Buscar proveedor"
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
            placeholder="Nombre del proveedor"
            className="flex-1"
            onKeyDown={(event) => event.key === 'Enter' && updateParams({ search: searchValue.trim(), page: 1 })}
          />
          <Button
            type="button"
            className="self-end"
            aria-label="Buscar"
            onClick={() => updateParams({ search: searchValue.trim(), page: 1 })}
          >
            <Search className="size-4" />
          </Button>
        </div>
        <div className="sm:w-48">
          <SelectField
            label="Estado"
            value={isActive ?? 'all'}
            onChange={(value) => updateParams({ isActive: value, page: 1 })}
            options={[
              { id: 'all', label: 'Todos' },
              { id: 'true', label: 'Activos' },
              { id: 'false', label: 'Inactivos' }
            ]}
          />
        </div>
      </div>

      {isError ? (
        <div className="rounded-lg border p-8 text-center">
          <p className="mb-3 text-sm text-destructive">No se pudieron cargar los proveedores.</p>
          <Button type="button" variant="outline" onClick={() => refetch()}>
            Reintentar
          </Button>
        </div>
      ) : isLoading || isFetching || !data ? (
        <p className="py-10 text-center text-sm text-muted-foreground">Cargando proveedores...</p>
      ) : data.suppliers.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
          No se encontraron proveedores con esos filtros.
        </div>
      ) : (
        <>
          <div className="rounded-lg border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Proveedor</TableHead>
                  <TableHead>Descripción</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.suppliers.map((supplier) => (
                  <TableRow key={supplier.id}>
                    <TableCell className="font-medium">{supplier.name}</TableCell>
                    <TableCell className="max-w-sm truncate text-muted-foreground">
                      {supplier.description || 'Sin descripción'}
                    </TableCell>
                    <TableCell>
                      <span className={supplier.isActive ? 'text-success' : 'text-muted-foreground'}>
                        {supplier.isActive ? 'Activo' : 'Inactivo'}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button type="button" size="sm" variant="ghost" onClick={() => setSelectedSupplier(supplier)}>
                        <Pencil className="size-4" />
                        Editar
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div className="px-4 pb-2 text-xs text-muted-foreground">{data.pagination.totalItems} proveedor(es)</div>
          </div>
          <CustomPagination
            totalPages={data.pagination.totalPages}
            currentPage={page}
            handlePageChange={(newPage) => updateParams({ page: newPage })}
            nextPage={data.pagination.nextPage}
            prevPage={data.pagination.prevPage}
          />
        </>
      )}

      <SupplierFormDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />
      <SupplierFormDialog
        key={selectedSupplier?.id ?? 'create'}
        supplier={selectedSupplier}
        open={Boolean(selectedSupplier)}
        onOpenChange={(open) => !open && setSelectedSupplier(null)}
      />
    </div>
  );
};
