type ApartmentBadgeProps = {
  value: string
  /** Hóspede ainda no quarto: badge preenchido. */
  active?: boolean
}

/** Número do apartamento em destaque, como a coluna "Apto" da ficha. */
function ApartmentBadge({ value, active }: ApartmentBadgeProps) {
  return (
    <span
      className={`inline-flex h-8 min-w-10 items-center justify-center rounded-lg px-2 text-[14px] font-semibold tabular-nums ${
        active ? 'bg-riviera-blue text-white' : 'bg-light-blue text-riviera-blue'
      }`}
    >
      {value}
    </span>
  )
}

export default ApartmentBadge
