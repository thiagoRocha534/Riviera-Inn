import { useAtomValue, useSetAtom } from 'jotai'
import { useQuery } from '@tanstack/react-query'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import { entryGet } from '../../services/entries'
import { closeEntryModalAtom, entryModalAtom } from '../../store'
import EntryForm from './EntryForm'

/** Largura do painel no desktop. No mobile ele ocupa a tela inteira. */
const DRAWER_WIDTH = 600

/** Carrega a entrada a editar e só então monta o formulário. */
function EditEntryForm({ entryId, onClose }: { entryId: number; onClose: () => void }) {
  const query = useQuery({
    queryKey: ['entries', 'detail', entryId],
    queryFn: () => entryGet(entryId),
    gcTime: 0,
  })

  if (query.isPending) {
    return (
      <div
        className="flex flex-1 items-center justify-center"
        role="status"
        aria-label="Carregando entrada"
      >
        <CircularProgress />
      </div>
    )
  }

  if (query.isError) {
    return (
      <div className="p-5 sm:p-6">
        <Alert
          severity="error"
          role="alert"
          action={
            <Button color="inherit" size="small" onClick={() => void query.refetch()}>
              Tentar novamente
            </Button>
          }
        >
          Não foi possível carregar a entrada.
        </Alert>
      </div>
    )
  }

  return <EntryForm entry={query.data} onClose={onClose} />
}

/**
 * Painel lateral de entrada: registro ou edição, conforme o `entryId`.
 * Abre pela direita sobre a ficha, que continua à vista ao fundo.
 */
function ModalEntry() {
  const { open, entryId, apartamento } = useAtomValue(entryModalAtom)
  const close = useSetAtom(closeEntryModalAtom)

  const isEdit = entryId !== null

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={close}
      slotProps={{
        paper: {
          role: 'dialog',
          'aria-modal': true,
          'aria-labelledby': 'modal-entry-title',
          sx: {
            width: { xs: '100%', sm: DRAWER_WIDTH },
            boxShadow: '-12px 0 40px rgba(10, 42, 64, 0.18)',
          },
        },
      }}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-4 border-b border-line px-4 pt-4 pb-3 sm:items-start sm:px-6 sm:pt-6 sm:pb-5">
          <div className="flex flex-col gap-1">
            <h2 id="modal-entry-title" className="text-lg font-semibold tracking-tight sm:text-xl">
              {isEdit ? 'Editar entrada' : 'Nova entrada'}
            </h2>
            {!isEdit && (
              <p className="hidden text-sm text-content-muted sm:block">
                Anote o apartamento, a hora e, se já pagou, a forma de pagamento.
              </p>
            )}
          </div>
          <IconButton onClick={close} aria-label="Fechar" sx={{ color: 'text.secondary', mr: -1 }}>
            <CloseRoundedIcon />
          </IconButton>
        </div>

        {/* O Drawer desmonta o conteúdo ao fechar, então cada abertura recomeça o formulário. */}
        {isEdit ? (
          <EditEntryForm key={entryId} entryId={entryId} onClose={close} />
        ) : (
          <EntryForm key={apartamento ?? 'new'} apartamento={apartamento} onClose={close} />
        )}
      </div>
    </Drawer>
  )
}

export default ModalEntry
