import { useState } from 'react'
import type { FormEvent } from 'react'
import { useAtomValue } from 'jotai'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import BedOutlinedIcon from '@mui/icons-material/BedOutlined'
import LocalBarOutlinedIcon from '@mui/icons-material/LocalBarOutlined'
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined'
import { ENTRY_QUERY_KEYS, entryCreate, entryUpdate } from '../../services/entries'
import type { Entry, EntryInput, PaymentMethod, Shift } from '../../services/entries'
import { roomList } from '../../services/rooms'
import { sheetDateAtom } from '../../store'
import { ApiError } from '../../utils/api'
import { formatCents, maskCurrency, toCents } from '../../utils/masks'
import { stayPriceFor } from '../../utils/stayPrice'
import { nowTime, stayDuration } from '../../utils/time'
import Section from '../FormSection/FormSection'
import { PAYMENT_GRID_SX, PAYMENT_OPTIONS } from '../../constants/payment'
import { SHIFT_OPTIONS } from '../../constants/shift'
import ConsumptionField from './ConsumptionField'
import {
  NAME_MAX_LENGTH,
  errorsFromApi,
  formTotal,
  initialValues,
  toPayload,
  validate,
  valuesFromEntry,
} from './entryFormValues'
import type { EntryFormErrors, EntryFormValues } from './entryFormValues'

type EntryFormProps = {
  /** Entrada a editar. Sem ela, o formulário registra uma nova. */
  entry?: Entry
  /** Quarto já escolhido (id), ao abrir pelo mapa de quartos. */
  quartoId?: number | null
  onClose: () => void
}

/**
 * Formulário de entrada: registra ou, recebendo `entry`, edita uma hospedagem.
 * Os blocos seguem a ficha: permanência, pagamento e consumo.
 */
