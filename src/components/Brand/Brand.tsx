import logo from '../../assets/logo-riviera.png'

type BrandProps = {
  /** Classes de tamanho da marca (normalmente só a altura; a largura acompanha). */
  className?: string
}

/**
 * Marca do sistema: logo do Riviera Inn Motel (palmeira, sol e o nome).
 * O fundo da imagem é quase branco; o `mix-blend-multiply` faz ele sumir
 * sobre fundos claros, sem aparecer um retângulo em volta.
 */
function Brand({ className = 'h-10 w-auto' }: BrandProps) {
  return (
    <img
      src={logo}
      alt="Riviera Inn Motel"
      className={`object-contain mix-blend-multiply ${className}`}
    />
  )
}

export default Brand
