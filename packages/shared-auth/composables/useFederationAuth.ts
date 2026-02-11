import { useAuth as useNuxtAuth } from '#imports'

export const useFederationAuth = () => {
    const nuxtAuth = useNuxtAuth()

    const syncWithFederation = () => {
        if (process.client && nuxtAuth.status.value === 'authenticated') {
            // Trigger event to synchronize with remotes
            window.dispatchEvent(
                new CustomEvent('federation:auth:sync', {
                    detail: {
                        token: nuxtAuth.data.value?.token || '',
                        user: nuxtAuth.data.value?.user,
                    },
                })
            )
        }
    }

    const redirectToHostLogin = (returnUrl?: string) => {
        if (process.client) {
            const hostUrl = window.location.origin.replace(/(remote1|remote2)/, '')
            const redirectUrl = returnUrl || window.location.href
            window.location.href = `${hostUrl}/api/auth/signin?callbackUrl=${encodeURIComponent(redirectUrl)}`
        }
    }

    return {
        ...nuxtAuth,
        syncWithFederation,
        redirectToHostLogin,
    }
}
