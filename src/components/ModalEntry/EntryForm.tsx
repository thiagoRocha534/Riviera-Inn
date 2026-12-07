import { useState } from 'react'
import type { FormEvent } from 'react'
import { useAtom, useAtomValue } from 'jotai'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import BedOutlinedIcon from '@mui/icons-material/BedOutlined'
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined'
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined'
import LocalBarOutlinedIcon from '@mui/icons-material/LocalBarOutlined'
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined'
import { APARTMENTS } from '../../constants/hotel'
import { entryCreate, entryUpdate } from '../../services/entries'
import type { Entry, PaymentMethod, Shift } from '../../services/entries'
import { lastResponsibleAtom, sheetKeyAtom } from '../../store'
import { ApiError } from '../../utils/api'
import { formatDate } from '../../utils/formatDate'
import { formatCents, maskCurrency, toCents } from '../../utils/masks'
import { nowTime } from '../../utils/time'
import Section from '../FormSection/FormSection'
import { PAYMENT_GRID_SX, PAYMENT_OPTIONS } from '../../constants/payment'
import ConsumptionField from './ConsumptionField'
import { formTotal, initialValues, toPayload, validate, valuesFromEntry } from './entryFormValues'
import type { EntryFormValues } from './entryFormValues'

type EntryFormProps = {
  /** Entrada a editar. Sem ela, o formulário registra uma nova. */
  entry?: Entry
  /** Apartamento já escolhido. */
  apartamento?: string | null
  onClose: () => void
}

/**
 * Formulário de entrada: registra ou, recebendo `entry`, edita uma linha da
 * ficha. Os blocos seguem a ficha: permanência, pagamento e consumo.
 */
