import { existsSync, statSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { resolve as pathResolve, dirname } from 'node:path'

export async function resolve(specifier, context, nextResolve) {
  try {
    return await nextResolve(specifier, context)
  } catch (err) {
    if (
      (specifier.startsWith('./') || specifier.startsWith('../')) &&
      context.parentURL?.startsWith('file:')
    ) {
      const base = dirname(fileURLToPath(context.parentURL))
      const candidateJs = pathResolve(base, `${specifier}.js`)
      if (existsSync(candidateJs)) {
        return nextResolve(pathToFileURL(candidateJs).href, context)
      }
      const candidateIndex = pathResolve(base, specifier, 'index.js')
      if (existsSync(candidateIndex) && statSync(candidateIndex).isFile()) {
        return nextResolve(pathToFileURL(candidateIndex).href, context)
      }
    }
    throw err
  }
}
