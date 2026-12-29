import routerHistory from './history'
import writeHistory from './writeHistory'

export {
    routerHistory,
    writeHistory
}

export default {
    install (app, { router, ignoreRoutesWithSameName } = {}) {
        if (!router) {
            console.error('VueRouterBackButton: router is required on install')
            return
        }

        app.use(routerHistory, { router, ignoreRoutesWithSameName })
        router.afterEach(writeHistory)
    },
}
