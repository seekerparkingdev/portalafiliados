const LATENCY_MS = 600

/** Simula la demora de la red. La usan los mocks de todas las features. */
export function simulateLatency() {
  return new Promise((resolve) => setTimeout(resolve, LATENCY_MS))
}
