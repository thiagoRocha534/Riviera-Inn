import { useState } from 'react'
import { useAtomValue, useSetAtom } from 'jotai'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded'
import { ENTRY_QUERY_KEYS, entryCheckout } from '../../services/entries'
import { ApiError } from '../../utils/api'

import type { Entry, PaymentMethod } from '../../services/entries'
import { checkoutDialogAtom, closeCheckoutDialogAtom } from '../../store'
import { formatCents, maskCurrency, toCents } from '../../utils/masks'
import { stayPriceFor } from '../../utils/stayPrice'
import { nowTime, stayDuration } from '../../utils/time'
import { PAYMENT_GRID_SX, PAYMENT_OPTIONS } from '../../constants/payment'

type CheckoutFormProps = {
  entry: Entry
  onClose: () => void
}

/** Conteúdo da modal: montado de novo a cada abertura, já com a hora atual. */
function CheckoutForm({ entry, onClose }: CheckoutFormProps) {
  const [saida, setSaida] = useState(nowTime)
  const [pagamento, setPagamento] = useState<PaymentMethod | null>(entry.pagamento)
  /** Valor do quarto digitado à mão (centavos). null = calculado pelo tempo até a saída. */
  const [valorManual, setValorManual] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const valorPeloTempo = saida ? stayPriceFor(entry.data, entry.entrada, saida) : entry.valor
  const valor = valorManual !== null ? Number(valorManual || 0) : valorPeloTempo
  const total = valor + entry.consumo

  const queryClient = useQueryClient()

  const mutation = useMutation({
    // A API exige a forma de pagamento no checkout: sempre reenviada, mesmo se já gravada.
    mutationFn: () => entryCheckout(entry, { saida, pagamento: pagamento!, valor }),
    onSuccess: () => {
      for (const queryKey of ENTRY_QUERY_KEYS) void queryClient.invalidateQueries({ queryKey })
      toast.success(`Saída do quarto ${entry.apartamento} registrada. O quarto foi liberado.`)
      onClose()
    },
    onError: (error) =>
      toast.error(
        error instanceof ApiError && error.status < 500
          ? error.message
          : 'Erro inesperado ao registrar a saída, tente novamente.',
      ),
  })

  const pending = mutation.isPending
  const paymentError = submitted && !pagamento

  function handleConfirm() {
    setSubmitted(true)
    if (!saida || !pagamento) return
    mutation.mutate()
  }

  return (
    <>
      <DialogContent className="flex flex-col items-center px-4! pt-6! text-center sm:px-6! sm:pt-8!">
        <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-light-blue sm:mb-4 sm:size-16">
          <LogoutRoundedIcon className="text-riviera-blue" sx={{ fontSize: { xs: 26, sm: 32 } }} />
        </div>

        <DialogTitle id="checkout-title" className="p-0! text-content" sx={{ fontWeight: 600 }}>
          Registrar saída · Quarto {entry.apartamento}
        </DialogTitle>

        <p className="mt-1 text-sm text-content-muted">
          {entry.hospede} · entrada às {entry.entrada}
        </p>

        <div className="mt-4 flex w-full items-center justify-between gap-3 rounded-xl bg-canvas px-4 py-3 sm:mt-5">
          <span className="text-left text-sm text-content-muted">
            {saida ? `Permanência de ${stayDuration(entry.entrada, saida)}` : 'Total'}
          </span>
          <span className="text-lg font-semibold tabular-nums">{formatCents(total)}</span>
        </div>
        {entry.consumo > 0 && (
          <p className="mt-1.5 w-full text-right text-xs text-content-muted tabular-nums">
            Quarto {formatCents(valor)} + consumo {formatCents(entry.consumo)}
          </p>
        )}

        <div className="mt-4 flex w-full flex-col gap-4 text-left sm:mt-5">
          <TextField
            label="Hora de saída"
            type="time"
            value={saida}
            onChange={(event) => setSaida(event.target.value)}
            error={submitted && !saida}
            helperText={submitted && !saida ? 'Informe a hora de saída.' : undefined}
            disabled={pending}
            fullWidth
            slotProps={{ inputLabel: { shrink: true } }}
          />

          <TextField
            label="Valor do quarto"
            value={maskCurrency(String(valor))}
            onChange={(event) => setValorManual(toCents(event.target.value) || '0')}
            helperText={valorManual === null ? 'Calculado pelo tempo de permanência.' : undefined}
            disabled={pending}
            fullWidth
            slotProps={{ htmlInput: { inputMode: 'numeric' } }}
          />

          <div className="flex flex-col gap-1.5">
            <ToggleButtonGroup
              value={pagamento}
              exclusive
              onChange={(_event, value: PaymentMethod | null) => setPagamento(value)}
              aria-label="Forma de pagamento"
              disabled={pending}
              sx={PAYMENT_GRID_SX}
            >
              {PAYMENT_OPTIONS.map(([value, option]) => (
                <ToggleButton key={value} value={value}>
                  <span
                    aria-hidden="true"
                    className={`size-2 shrink-0 rounded-full ${option.dotClassName}`}
                  />
                  {option.label}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
            {paymentError && (
              <span role="alert" className="px-3.5 text-xs text-danger">
                Escolha a forma de pagamento.
              </span>
            )}
          </div>
        </div>
      </DialogContent>

      {/* Botões lado a lado também no celular: altos o bastante para o dedo, sem empilhar. */}
      <DialogActions className="grid! grid-cols-[auto_1fr] gap-3 px-4! pb-4! sm:px-6! sm:pb-6!">
        <Button
          variant="outlined"
          onClick={onClose}
          disabled={pending}
          fullWidth
          sx={{ m: '0 !important' }}
        >
          Cancelar
        </Button>

        <Button
          variant="contained"
          onClick={handleConfirm}
          disabled={pending}
          fullWidth
          startIcon={pending ? <CircularProgress size={18} color="inherit" /> : undefined}
          sx={{ m: '0 !important' }}
        >
          {pending ? 'Registrando...' : 'Registrar saída'}
        </Button>
      </DialogActions>
    </>
  )
}

/**
 * Fecha uma permanência: hora de saída (agora, por padrão) e forma de
 * pagamento. Não recebe props: lê o `checkoutDialogAtom`.
 */
function CheckoutDialog() {
  const { open, entry } = useAtomValue(checkoutDialogAtom)
  const close = useSetAtom(closeCheckoutDialogAtom)

  return (
    <Dialog open={open} onClose={close} maxWidth="xs" fullWidth aria-labelledby="checkout-title">
      {entry && <CheckoutForm key={entry.id} entry={entry} onClose={close} />}
    </Dialog>
  )
}

export default CheckoutDialog
