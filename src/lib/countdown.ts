export function getRemainingMilliseconds(target: number, now: number): number {
  return Math.max(0, target - now)
}

export function getCountdownUnits(remainingMilliseconds: number) {
  const seconds = Math.ceil(Math.max(0, remainingMilliseconds) / 1000)

  return [
    { label: 'DAYS', value: Math.floor(seconds / 86400) },
    { label: 'HOURS', value: Math.floor((seconds % 86400) / 3600) },
    { label: 'MINUTES', value: Math.floor((seconds % 3600) / 60) },
    { label: 'SECONDS', value: seconds % 60 },
  ]
}
