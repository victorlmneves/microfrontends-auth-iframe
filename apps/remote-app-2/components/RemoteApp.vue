<script setup lang="ts">
const nuxtApp = useNuxtApp()
const { token, user, isAuthenticated } = nuxtApp.$remoteAuth

const login = () => {
    // Redirect to host for authentication
    const hostUrl = window.location.origin.replace(/remote2/, '')
    const returnUrl = encodeURIComponent(window.location.href)
    window.location.href = `${hostUrl}/api/auth/signin?callbackUrl=${returnUrl}`
}

const logout = () => {
    nuxtApp.$remoteAuth.clearAuth()
    const hostUrl = window.location.origin.replace(/remote2/, '')
    window.location.href = `${hostUrl}/api/auth/signout`
}
</script>

<template>
    <div class="remote-app">
        <div class="remote-header">
            <h2>Remote Application 2</h2>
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

        <div class="remote-content">
            <p>This is Remote Application 2, a federated micro-frontend.</p>
            <div v-if="isAuthenticated" class="protected-content">
                <h3>Protected Content</h3>
                <p>You can see this because you're authenticated!</p>
                <pre>{{ { user, token: token ? 'present' : 'none' } }}</pre>
            </div>
            <div v-else class="public-content">
                <p>Please authenticate through the host application to access protected features.</p>
            </div>
        </div>
    </div>
</template>

<style scoped>
.remote-app {
    padding: 20px;
    border: 2px solid #ff6b6b;
    border-radius: 8px;
    margin: 10px 0;
    background: #fff;
}

.remote-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 10px;
    border-bottom: 1px solid #eee;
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
    font-size: 14px;
}

.login-btn {
    background-color: #ff6b6b;
    color: white;
}

.login-btn:hover {
    background-color: #ee5a52;
}

.logout-btn {
    background-color: #ddd;
    color: #333;
}

.logout-btn:hover {
    background-color: #ccc;
}

.protected-content,
.public-content {
    margin-top: 15px;
    padding: 15px;
    background: #f9f9f9;
    border-radius: 4px;
}

pre {
    background: #f0f0f0;
    padding: 10px;
    border-radius: 4px;
    overflow-x: auto;
}
</style>
