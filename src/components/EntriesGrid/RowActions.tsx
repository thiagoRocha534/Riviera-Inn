import type { MouseEvent } from 'react'
import { useSetAtom } from 'jotai'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlineRounded'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded'
import type { Entry } from '../../services/entries'
import {
  openCheckoutDialogAtom,
  openDeleteEntryDialogAtom,
  openEditEntryModalAtom,
} from '../../store'

type RowActionsProps = {
  entry: Entry
  /** Esconde o lápis (no card do mobile a linha inteira já edita). */
  hideEdit?: boolean
}

/**
 * Ações da linha: registrar saída (só com o hóspede no quarto), editar e
 * excluir. Cada uma só abre a modal; quem grava é a modal.
 */
function RowActions({ entry, hideEdit }: RowActionsProps) {
  const openCheckout = useSetAtom(openCheckoutDialogAtom)
  const openEdit = useSetAtom(openEditEntryModalAtom)
  const openDelete = useSetAtom(openDeleteEntryDialogAtom)

  /** Não deixa o clique chegar na linha, que abriria a edição. */
  function handle(action: () => void) {
    return (event: MouseEvent) => {
      event.stopPropagation()
      action()
    }
  }

  return (
    <>
      {entry.saida === null && (
        <Tooltip title="Registrar saída">
          <IconButton
            size="small"
            onClick={handle(() => openCheckout(entry))}
            aria-label={`Registrar saída do apartamento ${entry.apartamento}`}
            sx={{ color: 'primary.main', '&:hover': { bgcolor: 'primary.light' } }}
          >
            <LogoutRoundedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      {!hideEdit && (
        <Tooltip title="Editar">
          <IconButton
            size="small"
            onClick={handle(() => openEdit(entry.id))}
            aria-label="Editar entrada"
            sx={{
              color: 'text.secondary',
              '&:hover': { color: 'primary.main', bgcolor: 'primary.light' },
            }}
          >
            <EditOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      <Tooltip title="Excluir">
        <IconButton
          size="small"
          onClick={handle(() => openDelete(entry))}
          aria-label="Excluir entrada"
          sx={{
            color: 'text.secondary',
            '&:hover': { color: 'error.main', bgcolor: 'error.light' },
          }}
        >
          <DeleteOutlineIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    </>
  )
}

export default RowActions
