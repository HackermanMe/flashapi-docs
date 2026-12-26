import { h } from 'vue'
import DefaultTheme from 'vitepress/theme-without-fonts'
import '@fontsource-variable/libre-franklin'
import Home from './Home.vue'
import Package from './Package.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  Layout: () => h(DefaultTheme.Layout, null, {
    'home-hero-before': () => h(Home),
    'sidebar-nav-before': () => h(Package),
  }),
}
