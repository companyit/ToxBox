import type { Plugin } from 'vite'
export function ocrResourceFiles(): Promise<Map<string,{bytes:Uint8Array;size:number;sha256:string}>>
export function ocrResourcesPlugin(): Plugin
