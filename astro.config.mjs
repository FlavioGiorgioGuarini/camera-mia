import {defineConfig} from 'astro/config'
import {codeSplitting,entryChunks} from './scripts/entry-chunks.mjs'
const base='/camera-mia/'
const {plugin,integration}=entryChunks(base)
export default defineConfig({
 site:'https://flaviogiorgioguarini.github.io',base,output:'static',trailingSlash:'always',
 // Keep the same strict script policy on localhost. The optional toolbar
 // injects an inline bootstrap that includes a machine-specific path.
 devToolbar:{enabled:false},
 build:{inlineStylesheets:'never'},integrations:[integration],
 vite:{plugins:[plugin],build:{assetsInlineLimit:0,rolldownOptions:{output:{codeSplitting}}}}
})
