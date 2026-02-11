export default defineNuxtRouteMiddleware(async (to) => {
    const { status, data } = useAuth()

    // If not logged in, redirect to login page with callback to the original page
    if (status.value !== 'authenticated') {
        return navigateTo('/api/auth/signin?callbackUrl=' + to.path)
    }

    // Check if the token is valid
    const token = data.value?.token

    // If token is invalid or expired, redirect to login page with callback to the original page
    if (!token) {
        return navigateTo('/api/auth/signin?callbackUrl=' + to.path)
    }
})
