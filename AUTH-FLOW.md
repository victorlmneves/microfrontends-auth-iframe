# Authentication Flow Documentation

Detailed documentation of authentication flows in the microfrontends architecture.

## Table of Contents

- [Overview](#overview)
- [Initial Authentication](#initial-authentication)
- [Cross-App Synchronization](#cross-app-synchronization)
- [Token Refresh Flow](#token-refresh-flow)
- [Logout Flow](#logout-flow)
- [Edge Cases](#edge-cases)
- [Sequence Diagrams](#sequence-diagrams)

## Overview

The authentication system uses Auth0 as the identity provider with a centralized authentication model. The host application manages the authentication lifecycle, and remote applications receive auth state through secure communication channels.

### Key Principles

1. **Single Source of Truth**: Host app manages authentication
2. **Unidirectional Flow**: Auth state flows from host to remotes
3. **Secure Token Storage**: httpOnly cookies in host, localStorage in remotes
4. **Automatic Sync**: Real-time and periodic synchronization
5. **Graceful Degradation**: Remotes can operate independently if needed

## Initial Authentication

### Flow: User First Visit

```
┌──────┐         ┌──────┐         ┌──────────┐         ┌─────────┐
│ User │         │ Host │         │  Auth0   │         │ Remote  │
└──┬───┘         └──┬───┘         └────┬─────┘         └────┬────┘
   │                │                  │                     │
   │  Visit Host    │                  │                     │
   ├───────────────>│                  │                     │
   │                │                  │                     │
   │  Not logged in │                  │                     │
   │  Show login    │                  │                     │
   │<───────────────┤                  │                     │
   │                │                  │                     │
   │  Click Login   │                  │                     │
   ├───────────────>│                  │                     │
   │                │                  │                     │
   │                │ Redirect to Auth0│                     │
   │                ├─────────────────>│                     │
   │                │                  │                     │
   │  Auth0 Login Page                 │                     │
   │<──────────────────────────────────┤                     │
   │                │                  │                     │
   │  Enter Credentials                │                     │
   ├──────────────────────────────────>│                     │
   │                │                  │                     │
   │                │                  │ Validate            │
   │                │                  │ Credentials         │
   │                │                  │                     │
   │                │  Callback with   │                     │
   │                │  Authorization   │                     │
   │                │  Code            │                     │
   │                │<─────────────────┤                     │
   │                │                  │                     │
   │                │  Exchange code   │                     │
   │                │  for tokens      │                     │
   │                ├─────────────────>│                     │
   │                │                  │                     │
   │                │  Access Token    │                     │
   │                │  Refresh Token   │                     │
   │                │  ID Token        │                     │
   │                │<─────────────────┤                     │
   │                │                  │                     │
   │                │ Create Session   │                     │
   │                │ (httpOnly cookie)│                     │
   │                │                  │                     │
   │  Redirect to   │                  │                     │
   │  Protected Page│                  │                     │
   │<───────────────┤                  │                     │
   │                │                  │                     │
   │  Navigate to   │                  │                     │
   │  Remote Page   │                  │                     │
   ├───────────────>│                  │                     │
   │                │                  │                     │
   │  Load iframe   │                  │                     │
   │  with Remote   │                  │                     │
   │<───────────────┤                  │                     │
   │                │                  │                     │
   │                │  Sync Auth       │                     │
   │                │  (postMessage)   │                     │
   │                ├─────────────────────────────────────────>│
   │                │                  │                     │
   │                │                  │  Store in           │
   │                │                  │  localStorage       │
   │                │                  │                     │
   │                │  Remote renders with protected content │
   │<───────────────────────────────────────────────────────┤
   │                │                  │                     │
```

### Step-by-Step Process

#### 1. User Visits Host Application

**File:** [`apps/host-app/pages/index.vue`](apps/host-app/pages/index.vue)

```typescript
const { status, data } = useAuth()
// status: 'unauthenticated'
```

User sees unauthenticated state, login button displayed.

#### 2. User Clicks Login

**Trigger:** User action → calls `signIn('auth0')`

**File:** [`apps/host-app/server/api/auth/[...].ts`](apps/host-app/server/api/auth/[...].ts)

NuxtAuthHandler redirects to Auth0:
```
https://your-tenant.auth0.com/authorize?
  client_id=xxx
  &redirect_uri=http://localhost:3000/api/auth/callback
  &response_type=code
  &scope=openid profile email offline_access
  &audience=https://api.yourdomain.com
```

#### 3. Auth0 Authentication

User enters credentials on Auth0 hosted login page.
Auth0 validates and returns authorization code in callback.

#### 4. Token Exchange

**File:** [`apps/host-app/server/api/auth/[...].ts`](apps/host-app/server/api/auth/[...].ts)

```typescript
// NuxtAuth automatically exchanges code for tokens
callbacks: {
    async jwt({ token, account }) {
        if (account) {
            token.accessToken = account.access_token
            token.idToken = account.id_token
            token.refreshToken = account.refresh_token
            token.expiresAt = account.expires_at
        }
        return token
    }
}
```

#### 5. Session Creation

NuxtAuth creates encrypted session cookie:
- Name: `next-auth.session-token` (or similar)
- Flags: httpOnly, secure (in production), sameSite
- Contains: Encrypted JWT with user info and tokens

#### 6. User Authenticated

Host app now renders authenticated content:
```typescript
const { status, data } = useAuth()
// status: 'authenticated'
// data: { user: {...}, accessToken: '...' }
```

## Cross-App Synchronization

### Flow: Host to Remote Auth Sync

```
┌──────────────┐                    ┌───────────────┐
│   Host App   │                    │  Remote App   │
│   (Window)   │                    │   (iframe)    │
└──────┬───────┘                    └───────┬───────┘
       │                                     │
       │  1. User navigates to remote page   │
       │                                     │
       │<────────────────────────────────────┤
       │                                     │
       │  2. Load iframe with remote URL     │
       ├────────────────────────────────────>│
       │                                     │
       │                          3. iframe onload event
       │                                     │
       │  4. syncAuthToIframe()              │
       │                                     │
       │  5. Get session from useAuth()      │
       │                                     │
       │  6. postMessage({                   │
       │      type: 'auth:sync',             │
       │      payload: {                     │
       │        token: 'xxx',                │
       │        user: {name, email}          │
       │      }                              │
       │    }, 'http://localhost:3001')      │
       ├────────────────────────────────────>│
       │                                     │
       │              7. Validate origin     │
       │              8. Store in localStorage
       │              9. Update reactive state
       │              10. Trigger re-render  │
       │                                     │
       │  11. Render protected content       │
       │<────────────────────────────────────┤
       │                                     │
```

### Implementation Details

#### Host: Sync on iframe Load

**File:** [`apps/host-app/pages/remote1.vue`](apps/host-app/pages/remote1.vue)

```typescript
const syncAuthToIframe = () => {
    if (iframeRef.value?.contentWindow && 
        status.value === 'authenticated' && 
        session.value) {
        
        // Create safe serializable session
        const safeSession = {
            token: (session.value as any).accessToken,
            user: session.value.user ? {
                name: session.value.user.name,
                email: session.value.user.email,
                image: session.value.user.image,
            } : null,
        }

        // Send via postMessage
        iframeRef.value.contentWindow.postMessage(
            {
                type: 'auth:sync',
                payload: safeSession,
            },
            'http://localhost:3001'  // Target origin
        )
    }
}

const handleIframeLoad = () => {
    syncAuthToIframe()
}

// Watch for auth changes
watch([session, status], () => {
    syncAuthToIframe()
})

// Periodic sync every 5 seconds
onMounted(() => {
    setInterval(syncAuthToIframe, 5000)
})
```

#### Remote: Receive and Store

**File:** [`apps/remote-app-1/plugins/auth.client.ts`](apps/remote-app-1/plugins/auth.client.ts)

```typescript
const authManager = {
    token: ref<string | null>(null),
    user: ref<any>(null),

    init() {
        // Listen for postMessage from host
        window.addEventListener('message', (event) => {
            // Validate origin
            if (event.origin !== 'http://localhost:3000') {
                return
            }

            // Process auth sync
            if (event.data.type === 'auth:sync') {
                this.setAuth(event.data.payload)
            }
        })
    },

    setAuth(authData: { token: string; user: any }) {
        this.token.value = authData.token
        this.user.value = authData.user

        // Persist to localStorage
        localStorage.setItem('federation_auth_token', authData.token)
        localStorage.setItem('federation_auth_user', JSON.stringify(authData.user))
    }
}
```

## Token Refresh Flow

### Flow: Automatic Token Refresh

```
┌──────────────┐         ┌─────────────────┐         ┌──────────┐
│   useAuth()  │         │  JWT Callback   │         │  Auth0   │
└──────┬───────┘         └────────┬────────┘         └────┬─────┘
       │                          │                       │
       │  Session access          │                       │
       ├─────────────────────────>│                       │
       │                          │                       │
       │                 Check token expiry               │
       │                 if (now > expiresAt)             │
       │                          │                       │
       │                 Call refreshToken()              │
       │                          ├──────────────────────>│
       │                          │                       │
       │                          │  POST /oauth/token    │
       │                          │  grant_type=refresh   │
       │                          │  refresh_token=xxx    │
       │                          │                       │
       │                          │  New tokens           │
       │                          │<──────────────────────┤
       │                          │                       │
       │                 Update token in JWT              │
       │                 Return new session               │
       │                          │                       │
       │  Updated session         │                       │
       │<─────────────────────────┤                       │
       │                          │                       │
       │  Trigger watchers        │                       │
       │  → syncAuthToIframe()    │                       │
       │                          │                       │
```

### Implementation

#### JWT Callback with Refresh Logic

**File:** [`apps/host-app/server/api/auth/[...].ts`](apps/host-app/server/api/auth/[...].ts)

```typescript
callbacks: {
    async jwt({ token, account }) {
        // Calculate expiry
        let expiryDate = (account?.expires_at ?? token?.expiresAt ?? 0) * 1000
        const currentDate = Date.now()

        // If token expired
        if (currentDate > expiryDate && expiryDate > 0) {
            if (!token?.refreshToken) {
                throw new Error('Missing refresh token')
            }

            // Refresh the token
            const result = await refreshToken(token.refreshToken)

            if (result.error) {
                return { ...token, error: result.error }
            }

            return {
                ...token,
                accessToken: result.accessToken,
                idToken: result.idToken,
                refreshToken: result.refreshToken,
                expiresAt: result.expiresAt,
            }
        }

        return token
    }
}
```

#### Refresh Token Utility

**File:** [`apps/host-app/server/utils/refreshToken.ts`](apps/host-app/server/utils/refreshToken.ts)

```typescript
export async function refreshToken(refreshToken: string) {
    const tokenURL = `${AUTH0_ISSUER_BASE_URL}/oauth/token`
    
    const requestBody = {
        client_id: AUTH0_CLIENT_ID!,
        client_secret: AUTH0_CLIENT_SECRET!,
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
        scope: SCOPE,
    }

    const response = await fetch(tokenURL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams(requestBody),
    })

    const tokens = await response.json()

    return {
        accessToken: tokens.access_token,
        idToken: tokens.id_token,
        refreshToken: refreshToken,  // Keep original
        expiresAt: Math.floor(Date.now() / 1000) + tokens.expires_in,
    }
}
```

### Trigger Points for Refresh

1. **Automatic (Preferred)**: JWT callback checks expiry on each request
2. **Manual**: Call `update({ forceRefresh: true })`
3. **Proactive**: Backend can refresh before expiry

### Refresh Cascade

When host refreshes token:
1. JWT callback updates session
2. Session watcher in host detects change
3. `syncAuthToIframe()` called
4. New token sent to remotes via postMessage
5. Remotes update localStorage
6. All apps now have fresh token

## Logout Flow

### Flow: User-Initiated Logout

```
┌──────┐     ┌────────┐    ┌──────┐    ┌─────────┐
│ User │     │ Remote │    │ Host │    │  Auth0  │
└──┬───┘     └───┬────┘    └───┬──┘    └────┬────┘
   │             │             │            │
   │ Click       │             │            │
   │ Logout      │             │            │
   ├────────────>│             │            │
   │             │             │            │
   │       Clear │             │            │
   │       localStorage        │            │
   │             │             │            │
   │       Redirect to         │            │
   │       host logout         │            │
   │             ├────────────>│            │
   │             │             │            │
   │             │      Call   │            │
   │             │      signOut()           │
   │             │             │            │
   │             │      Clear  │            │
   │             │      session│            │
   │             │             │            │
   │             │      Redirect to         │
   │             │      Auth0 logout        │
   │             │             ├───────────>│
   │             │             │            │
   │             │             │   Clear    │
   │             │             │   Auth0    │
   │             │             │   session  │
   │             │             │            │
   │             │      Redirect back       │
   │<───────────────────────────────────────┤
   │             │             │            │
```

### Implementation

#### Remote Logout

**File:** [`apps/remote-app-1/components/RemoteApp.vue`](apps/remote-app-1/components/RemoteApp.vue)

```typescript
const logout = () => {
    // Clear local auth state
    nuxtApp.$remoteAuth.clearAuth()
    
    // Redirect to host logout
    const hostUrl = window.location.origin.replace(/remote1/, '')
    window.location.href = `${hostUrl}/api/auth/signout`
}
```

#### Host Logout

Uses built-in NuxtAuth signOut:
```typescript
const { signOut } = useAuth()

// This will:
// 1. Clear server session
// 2. Clear cookies
// 3. Redirect to Auth0 logout (if idpLogout: true)
// 4. Auth0 clears its session
// 5. Redirect back to app
```

### Logout Cleanup Checklist

- ✅ Remote localStorage cleared
- ✅ Host session cookie cleared
- ✅ Auth0 session cleared (if idpLogout enabled)
- ✅ postMessage stops sending auth
- ✅ Protected routes become inaccessible

## Edge Cases

### 1. Remote Accessed Directly

**Scenario:** User navigates directly to http://localhost:3001

**Behavior:**
1. Remote loads without iframe context
2. `auth.client.ts` plugin initializes
3. Checks localStorage for existing auth
4. If found: Uses cached auth
5. If not found: Shows login prompt
6. Login button redirects to host

**Implementation:**
```typescript
// Remote login handler
const login = () => {
    const hostUrl = 'http://localhost:3000'
    const returnUrl = encodeURIComponent(window.location.href)
    window.location.href = `${hostUrl}/api/auth/signin?callbackUrl=${returnUrl}`
}
```

### 2. Token Expires in Remote

**Scenario:** User stays on remote page, token expires

**Behavior:**
1. Host's JWT callback refreshes token automatically
2. Watcher triggers sync
3. postMessage sends new token
4. Remote updates localStorage
5. User experience uninterrupted

**If Host is Closed:**
- Remote uses cached token until it expires
- After expiry, shows re-login prompt
- Redirects to host for fresh auth

### 3. Multiple Tabs

**Scenario:** User opens host in multiple tabs

**Behavior:**
- Each tab has independent session
- Sessions share Auth0 session (SSO)
- Token refresh in one tab doesn't affect others
- Consider implementing BroadcastChannel for sync

### 4. Network Failure During Refresh

**Scenario:** Token refresh request fails

**Behavior:**
```typescript
if (result.error) {
    return { ...token, error: 'RefreshAccessTokenError' }
}
```

User sees error state, must re-authenticate.

### 5. CORS/CSP Violations

**Scenario:** postMessage blocked by CSP

**Prevention:**
```html
<!-- Add to nuxt.config.ts -->
meta: [
    {
        'http-equiv': 'Content-Security-Policy',
        content: "frame-src http://localhost:3001 http://localhost:3002;"
    }
]
```

### 6. localStorage Disabled

**Scenario:** User has localStorage disabled/blocked

**Fallback:**
- Remote plugin detects localStorage unavailable
- Falls back to in-memory state (lost on refresh)
- Consider using sessionStorage as fallback

## Sequence Diagrams

### Complete Authentication Cycle

```
User → Host → Auth0 → Host → Remote
  │      │      │      │       │
  │      │      │      │       │
  1. Visit host app              
  │─-───>│      │      │       │
  │      │      │      │       │
  2. Not authenticated, show login
  │<───-─│      │      │       │
  │      │      │      │       │
  3. Click login button
  │──-──>│      │      │       │
  │      │      │      │       │
  4. Redirect to Auth0
  │      │──-──>│      │       │
  │      │      │      │       │
  5. Authenticate
  │──────-─────>│      │       │
  │      │      │      │       │
  6. Return with code
  │      │<──-──│      │       │
  │      │      │      │       │
  7. Exchange for tokens
  │      │──-──>│      │       │
  │      │<──-──│      │       │
  │      │      │      │       │
  8. Create session
  │      │      │      │       │
  │      │      │      │       │
  9. Navigate to remote
  │──-──>│      │      │       │
  │      │      │      │       │
  10. Load iframe
  │<──-──│      │      │       │
  │      │      │      │──────>│
  │      │      │      │       │
  11. Sync auth
  │      │      │      │──────>│
  │      │      │      │       │
  12. Render protected
  │<─────────--────────────────┤
```

## Security Considerations

### Token Exposure

**Host:**
- ✅ Tokens in httpOnly cookies
- ✅ Not accessible to JavaScript
- ✅ CSRF protection via sameSite

**Remote:**
- ⚠️ Tokens in localStorage (XSS risk)
- ✅ Origin validation on postMessage
- 🔒 Use short-lived tokens

### postMessage Security

**Always validate origin:**
```typescript
window.addEventListener('message', (event) => {
    // CRITICAL: Check origin
    if (event.origin !== 'https://expected-origin.com') {
        return  // Ignore message
    }
    // Process message
})
```

**Specify target origin:**
```typescript
iframe.contentWindow.postMessage(
    data,
    'https://specific-origin.com'  // Never use '*'
)
```

### Token Lifetime

**Recommendations:**
- Access token: 15-60 minutes
- Refresh token: 7-90 days
- Regular rotation
- Revocation on logout

## Performance Optimizations

1. **Lazy iframe loading**: Load remotes on demand
2. **Debounce sync**: Avoid excessive postMessage calls
3. **Cache validation**: Skip sync if token unchanged
4. **Conditional refresh**: Only refresh when needed
5. **Efficient serialization**: Send minimal user data

## Monitoring & Debugging

### Enable Debug Logging

```typescript
// In host app
if (process.dev) {
    window.addEventListener('message', (event) => {
        console.log('[AUTH] postMessage received:', event.data)
    })
}
```

### Key Metrics to Track

- Authentication success rate
- Token refresh frequency
- Sync message count
- Failed postMessage attempts
- Session duration

### Common Debug Points

1. Check session cookie exists
2. Verify token not expired
3. Inspect postMessage in DevTools
4. Check localStorage in iframe
5. Monitor network requests to Auth0

---

This authentication flow documentation provides a comprehensive understanding of how auth works across the microfrontends architecture. For implementation details, see [ARCHITECTURE.md](./ARCHITECTURE.md).
