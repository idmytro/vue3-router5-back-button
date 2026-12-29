# Vue router back button

 [![npm](https://img.shields.io/npm/dt/vue-router-back-button.svg)](https://www.npmjs.com/package/vue-router-back-button)  [![GitHub code size in bytes](https://img.shields.io/github/languages/code-size/MaximVanhove/vue-router-back-button.svg)](https://github.com/MaximVanhove/vue-router-back-button) [![GitHub stars](https://img.shields.io/github/stars/MaximVanhove/vue-router-back-button.svg?style=social&logo=github&label=Stars)](https://github.com/MaximVanhove/vue-router-back-button)


> A fork of [vue-router-back-button](https://github.com/MaximVanhove/vue-router-back-button) by Maxim Vanhove, updated for Vue 3 and Vue Router 5 by [Dmytro Tsysar](https://github.com/idmytro).

A simple VueJS package to extend vue-router with a back button.

## Why? I could just add "history.back()"
Sure thing, but the in browser history does not account for programatic navigation. This is where vue-router-back-button comes in. This package does not just sends you to the previous route. Instead it tracks your navigation and sends you back to where you came from.

### Regular
Overview page > show page > edit page
After save, a programatic navigation to show page > go back will take you to **edit page**

### Vue-router-back-button
Overview page > show page > edit page
After save, a programatic navigation to show page > go back will take you to **overview page** as intented

## Dependencies
- vue ^3.5.48
- vue-router ^5.7.6

## Setup
```
npm install "github:idmytro/vue3-router5-back-button#v3.0.0"
```

Install the plugin on your app and pass it the router.

```
import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import VueRouterBackButton from 'vue-router-back-button'
import App from './App.vue'

const router = createRouter({
    history: createWebHistory(),
    routes: []
})

createApp(App)
    .use(router)
    .use(VueRouterBackButton, { router })
    .mount('#app')
```

## Usage

### Going back

You can add this anywhere in your app as $routerHistory is installed globally. If you can't go back, $routerHistory.previous().path will return null.

```
<router-link
    v-if="$routerHistory.hasPrevious()"
    :to="{ path: $routerHistory.previous().path }">
    GO BACK
</router-link>
```

### Going forward

If you went back, you might want to undo that action right? Well now you can go forward as well!

```
<router-link
    v-if="$routerHistory.hasForward()"
    :to="{ path: $routerHistory.next().path }">
    GO FORWARD
</router-link>
```

### Navigate without saving it to the history

Sometimes you don't want to store a  programmatic navigation in the history because users should not get back to it.

Use `router.replace('/path')` instead of `router.push('/path')`

### Ignoring routes with the same name

If you want to ignore routes with the same name, just set the `ignoreRoutesWithSameName` option to `true`

```
app.use(VueRouterBackButton, {
    router,
    ignoreRoutesWithSameName: true,
})
```

## Documentation

| Function | Description |
| -------- |-------------|
| previous () | Returns the previous visited path in an object |
| hasPrevious() | Returns true if the user can go back |
| next () | Returns the next visited path in an object, this happens when a user went back |
| hasForward () | Returns true if the user can go forward |
|  |  |

Feel free to send PR's or request new features (I'll might need to rename this to vue-router-history if you do though)

## Nuxt support

Add a new plugin file: `~/plugins/vue-router-back-button.client.js`

```
import VueRouterBackButton from 'vue-router-back-button'

export default defineNuxtPlugin((nuxtApp) => {
    nuxtApp.vueApp.use(VueRouterBackButton, { router: useRouter() })
})
```

Now you just need to use nuxt-link instead of router-link

```
<template>
    <nuxt-link :to="to">
        &#8592; Back
    </nuxt-link>
</template>

<script>
export default {
    computed: {
        to () {
            if (!this.$routerHistory || !this.$routerHistory.hasPrevious()) {
                // probably ssr, or hasn't navigated yet.
                return { path: '/' };
            }

            return { path: this.$routerHistory.previous().path };
        },
    },
};
</script>
```

## Authors

Dmytro Tsysar
Vue 3 and Vue Router 5 support, [idmytro](https://github.com/idmytro)

Maxim Vanhove (original author)
Web developer at [Starring Jane](https://starringjane.com)

 [![Twitter Follow](https://img.shields.io/twitter/follow/MrMaximVanhove.svg?style=social&logo=twitter&label=Follow)](https://twitter.com/MrMaximVanhove)
