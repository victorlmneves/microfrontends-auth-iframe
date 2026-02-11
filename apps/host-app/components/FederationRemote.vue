<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick } from 'vue'

const props = withDefaults(
    defineProps<{
        remoteName: string
        moduleName: string
        componentProps: Record<string, any>
    }>(),
    {
        componentProps: () => ({}),
    }
)

const nuxtApp = useNuxtApp()
const containerRef = ref<HTMLElement>()
const loading = ref(true)
const error = ref<string>('')

let vueApp: any = null

const loadRemoteComponent = async () => {
    try {
        loading.value = true
        error.value = ''

        // Load manifest from remote module
        const module = await nuxtApp.$federation.getModule(props.remoteName, `./${props.moduleName}`)

        if (!module?.default) {
            throw new Error(`Module ${props.moduleName} not found in ${props.remoteName}`)
        }

        // Create a new Vue instance for the remote component
        const { createApp } = await import('vue')

        // Clear previous container
        if (vueApp) {
            vueApp.unmount()
        }

        // Create and mount the app
        await nextTick()

        vueApp = createApp(module.default, props.componentProps)

        // Share Nuxt providers
        vueApp.provide('$nuxt', nuxtApp)

        // If using Pinia, share the store
        if (nuxtApp.$pinia) {
            vueApp.use(nuxtApp.$pinia)
        }

        // Mount to the container
        vueApp.mount(containerRef.value!)

        loading.value = false
    } catch (err: any) {
        error.value = err.message
        loading.value = false

        console.error(`Failed to load ${props.moduleName}:`, err)
    }
}

const retry = () => {
    loadRemoteComponent()
}

onMounted(() => {
    loadRemoteComponent()
})

onUnmounted(() => {
    if (vueApp) {
        vueApp.unmount()
        vueApp = null
    }
})
</script>

<template>
    <div ref="containerRef" class="federation-remote">
        <div v-if="loading" class="loading-state">
            <div class="spinner"></div>
            <p>Loading {{ remoteName }}...</p>
        </div>
        <div v-else-if="error" class="error-state">
            <p>Error loading {{ remoteName }}:</p>
            <pre>{{ error }}</pre>
            <button @click="retry">Retry</button>
        </div>
    </div>
</template>

<style scoped>
.federation-remote {
    min-height: 200px;
    position: relative;
}

.loading-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 40px;
}

.spinner {
    width: 40px;
    height: 40px;
    border: 3px solid #f3f3f3;
    border-top: 3px solid #3498db;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin-bottom: 16px;
}

@keyframes spin {
    0% {
        transform: rotate(0deg);
    }
    100% {
        transform: rotate(360deg);
    }
}

.error-state {
    padding: 20px;
    background: #fee;
    border: 1px solid #fcc;
    border-radius: 4px;
}

.error-state pre {
    background: #fff;
    padding: 10px;
    border-radius: 4px;
    overflow: auto;
    font-size: 12px;
}
</style>
