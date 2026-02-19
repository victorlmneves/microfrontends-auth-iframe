# Architecture Documentation

## System Overview

This project implements a microfrontends architecture with centralized authentication using the **iframe integration pattern**. The host application manages authentication through Auth0 and synchronizes the auth state to remote applications running in isolated iframe contexts.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        Host App (3000)                      │
│  ┌──────────────────────────────────────────────────────┐   │
│  │            Auth0 Integration Layer                   │   │
│  │  - OAuth 2.0 / OIDC Flow                             │   │
│  │  - Token Management (Access + Refresh)               │   │
│  │  - Session Management (@sidebase/nuxt-auth)          │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │          Auth Synchronization Manager                │   │
│  │  - postMessage API                                   │   │
│  │  - Periodic sync (5s interval)                       │   │
│  │  - Event watchers                                    │   │
│  └──────────────────────────────────────────────────────┘   │
│            │                                 │              │
│            ▼                                 ▼              │
│     ┌─────────────┐                   ┌─────────────┐       │
│     │  iframe 1   │                   │  iframe 2   │       │
│     │  (Remote 1) │                   │  (Remote 2) │       │
│     └─────────────┘                   └─────────────┘       │
└─────────────────────────────────────────────────────────────┘
             │                                │
             ▼                                ▼
    ┌─────────────────┐              ┌─────────────────┐
    │  Remote App 1   │              │  Remote App 2   │
    │    (3001)       │              │    (3002)       │
    │                 │              │                 │
    │  Auth Plugin    │              │  Auth Plugin    │
    │  - Listener     │              │  - Listener     │
    │  - LocalStorage │              │  - LocalStorage │
    │  - State Mgmt   │              │  - State Mgmt   │
    └─────────────────┘              └─────────────────┘
```

## Core Components

### 1. Host Application

**Responsibilities:**
- Primary authentication with Auth0
- User session management
- Token lifecycle (refresh, validation)
- Auth state synchronization to remotes
- iframe container management

**Key Files:**

#### [`apps/host-app/server/api/auth/[...].ts`](apps/host-app/server/api/auth/[...].ts)
NuxtAuth handler implementing Auth0 provider with:
- JWT callback for token management
- Session callback for custom session properties
- Automatic token refresh logic
- Redirect handling and security

```typescript
// Token refresh logic
if (currentDate > expiryDate) {
    const result = await refreshToken(token.refreshToken)
    return {
        ...token,
        accessToken: result.accessToken,
        idToken: result.idToken,
        refreshToken: result.refreshToken,
        expiresAt: result.expiresAt,
    }
}
```

#### [`apps/host-app/server/utils/refreshToken.ts`](apps/host-app/server/utils/refreshToken.ts)
Token refresh utility:
- Communicates with Auth0 token endpoint
- Handles refresh token grant flow
- Error handling and fallbacks
- Returns new access/id tokens

#### [`apps/host-app/pages/remote1.vue`](apps/host-app/pages/remote1.vue) & [`remote2.vue`](apps/host-app/pages/remote2.vue)
Remote container pages:
- iframe management
- postMessage synchronization
- Height adjustment listeners
- Auth state watchers

```typescript
const syncAuthToIframe = () => {
    if (iframeRef.value?.contentWindow && status.value === 'authenticated') {
        iframeRef.value.contentWindow.postMessage(
            {
                type: 'auth:sync',
                payload: { token, user }
            },
            'http://localhost:3001'
        )
    }
}
```

### 2. Remote Applications

**Responsibilities:**
- Receive auth state from host
- Maintain local auth state
- Provide protected content
- Handle standalone authentication fallback

**Key Files:**

#### [`apps/remote-app-1/plugins/auth.client.ts`](apps/remote-app-1/plugins/auth.client.ts)
Client-side auth manager plugin:
- Listens for postMessage events
- Manages localStorage persistence
- Provides reactive auth state
- Exposes auth utilities to components

```typescript
const authManager = {
    token: ref<string | null>(null),
    user: ref<any>(null),
    
    // Listen for host sync events
    window.addEventListener('federation:auth:sync', (event) => {
        this.setAuth(event.detail)
    })
}
```

#### [`apps/remote-app-1/components/RemoteApp.vue`](apps/remote-app-1/components/RemoteApp.vue)
Main remote component:
- Auth status display
- Login/logout handlers
- Protected content rendering
- Redirect to host for auth

### 3. Shared Packages

#### [`packages/shared-auth/composables/useAuthentication.ts`](packages/shared-auth/composables/useAuthentication.ts)
Wrapper around @sidebase/nuxt-auth:
- Cross-app authentication checking
- LocalStorage-based token sync
- Compatible with all apps

#### [`packages/shared-auth/composables/useFederationAuth.ts`](packages/shared-auth/composables/useFederationAuth.ts)
Federation-specific utilities:
- Event dispatching for auth sync
- Host login redirects
- Centralized federation logic

## Communication Protocols

### Host → Remote Sync

**Method:** window.postMessage API

**Message Structure:**
```typescript
{
    type: 'auth:sync',
    payload: {
        token: string,      // Access token
        user: {             // User profile
            name: string,
            email: string,
            image: string
        }
    }
}
```

**Trigger Points:**
1. iframe `onload` event
2. Auth state changes (via watchers)
3. Periodic sync (5-second interval)

**Security:**
- Origin validation required
- Only serializable data sent
- HTTPS recommended for production

### Remote → Host Communication

**Method:** Event listeners + LocalStorage

**Flow:**
1. Remote receives postMessage
2. Stores auth in localStorage
3. Updates reactive state
4. Components re-render

**Storage Keys:**
- `federation_auth_token`: Access token
- `federation_auth_user`: User profile JSON

## Authentication Flow

### Initial Login

```
User → Host → Auth0
       ↓
    Callback URL
       ↓
    Store Session (Server)
       ↓
    Render Protected Content
       ↓
    Navigate to Remote
       ↓
    Load iframe
       ↓
    Sync auth via postMessage
       ↓
    Remote stores in localStorage
       ↓
    Remote renders protected content
