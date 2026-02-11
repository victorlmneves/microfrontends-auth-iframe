import { defineNuxtConfig } from 'nuxt/config'

export default defineNuxtConfig({
    compatibilityDate: '2026-02-10',

    ssr: false,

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
        enableGlobalAppMiddleware: false,
        globalAppMiddleware: {
            isEnabled: false,
        },
    },

    runtimeConfig: {
        public: {
            hostUrl: process.env.HOST_URL || 'http://localhost:3000',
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