function EntryForm({ entry, apartamento = null, onClose }: EntryFormProps) {
  const isEdit = entry !== undefined
  const currentSheet = useAtomValue(sheetKeyAtom)
  // Na edição a entrada continua na ficha dela, mesmo com outra ficha aberta na tela.
  const sheet = entry ? { data: entry.data } : currentSheet

  const [lastResponsible, setLastResponsible] = useAtom(lastResponsibleAtom)
  const [values, setValues] = useState<EntryFormValues>(() =>
    entry ? valuesFromEntry(entry) : initialValues(nowTime(), apartamento, lastResponsible),
  )
  const [submitted, setSubmitted] = useState(false)
  const errors = submitted ? validate(values) : {}

  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: () =>
      entry
        ? entryUpdate(entry.id, toPayload(values, sheet))
        : entryCreate(toPayload(values, sheet)),
    onSuccess: () => {
      // A próxima entrada já vem com este nome.
      setLastResponsible(values.responsavel.trim())
      void queryClient.invalidateQueries({ queryKey: ['entries'] })
      void queryClient.invalidateQueries({ queryKey: ['period-report'] })
      toast.success(isEdit ? 'Entrada atualizada com sucesso.' : 'Entrada registrada com sucesso.')
      onClose()
    },
    onError: (error) => {
      if (error instanceof ApiError && error.status === 409) {
        toast.error(error.message)
        return
      }
      toast.error(
        isEdit
          ? 'Erro inesperado ao atualizar a entrada, tente novamente.'
          : 'Erro inesperado ao registrar a entrada, tente novamente.',
      )
    },
  })

  function setField<K extends keyof EntryFormValues>(field: K, value: EntryFormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (Object.keys(validate(values)).length > 0) return
    mutation.mutate()
  }

  const disabled = mutation.isPending

  return (
    <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 overflow-x-hidden overflow-y-auto px-3 py-4 sm:px-6 sm:py-6">
        <div className="flex flex-col gap-3 sm:gap-5">
          <p className="rounded-lg bg-light-blue px-3 py-2 text-[13px] text-riviera-blue">
            Ficha de <strong>{formatDate(sheet.data)}</strong>.
          </p>

          <Section
            title="Permanência"
            description="Apartamento, horários, turno, hóspede e responsável."
            icon={<BedOutlinedIcon fontSize="small" />}
          >
            <TextField
              select
              label="Apartamento"
              value={values.apartamento}
              onChange={(event) => setField('apartamento', event.target.value)}
              error={!!errors.apartamento}
              helperText={errors.apartamento}
              required
              disabled={disabled}
              className="col-span-2"
            >
              {APARTMENTS.map((apto) => (
                <MenuItem key={apto} value={apto}>
                  Apto {apto}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Entrada"
              type="time"
              value={values.entrada}
              onChange={(event) => setField('entrada', event.target.value)}
              error={!!errors.entrada}
              helperText={errors.entrada}
              required
              disabled={disabled}
              slotProps={{ inputLabel: { shrink: true } }}
              className="col-span-1 sm:col-span-2"
            />

            <TextField
              label="Saída"
              type="time"
              value={values.saida}
              onChange={(event) => setField('saida', event.target.value)}
              error={!!errors.saida}
              helperText={errors.saida ?? 'Vazio = no quarto'}
              disabled={disabled}
              slotProps={{ inputLabel: { shrink: true } }}
              className="col-span-1 sm:col-span-2"
            />

            <ToggleButtonGroup
              value={values.turno}
              exclusive
              onChange={(_event, value: Shift | null) => value && setField('turno', value)}
              aria-label="Turno"
              disabled={disabled}
              fullWidth
              className="col-span-2"
              sx={{ height: 56 }}
            >
              <ToggleButton value="dia" sx={{ gap: 1 }}>
                <LightModeOutlinedIcon sx={{ fontSize: 18 }} />
                Dia
              </ToggleButton>
              <ToggleButton value="noite" sx={{ gap: 1 }}>
                <DarkModeOutlinedIcon sx={{ fontSize: 18 }} />
                Noite
              </ToggleButton>
            </ToggleButtonGroup>

            <TextField
              label="Hóspede"
              value={values.hospede}
              onChange={(event) => setField('hospede', event.target.value)}
              placeholder="Nome (opcional)"
              disabled={disabled}
              className="col-span-2 sm:col-span-4"
            />

            <TextField
              label="Responsável"
              value={values.responsavel}
              onChange={(event) => setField('responsavel', event.target.value)}
              error={!!errors.responsavel}
              helperText={errors.responsavel}
              placeholder="Quem está registrando"
              required
              disabled={disabled}
              className="col-span-2 sm:col-span-6"
            />
          </Section>

          <Section
            title="Valor e pagamento"
            description="Valor da permanência e a forma de pagamento."
            icon={<PaymentsOutlinedIcon fontSize="small" />}
          >
            <TextField
              label="Valor da permanência"
              value={maskCurrency(values.valor)}
              onChange={(event) => setField('valor', toCents(event.target.value))}
              error={!!errors.valor}
              helperText={errors.valor}
              placeholder="R$ 0,00"
              required
              disabled={disabled}
              slotProps={{ htmlInput: { inputMode: 'numeric' } }}
              className="col-span-2"
            />

            <div className="col-span-2 flex flex-col gap-1.5 sm:col-span-6">
              <ToggleButtonGroup
                value={values.pagamento || null}
                exclusive
                onChange={(_event, value: PaymentMethod | null) =>
                  setField('pagamento', value ?? '')
                }
                aria-label="Forma de pagamento"
                disabled={disabled}
                sx={PAYMENT_GRID_SX}
              >
                {PAYMENT_OPTIONS.map(([value, option]) => (
                  <ToggleButton key={value} value={value} sx={{ gap: 1, px: 1 }}>
                    <span
                      aria-hidden="true"
                      className={`size-2 shrink-0 rounded-full ${option.dotClassName}`}
                    />
                    {option.label}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
              <span className="px-3.5 text-xs text-content-muted">
                Nenhuma marcada = ainda não pagou.
              </span>
            </div>
          </Section>

          <Section
            title="Consumo e observação"
            description="O que foi consumido no quarto entra no total."
            icon={<LocalBarOutlinedIcon fontSize="small" />}
          >
            <ConsumptionField
              items={values.consumo}
              onChange={(consumo) => setField('consumo', consumo)}
              error={errors.consumo}
              disabled={disabled}
            />

            <TextField
              label="Observação"
              value={values.observacao}
              onChange={(event) => setField('observacao', event.target.value)}
              placeholder="Algo a mais para o próximo turno saber"
              multiline
              minRows={2}
              disabled={disabled}
              className="col-span-2 sm:col-span-6"
            />
          </Section>
        </div>
      </div>

      {/* Celular: total numa linha e os dois botões lado a lado, para o rodapé
          não roubar a tela do formulário. */}
      <div className="flex flex-col gap-3 border-t border-line bg-surface-subtle px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
        <div className="flex items-baseline justify-between gap-2 sm:justify-start">
          <span className="text-sm text-content-muted">Total</span>
          <span className="text-xl font-semibold tracking-tight tabular-nums">
            {formatCents(formTotal(values))}
          </span>
        </div>

        <div className="grid grid-cols-[auto_1fr] gap-3 sm:flex">
          <Button variant="outlined" size="large" onClick={onClose} disabled={disabled}>
            Cancelar
          </Button>

          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={disabled}
            startIcon={disabled ? <CircularProgress size={18} color="inherit" /> : undefined}
          >
            {disabled ? 'Salvando...' : isEdit ? 'Salvar alterações' : 'Registrar entrada'}
          </Button>
        </div>
      </div>
    </form>
  )
}

export default EntryForm
