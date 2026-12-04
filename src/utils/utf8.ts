export function decodeStrictUtf8(bytes: Uint8Array, preserveBom = false): string {
  return new TextDecoder('utf-8', { fatal: true, ignoreBOM: preserveBom }).decode(bytes)
}
