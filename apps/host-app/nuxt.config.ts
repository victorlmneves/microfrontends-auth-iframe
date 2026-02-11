import { defineNuxtConfig } from 'nuxt/config'

const sidebaseConfig = {
    isEnabled: true,
    provider: {
        type: 'authjs',
    },
    sessionRefresh: {
        enablePeriodically: false,
        enableOnWindowFocus: false,
    },
    disableServerSideAuth: false,
    exclude: ['/auth/logout'],
}

export default defineNuxtConfig({
    compatibilityDate: '2026-02-10',

    ssr: false,

    modules: ['@sidebase/nuxt-auth', '@nuxt/devtools', '@pinia/nuxt'],

    auth: { ...sidebaseConfig },

    vite: {
        build: {
            target: 'esnext',
        },
    },

    runtimeConfig: {
        AUTH0_AUDIENCE: '',
        AUTH0_CLIENT_ID: '',
        AUTH0_CLIENT_SECRET: '',
        AUTH0_ENCRYPTION_SECRET: '',
        AUTH0_ISSUER_BASE_URL: '',
        AUTH0_SCOPE: 'openid profile email offline_access',
        public: {
            AUTH0_ISSUER_BASE_URL: process.env.NUXT_AUTH0_ISSUER_BASE_URL,
            AUTH_ORIGIN: '',
        },
        remotes: {
            remote1: process.env.REMOTE1_URL || 'http://localhost:3001',
            remote2: process.env.REMOTE2_URL || 'http://localhost:3002',
        },
    },

    nitro: {
        experimental: {
            asyncContext: true,
        },
        externals: {
            inline: ['@originjs/vite-plugin-federation'],
        },
    },

    experimental: {
        externalVue: false,
    },

    devtools: {
        enabled: true,
    },
})
