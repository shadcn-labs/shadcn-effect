/** `wawoff2` ships no types. `decompress` turns a WOFF2 font into the TrueType font satori reads. */
declare module "wawoff2" {
  export function decompress(woff2: Uint8Array): Promise<Uint8Array>
}
