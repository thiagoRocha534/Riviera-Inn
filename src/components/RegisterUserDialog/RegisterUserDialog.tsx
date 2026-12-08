import { useState } from 'react'
import type { FormEvent } from 'react'
import { useAtomValue, useSetAtom } from 'jotai'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import TextField from '@mui/material/TextField'
import PersonAddAltRoundedIcon from '@mui/icons-material/PersonAddAltRounded'
import { registerUser } from '../../services/auth'
import { closeRegisterUserDialogAtom, registerUserDialogAtom } from '../../store'
import { ApiError } from '../../utils/api'

type Values = { nome: string; email: string; senha: string }
type Errors = Partial<Record<keyof Values, string>>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(values: Values): Errors {
  const errors: Errors = {}
  if (!values.nome.trim()) errors.nome = 'Informe o nome.'
  if (!values.email.trim()) errors.email = 'Informe o e-mail.'
  else if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = 'E-mail inválido.'
  if (!values.senha) errors.senha = 'Informe a senha.'
  return errors
}

/** Conteúdo da modal: montado de novo a cada abertura, com os campos vazios. */
function RegisterUserForm({ onClose }: { onClose: () => void }) {
  const [values, setValues] = useState<Values>({ nome: '', email: '', senha: '' })
  const [submitted, setSubmitted] = useState(false)
  const [apiErrors, setApiErrors] = useState<Errors>({})
  const errors = { ...(submitted ? validate(values) : {}), ...apiErrors }

  const mutation = useMutation({
    mutationFn: () =>
      registerUser({ nome: values.nome.trim(), email: values.email.trim(), senha: values.senha }),
    onSuccess: (user) => {
      toast.success(`Usuário ${user.email} cadastrado.`)
      onClose()
    },
    onError: (error) => {
      if (error instanceof ApiError && error.status === 409) {
        setApiErrors({ email: error.message || 'E-mail já cadastrado.' })
        return
      }
      if (error instanceof ApiError && error.status === 400 && error.fieldErrors.length > 0) {
        const next: Errors = {}
        for (const { campo, mensagem } of error.fieldErrors) {
          if (campo === 'nome' || campo === 'email' || campo === 'senha') next[campo] = mensagem
        }
        setApiErrors(next)
      }
    },
  })

  function setField(field: keyof Values, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setApiErrors((current) => ({ ...current, [field]: undefined }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (Object.keys(validate(values)).length > 0) return
    mutation.mutate()
  }

  const pending = mutation.isPending
  const genericError =
    mutation.error &&
    !(mutation.error instanceof ApiError && [400, 409].includes(mutation.error.status))
      ? mutation.error instanceof ApiError && mutation.error.status < 500
        ? mutation.error.message
        : 'Erro inesperado ao cadastrar o usuário, tente novamente.'
      : null

  return (
    <form onSubmit={handleSubmit} noValidate>
      <DialogContent className="flex flex-col items-center px-4! pt-6! sm:px-6! sm:pt-8!">
        <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-light-blue sm:mb-4 sm:size-16">
          <PersonAddAltRoundedIcon
            className="text-riviera-blue"
            sx={{ fontSize: { xs: 26, sm: 32 } }}
          />
        </div>
        <DialogTitle
          id="register-user-title"
          className="p-0! text-content"
          sx={{ fontWeight: 600 }}
        >
          Cadastrar usuário
        </DialogTitle>
        <p className="mt-1 text-center text-sm text-content-muted">
          O novo usuário entra com este e-mail e senha.
        </p>

        <div className="mt-5 flex w-full flex-col gap-4">
          <TextField
            label="Nome"
            value={values.nome}
            onChange={(event) => setField('nome', event.target.value)}
            error={!!errors.nome}
            helperText={errors.nome}
            required
            autoFocus
            disabled={pending}
            fullWidth
          />
          <TextField
            label="E-mail"
            type="email"
            value={values.email}
            onChange={(event) => setField('email', event.target.value)}
            error={!!errors.email}
            helperText={errors.email}
            required
            autoComplete="off"
            disabled={pending}
            fullWidth
          />
          <TextField
            label="Senha"
            type="password"
            value={values.senha}
            onChange={(event) => setField('senha', event.target.value)}
            error={!!errors.senha}
            helperText={errors.senha}
            required
            autoComplete="new-password"
            disabled={pending}
            fullWidth
          />
          {genericError && (
            <Alert severity="error" role="alert">
              {genericError}
            </Alert>
          )}
        </div>
      </DialogContent>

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
          type="submit"
          variant="contained"
          disabled={pending}
          fullWidth
          startIcon={pending ? <CircularProgress size={18} color="inherit" /> : undefined}
          sx={{ m: '0 !important' }}
        >
          {pending ? 'Cadastrando...' : 'Cadastrar'}
        </Button>
      </DialogActions>
    </form>
  )
}

/**
 * Cadastro de usuário (POST /auth/register, autenticado).
 * Não recebe props: lê o `registerUserDialogAtom`, que a Sidebar abre.
 */
function RegisterUserDialog() {
  const open = useAtomValue(registerUserDialogAtom)
  const close = useSetAtom(closeRegisterUserDialogAtom)

  return (
    <Dialog
      open={open}
      onClose={close}
      maxWidth="xs"
      fullWidth
      aria-labelledby="register-user-title"
    >
      {open && <RegisterUserForm onClose={close} />}
    </Dialog>
  )
}

export default RegisterUserDialog
