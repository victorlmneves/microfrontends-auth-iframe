export default defineNuxtPlugin(async (nuxtApp) => {
    if (process.client) {
        const { data, status } = useAuth()

        // Sync authentication with remotes
        const syncAuth = () => {
            if (status.value === 'authenticated' && data.value) {
                const authData = {
                    token: (data.value as any).accessToken,
                    user: data.value.user,
                }

                // Store in localStorage
                localStorage.setItem('federation_auth_token', authData.token)
                localStorage.setItem('federation_auth_user', JSON.stringify(authData.user))

                // Send event to remotes
                window.dispatchEvent(
                    new CustomEvent('federation:auth:sync', {
                        detail: authData,
                    })
                )
            } else if (status.value === 'unauthenticated') {
                // Clear authentication
                localStorage.removeItem('federation_auth_token')
                localStorage.removeItem('federation_auth_user')

                // Send event to remotes
                window.dispatchEvent(new CustomEvent('federation:auth:clear'))
            }
        }

        // Sync when authentication changes
        watch([data, status], syncAuth, { immediate: true })

        // Sync periodically
        setInterval(syncAuth, 5000)
    }
})