```

### Token Refresh

```
JWT Expires → Callback Detects
       ↓
    refreshToken() utility
       ↓
    POST to Auth0 /oauth/token
       ↓
    Receive new tokens
       ↓
    Update session
       ↓
    Sync to remotes
       ↓
    Update remote localStorage
```

### Logout Flow

```
User clicks logout (any app)
       ↓
    Remote: Clear localStorage
       ↓
    Redirect to host logout
       ↓
    Host: Clear session
       ↓
    Redirect to Auth0 logout
       ↓
    Clear Auth0 session
       ↓
    Return to public page
```

## State Management

### Host App State

**Server-Side:**
- Session stored in encrypted cookies
- Managed by @sidebase/nuxt-auth
- Automatic refresh handling
- httpOnly cookies for security

**Client-Side:**
- Reactive `useAuth()` composable
- Session status (authenticated, unauthenticated, loading)
- User profile data
- Token access via session object

### Remote App State

**Client-Side Only:**
- No server-side session
- localStorage for persistence
- Reactive refs via plugin
- Computed `isAuthenticated`

### Shared State

**Cross-App Synchronization:**
- Host is source of truth
- Remotes are read-only consumers
- Unidirectional data flow
- Event-driven updates

## Security Considerations

### 1. Token Storage

**Host:**
- ✅ httpOnly cookies (secure)
- ✅ Server-side session
- ✅ No client-side token exposure

**Remotes:**
- ⚠️ localStorage (XSS risk)
- ✅ Origin validation
- ✅ Short-lived tokens recommended

### 2. Communication Security

**postMessage:**
- ✅ Origin validation required
- ✅ Message type validation
- ✅ No sensitive data in clear text
- 🔒 Use HTTPS in production

### 3. CORS Configuration

**Remote Apps:**
```typescript
server: {
    cors: true,
    headers: {
        'Access-Control-Allow-Origin': '*'
    }
}
```

**Production:**
- Lock down allowed origins
- Whitelist specific domains
- Remove wildcard (`*`)

### 4. Token Refresh

**Server-Side Only:**
- Refresh tokens never exposed to client
- Server utility handles refresh
- Automatic retry logic
- Error handling for expired refresh tokens

## Build & Deployment

### Monorepo Structure

**Tool:** Turborepo
- Parallel builds
- Dependency graph awareness
- Caching for faster builds
- Task pipeline orchestration

**Workspace Management:** pnpm
- Workspace protocol for shared packages
- Hoisted dependencies
- Isolated node_modules per app

### Build Pipeline

```json
{
    "build": {
        "dependsOn": ["^build"],
        "outputs": [".output/**"]
    }
}
```

1. **shared-auth** builds first (dependency)
2. **All apps** build in parallel
3. Output to `.output` directory per app

### Deployment Strategies

#### Option 1: Separate Deployments
- Each app deployed independently
- Different domains/subdomains
- Update CORS and postMessage origins
- Environment-specific URLs

#### Option 2: Monolithic
- All apps behind single gateway
- Path-based routing
- Shared domain
- Simplified CORS

#### Option 3: Container Orchestration
- Docker containers per app
- Kubernetes/Docker Compose
- Service mesh for communication
- Environment variable injection

## Development Workflow

### Local Development

1. Start all apps: `pnpm dev`
2. Turborepo starts tasks in parallel
3. Each app watches for changes
4. HMR enabled for all apps
5. Shared package changes trigger rebuilds

### Adding a New Remote

1. Copy existing remote app structure
2. Update `pnpm-workspace.yaml`
3. Configure unique port
4. Add to turbo.json
5. Create container page in host
6. Update host's runtimeConfig

### Debugging

**Host App:**
- Server logs for auth issues
- Network tab for Auth0 calls
- Check session cookies

**Remote Apps:**
- Console logs for postMessage events
- LocalStorage inspection
- Check iframe CSP/CORS errors

**Sync Issues:**
- Verify origins match exactly
- Check message payload structure
- Monitor periodic sync interval
- Validate event listeners attached

## Performance Considerations

### iframe Loading
- Lazy load remotes on demand
- Preload critical remotes
- Optimize remote bundle size
- Consider skeleton loading states

### Auth Sync
- 5-second periodic sync (configurable)
- Debounce rapid changes
- Skip sync if unchanged
- Use efficient serialization

### Token Management
- Refresh proactively (before expiry)
- Cache refresh tokens securely
- Minimize Auth0 API calls
- Handle offline scenarios

## Future Enhancements

### Potential Improvements

1. **Module Federation**
   - Replace iframes with webpack Module Federation
   - Share dependencies across apps
   - Faster loading and smaller bundles

2. **Advanced State Sync**
   - Broadcast Channel API for same-origin
   - ServiceWorker for cross-tab sync
   - Realtime updates via WebSockets

3. **Enhanced Security**
   - Implement CSP headers
   - Token rotation strategies
   - Fingerprinting for device trust

4. **Monitoring**
   - Auth event tracking
   - Error logging (Sentry)
   - Performance monitoring
   - User analytics

5. **Testing**
   - E2E tests for auth flows
   - Unit tests for composables
   - Integration tests for sync
   - Security testing (OWASP)

## Limitations & Trade-offs

### Current Limitations

1. **iframe Constraints**
   - Height synchronization required
   - Additional overhead
   - Browser compatibility concerns
   - Mobile viewport challenges

2. **Token Storage**
   - localStorage in remotes (XSS vulnerable)
   - No secure alternative for cross-origin
   - Requires trust in remote code

3. **Scalability**
   - Periodic sync creates overhead
   - Multiple iframes increase memory
   - postMessage serialization costs

### Design Trade-offs

| Aspect | Choice | Alternative | Reason |
|--------|--------|-------------|--------|
| Integration | iframe | Module Federation | Isolation, Independence |
| Auth Storage | httpOnly cookies | localStorage | Security |
| Sync Method | postMessage | BroadcastChannel | Cross-origin support |
| Token Refresh | Server-side | Client-side | Security |
| Monorepo | Turborepo | Nx, Lerna | Performance, DX |

## Conclusion

This architecture provides a robust foundation for microfrontends with centralized authentication. The iframe-based approach offers strong isolation while the shared package system enables code reuse. The auth synchronization mechanism ensures consistent user experience across all applications.

The system is production-ready with proper environment configuration and security hardening (HTTPS, origin restrictions, CSP headers).
