export interface ToolReference {
  intro: string
  quick: readonly (readonly [task: string, example: string, explanation: string])[]
  troubleshooting: readonly (readonly [symptom: string, cause: string, recovery: string])[]
  boundaries: readonly string[]
}
