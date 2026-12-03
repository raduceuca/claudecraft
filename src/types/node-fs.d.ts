// The site has no @types/node; kit.test.ts only needs this one call.
declare module 'node:fs' {
  export function existsSync(path: string): boolean
}
