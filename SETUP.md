# Setup Guide

Complete setup instructions for the Microfrontends Auth project.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Initial Setup](#initial-setup)
- [Auth0 Configuration](#auth0-configuration)
- [Environment Variables](#environment-variables)
- [Running the Project](#running-the-project)
- [Production Deployment](#production-deployment)
- [Troubleshooting](#troubleshooting)

## Prerequisites

### Required Software

1. **Node.js** (v18.0.0 or higher)
   ```bash
   node --version  # Should be 18.0.0+
   ```

2. **pnpm** (v9.0.0)
   ```bash
   npm install -g pnpm@9.0.0
   pnpm --version  # Should be 9.0.0
   ```

3. **Git**
   ```bash
   git --version
   ```

### Recommended Tools

- **VS Code** with extensions:
  - Vue Language Features (Volar)
  - TypeScript Vue Plugin (Volar)
  - ESLint
  - Prettier

## Initial Setup

### 1. Clone and Install

```bash
# Clone the repository
git clone <repository-url>
cd microfrontends-auth-iframe

# Install all dependencies
pnpm install
```

This will install dependencies for:
- Root workspace
- Host app
- Remote app 1
- Remote app 2
- Shared auth package

### 2. Verify Installation

```bash
# Check workspace structure
pnpm list --depth 0

# Verify all apps are linked
ls -la apps/
ls -la packages/
```

## Auth0 Configuration

### 1. Create Auth0 Application

1. Go to [Auth0 Dashboard](https://manage.auth0.com/)
2. Create a new account or log in
3. Click **Applications** → **Create Application**
4. Choose **Regular Web Application**
5. Select **Vue** as the technology (or skip)

### 2. Configure Application Settings

#### Allowed Callback URLs
```
http://localhost:3000/api/auth/callback
http://localhost:3001/api/auth/callback
http://localhost:3002/api/auth/callback
```

For production, add:
```
https://yourdomain.com/api/auth/callback
https://remote1.yourdomain.com/api/auth/callback
https://remote2.yourdomain.com/api/auth/callback
```

#### Allowed Logout URLs
```
http://localhost:3000
http://localhost:3001
http://localhost:3002
```

#### Allowed Web Origins
```
http://localhost:3000
http://localhost:3001
http://localhost:3002
```

#### Allowed Origins (CORS)
```
http://localhost:3000
http://localhost:3001
http://localhost:3002
```

### 3. Advanced Settings

1. Go to **Advanced Settings** → **Grant Types**
2. Enable:
   - ✅ Authorization Code
   - ✅ Refresh Token
   - ✅ Implicit (for development only)

3. Go to **Endpoints** tab
4. Note these URLs for reference:
   - **OAuth Authorization URL**
   - **OAuth Token URL**
   - **OAuth User Info URL**

### 4. Create API (Optional but Recommended)

For better security and token management:

1. Go to **Applications** → **APIs** → **Create API**
2. Set:
   - **Name**: Microfrontends API
   - **Identifier**: `https://api.yourdomain.com` (your API audience)
   - **Signing Algorithm**: RS256

3. Note the **Identifier** - this is your `AUTH0_AUDIENCE`

## Environment Variables

### Host App Environment

Create `apps/host-app/.env`:

```env
# Auth0 Configuration
AUTH0_CLIENT_ID=your_client_id_here
AUTH0_CLIENT_SECRET=your_client_secret_here
AUTH0_ISSUER_BASE_URL=https://your-tenant.auth0.com
AUTH0_AUDIENCE=https://api.yourdomain.com
AUTH0_SCOPE=openid profile email offline_access
AUTH0_ENCRYPTION_SECRET=your_32_character_random_string_here

# Nuxt Auth
NUXT_AUTH_ORIGIN=http://localhost:3000

# Remote URLs (optional, defaults exist)
REMOTE_APP_1_URL=http://localhost:3001
REMOTE_APP_2_URL=http://localhost:3002
```

### Remote App 1 Environment

Create `apps/remote-app-1/.env`:

```env
# Auth0 Configuration (same as host)
AUTH0_CLIENT_ID=your_client_id_here
AUTH0_CLIENT_SECRET=your_client_secret_here
AUTH0_ISSUER_BASE_URL=https://your-tenant.auth0.com
AUTH0_AUDIENCE=https://api.yourdomain.com
AUTH0_SCOPE=openid profile email offline_access
AUTH0_ENCRYPTION_SECRET=your_32_character_random_string_here

# Nuxt Auth
NUXT_AUTH_ORIGIN=http://localhost:3001

# Host URL
HOST_URL=http://localhost:3000

# Remote URLs
REMOTE_APP_1_URL=http://localhost:3001
REMOTE_APP_2_URL=http://localhost:3002
```

### Remote App 2 Environment

Create `apps/remote-app-2/.env`:

```env
# Auth0 Configuration (same as host and remote 1)
AUTH0_CLIENT_ID=your_client_id_here
AUTH0_CLIENT_SECRET=your_client_secret_here
AUTH0_ISSUER_BASE_URL=https://your-tenant.auth0.com
AUTH0_AUDIENCE=https://api.yourdomain.com
AUTH0_SCOPE=openid profile email offline_access
AUTH0_ENCRYPTION_SECRET=your_32_character_random_string_here

# Nuxt Auth
NUXT_AUTH_ORIGIN=http://localhost:3002

# Host URL
HOST_URL=http://localhost:3000

# Remote URLs
REMOTE_APP_1_URL=http://localhost:3001
REMOTE_APP_2_URL=http://localhost:3002
```

### Generating Secrets

**AUTH0_ENCRYPTION_SECRET** must be a random 32+ character string:

```bash
# Option 1: Using openssl
openssl rand -base64 32

# Option 2: Using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# Option 3: Online generator
# Visit: https://generate-secret.vercel.app/32
```

### Finding Auth0 Values

Navigate to your Auth0 application settings:

- **AUTH0_CLIENT_ID**: Found in "Basic Information" → "Client ID"
- **AUTH0_CLIENT_SECRET**: Found in "Basic Information" → "Client Secret"
- **AUTH0_ISSUER_BASE_URL**: Found in "Basic Information" → "Domain" (add `https://` prefix)
- **AUTH0_AUDIENCE**: Your API Identifier (from APIs section)

Example:
```env
AUTH0_CLIENT_ID=aBcDeFgHiJkLmNoPqRsTuVwXyZ123456
AUTH0_CLIENT_SECRET=very_long_secret_string_from_auth0
AUTH0_ISSUER_BASE_URL=https://your-tenant.us.auth0.com
AUTH0_AUDIENCE=https://api.yourdomain.com
```

## Running the Project

### Development Mode

#### Start All Apps (Recommended)

```bash
# Start host + all remotes simultaneously
pnpm dev
```

This uses Turborepo to run all apps in parallel:
- Host: http://localhost:3000
- Remote 1: http://localhost:3001
- Remote 2: http://localhost:3002

#### Start Individual Apps

```bash
# Terminal 1 - Host app
cd apps/host-app
pnpm dev

# Terminal 2 - Remote app 1
cd apps/remote-app-1
pnpm dev

# Terminal 3 - Remote app 2
cd apps/remote-app-2
pnpm dev
```

### Testing Authentication

1. Open http://localhost:3000
2. You should see "Host Application" page
3. Click the login button/link
4. You'll be redirected to Auth0
5. Enter credentials or sign up
6. After authentication, you'll return to the host
7. Navigate to "Remote App 1" or "Remote App 2"
8. Verify authentication state is synced

### Verifying Sync

Open browser DevTools and check:

1. **Console**: Look for postMessage events
2. **Network**: Monitor auth API calls
3. **Application/Storage**: Check localStorage in iframes
4. **Cookies**: Verify session cookies in host

Expected console messages:
```
[Host] Syncing auth to iframe: { token: "...", user: {...} }
[Remote] Received auth sync event
[Remote] Auth state updated
```

## Production Deployment

### Build All Apps

```bash
# Build all applications
pnpm build

# Or build individually
cd apps/host-app && pnpm build
cd apps/remote-app-1 && pnpm build
cd apps/remote-app-2 && pnpm build
```

### Environment Variables for Production

Update `.env` files with production URLs:

**Host App:**
```env
NUXT_AUTH_ORIGIN=https://app.yourdomain.com
REMOTE_APP_1_URL=https://remote1.yourdomain.com
REMOTE_APP_2_URL=https://remote2.yourdomain.com
```

**Remote App 1:**
```env
NUXT_AUTH_ORIGIN=https://remote1.yourdomain.com
HOST_URL=https://app.yourdomain.com
```

**Remote App 2:**
```env
NUXT_AUTH_ORIGIN=https://remote2.yourdomain.com
HOST_URL=https://app.yourdomain.com
```

### Update Auth0 URLs

Add production URLs to Auth0 application settings:

**Allowed Callback URLs:**
```
https://app.yourdomain.com/api/auth/callback
https://remote1.yourdomain.com/api/auth/callback
https://remote2.yourdomain.com/api/auth/callback
```

**Allowed Logout URLs:**
```
https://app.yourdomain.com
https://remote1.yourdomain.com
https://remote2.yourdomain.com
```

**Allowed Web Origins:**
```
https://app.yourdomain.com
https://remote1.yourdomain.com
https://remote2.yourdomain.com
```

### Update postMessage Origins

Update origin validation in:

**Host App** ([`apps/host-app/pages/remote1.vue`](apps/host-app/pages/remote1.vue)):
```typescript
// Change from:
'http://localhost:3001'

// To:
'https://remote1.yourdomain.com'
```

**Remote Apps** ([`apps/remote-app-1/plugins/auth.client.ts`](apps/remote-app-1/plugins/auth.client.ts)):
```typescript
// Update allowed origins for postMessage
if (event.origin === 'https://app.yourdomain.com') {
    // Process message
}
```

### Deployment Options

#### Option 1: Vercel (Recommended for Nuxt)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy each app
cd apps/host-app && vercel
cd apps/remote-app-1 && vercel
cd apps/remote-app-2 && vercel
```

#### Option 2: Netlify

```bash
# Install Netlify CLI
npm i -g netlify-cli

# Deploy each app
cd apps/host-app && netlify deploy
cd apps/remote-app-1 && netlify deploy
cd apps/remote-app-2 && netlify deploy
```

#### Option 3: Docker

Create `Dockerfile` in each app directory:

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml ./
RUN npm i -g pnpm && pnpm install

# Copy source
COPY . .

# Build
RUN pnpm build

# Expose port
EXPOSE 3000

# Start
CMD ["node", ".output/server/index.mjs"]
```

Build and run:
```bash
docker build -t host-app ./apps/host-app
docker run -p 3000:3000 --env-file ./apps/host-app/.env host-app
```

#### Option 4: Node.js Server

```bash
# Build the app
pnpm build

# Start production server
cd apps/host-app
node .output/server/index.mjs
```

Use a process manager like PM2:
```bash
npm i -g pm2

# Start all apps
pm2 start apps/host-app/.output/server/index.mjs --name host-app
pm2 start apps/remote-app-1/.output/server/index.mjs --name remote-app-1
pm2 start apps/remote-app-2/.output/server/index.mjs --name remote-app-2

# Save configuration
pm2 save
pm2 startup
```

## Troubleshooting

### Common Issues

#### 1. "Cannot find module" errors

```bash
# Clear all node_modules and reinstall
rm -rf node_modules apps/*/node_modules packages/*/node_modules
pnpm install
```

#### 2. Auth0 redirect errors

**Problem:** "Callback URL mismatch"

**Solution:**
- Verify callback URL in Auth0 matches exactly
- Check for trailing slashes
- Ensure protocol (http/https) is correct
- Clear browser cookies and try again

#### 3. postMessage not working

**Problem:** Remote not receiving auth state

**Solution:**
- Check browser console for CORS errors
- Verify iframe origin matches postMessage target
- Ensure iframe is fully loaded before sync
- Check CSP headers aren't blocking postMessage

#### 4. Token refresh failing

**Problem:** "RefreshAccessTokenError"

**Solution:**
- Verify `offline_access` in AUTH0_SCOPE
- Check refresh token grant is enabled in Auth0
- Validate AUTH0_ENCRYPTION_SECRET is set
- Check server logs for detailed error

#### 5. Build errors

**Problem:** "Cannot resolve module" during build

**Solution:**
```bash
# Clear Nuxt cache
rm -rf apps/*/.nuxt apps/*/.output

# Rebuild
pnpm build
```

#### 6. Port already in use

**Problem:** "EADDRINUSE: address already in use"

**Solution:**
```bash
# Find process using port
lsof -i :3000  # or :3001, :3002

# Kill process
kill -9 <PID>

# Or use different ports in nuxt.config.ts
```

### Debug Mode

Enable debug logging:

**Host App:**
```env
DEBUG=nuxt:*,auth:*
NODE_ENV=development
```

**Browser Console:**
```javascript
// Enable Auth0 debug
window.localStorage.setItem('debug', 'auth0-spa-js')

// View auth state
console.log(useAuth())
```

### Logs to Check

1. **Server logs**: Check terminal output
2. **Browser console**: JavaScript errors
3. **Network tab**: Failed requests
4. **Application tab**: Cookies and localStorage

### Getting Help

If issues persist:

1. Check documentation files (README, ARCHITECTURE)
2. Review Auth0 logs in dashboard
3. Verify all environment variables are set
4. Test with Auth0 debug mode enabled
5. Check CORS and CSP configurations

### Clean Slate Reset

Complete reset if everything is broken:

```bash
# 1. Remove all dependencies
rm -rf node_modules apps/*/node_modules packages/*/node_modules

# 2. Remove all build artifacts
rm -rf apps/*/.nuxt apps/*/.output apps/*/dist

# 3. Remove pnpm lock
rm pnpm-lock.yaml

# 4. Fresh install
pnpm install

# 5. Verify environment variables
cat apps/*/. env

# 6. Start fresh
pnpm dev
```

## Additional Resources

- [Nuxt 3 Documentation](https://nuxt.com/docs)
- [Auth0 Documentation](https://auth0.com/docs)
- [@sidebase/nuxt-auth](https://sidebase.io/nuxt-auth)
- [Turborepo Documentation](https://turbo.build/repo/docs)
- [pnpm Workspaces](https://pnpm.io/workspaces)

## Next Steps

After completing setup:

1. ✅ Test authentication flow
2. ✅ Verify sync between host and remotes
3. ✅ Test token refresh
4. ✅ Test logout
5. ✅ Review ARCHITECTURE.md for implementation details
6. 🚀 Start building your features!
