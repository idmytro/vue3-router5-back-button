// Type-checked by `npm run test:types`, never executed
import { createApp, defineComponent } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import VueRouterBackButton, { routerHistory, writeHistory } from '../..'

const router = createRouter({ history: createWebHistory(), routes: [] })
const app = createApp({})

app.use(VueRouterBackButton, { router, ignoreRoutesWithSameName: true })
app.use(routerHistory, { router })
router.afterEach(writeHistory)

defineComponent({
    computed: {
        path (): string {
            return this.$routerHistory.previous().path ?? '/'
        },
    },
})

// @ts-expect-error router is required
app.use(VueRouterBackButton, {})

// @ts-expect-error path can be empty
const path: string = routerHistory.previous().path
