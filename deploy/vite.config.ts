import tailwind from '@tailwindcss/postcss'

export default ({
  root:'deploy',
  publicDir:'../public',
  base:process.env.ROUTER_BASE || '/',
  css:{postcss:{plugins:[tailwind()]}},
  build:{outDir:'../dist/router',emptyOutDir:true}
})
