export default defineNuxtPlugin(async (nuxtApp) => {
    if (process.client) {
        // Remotes loading system
        const federationManager = {
            remotes: new Map(),

            async loadRemote(remoteName: string, remoteUrl: string) {
                if (this.remotes.has(remoteName)) {
                    return this.remotes.get(remoteName)
                }

                try {
                    console.log(`Loading remote: ${remoteName} from ${remoteUrl}`)

                    // Load the remoteEntry.js
                    await this.loadScript(remoteUrl)

                    // Initialize the remote container
                    const container = window[remoteName]

                    if (!container) {
                        throw new Error(`Remote ${remoteName} not found in window`)
                    }

                    // Initialize the container
                    await container.init(__webpack_share_scopes__.default)

                    this.remotes.set(remoteName, container)

                    return container
                } catch (error) {
                    console.error(`Failed to load remote ${remoteName}:`, error)

                    throw error
                }
            },

            async loadScript(src: string): Promise<void> {
                return new Promise((resolve, reject) => {
                    const script = document.createElement('script')
                    script.src = src
                    script.type = 'text/javascript'
                    script.async = true

                    script.onload = () => resolve()
                    script.onerror = (error) => reject(new Error(`Failed to load script: ${src}`))

                    document.head.appendChild(script)
                })
            },

            async getModule(remoteName: string, modulePath: string) {
                const container = await this.loadRemote(remoteName, `${useRuntimeConfig().public.remotes[remoteName]}/remoteEntry.js`)
                const factory = await container.get(modulePath)
                const Module = factory()

                return Module
            },

            // Sync authentication with remotes
            syncAuth(authData: { token: string; user: any }) {
                // Store in localStorage for sharing
                localStorage.setItem('federation_auth_token', authData.token)
                localStorage.setItem('federation_auth_user', JSON.stringify(authData.user))

                // Send to all loaded remotes via event
                window.dispatchEvent(
                    new CustomEvent('federation:auth:sync', {
                        detail: authData,
                    })
                )
            },

            // Clear authentication
            clearAuth() {
                localStorage.removeItem('federation_auth_token')
                localStorage.removeItem('federation_auth_user')
                window.dispatchEvent(new CustomEvent('federation:auth:clear'))
            },
        }

        // Monitor authentication changes
        const { status, data } = useAuth()

        watch(
            [status, data],
            ([newStatus, newData]) => {
                if (newStatus === 'authenticated' && newData) {
                    federationManager.syncAuth({
                        token: newData.token || '',
                        user: newData.user,
                    })
                } else if (newStatus === 'unauthenticated') {
                    federationManager.clearAuth()
                }
            },
            { immediate: true }
        )

        return {
            provide: {
                federation: federationManager,
            },
        }
    }
})