function EntryForm({ entry, quartoId = null, onClose }: EntryFormProps) {
  const isEdit = entry !== undefined
  // Nova entrada começa no dia aberto na tela; na edição, no dia da própria entrada.
  const currentDate = useAtomValue(sheetDateAtom)

  // Nova entrada sempre começa com o responsável em branco.
  const [values, setValues] = useState<EntryFormValues>(() =>
    entry ? valuesFromEntry(entry) : initialValues(currentDate, nowTime(), quartoId, ''),
  )
  // Nova entrada: valor do quarto calculado pelo tempo até alguém digitar outro.
  // Na edição o valor gravado é mantido.
  const [autoValor, setAutoValor] = useState(!entry)
  const [submitted, setSubmitted] = useState(false)
  const [apiErrors, setApiErrors] = useState<EntryFormErrors>({})
  const errors = { ...(submitted ? validate(values) : {}), ...apiErrors }

  const rooms = useQuery({ queryKey: ['rooms'], queryFn: roomList, staleTime: 0 })

  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: (payload: EntryInput) =>
      entry ? entryUpdate(entry.id, payload) : entryCreate(payload),
    onSuccess: () => {
      for (const queryKey of ENTRY_QUERY_KEYS) void queryClient.invalidateQueries({ queryKey })
      toast.success(isEdit ? 'Entrada atualizada com sucesso.' : 'Entrada registrada com sucesso.')
      onClose()
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        if (error.status === 409) {
          // Quarto ocupado: a lista de quartos na tela está desatualizada.
          void queryClient.invalidateQueries({ queryKey: ['rooms'] })
          toast.error(error.message)
          return
        }
        if (error.status === 400 && error.fieldErrors.length > 0) {
          setApiErrors(errorsFromApi(error.fieldErrors))
          toast.error('Confira os campos destacados.')
          return
        }
        if (error.status === 404 || error.isNetworkError) {
          toast.error(error.message)
          return
        }
      }
      toast.error(
        isEdit
          ? 'Erro inesperado ao atualizar a entrada, tente novamente.'
          : 'Erro inesperado ao registrar a entrada, tente novamente.',
      )
    },
  })

  /** Valor do quarto pelo tempo: até a saída ou, sem saída, até agora. */
  function priceByTime(current: EntryFormValues) {
    return String(stayPriceFor(current.data, current.entrada, current.saida || null))
  }

  function setField<K extends keyof EntryFormValues>(field: K, value: EntryFormValues[K]) {
    setValues((current) => {
      const next = { ...current, [field]: value }
      if (autoValor && (field === 'data' || field === 'entrada' || field === 'saida'))
        next.valor = priceByTime(next)
      return next
    })
    setApiErrors((current) => {
      if (!(field in current)) return current
      const next = { ...current }
      delete next[field as keyof EntryFormErrors]
      return next
    })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (Object.keys(validate(values)).length > 0) return
    // Quarto ainda aberto: o tempo andou desde o último cálculo.
    const final = autoValor ? { ...values, valor: priceByTime(values) } : values
    if (final !== values) setValues(final)
    mutation.mutate(toPayload(final))
  }

  const disabled = mutation.isPending
  const stillInRoom = !values.saida

  /**
   * Quarto ocupado não aceita outro hóspede em andamento (a API devolve 409).
   * O quarto da própria entrada em edição continua liberado para ela.
   */
  function isRoomBlocked(room: { id: number; ocupado: boolean }) {
    if (!room.ocupado || !stillInRoom) return false
    return !(entry && entry.emAndamento && entry.quartoId === room.id)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 overflow-x-hidden overflow-y-auto px-3 py-4 sm:px-6 sm:py-6">
        <div className="flex flex-col gap-3 sm:gap-5">
          <Section
            title="Permanência"
            description="Data, quarto, horários, turno, hóspede e responsável."
            icon={<BedOutlinedIcon fontSize="small" />}
          >
            <TextField
              label="Data"
              type="date"
              value={values.data}
              onChange={(event) => setField('data', event.target.value)}
              error={!!errors.data}
              helperText={errors.data}
              required
              disabled={disabled}
              slotProps={{ inputLabel: { shrink: true } }}
              className="col-span-2 sm:col-span-6"
            />

            <TextField
              select
              label="Quarto"
              value={rooms.data ? values.quartoId : ''}
              onChange={(event) => setField('quartoId', event.target.value)}
              error={!!errors.quartoId || rooms.isError}
              helperText={
                errors.quartoId ??
                (rooms.isError ? 'Não foi possível carregar os quartos.' : undefined)
              }
              required
              disabled={disabled || rooms.isPending}
              className="col-span-2"
            >
              {(rooms.data ?? []).map((room) => {
                const blocked = isRoomBlocked(room)
                return (
                  <MenuItem key={room.id} value={String(room.id)} disabled={blocked}>
                    Quarto {room.numero}
                    {blocked && (
                      <span className="ml-2 truncate text-xs text-content-muted">
                        · ocupado{room.hospedeAtual ? ` por ${room.hospedeAtual}` : ''}
                      </span>
                    )}
                  </MenuItem>
                )
              })}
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
              className="col-span-2 sm:col-span-6"
              sx={{ height: 48 }}
            >
              {SHIFT_OPTIONS.map(([value, option]) => (
                <ToggleButton key={value} value={value}>
                  {option.label}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>

            <TextField
              label="Hóspede"
              value={values.hospede}
              onChange={(event) => setField('hospede', event.target.value)}
              error={!!errors.hospede}
              helperText={errors.hospede}
              placeholder="Nome do hóspede"
              required
              disabled={disabled}
              slotProps={{ htmlInput: { maxLength: NAME_MAX_LENGTH } }}
              className="col-span-2 sm:col-span-6"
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
              slotProps={{ htmlInput: { maxLength: NAME_MAX_LENGTH } }}
              className="col-span-2 sm:col-span-6"
            />
          </Section>

          <Section
            title="Valor e pagamento"
            description="Valor do quarto (calculado pelo tempo) e a forma de pagamento, se já pago."
            icon={<PaymentsOutlinedIcon fontSize="small" />}
          >
            <TextField
              label="Valor do quarto"
              value={maskCurrency(values.valor)}
              onChange={(event) => {
                setAutoValor(false)
                setField('valor', toCents(event.target.value) || '0')
              }}
              error={!!errors.valor}
              helperText={
                errors.valor ??
                (autoValor
                  ? values.entrada
                    ? `Pelo tempo · ${stayDuration(values.entrada, values.saida || nowTime())}`
                    : 'Calculado pelo tempo'
                  : undefined)
              }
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
              {errors.pagamento ? (
                <span role="alert" className="px-3.5 text-xs text-danger">
                  {errors.pagamento}
                </span>
              ) : (
                !values.pagamento && (
                  <span className="px-3.5 text-xs text-content-muted">
                    Sem forma de pagamento = pagamento pendente. Ela é obrigatória na saída.
                  </span>
                )
              )}
            </div>
          </Section>

          <Section
            title="Consumo"
            description="O que foi consumido no quarto entra no total."
            icon={<LocalBarOutlinedIcon fontSize="small" />}
          >
            <ConsumptionField
              items={values.itensConsumo}
              onChange={(itens) => setField('itensConsumo', itens)}
              error={errors.itensConsumo}
              disabled={disabled}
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
