import { defineNuxtConfig } from 'nuxt/config'

const sidebaseConfig = {
    isEnabled: true,
    baseUrl: process.env.NUXT_AUTH_ORIGIN ? `${process.env.NUXT_AUTH_ORIGIN}/api/auth` : 'http://localhost:3000/api/auth',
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

    ssr: true,

    modules: ['@sidebase/nuxt-auth', '@nuxt/devtools', '@pinia/nuxt'],

    auth: { ...sidebaseConfig },

    vite: {
        build: {
            target: 'esnext',
        },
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
            AUTH_ORIGIN: process.env.NUXT_AUTH_ORIGIN || 'http://localhost:3000',
        },
        remotes: {
            remote1: process.env.REMOTE_APP_1_URL || 'http://localhost:3001',
            remote2: process.env.REMOTE_APP_2_URL || 'http://localhost:3002',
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
