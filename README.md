# Keycloak Auth Test (React + TS + Vite)

Небольшое SPA с интеграцией Keycloak через `keycloak-js`:
- Authorization Code Flow + PKCE (`init` с `onLoad: 'check-sso'`, `pkceMethod: 'S256'`)
- кнопки `Login / Logout`
- отображение профиля (имя, email, realm-роли из токена)
- защищённый роут `/protected` по роли `app-user`
- автообновление access-токена (`updateToken(30)`)
- обработка истекшей сессии (показывается alert)
- UI на компонентах PatternFly

## Параметры Keycloak

Скопируйте `.env.example` в `.env` и задайте:

```env
VITE_KEYCLOAK_URL=http://localhost:8080
VITE_KEYCLOAK_REALM=my-realm
VITE_KEYCLOAK_CLIENT_ID=my-spa-client
```

## Быстрый запуск (3-5 команд)

```bash
cd ~/code/keycloak-auth-test
cp .env.example .env
npm install
npm run dev
```

## Важные настройки клиента в Keycloak

- Тип клиента: public (для SPA)
- Включён Standard Flow (Authorization Code)
- PKCE: S256
- Valid redirect URIs: `http://localhost:5173/*`
- Web origins: `http://localhost:5173`
