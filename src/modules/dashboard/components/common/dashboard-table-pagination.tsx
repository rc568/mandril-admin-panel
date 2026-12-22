import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious
} from '@/components/ui/pagination';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import type { StatsPageSize, StatsPagination } from '../../interfaces/api';

interface Props {
  pagination?: StatsPagination;
  pageSize: StatsPageSize;
  isPending: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: StatsPageSize) => void;
}

export const DashboardTablePagination = ({
  pagination,
  pageSize,
  isPending,
  onPageChange,
  onPageSizeChange
}: Props) => {
  const currentPage = pagination?.page ?? 1;
  const totalPages = pagination?.totalPages ?? 0;
  const previousPage = pagination?.prevPage;
  const nextPage = pagination?.nextPage;

  return (
    <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        {isPending && !pagination ? (
          <Skeleton className="h-4 w-20" />
        ) : (
          <span>{(pagination?.totalItems ?? 0).toLocaleString('es-PE')} resultados</span>
        )}
        <Select value={String(pageSize)} onValueChange={(value) => onPageSizeChange(Number(value) as StatsPageSize)}>
          <SelectTrigger className="h-8 w-20" aria-label="Resultados por página">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {[10, 24, 48].map((size) => (
              <SelectItem key={size} value={String(size)}>
                {size}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span>por página</span>
      </div>
      <Pagination className="mx-0 w-auto justify-end">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href="#"
              disabled={previousPage === null || previousPage === undefined}
              aria-disabled={previousPage === null || previousPage === undefined}
              onClick={(event) => {
                event.preventDefault();
                if (previousPage !== null && previousPage !== undefined) onPageChange(previousPage);
              }}
            />
          </PaginationItem>
          <PaginationItem>
            <span className="px-2 text-sm text-muted-foreground">
              {isPending && !pagination ? (
                <Skeleton className="h-4 w-24" />
              ) : totalPages === 0 ? (
                'Página 0 de 0'
              ) : (
                `Página ${currentPage} de ${totalPages}`
              )}
            </span>
          </PaginationItem>
          <PaginationItem>
            <PaginationNext
              href="#"
              disabled={nextPage === null || nextPage === undefined}
              aria-disabled={nextPage === null || nextPage === undefined}
              onClick={(event) => {
                event.preventDefault();
                if (nextPage !== null && nextPage !== undefined) onPageChange(nextPage);
              }}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
};
