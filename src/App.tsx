import {
  Alert,
  Button,
  Card,
  CardBody,
  CardHeader,
  Flex,
  FlexItem,
  Label,
  Page,
  PageSection,
  Spinner,
  Title,
} from '@patternfly/react-core'
import { Link, Navigate, Route, Routes } from 'react-router-dom'
import './App.css'
import { useAuth } from './auth/AuthProvider'

function HomePage() {
  const { authenticated, loading, login, logout, user, sessionExpired, clearSessionExpired } =
    useAuth()

  if (loading) {
    return (
      <Card>
        <CardBody>
          <Flex gap={{ default: 'gapMd' }} alignItems={{ default: 'alignItemsCenter' }}>
            <FlexItem>
              <Spinner size="lg" />
            </FlexItem>
            <FlexItem>Проверяем SSO-сессию...</FlexItem>
          </Flex>
        </CardBody>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <Title headingLevel="h2">Keycloak Auth Demo</Title>
      </CardHeader>
      <CardBody>
        {sessionExpired && (
          <Alert
            variant="danger"
            title="Сессия истекла. Выполните вход повторно."
            isInline
            actionClose={
              <Button variant="plain" aria-label="Close" onClick={clearSessionExpired} />
            }
          />
        )}
        <Flex className="app-buttons" gap={{ default: 'gapMd' }}>
          <FlexItem>
            <Button variant="primary" onClick={login} isDisabled={authenticated}>
              Login
            </Button>
          </FlexItem>
          <FlexItem>
            <Button variant="secondary" onClick={logout} isDisabled={!authenticated}>
              Logout
            </Button>
          </FlexItem>
          <FlexItem>
            <Link to="/protected">Открыть защищённый роут</Link>
          </FlexItem>
        </Flex>

        {authenticated && user ? (
          <Card isPlain className="profile-card">
            <CardHeader>
              <Title headingLevel="h3">Профиль пользователя</Title>
            </CardHeader>
            <CardBody>
              <p>
                <strong>Имя:</strong> {user.name || '-'}
              </p>
              <p>
                <strong>Email:</strong> {user.email || '-'}
              </p>
              <p>
                <strong>Realm роли:</strong>
              </p>
              <Flex gap={{ default: 'gapSm' }}>
                {user.roles.length ? (
                  user.roles.map((role) => (
                    <FlexItem key={role}>
                      <Label>{role}</Label>
                    </FlexItem>
                  ))
                ) : (
                  <FlexItem>-</FlexItem>
                )}
              </Flex>
            </CardBody>
          </Card>
        ) : (
          <p>Пользователь не авторизован.</p>
        )}
      </CardBody>
    </Card>
  )
}

function ProtectedPage() {
  return (
    <Card>
      <CardHeader>
        <Title headingLevel="h2">Защищённый раздел</Title>
      </CardHeader>
      <CardBody>Вы видите эту страницу, потому что имеете realm-роль `app-user`.</CardBody>
    </Card>
  )
}

function ProtectedRoute({ role }: { role: string }) {
  const { authenticated, hasRole, loading } = useAuth()

  if (loading) {
    return <Spinner />
  }

  if (!authenticated || !hasRole(role)) {
    return <Navigate to="/" replace />
  }

  return <ProtectedPage />
}

function App() {
  return (
    <Page>
      <PageSection>
        <Title headingLevel="h1">React + Keycloak (Authorization Code + PKCE)</Title>
      </PageSection>
      <PageSection className="app-section">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/protected" element={<ProtectedRoute role="app-user" />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </PageSection>
    </Page>
  )
}

export default App
