import { useCallback, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { Button } from '../components/button'
import { DesktopDeck } from '../components/wrapped/desktopDeck'
import { PhoneViewer } from '../components/wrapped/phoneViewer'
import { ShareCard } from '../components/wrapped/shareCard'
import { SharePanel } from '../components/wrapped/sharePanel'
import '../components/wrapped/wrapped.css'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useAuth } from '../hooks/useAuth'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { isWrappedMissing, useWrapped } from '../hooks/useWrapped'
import { handleLabel } from '../utils/handleLabel'
import { buildJokes } from '../utils/wrapped/jokes'
import { buildModel } from '../utils/wrapped/model'
import { NotFoundPage } from './notFoundPage'

function StatePage({ children }: { children: React.ReactNode }) {
  return (
    <div className="wr">
      <div className="state-page">{children}</div>
    </div>
  )
}

function LoadingState() {
  return (
    <StatePage>
      <div className="sk sk-pulse" style={{ height: 28, width: '50%' }} />
      <div className="sk sk-pulse" style={{ height: 120, width: '60%' }} />
      <div className="sk sk-pulse" style={{ height: 40, width: '40%' }} />
      <output>Carregando a sua retrospectiva…</output>
    </StatePage>
  )
}

export function WrappedPage() {
  const params = useParams()
  const year = Number(params.year)
  const validYear = Number.isInteger(year) && year >= 2026 && year <= 2100
  const { user } = useAuth()
  const query = useWrapped(validYear ? (user?.id ?? '') : '', year)
  const navigate = useNavigate()
  const location = useLocation()
  const wide = useMediaQuery('(min-width: 1024px)')
  const [showHandle, setShowHandle] = useState(true)
  useDocumentTitle(validYear ? `Retrospectiva ${year}` : undefined)

  const model = useMemo(
    () => (query.data ? buildModel(query.data) : null),
    [query.data]
  )
  const jokes = useMemo(
    () => (query.data ? buildJokes(query.data) : {}),
    [query.data]
  )

  const close = useCallback(() => {
    if (location.key !== 'default') navigate(-1)
    else navigate('/')
  }, [location.key, navigate])

  if (!validYear) return <NotFoundPage />
  if (query.isPending) return <LoadingState />

  if (query.isError && isWrappedMissing(query.error)) {
    return (
      <StatePage>
        <h1>Ainda não há retrospectiva de {year}</h1>
        <p>
          Ela aparece quando você zera o primeiro jogo do ano e marca a data de
          conclusão.
        </p>
        <Link to="/userLibrary" className="inline-flex">
          <Button variant="primary" size="md">
            Ver a minha biblioteca
          </Button>
        </Link>
      </StatePage>
    )
  }

  if (query.isError || !model) {
    return (
      <StatePage>
        <h1>Não deu para carregar a retrospectiva</h1>
        <p>Confira a conexão e tente de novo. Os seus dados estão guardados.</p>
        <Button variant="primary" size="md" onClick={() => query.refetch()}>
          Tentar de novo
        </Button>
      </StatePage>
    )
  }

  const handle = handleLabel(user?.userName, '@você')
  const share = (
    <SharePanel
      model={model}
      handle={handle}
      showHandle={showHandle}
      onShowHandle={setShowHandle}
      variant={wide ? 'desk' : 'phone'}
    />
  )
  const preview = (
    <div className="dprev rs" style={{ ['--i' as string]: 1 }}>
      <ShareCard model={model} handle={handle} showHandle={showHandle} />
    </div>
  )

  return (
    <div className="wr">
      {wide ? (
        <DesktopDeck
          model={model}
          handle={handle}
          jokes={jokes}
          share={share}
          preview={preview}
        />
      ) : (
        <PhoneViewer
          model={model}
          handle={handle}
          jokes={jokes}
          share={share}
          onClose={close}
        />
      )}
    </div>
  )
}
