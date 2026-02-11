<script setup lang="ts">
const { status, data } = useAuth()
</script>

<template>
    <div>
        <h1>Host Application</h1>
        <p>This is the main host application with authentication.</p>

        <div v-if="status === 'authenticated'">
            <h2>Protected Content</h2>
            <p>Your email: {{ data?.user?.email }}</p>
        </div>
    </div>
</template>
