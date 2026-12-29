import type { App } from 'vue'
import type { NavigationHookAfter, Router } from 'vue-router'

export interface RouterHistoryOptions {
    router: Router
    /** Ignore navigation to a route with the same name */
    ignoreRoutesWithSameName?: boolean
}

export interface RouterHistoryEntry {
    /** Empty when there is no such entry in the history */
    path: string | null | undefined
}

export interface RouterHistory {
    install (app: App, options?: Partial<RouterHistoryOptions>): void
    previous (): RouterHistoryEntry
    current (): RouterHistoryEntry
    next (): RouterHistoryEntry
    hasHistory (): boolean
    hasPrevious (): boolean
    hasForward (): boolean
    getHistory (): string[]
    /** Index of the current entry, -1 when the history is empty */
    getCurrent (): number
    reset (): void
}

export const routerHistory: RouterHistory
export const writeHistory: NavigationHookAfter

declare const VueRouterBackButton: {
    install (app: App, options: RouterHistoryOptions): void
}
export default VueRouterBackButton

declare module 'vue' {
    interface ComponentCustomProperties {
        $routerHistory: RouterHistory
    }
}
