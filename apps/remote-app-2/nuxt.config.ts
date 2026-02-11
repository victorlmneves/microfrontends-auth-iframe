import { defineNuxtConfig } from 'nuxt/config'

export default defineNuxtConfig({
    compatibilityDate: '2026-02-10',

    ssr: true,

    modules: ['@sidebase/nuxt-auth', '@pinia/nuxt'],

    vite: {
        build: {
            target: 'esnext',
            minify: false,
            cssCodeSplit: false,
            rollupOptions: {
                output: {
                    minifyInternalExports: false,
                },
            },
        },
        server: {
            cors: true,
            headers: {
                'Access-Control-Allow-Origin': '*',
            },
        },
    },

    auth: {
        baseURL: process.env.NUXT_AUTH_ORIGIN || 'http://localhost:3002',
        provider: {
            type: 'authjs',
        },
        sessionRefresh: {
            enablePeriodically: false,
            enableOnWindowFocus: false,
        },
        disableServerSideAuth: false,
        enableGlobalAppMiddleware: false,
        globalAppMiddleware: {
            isEnabled: false,
        },
            baseUrl: process.env.NUXT_AUTH_ORIGIN ? `${process.env.NUXT_AUTH_ORIGIN}/api/auth` : 'http://localhost:3002/api/auth',
            exclude: ['/auth/logout'],
    },

    runtimeConfig: {
        AUTH0_AUDIENCE: process.env.AUTH0_AUDIENCE,
        AUTH0_CLIENT_ID: process.env.AUTH0_CLIENT_ID,
        AUTH0_CLIENT_SECRET: process.env.AUTH0_CLIENT_SECRET,
        AUTH0_ENCRYPTION_SECRET: process.env.AUTH0_ENCRYPTION_SECRET,
        AUTH0_ISSUER_BASE_URL: process.env.AUTH0_ISSUER_BASE_URL,
        AUTH0_SCOPE: process.env.AUTH0_SCOPE || 'openid profile email offline_access',
        public: {
            AUTH0_ISSUER_BASE_URL: process.env.AUTH0_ISSUER_BASE_URL,
            AUTH_ORIGIN: process.env.NUXT_AUTH_ORIGIN || 'http://localhost:3002',
            hostUrl: process.env.HOST_URL || 'http://localhost:3000',
        },
        remotes: {
            remote1: process.env.REMOTE_APP_1_URL || 'http://localhost:3001',
            remote2: process.env.REMOTE_APP_2_URL || 'http://localhost:3002',
        },
    },

    // Configuration for Module Federation
    extends: [],

    // Expose as federated module
    experimental: {
        externalVue: false,
        clientFallback: true,
    },
})
