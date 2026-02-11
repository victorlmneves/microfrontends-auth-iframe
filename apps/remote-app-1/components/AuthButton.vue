<script setup lang="ts">
const { status, signIn, signOut } = useAuth()
</script>

<template>
    <div class="auth-button">
        <button v-if="status === 'authenticated'" @click="signOut">Sign Out</button>
        <button v-else @click="signIn('auth0')">Sign In</button>
    </div>
</template>

<style scoped>
.auth-button button {
    padding: 10px 20px;
    background-color: #42b983;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
}

.auth-button button:hover {
    background-color: #359268;
}
</style>
