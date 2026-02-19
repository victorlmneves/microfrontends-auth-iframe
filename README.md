# Microfrontends Auth - IFrame

A comprehensive microfrontends architecture implementation using Nuxt 3, featuring centralized authentication with Auth0 and cross-application state synchronization.

## 📋 Overview

This project demonstrates a production-ready microfrontends architecture with:

- **Centralized Authentication**: Single Auth0 integration in the host app
- **Cross-App Auth Sync**: Seamless authentication state sharing across remotes
- **iframe Integration**: Secure communication between host and remote apps
- **Shared Package System**: Reusable authentication logic via monorepo structure
- **Token Management**: Automatic token refresh and lifecycle management

## 🏗️ Architecture

The project consists of three main applications within a monorepo:

### Applications

1. **host-app** (Port 3000)
   - Main container application
   - Handles Auth0 authentication
   - Orchestrates remote applications via iframes
   - Syncs authentication state to remotes

2. **remote-app-1** (Port 3001)
   - Independent microfrontend
   - Receives authentication from host via postMessage
   - Can run standalone with own auth

3. **remote-app-2** (Port 3002)
   - Independent microfrontend
   - Similar to remote-app-1
   - Demonstrates scalability

### Shared Package

- **shared-auth**: Common authentication composables and utilities
  - `useAuthentication`: Cross-app auth checking
  - `useFederationAuth`: Federation-specific auth handling

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- pnpm 9.0.0+
- Auth0 account (free tier works)

### Installation

```bash
# Install dependencies
pnpm install

# Run all applications in development mode
pnpm dev
```

This starts:
- Host app: http://localhost:3000
- Remote 1: http://localhost:3001
- Remote 2: http://localhost:3002

### Environment Configuration

Create `.env` files in each app directory. See [SETUP.md](./SETUP.md) for detailed configuration.

**Minimum required variables:**

```env
AUTH0_CLIENT_ID=your_client_id
AUTH0_CLIENT_SECRET=your_client_secret
AUTH0_ISSUER_BASE_URL=https://your-tenant.auth0.com
AUTH0_AUDIENCE=your_api_audience
AUTH0_ENCRYPTION_SECRET=your_32_char_secret
```

## 📁 Project Structure

```
microfrontends-auth-iframe/
├── apps/
│   ├── host-app/              # Main container app
│   │   ├── pages/
│   │   │   ├── index.vue      # Home page
│   │   │   ├── remote1.vue    # Remote 1 container
│   │   │   └── remote2.vue    # Remote 2 container
│   │   ├── server/
│   │   │   ├── api/auth/      # Auth0 endpoints
│   │   │   └── utils/         # Token refresh logic
│   │   └── nuxt.config.ts     # Host configuration
│   │
│   ├── remote-app-1/          # Remote microfrontend 1
│   │   ├── components/
│   │   │   ├── AuthButton.vue # Auth UI component
│   │   │   └── RemoteApp.vue  # Main remote component
│   │   ├── plugins/
│   │   │   └── auth.client.ts # Auth sync plugin
│   │   └── nuxt.config.ts     # Remote configuration
│   │
│   └── remote-app-2/          # Remote microfrontend 2
│       └── (similar structure)
│
├── packages/
│   └── shared-auth/           # Shared auth utilities
│       ├── composables/
│       │   ├── useAuthentication.ts
│       │   └── useFederationAuth.ts
│       └── middleware/
│           └── auth.global.ts
│
├── package.json               # Root package config
├── pnpm-workspace.yaml        # Workspace definition
└── turbo.json                 # Turborepo configuration
```

## 🔑 Key Features

### 1. Centralized Authentication
- Auth0 integration in host-app only
- OAuth 2.0 / OIDC flow
- Automatic token refresh
- Secure session management

### 2. Cross-App Communication
- **Host → Remote**: postMessage API for auth sync
- **Remote → Host**: LocalStorage + Event listeners
- Periodic sync (every 5 seconds)
- Event-driven updates on auth changes

### 3. Token Management
- Automatic refresh before expiration
- Server-side refresh token handling
- Client-side token caching
- Error handling and fallbacks

### 4. Developer Experience
- **Turborepo** for build orchestration
- **pnpm workspaces** for dependency management
- Hot module replacement in all apps
- Shared TypeScript configuration

## 🔐 Authentication Flow

1. **User accesses host app** → Redirected to Auth0 login
2. **Auth0 authenticates** → Returns to host with tokens
3. **Host stores session** → Server-side session management
4. **User navigates to remote** → Host loads remote in iframe
5. **Host syncs auth** → postMessage sends token to iframe
6. **Remote receives auth** → Stores in localStorage
7. **Remote validates** → Uses token for protected content
8. **Periodic sync** → Keeps auth state fresh

## 📚 Documentation

- [SETUP.md](./SETUP.md) - Detailed setup and configuration guide
- [ARCHITECTURE.md](./ARCHITECTURE.md) - In-depth architecture documentation
- [AUTH-FLOW.md](./AUTH-FLOW.md) - Authentication flow diagrams and details

## 🛠️ Available Commands

```bash
# Development
pnpm dev              # Start all apps in development mode

# Build
pnpm build            # Build all applications

# Production
pnpm start            # Start all apps in production mode

# Linting
pnpm lint             # Lint all applications
```

## 🧪 Testing the Setup

1. Start all apps: `pnpm dev`
2. Visit http://localhost:3000
3. Click "Sign In" → Authenticate with Auth0
4. Navigate to Remote 1 or Remote 2
5. Verify authentication state is synced
6. Open DevTools → Check console for sync messages
7. Refresh the page → Auth should persist

## 🔧 Technology Stack

- **Framework**: Nuxt 3
- **Authentication**: Auth0 + @sidebase/nuxt-auth
- **Monorepo**: Turborepo + pnpm workspaces
- **State Management**: Pinia
- **TypeScript**: Full type safety
- **Build**: Vite
- **Module Federation**: @module-federation/vite (prepared)

## 🤝 Contributing

This is a demonstration project. Feel free to fork and adapt for your needs.

## 📄 License

MIT License - See LICENSE file for details

## 🐛 Troubleshooting

### Auth not syncing to remote
- Check browser console for postMessage errors
- Verify remote origin in host's sync functions
- Ensure CORS is properly configured

### Token refresh failing
- Verify Auth0 scope includes `offline_access`
- Check AUTH0_ENCRYPTION_SECRET is set
- Review server logs for refresh errors

### Build errors
- Clear `.nuxt` and `.output` directories
- Run `pnpm install` again
- Check Node.js version (18+ required)

## 📞 Support

For issues and questions:
1. Check the documentation files
2. Review the code comments
3. Verify Auth0 configuration
4. Check browser developer tools

---

Built with ❤️ using Nuxt 3 and Auth0
