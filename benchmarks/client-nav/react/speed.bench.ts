import { test } from 'vitest'
import { benchLifecycle } from '../../cpu-simulation'
import { ticksPerIteration } from '../baseline-setup'
import { setup } from './setup'

test('client-nav', async ({ bench }) => {
  const scenario = setup()

  const result = await bench(
    'client-side navigation loop (react)',
    benchLifecycle(scenario),
    async () => {
      for (let i = 0; i < ticksPerIteration; i++) {
        await scenario.tick()
      }
      await scenario.finishBatch()
    },
  ).run({
    warmupIterations: 100,
    time: 10_000,
    throws: true,
  })
  console.log(
    JSON.stringify({
      name: result.name,
      meanMs: result.latency.mean,
      hz: result.throughput.mean,
      p99Ms: result.latency.p99,
      p999Ms: result.latency.p999,
      rme: result.latency.rme,
      samples: result.latency.samplesCount,
    }),
  )
})
