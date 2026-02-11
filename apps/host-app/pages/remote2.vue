<script setup lang="ts">
const remoteUrl = 'http://localhost:3002'
const iframeRef = ref<HTMLIFrameElement | null>(null)
const iframeHeight = ref('600px')

const iframeStyle = computed(() => ({
    width: '100%',
    height: iframeHeight.value,
    border: 'none',
}))

const { data: session, status } = useAuth()

// Sync auth to iframe
const syncAuthToIframe = () => {
    if (iframeRef.value?.contentWindow && status.value === 'authenticated' && session.value) {
        // Extract only serializable fields
        const safeSession = {
            token: (session.value as any).accessToken,
            user: session.value.user
                ? {
                    name: session.value.user.name,
                    email: session.value.user.email,
                    image: session.value.user.image,
                }
                : null,
        }

        iframeRef.value.contentWindow.postMessage(
            {
                type: 'auth:sync',
                payload: safeSession,
            },
            'http://localhost:3002'
        )
    }
}

const handleIframeLoad = () => {
    syncAuthToIframe()

    // Listen for height updates from iframe
    window.addEventListener('message', (event) => {
        if (event.origin === 'http://localhost:3002') {
            if (event.data.type === 'resize') {
                iframeHeight.value = `${event.data.height}px`
            }
        }
    })
}

// Watch for auth changes
watch([session, status], () => {
    syncAuthToIframe()
})

onMounted(() => {
    // Periodic sync
    setInterval(syncAuthToIframe, 5000)
})
</script>

<template>
    <div>
        <h2>Remote App 2 Container</h2>
        <iframe ref="iframeRef" :src="remoteUrl" @load="handleIframeLoad" frameborder="0" :style="iframeStyle" />
    </div>
</template>
