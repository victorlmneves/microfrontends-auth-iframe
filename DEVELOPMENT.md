# Development Guide

Quick reference for developers working on this microfrontends project.

## Quick Start

```bash
# Install dependencies
pnpm install

# Start all apps
pnpm dev

# Build all apps
pnpm build
```

## Project Structure Reference

```
microfrontends-auth-iframe/
├── apps/
│   ├── host-app/              # Main container (Port 3000)
│   ├── remote-app-1/          # Microfrontend 1 (Port 3001)
│   └── remote-app-2/          # Microfrontend 2 (Port 3002)
├── packages/
│   └── shared-auth/           # Shared authentication utilities
├── scripts/
│   └── serve-remotes.js       # Remote serving script
└── [config files]
```

## Common Development Tasks

### Adding a New Page to Host

```bash
# Create new page
touch apps/host-app/pages/my-page.vue
```

```vue
<script setup lang="ts">
const { status, data } = useAuth()
</script>

<template>
    <div>
        <h1>My New Page</h1>
        <p v-if="status === 'authenticated'">
            Welcome, {{ data?.user?.name }}
        </p>
    </div>
</template>
```

### Adding a New Remote App

1. **Copy existing remote:**
```bash
cp -r apps/remote-app-1 apps/remote-app-3
```

2. **Update package.json:**
```json
{
    "name": "remote-app-3",
    "scripts": {
        "dev": "nuxt dev --port 3003"
    }
}
```

3. **Update host configuration:**
```typescript
// apps/host-app/nuxt.config.ts
runtimeConfig: {
    remotes: {
        remote1: 'http://localhost:3001',
        remote2: 'http://localhost:3002',
        remote3: 'http://localhost:3003',  // Add this
    }
}
```

4. **Create container page in host:**
```bash
touch apps/host-app/pages/remote3.vue
```

### Adding a Component to Shared Package

```bash
# Create new composable
touch packages/shared-auth/composables/useMyFeature.ts
```

```typescript
export const useMyFeature = () => {
    const { data } = useAuth()
    
    const myFunction = () => {
        // Your logic
    }
    
    return {
        myFunction
    }
}
```

**Use in any app:**
```typescript
import { useMyFeature } from 'shared-auth/composables/useMyFeature'

const { myFunction } = useMyFeature()
```

### Working with Auth

#### Check Authentication Status

```typescript
const { status, data, signIn, signOut } = useAuth()

// status: 'authenticated' | 'unauthenticated' | 'loading'
// data: { user: {...}, accessToken: '...' }
```

#### Protect a Page

```vue
<script setup lang="ts">
definePageMeta({
    middleware: 'auth'  // Requires authentication
})
</script>
```

#### Access User Info

```typescript
const { data: session } = useAuth()

const userName = computed(() => session.value?.user?.name)
const userEmail = computed(() => session.value?.user?.email)
```

#### Get Access Token

```typescript
const { data: session } = useAuth()

const token = computed(() => (session.value as any)?.accessToken)

// Use in API calls
const response = await fetch('/api/protected', {
    headers: {
        Authorization: `Bearer ${token.value}`
    }
})
```

### Testing Auth Flow

1. **Test Login:**
   - Visit http://localhost:3000
   - Click login
   - Should redirect to Auth0
   - After login, return to app

2. **Test Sync:**
   - Login to host
   - Navigate to remote1 or remote2
   - Check console for sync messages
   - Verify user info displayed

3. **Test Refresh:**
   - Wait for token to expire (or shorten expiry)
   - Make a request
   - Should auto-refresh without re-login

4. **Test Logout:**
   - Click logout from any app
   - Should clear all sessions
   - Redirect to public page

### Debugging Tips

#### Enable Debug Mode

```env
# .env file
DEBUG=nuxt:*,auth:*
NODE_ENV=development
```

#### Console Logging

```typescript
// In host app
watch(() => session.value, (newSession) => {
    console.log('Session changed:', newSession)
})

// In remote app
window.addEventListener('message', (event) => {
    console.log('Message received:', event)
})
```

#### Check Auth State

**Browser Console:**
```javascript
// Check host auth
useAuth()

// Check remote auth (in iframe)
$nuxt.$remoteAuth

// Check localStorage
localStorage.getItem('federation_auth_token')
localStorage.getItem('federation_auth_user')
```

#### Network Debugging

1. Open DevTools → Network
2. Filter by "auth"
3. Look for:
   - `/api/auth/session` - Session checks
   - `/oauth/token` - Token refresh
   - Auth0 domain - Auth requests

#### Common Issues

**"Callback URL mismatch"**
- Check Auth0 allowed callback URLs
- Verify exact URL match (including port)

**"postMessage not working"**
- Check origin validation
- Verify iframe is loaded
- Check browser console for errors

**"Token refresh failing"**
- Verify `offline_access` in scope
- Check refresh token grant enabled
- Review server logs

## Code Style & Conventions

### TypeScript

```typescript
// Use proper types
interface User {
    id: string
    name: string
    email: string
}

// Avoid 'any' when possible
const user: User = { ... }
```

### Vue Composition API

```vue
<script setup lang="ts">
// Preferred style
const count = ref(0)
const double = computed(() => count.value * 2)

// Use composables
const { data } = useAuth()
</script>
```

