import { build } from 'esbuild'
import { cp, mkdir } from 'node:fs/promises'
await mkdir('deploy', { recursive: true })
await build({
  entryPoints: ['server/lambda.js'],
  platform: 'node',
  target: 'node22',
  format: 'cjs',
  bundle: true,
  minify: true,
  outfile: 'deploy/handler.cjs',
  external: ['aws-crt'],
})
await cp('dist', 'deploy/dist', { recursive: true })
