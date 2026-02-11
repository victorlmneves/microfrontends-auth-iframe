<script setup lang="ts">
const { status, data, signIn, signOut } = useAuth()
</script>

<template>
    <div class="layout">
        <header class="layout-header">
            <div class="layout-nav">
                <NuxtLink to="/">Home</NuxtLink>
                <NuxtLink to="/remote1">Remote 1</NuxtLink>
                <NuxtLink to="/remote2">Remote 2</NuxtLink>
                <div class="layout-auth-menu">
                    <template v-if="status === 'authenticated'">
                        <span>Welcome, {{ data?.user?.name || data?.user?.email }}</span>
                        <button @click="signOut">Sign Out</button>
                    </template>
                    <template v-else>
                        <button @click="signIn('auth0')">Sign In</button>
                        <NuxtLink to="/signup">Sign Up</NuxtLink>
                    </template>
                </div>
            </div>
        </header>
        <main class="layout-main">
            <slot />
            <NuxtPage />
        </main>
        <footer class="layout-footer">Microfrontends Auth — © 2026</footer>
    </div>
</template>

<style scoped>
.layout {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    background: #fafbfc;
}

.layout-header {
    background: #f5f5f7;
    padding: 16px 32px;
    border-bottom: 1px solid #e0e0e0;
}

.layout-nav {
    display: flex;
    gap: 32px;
    font-weight: 600;
    font-size: 1rem;
    align-items: center;
}

.layout-nav-info {
    font-weight: 400;
    color: #888;
    font-size: 0.95rem;
}

.layout-auth-menu {
    margin-left: auto;
    display: flex;
    gap: 16px;
    align-items: center;
}

.layout-main {
    flex: 1;
    padding: 32px;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
}

.layout-footer {
    background: #f5f5f7;
    padding: 12px 32px;
    border-top: 1px solid #e0e0e0;
    text-align: right;
    color: #888;
    font-size: 1rem;
}
</style>
