<script setup lang="ts">
const nuxtApp = useNuxtApp()
const { token, user, isAuthenticated } = nuxtApp.$remoteAuth

const login = () => {
    // Redirect to host for authentication
    const hostUrl = window.location.origin.replace(/remote1/, '')
    const returnUrl = encodeURIComponent(window.location.href)
    window.location.href = `${hostUrl}/api/auth/signin?callbackUrl=${returnUrl}`
}

const logout = () => {
    nuxtApp.$remoteAuth.clearAuth()
    const hostUrl = window.location.origin.replace(/remote1/, '')
    window.location.href = `${hostUrl}/api/auth/signout`
}
</script>

<template>
    <div class="remote-app">
        <div class="remote-header">
            <h2>Remote Application 1</h2>
            <div class="auth-status">
                <span v-if="isAuthenticated">
                    👤 {{ user?.name || user?.email }}
                    <button @click="logout" class="logout-btn">Logout</button>
                </span>
                <span v-else>
                    🔒 Not authenticated
                    <button @click="login" class="login-btn">Login via Host</button>
                </span>
            </div>
        </div>

        <div v-if="isAuthenticated" class="protected-content">
            <h3>Protected Content</h3>
            <p>This content is only visible to authenticated users.</p>
            <p>Your email: {{ user?.email }}</p>

            <!-- Remote-specific content -->
            <slot />
        </div>

        <div v-else class="login-prompt">
            <p>Please authenticate to view this content.</p>
            <button @click="login" class="login-btn">Login with Auth0</button>
        </div>
    </div>
</template>

<style scoped>
.remote-app {
    padding: 20px;
    border: 2px solid #4caf50;
    border-radius: 8px;
    background: #f9fff9;
}

.remote-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 10px;
    border-bottom: 1px solid #ddd;
}

.auth-status {
    display: flex;
    align-items: center;
    gap: 10px;
}

.login-btn,
.logout-btn {
    padding: 8px 16px;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-weight: bold;
}

.login-btn {
    background: #4caf50;
    color: white;
}

.logout-btn {
    background: #f44336;
    color: white;
}

.protected-content {
    padding: 20px;
    background: white;
    border-radius: 4px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.login-prompt {
    text-align: center;
    padding: 40px;
    background: #fff3cd;
    border-radius: 4px;
}
</style>
