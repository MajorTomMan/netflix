// Prevent Rolldown from stalling on transparent huge-page allocation under memory pressure.
if (process.platform === 'linux') {
  process.env.MIMALLOC_ALLOW_THP ??= '0'
}
