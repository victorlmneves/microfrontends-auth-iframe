import { useAuth as useSidebaseAuth } from '#imports'

export const useAuthentication = () => {
    const auth = useSidebaseAuth()

    //  Function to check authentication across apps
    const checkCrossAppAuth = async () => {
        if (process.client) {
            const token = localStorage.getItem('auth.token')

            if (token) {
                // Synchronize token across apps
                return token
            }
        }

        return null
    }

    return {
        ...auth,
        checkCrossAppAuth,
    }
}
