import DailyControlHeader from '../../components/DailyControlHeader/DailyControlHeader'
import RoomsBoard from '../../components/RoomsBoard/RoomsBoard'
import EntriesGrid from '../../components/EntriesGrid/EntriesGrid'
import SheetBar from '../../components/SheetBar/SheetBar'
import ShiftSummary from '../../components/ShiftSummary/ShiftSummary'

/**
 * Tela principal: a ficha "Controle diário de entradas e saídas" digitalizada.
 * Escolha do dia, totais do rodapé em destaque
 * e as linhas da ficha.
 */
function DailyControl() {
  return (
    <>
      <DailyControlHeader />
      <SheetBar />
      <ShiftSummary />
      <RoomsBoard />
      <EntriesGrid />
      {/* Folga no fim da página para o botão flutuante não cobrir o último card. */}
      <div aria-hidden="true" className="h-16 sm:hidden" />
    </>
  )
}

export default DailyControl
