import { Button } from './button'
import { StatusMessage } from './statusMessage'

export function CatalogError({ onRetry }: { onRetry: () => void }) {
  return (
    <StatusMessage
      variant="error"
      icon="offline"
      title="Não foi possível carregar os jogos"
      description="A conexão falhou ou o servidor não respondeu. Tente de novo em instantes."
      primaryAction={
        <Button variant="secondary" size="md" onClick={onRetry}>
          Tentar de novo
        </Button>
      }
    />
  )
}
