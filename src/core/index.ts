/* Exposes the core as one global object for the UI (browser) and tests (node vm). */
namespace LS {
  export const VERSION = "0.10.0";
}
(globalThis as unknown as { LSCore: typeof LS }).LSCore = LS;
