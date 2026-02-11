<script setup lang="ts">
const { status } = useAuth()
const isAuthenticated = computed(() => status.value === 'authenticated')
</script>

<template>
    <div id="remote-app-2">
        <h2>Remote App 2</h2>
        <p v-if="isAuthenticated">Authenticated in Remote 2</p>
        <p v-else>Not authenticated in Remote 2</p>

        <!-- Remote specific content -->
        <NuxtPage />
    </div>
</template>