### File Naming

- **Pages:** kebab-case (e.g., `my-page.vue`)
- **Components:** PascalCase (e.g., `MyComponent.vue`)
- **Composables:** camelCase (e.g., `useMyComposable.ts`)
- **Utils:** camelCase (e.g., `formatDate.ts`)

### Component Structure

```vue
<script setup lang="ts">
// 1. Imports
import { ref } from 'vue'

// 2. Props/Emits
const props = defineProps<{
    title: string
}>()

// 3. Composables
const { data } = useAuth()

// 4. Reactive state
const count = ref(0)

// 5. Computed
const double = computed(() => count.value * 2)

// 6. Methods
const increment = () => {
    count.value++
}

// 7. Lifecycle hooks
onMounted(() => {
    console.log('Mounted')
})
</script>

<template>
    <!-- Template -->
</template>

<style scoped>
/* Styles */
</style>
```

## Environment Variables

### Required Variables

All apps need these Auth0 variables:

```env
AUTH0_CLIENT_ID=
AUTH0_CLIENT_SECRET=
AUTH0_ISSUER_BASE_URL=
AUTH0_AUDIENCE=
AUTH0_ENCRYPTION_SECRET=
AUTH0_SCOPE=openid profile email offline_access
```

### App-Specific Variables

**Host App:**
```env
NUXT_AUTH_ORIGIN=http://localhost:3000
REMOTE_APP_1_URL=http://localhost:3001
REMOTE_APP_2_URL=http://localhost:3002
```

**Remote Apps:**
```env
NUXT_AUTH_ORIGIN=http://localhost:3001  # Own URL
HOST_URL=http://localhost:3000           # Host URL
```

## Building & Deployment

### Local Build

```bash
# Build all apps
pnpm build

# Build specific app
cd apps/host-app
pnpm build
```

### Test Production Build

```bash
# Build first
pnpm build

# Start production server
cd apps/host-app
node .output/server/index.mjs
```

### Docker Build

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install -g pnpm && pnpm install
COPY . .
RUN pnpm build
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
```

## Testing Checklist

Before pushing code:

- [ ] All apps start successfully
- [ ] Login works
- [ ] Auth syncs to remotes
- [ ] Token refresh works
- [ ] Logout works
- [ ] No console errors
- [ ] No TypeScript errors
- [ ] Environment variables documented

## Useful Commands

```bash
# Clear all caches
rm -rf apps/*/.nuxt apps/*/.output

# Reinstall all dependencies
rm -rf node_modules apps/*/node_modules packages/*/node_modules
pnpm install

# Check for outdated packages
pnpm outdated

# Update packages
pnpm update

# Run specific app
cd apps/host-app && pnpm dev

# Build single app
cd apps/host-app && pnpm build

# Check TypeScript
pnpm exec tsc --noEmit

# Format code (if prettier is configured)
pnpm exec prettier --write .
```

## API Reference

### useAuth (Host & Remotes)

```typescript
const {
    status,        // 'authenticated' | 'unauthenticated' | 'loading'
    data,          // Session data { user, token }
    signIn,        // () => void - Trigger login
    signOut,       // () => void - Trigger logout
    update,        // (data) => void - Update session
} = useAuth()
```

### $remoteAuth (Remotes Only)

```typescript
const nuxtApp = useNuxtApp()
const {
    token,         // Ref<string | null>
    user,          // Ref<User | null>
    isAuthenticated, // ComputedRef<boolean>
} = nuxtApp.$remoteAuth
```

### useFederationAuth (Shared Package)

```typescript
const {
    syncWithFederation,    // () => void
    redirectToHostLogin,   // (returnUrl?) => void
    ...nuxtAuth           // All useAuth methods
} = useFederationAuth()
```

## Performance Tips

1. **Lazy load remotes**: Only load when needed
2. **Optimize images**: Use Nuxt Image module
3. **Code splitting**: Leverage Nuxt's automatic splitting
4. **Minimize postMessage**: Don't sync too frequently
5. **Cache API calls**: Use proper caching strategies

## Security Best Practices

1. **Never expose secrets**: Keep `.env` files private
2. **Validate origins**: Always check postMessage origins
3. **Use HTTPS**: In production deployments
4. **Short-lived tokens**: Keep access tokens brief
5. **Sanitize user input**: Prevent XSS attacks

## Resources

- [Nuxt 3 Docs](https://nuxt.com/docs)
- [Auth0 Docs](https://auth0.com/docs)
- [Nuxt Auth Docs](https://sidebase.io/nuxt-auth)
- [Turborepo Docs](https://turbo.build/repo/docs)
- [pnpm Docs](https://pnpm.io)

## Getting Help

1. Check documentation:
   - [README.md](./README.md) - Overview
   - [SETUP.md](./SETUP.md) - Setup guide
   - [ARCHITECTURE.md](./ARCHITECTURE.md) - Technical details
   - [AUTH-FLOW.md](./AUTH-FLOW.md) - Auth flow details

2. Check browser console for errors
3. Check server logs in terminal
4. Review Auth0 logs in dashboard
5. Search issues in dependencies

## Contributing

When adding features:

1. Follow existing patterns
2. Update documentation
3. Test thoroughly
4. Keep it simple
5. Document edge cases

---

Happy coding! 🚀
