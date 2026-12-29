import History from './history'

export default (to, from, failure) => {
    /**
     * Vue Router also calls afterEach for aborted, cancelled and duplicated navigations
     */
    if (failure) {
        return
    }

    const replaced = History.isReplaceNavigation()

    if (History.visitedRecently(to.fullPath)) {
        const amount = History.indexOfRecentHistory(to.fullPath)

        History.back(amount)

        if (replaced && amount > 0) {
            History.removeReplaced(amount)
        }
    } else {
        /**
         * Ignore navigation to a route with the same name
         */
        if (History.ignoreRoutesWithSameName && to.name && from.name && to.name === from.name) {
            return
        }

        /**
         * Save the new route
         */
        History.push(to.fullPath)

        if (replaced && History.hasPrevious()) {
            History.replaceLastPush()
        }
    }
}
