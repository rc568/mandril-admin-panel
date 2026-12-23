import { useDashboardStats } from '@/hooks/query/dashboard/useDashboardStats';
import { DashboardPeriodFilter } from '../components/dashboard-period-filter';
import { InventorySummarySection } from '../components/inventory/inventory-summary-section';
import { ColdProductsCard } from '../components/products/cold-products-card';
import { RankingProductsCard } from '../components/products/ranking-products-card';
import { SalesChannelsChartCard } from '../components/sales/sales-channels-chart-card';
import { SalesEvolutionChartCard } from '../components/sales/sales-evolution-chart-card';
import { SalesSummarySection } from '../components/sales/sales-summary-section';
import { useDashboardChartData } from '../hooks/use-dashboard-chart-data';
import { useDashboardPeriod } from '../hooks/use-dashboard-period';
import { useDashboardTableFilters } from '../hooks/use-dashboard-table-filters';
import { getSalesPeriodLabel } from '../utils/dashboard.utils';

export const DashboardPage = () => {
  const dashboardPeriod = useDashboardPeriod();
  const tableFilters = useDashboardTableFilters(dashboardPeriod.rankingPeriod);
  const stats = useDashboardStats(
    dashboardPeriod.period,
    dashboardPeriod.comparisonPeriod,
    dashboardPeriod.rankingPeriod,
    tableFilters.rankingFilters,
    tableFilters.coldProductsFilters
  );
  const chartData = useDashboardChartData({
    evolution: stats.sales.data?.evolutionChart.data ?? [],
    comparisonEvolution: stats.salesComparison.data?.evolutionChart.data ?? [],
    periodOption: dashboardPeriod.option
  });
  const salesPeriodLabel = getSalesPeriodLabel(stats.sales.data, dashboardPeriod.selectedPeriodLabel);

  return (
    <main className="space-y-6 p-4 md:p-6">
      <header className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Resumen de ventas e inventario</p>
        </div>
        <DashboardPeriodFilter
          option={dashboardPeriod.option}
          year={dashboardPeriod.year}
          month={dashboardPeriod.month}
          startDate={dashboardPeriod.startDate}
          endDate={dashboardPeriod.endDate}
          isRangeValid={dashboardPeriod.isRangeValid}
          onOptionChange={dashboardPeriod.setOption}
          onYearChange={dashboardPeriod.setYear}
          onMonthChange={dashboardPeriod.setMonth}
          onStartDateChange={dashboardPeriod.setStartDate}
          onEndDateChange={dashboardPeriod.setEndDate}
        />
      </header>

      <SalesSummarySection
        summary={stats.sales.data?.summary}
        period={salesPeriodLabel}
        isError={stats.sales.isError}
      />

      <section className="grid gap-4 xl:grid-cols-2">
        <SalesEvolutionChartCard
          data={chartData}
          period={salesPeriodLabel}
          currentSeriesLabel={`${dashboardPeriod.option === 'range' ? 'Rango seleccionado' : dashboardPeriod.option === 'historical' ? 'Histórico' : dashboardPeriod.year} · ingresos`}
          comparisonSeriesLabel={
            dashboardPeriod.comparisonPeriod
              ? dashboardPeriod.option === 'range'
                ? 'Período anterior · ingresos'
                : `${dashboardPeriod.year - 1} · ingresos`
              : undefined
          }
          isPending={stats.sales.isPending && dashboardPeriod.isRangeValid}
          isError={stats.sales.isError}
        />
        <SalesChannelsChartCard
          channels={stats.sales.data?.distributionChart.data ?? []}
          period={salesPeriodLabel}
          isPending={stats.sales.isPending && dashboardPeriod.isRangeValid}
          isError={stats.sales.isError}
        />
      </section>

      <InventorySummarySection inventory={stats.inventory.data?.inventory} isError={stats.inventory.isError} />

      <section className="grid gap-4 xl:grid-cols-2">
        <RankingProductsCard
          products={stats.ranking.data?.rankingProducts ?? []}
          period={dashboardPeriod.rankingPeriodLabel}
          isPending={stats.ranking.isPending}
          isError={stats.ranking.isError}
          orderBy={tableFilters.rankingOrderBy}
          pageSize={tableFilters.rankingFilters.limit}
          pagination={stats.ranking.data?._metadata.pagination}
          onOrderByChange={tableFilters.setRankingOrderBy}
          onPageChange={tableFilters.setRankingPage}
          onPageSizeChange={tableFilters.setRankingPageSize}
        />
        <ColdProductsCard
          coldProducts={stats.coldProducts.data?.coldProducts ?? []}
          isPending={stats.coldProducts.isPending}
          isError={stats.coldProducts.isError}
          orderBy={tableFilters.coldProductsOrderBy}
          pageSize={tableFilters.coldProductsFilters.limit}
          pagination={stats.coldProducts.data?.pagination}
          date={stats.coldProducts.data?.date}
          onOrderByChange={tableFilters.setColdProductsOrderBy}
          onPageChange={tableFilters.setColdProductsPage}
          onPageSizeChange={tableFilters.setColdProductsPageSize}
        />
      </section>
    </main>
  );
};
