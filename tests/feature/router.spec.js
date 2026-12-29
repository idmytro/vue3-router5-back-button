import { createApp, h, nextTick, version } from 'vue'
import { createRouter, createWebHistory, isNavigationFailure, NavigationFailureType } from 'vue-router'
import VueRouterBackButton, { routerHistory, writeHistory } from '@/index'

const component = { render: () => null }

const routes = [
    {
        path : '/',
        component,
    },
    {
        path : '/:number(\\d.*)',
        component,
    },
    {
        path : '/home',
        component,
        name: 'home',
    },
    {
        path : '/dashboard/:section?',
        component,
        name: 'dashboard',
    },
    {
        path : '/index',
        component,
        name: 'index',
    },
    {
        path : '/show',
        component,
        name: 'show',
    },
    {
        path : '/edit',
        component,
        name: 'edit',
    },
]

describe('vue-router', () => {
    let app
    let $router
    let root

    const push = (path) => $router.push(path)
    const replace = (path) => $router.replace(path)

    // Browser navigation is asynchronous and doesn't return a promise
    const go = (delta) => new Promise((resolve) => {
        const stop = $router.afterEach((to, from, failure) => {
            stop()
            resolve(failure)
        })
        $router.go(delta)
    })

    const mount = async (options = {}) => {
        $router = createRouter({ history: createWebHistory(), routes })
        root = document.createElement('div')
        app = createApp({
            render () {
                return h('p', `${this.$routerHistory.hasPrevious()} ${this.$routerHistory.previous().path}`)
            },
        })
        app.use($router)
        app.use(VueRouterBackButton, { router: $router, ...options })
        app.mount(root)
        await $router.isReady()
    }

    const unmount = () => {
        app.unmount()
        $router.options.history.destroy()
    }

    beforeEach(async () => {
        window.history.pushState(null, '', '/')
        routerHistory.reset()
        await mount()
        routerHistory.reset()
    })

    afterEach(unmount)

    test('it can write history', async () => {
        await push('/index')

        expect(routerHistory.getHistory()).toContain('/index')
    })

    test('it goes back where you actually came from', async () => {
        await push('/index')
        await push('/show')
        await push('/edit')
        await push('/show')

        expect(routerHistory.previous().path).toEqual('/index')
    })

    test('it replaces the route when it was replaced', async () => {
        await push('/index')
        await push('/show')
        await replace('/edit')

        expect(routerHistory.previous().path).toEqual('/index')
        expect(routerHistory.current().path).toEqual('/edit')
        expect(routerHistory.getHistory()).toEqual([ '/index', '/edit' ])
    })

    test('it can replace the route when user went backward', async () => {
        await push('/dashboard')
        await push('/index')
        await push('/show')
        await push('/index')
        await replace('/edit')

        expect(routerHistory.previous().path).toEqual('/dashboard')
        expect(routerHistory.current().path).toEqual('/edit')
        expect(routerHistory.getHistory()).toEqual([ '/dashboard', '/edit' ])
    })

    test('it can go back to routes with the same name', async () => {
        routerHistory.ignoreRoutesWithSameName = false

        await push('/index')
        await push('/home')
        await push('/dashboard')
        await push('/dashboard/stats')
        await push('/dashboard/map')

        expect(routerHistory.previous().path).toEqual('/dashboard/stats')
    })

    test('it can ignore routes with the same name', async () => {
        routerHistory.ignoreRoutesWithSameName = true

        await push('/index')
        await push('/home')
        await push('/dashboard')
        await push('/dashboard/stats')
        await push('/dashboard/map')

        expect(routerHistory.previous().path).toEqual('/home')
    })

    test('it takes you forward', async () => {
        await push('/index')
        await push('/show')
        await push('/edit')
        await push('/show')

        expect(routerHistory.next().path).toEqual('/edit')
    })

    test('it rewrites history when you go forward', async () => {
        await push('/1')
        await push('/1.1')
        await push('/2')

        await push('/1.1')
        await push('/1')
        await push('/2')

        expect(routerHistory.previous().path).toEqual('/1')
        expect(routerHistory.next().path).toEqual(undefined)
    })

    test('it runs on the supported versions', () => {
        expect(version).toBe('3.5.48')
        expect(require('vue-router/package.json').version).toBe('5.7.6')
    })

    test('it installs $routerHistory on the app', () => {
        expect(app.config.globalProperties.$routerHistory).toBe(routerHistory)
    })

    test('it can be set up with the named exports', async () => {
        unmount()
        $router = createRouter({ history: createWebHistory(), routes })
        app = createApp(component)
        app.use($router).use(routerHistory, { router: $router })
        $router.afterEach(writeHistory)
        app.mount(root)
        await $router.isReady()

        await push('/index')
        await replace('/show')

        expect(routerHistory.getHistory()).toEqual([ '/', '/show' ])
    })

    test('it keeps every entry of regular navigations', async () => {
        await push('/index')
        await push('/show')
        await push('/edit')

        expect(routerHistory.getHistory()).toEqual([ '/index', '/show', '/edit' ])
        expect(routerHistory.current().path).toEqual('/edit')
    })

    test('it handles push with the replace option', async () => {
        await push('/index')
        await push('/show')
        await $router.push({ path: '/edit', replace: true })

        expect(routerHistory.getHistory()).toEqual([ '/index', '/edit' ])
    })

    test('it replaces the only entry', async () => {
        await push('/index')
        await replace('/show')

        expect(routerHistory.getHistory()).toEqual([ '/show' ])
        expect(routerHistory.hasPrevious()).toBe(false)
    })

    test('it drops the replaced route when replacing with a visited route', async () => {
        await push('/home')
        await push('/index')
        await push('/show')
        await replace('/home')

        expect(routerHistory.getHistory()).toEqual([ '/home', '/index' ])
        expect(routerHistory.current().path).toEqual('/home')
        expect(routerHistory.next().path).toEqual('/index')
    })

    test('it follows browser back and forward', async () => {
        await push('/index')
        await push('/show')
        await push('/edit')

        await go(-1)
        expect($router.currentRoute.value.fullPath).toEqual('/show')
        expect(routerHistory.previous().path).toEqual('/index')
        expect(routerHistory.next().path).toEqual('/edit')

        await go(1)
        expect(routerHistory.current().path).toEqual('/edit')
        expect(routerHistory.previous().path).toEqual('/show')
    })

    test('it does not treat going back to a replaced entry as a replace', async () => {
        await push('/index')
        await push('/show')
        await replace('/edit')
        await push('/home')
        await go(-1)

        expect(routerHistory.getHistory()).toEqual([ '/index', '/edit', '/home' ])
        expect(routerHistory.current().path).toEqual('/edit')
        expect(routerHistory.next().path).toEqual('/home')
    })

    test('it ignores aborted navigations', async () => {
        await push('/index')
        await push('/show')
        const stop = $router.beforeEach(() => false)

        const failures = [ await push('/edit'), await replace('/edit') ]
        // The router restores the browser position with a second popstate
        const restored = new Promise((resolve) => {
            let count = 0
            const listener = () => {
                if (++count === 2) {
                    window.removeEventListener('popstate', listener)
                    resolve()
                }
            }
            window.addEventListener('popstate', listener)
        })
        failures.push(await go(-1))
        await restored
        stop()

        failures.forEach((failure) => {
            expect(isNavigationFailure(failure, NavigationFailureType.aborted)).toBe(true)
        })
        expect(routerHistory.getHistory()).toEqual([ '/index', '/show' ])
        expect(routerHistory.current().path).toEqual('/show')

        await replace('/edit')
        expect(routerHistory.getHistory()).toEqual([ '/index', '/edit' ])
    })

    test('it ignores navigations cancelled by a newer one', async () => {
        await push('/index')
        const [ failure ] = await Promise.all([ push('/show'), push('/edit') ])

        expect(isNavigationFailure(failure, NavigationFailureType.cancelled)).toBe(true)
        expect(routerHistory.getHistory()).toEqual([ '/index', '/edit' ])
    })

    test('it updates components after a navigation', async () => {
        await push('/index')
        await nextTick()
        expect(root.textContent).toEqual('false null')

        await push('/show')
        await nextTick()
        expect(root.textContent).toEqual('true /index')
    })

    test('it restores the history from sessionStorage after a reload', async () => {
        await push('/index')
        await push('/show')
        unmount()
        routerHistory._history = []
        routerHistory._current = -1
        await mount()

        expect(JSON.parse(sessionStorage.getItem('vue.router.back.button.history'))).toEqual({
            history: [ '/index', '/show' ],
            current: 1,
        })
        expect(routerHistory.hasPrevious()).toBe(true)
        expect(routerHistory.getHistory()).toEqual([ '/index', '/show' ])

        await replace('/edit')
        expect(routerHistory.getHistory()).toEqual([ '/index', '/edit' ])
    })
})
