# Quick Start Guide

Get up and running in 5 minutes.

## Installation

```bash
# 1. Install dependencies
pnpm install

# 2. Copy environment template
cp apps/host-app/.env.example apps/host-app/.env
cp apps/remote-app-1/.env.example apps/remote-app-1/.env
cp apps/remote-app-2/.env.example apps/remote-app-2/.env
```

## Auth0 Setup (2 minutes)

1. Go to [auth0.com](https://auth0.com) and create free account
2. Create new application (Regular Web Application)
3. Copy these values to all `.env` files:

```env
AUTH0_CLIENT_ID=<from Auth0 dashboard>
AUTH0_CLIENT_SECRET=<from Auth0 dashboard>
AUTH0_ISSUER_BASE_URL=https://<your-tenant>.auth0.com
AUTH0_AUDIENCE=https://api.yourdomain.com
AUTH0_ENCRYPTION_SECRET=<random 32 chars>
```

4. In Auth0, add these URLs:
   - **Callback**: `http://localhost:3000/api/auth/callback`
   - **Logout**: `http://localhost:3000`
   - **Web Origins**: `http://localhost:3000`

5. Enable **Refresh Token** grant type

## Run

```bash
pnpm dev
```

**Opens:**
- Host: http://localhost:3000
- Remote 1: http://localhost:3001
- Remote 2: http://localhost:3002

## Test

1. Visit http://localhost:3000
2. Click "Sign In"
3. Login with Auth0
4. Navigate to "Remote App 1"
5. Verify you're logged in ✅

## Common Commands

```bash
pnpm dev          # Start all apps
pnpm build        # Build all apps
pnpm start        # Production mode
```

## Project Structure

```
apps/
  ├── host-app/        # Main app (handles auth)
  ├── remote-app-1/    # Microfrontend 1
  └── remote-app-2/    # Microfrontend 2
packages/
  └── shared-auth/     # Shared utilities
```

## Key Concepts

- **Host app** manages Auth0 authentication
- **Remote apps** receive auth via iframe postMessage
- **Shared package** contains common auth logic
- **Sync happens** on iframe load + every 5 seconds

## Troubleshooting

**Login redirect fails?**
- Check Auth0 callback URL matches exactly

**Remote not syncing?**
- Open DevTools console, look for postMessage events
- Check iframe origin validation

**Token refresh errors?**
- Verify `offline_access` in AUTH0_SCOPE
- Enable refresh token grant in Auth0

## Next Steps

- Read [SETUP.md](./SETUP.md) for detailed configuration
- Read [ARCHITECTURE.md](./ARCHITECTURE.md) for technical details
- Read [AUTH-FLOW.md](./AUTH-FLOW.md) for auth flow
- Read [DEVELOPMENT.md](./DEVELOPMENT.md) for dev guide

## Generate .env Secret

```bash
# Generate random secret
openssl rand -base64 32
```

Copy output to `AUTH0_ENCRYPTION_SECRET` in all `.env` files.

---

**Need help?** Check the full documentation or Auth0 logs.
