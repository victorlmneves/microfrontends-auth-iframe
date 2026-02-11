export default defineNuxtPlugin((nuxtApp) => {
    if (process.client) {
        // Authentication Manager for remotes
        const authManager = {
            token: ref<string | null>(null),
            user: ref<any>(null),

            init() {
                // Try to get authentication from localStorage
                this.syncFromStorage()

                // Listen for host sync events
                window.addEventListener('federation:auth:sync', (event: any) => {
                    this.setAuth(event.detail)
                })

                window.addEventListener('federation:auth:clear', () => {
                    this.clearAuth()
                })
            },

            syncFromStorage() {
                const token = localStorage.getItem('federation_auth_token')
                const userStr = localStorage.getItem('federation_auth_user')

                if (token && userStr) {
                    try {
                        this.token.value = token
                        this.user.value = JSON.parse(userStr)
                    } catch (e) {
                        console.error('Failed to parse auth data:', e)
                    }
                }
            },

            setAuth(authData: { token: string; user: any }) {
                this.token.value = authData.token
                this.user.value = authData.user

                // Store locally
                localStorage.setItem('federation_auth_token', authData.token)
                localStorage.setItem('federation_auth_user', JSON.stringify(authData.user))
            },

            clearAuth() {
                this.token.value = null
                this.user.value = null
                localStorage.removeItem('federation_auth_token')
                localStorage.removeItem('federation_auth_user')
            },

            get isAuthenticated() {
                return computed(() => !!this.token.value)
            },
        }

        // Initialize
        authManager.init()

        // Provide to components
        return {
            provide: {
                remoteAuth: authManager,
            },
        }
    }
})
