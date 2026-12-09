import { useAtomValue, useSetAtom } from 'jotai'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded'
import { ENTRY_QUERY_KEYS, entryDelete } from '../../services/entries'
import { closeDeleteEntryDialogAtom, deleteEntryDialogAtom } from '../../store'
import { ApiError } from '../../utils/api'

/**
 * Confirmação de exclusão de uma linha da ficha.
 *
 * Não recebe props: lê o `deleteEntryDialogAtom`, que o botão de lixeira do grid abre.
 */
function DeleteEntryDialog() {
  const { open, entry } = useAtomValue(deleteEntryDialogAtom)
  const close = useSetAtom(closeDeleteEntryDialogAtom)

  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: entryDelete,
    onSuccess: () => {
      for (const queryKey of ENTRY_QUERY_KEYS) void queryClient.invalidateQueries({ queryKey })
      toast.success('Entrada excluída. O quarto foi liberado.')
      close()
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiError && error.status === 404
          ? error.message
          : 'Erro inesperado ao excluir a entrada, tente novamente.',
      )
    },
  })

  const pending = mutation.isPending

  function handleClose() {
    if (!pending) close()
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      slotProps={{ transition: { onExited: () => mutation.reset() } }}
      maxWidth="xs"
      fullWidth
      aria-labelledby="delete-entry-title"
      aria-describedby="delete-entry-description"
    >
      <DialogContent className="flex flex-col items-center px-4! pt-6! text-center sm:px-6! sm:pt-8!">
        <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-danger-light">
          <WarningAmberRoundedIcon className="text-danger" sx={{ fontSize: 36 }} />
        </div>

        <DialogTitle id="delete-entry-title" className="p-0! text-content" sx={{ fontWeight: 600 }}>
          Excluir entrada?
        </DialogTitle>

        <DialogContentText id="delete-entry-description" sx={{ mt: 1 }}>
          {entry && (
            <>
              A entrada do <strong>quarto {entry.apartamento}</strong> às{' '}
              <strong>{entry.entrada}</strong>
              {entry.hospede ? ` (${entry.hospede})` : ''} será removida da ficha e o quarto
              liberado.{' '}
            </>
          )}
          Tem certeza? Essa ação não pode ser desfeita.
        </DialogContentText>
      </DialogContent>

      <DialogActions className="grid! grid-cols-2 gap-3 px-4! pb-4! sm:px-6! sm:pb-6!">
        <Button
          variant="outlined"
          onClick={handleClose}
          disabled={pending}
          fullWidth
          sx={{ m: '0 !important' }}
        >
          Cancelar
        </Button>

        <Button
          variant="contained"
          color="error"
          onClick={() => entry && mutation.mutate(entry.id)}
          disabled={pending || !entry}
          fullWidth
          startIcon={pending ? <CircularProgress size={18} color="inherit" /> : undefined}
          sx={{ m: '0 !important' }}
        >
          {pending ? 'Excluindo...' : 'Excluir'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default DeleteEntryDialog
