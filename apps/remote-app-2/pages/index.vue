<script setup lang="ts">
const { status, data } = useAuth()
</script>

<template>
    <div>
        <div v-if="status === 'authenticated'">
            <h2>Remote App 2 Protected Content</h2>
            <p>Your email: {{ data?.user?.email }}</p>
        </div>
    </div>
</template>

