import fs from 'node:fs'
import path from 'node:path'
import {
  compileCodeSplitReferenceRoute,
  compileCodeSplitSharedRoute,
  compileCodeSplitVirtualRoute,
  computeSharedBindings,
  detectCodeSplitGroupingsFromRoute,
} from './core/code-splitter/compilers'
import type { CodeSplitGroupings } from './core/constants'

type Context = { originModulePath: string; resolveRequest: Resolver }
type Resolver = (
  context: Context,
  name: string,
  platform: string | null,
) => { type: string; filePath?: string }

export function metroSplitter(root: string, upstream?: Resolver) {
  const output = path.join(root, '.tanstack', '__generated__', 'metro')
  const sources = new Map<string, string>()
  const references = new Map<string, string>()
  const cache = new Map<string, string>()
  const groups: CodeSplitGroupings = [['component']]
  function generate(files: Iterable<string>) {
    const current = new Set(files)
    for (const file of cache.keys()) {
      if (!current.has(file)) {
        cache.delete(file)
        references.delete(file)
      }
    }
    for (const file of current) {
      const code = fs.readFileSync(file, 'utf8')
      if (cache.get(file) === code) {
        continue
      }
      const relative = path.relative(root, file)
      if (relative.startsWith('..') || path.isAbsolute(relative)) {
        continue
      }
      const filename = './' + path.basename(file)
      // Metro splits only the component. Honor an explicit route opt-out
      // without parsing every route a second time.
      const optOut =
        code.includes('codeSplitGroupings') &&
        detectCodeSplitGroupingsFromRoute({ code, filename }).groupings
          ?.length === 0
      const options = {
        code,
        filename,
        codeSplitGroupings: optOut ? [] : groups,
      }
      const sharedBindings = computeSharedBindings(options)
      const reference = compileCodeSplitReferenceRoute({
        ...options,
        id: filename,
        targetFramework: 'react',
        addHmr: false,
        sharedBindings,
      })
      const split = filename + '?tsr-split=component'
      const shared = filename + '?tsr-shared=1'
      const dest = path.join(output, relative)
      const emit = (target: string, value: string) => {
        fs.mkdirSync(path.dirname(target), { recursive: true })
        if (
          !fs.existsSync(target) ||
          fs.readFileSync(target, 'utf8') !== value
        ) {
          fs.writeFileSync(target, value)
        }
        sources.set(target, file)
      }
      if (reference?.code.includes(split)) {
        if (sharedBindings.size) {
          emit(
            dest + '.shared.tsx',
            compileCodeSplitSharedRoute({
              code,
              filename: shared,
              sharedBindings,
            }).code,
          )
        }
        emit(
          dest + '.screen.tsx',
          compileCodeSplitVirtualRoute({
            code,
            filename: split,
            sharedBindings,
            splitTargets: ['component'],
          }).code,
        )
        emit(dest, reference.code)
        references.set(file, dest)
      } else if (references.has(file)) {
        emit(dest, code)
      }
      cache.set(file, code)
    }
  }
  const resolveRequest: Resolver = (ctx, name, platform) => {
    const original = sources.get(ctx.originModulePath)
    if (original) {
      const base = './' + path.basename(original)
      const dest = references.get(original)
      if (dest && name === base + '?tsr-split=component') {
        return { type: 'sourceFile', filePath: dest + '.screen.tsx' }
      }
      if (dest && name === base + '?tsr-shared=1') {
        return { type: 'sourceFile', filePath: dest + '.shared.tsx' }
      }
      ctx = { ...ctx, originModulePath: original }
    }
    const result = (upstream ?? ctx.resolveRequest)(ctx, name, platform)
    const target =
      result.type === 'sourceFile' &&
      result.filePath &&
      references.get(result.filePath)
    return target ? { ...result, filePath: target } : result
  }
  return { generate, resolveRequest }
}
