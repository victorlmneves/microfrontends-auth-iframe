<script setup lang="ts">
const { status } = useAuth()
const isAuthenticated = computed(() => status.value === 'authenticated')
</script>

<template>
    <div id="remote-app-1">
        <h2>Remote App 1</h2>
        <p v-if="isAuthenticated">Authenticated in Remote 1</p>
        <p v-else>Not authenticated in Remote 1</p>

        <!-- Remote specific content -->
        <NuxtPage />
    </div>
</template>
