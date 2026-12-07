import { useAtomValue, useSetAtom } from 'jotai'
import Button from '@mui/material/Button'
import SearchOffRoundedIcon from '@mui/icons-material/SearchOffRounded'
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined'
import { clearEntriesSearchAtom, entriesSearchAtom, openNewEntryModalAtom } from '../../store'

/**
 * Ficha vazia. Com busca aplicada, sugere limpar; sem busca, o dia ainda
 * não teve entradas, então convida a registrar a primeira.
 */
function EntriesEmptyState() {
  const search = useAtomValue(entriesSearchAtom)
  const clearSearch = useSetAtom(clearEntriesSearchAtom)
  const openNewEntry = useSetAtom(openNewEntryModalAtom)

  const Icon = search ? SearchOffRoundedIcon : EventNoteOutlinedIcon

  return (
    <div className="flex h-full flex-col items-center justify-center gap-2.5 px-5 py-14 text-center">
      <div className="mb-1 flex size-13 items-center justify-center rounded-[14px] bg-light-blue text-riviera-blue">
        <Icon aria-hidden="true" />
      </div>
      <span className="text-[15px] font-semibold">
        {search ? 'Nenhuma entrada encontrada' : 'Nenhuma entrada neste dia'}
      </span>
      <span className="text-sm text-content-muted">
        {search
          ? 'Tente outro termo ou limpe a busca para ver a ficha toda.'
          : 'Registre a primeira entrada para ela aparecer na ficha.'}
      </span>
      <Button
        variant="outlined"
        onClick={search ? clearSearch : () => openNewEntry()}
        sx={{ mt: 1 }}
      >
        {search ? 'Limpar busca' : 'Nova entrada'}
      </Button>
    </div>
  )
}

export default EntriesEmptyState
