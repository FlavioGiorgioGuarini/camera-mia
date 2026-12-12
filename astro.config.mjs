import {defineConfig} from 'astro/config'
export default defineConfig({site:'https://flaviogiorgioguarini.github.io',base:'/camera-mia/',output:'static',trailingSlash:'always',build:{inlineStylesheets:'never'},vite:{build:{assetsInlineLimit:0}}})
