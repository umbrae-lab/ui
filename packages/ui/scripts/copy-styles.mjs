import { cpSync } from 'node:fs'

cpSync('src/styles', 'dist/styles', { recursive: true })
