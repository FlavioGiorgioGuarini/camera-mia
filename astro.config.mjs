import {defineConfig} from 'astro/config'
export default defineConfig({
 site:'https://flaviogiorgioguarini.github.io',base:'/camera-mia/',output:'static',trailingSlash:'always',
 // Keep the same strict script policy on localhost. The optional toolbar
 // injects an inline bootstrap that includes a machine-specific path.
 devToolbar:{enabled:false},
 build:{inlineStylesheets:'never'},vite:{build:{assetsInlineLimit:0}}
})
