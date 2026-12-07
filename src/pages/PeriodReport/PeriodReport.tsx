import PeriodReportFilters from '../../components/PeriodReportFilters/PeriodReportFilters'
import PeriodReportGrid from '../../components/PeriodReportGrid/PeriodReportGrid'

/** Tela de fechamento: todos os hóspedes de um período, com os totais por forma de pagamento. */
function PeriodReport() {
  return (
    <>
      <header className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-[28px]">
          Fechamento por período
        </h1>
        <p className="text-sm text-content-muted">
          Todos os hóspedes do período e turno escolhidos, com os totais por forma de pagamento.
        </p>
      </header>

      <PeriodReportFilters />
      <PeriodReportGrid />
    </>
  )
}

export default PeriodReport
