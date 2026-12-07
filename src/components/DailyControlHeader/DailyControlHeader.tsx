import { useSetAtom } from 'jotai'
import Button from '@mui/material/Button'
import Fab from '@mui/material/Fab'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import { openNewEntryModalAtom } from '../../store'

/**
 * Cabeçalho da tela de controle diário: título, descrição e a ação principal.
 * No celular a ação vira um botão flutuante no canto, sempre ao alcance do
 * polegar mesmo com a lista rolada.
 */
function DailyControlHeader() {
  const openNewEntry = useSetAtom(openNewEntryModalAtom)

  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-[28px]">Controle diário</h1>
        <p className="text-sm text-content-muted">
          Entradas e saídas do dia.
          <span className="hidden sm:inline"> Clique em uma linha para editar.</span>
        </p>
      </div>

      <Button
        variant="contained"
        size="large"
        onClick={() => openNewEntry()}
        startIcon={<AddRoundedIcon />}
        sx={{ flexShrink: 0, display: { xs: 'none', sm: 'inline-flex' } }}
      >
        Nova entrada
      </Button>

      <Fab
        color="primary"
        variant="extended"
        onClick={() => openNewEntry()}
        sx={{
          display: { xs: 'inline-flex', sm: 'none' },
          position: 'fixed',
          right: 16,
          bottom: 'calc(16px + env(safe-area-inset-bottom))',
          zIndex: 20,
          textTransform: 'none',
          fontWeight: 600,
          gap: 1,
          boxShadow: '0 10px 24px rgba(10, 42, 64, 0.28)',
        }}
      >
        <AddRoundedIcon />
        Nova entrada
      </Fab>
    </header>
  )
}

export default DailyControlHeader
