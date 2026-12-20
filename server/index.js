import { app } from './app.js'
const port = Number(process.env.PORT || 3000)
if (process.argv.includes('--dev')) {
  const { createServer } = await import('vite')
  const vite = await createServer({
    server: {
      middlewareMode: true,
      allowedHosts: process.env.CODEX_PREVIEW_HOST ? [process.env.CODEX_PREVIEW_HOST] : [],
    },
  })
  app.use(vite.middlewares)
}
app.listen(port, '0.0.0.0', () => console.log('WinterWander listening on ' + port))
