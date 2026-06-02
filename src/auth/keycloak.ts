import Keycloak from 'keycloak-js'

const keycloakUrl = import.meta.env.VITE_KEYCLOAK_URL
const keycloakRealm = import.meta.env.VITE_KEYCLOAK_REALM
const keycloakClientId = import.meta.env.VITE_KEYCLOAK_CLIENT_ID

if (!keycloakUrl || !keycloakRealm || !keycloakClientId) {
  console.warn(
    'Keycloak env vars are missing. Set VITE_KEYCLOAK_URL, VITE_KEYCLOAK_REALM and VITE_KEYCLOAK_CLIENT_ID.',
  )
}

export const keycloak = new Keycloak({
  url: keycloakUrl ?? '',
  realm: keycloakRealm ?? '',
  clientId: keycloakClientId ?? '',
})
