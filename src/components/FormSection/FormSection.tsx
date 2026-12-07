import type { ReactNode } from 'react'

type FormSectionProps = {
  title: string
  description: string
  icon: ReactNode
  children: ReactNode
}

/**
 * Card de formulário com ícone, título e descrição, e os campos numa grade de
 * 6 colunas (2 no celular; cada campo diz quantas ocupa). Usado no painel de entrada, espelhando os blocos
 * da ficha de papel.
 */
function FormSection({ title, description, icon, children }: FormSectionProps) {
  return (
    <fieldset className="min-w-0 rounded-2xl border border-line bg-surface p-4 sm:p-6">
      <legend className="sr-only">{title}</legend>
      <div aria-hidden="true" className="mb-4 flex items-center gap-3 sm:mb-5">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-light-blue text-riviera-blue sm:size-10 sm:rounded-[11px]">
          {icon}
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-base font-semibold tracking-tight">{title}</span>
          <span className="text-[13px] text-content-muted">{description}</span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-6 sm:gap-4">{children}</div>
    </fieldset>
  )
}

export default FormSection
