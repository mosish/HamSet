export type ExerciseKey = number | `planfit:${string}`
export interface Exercise {
  id: ExerciseKey
  title: string
  name: string
  alias?: string
  steps: string[]
}
export function normalize(text:string) {
  return text.toLowerCase().replace(/ي/g,"ی").replace(/ك/g,"ک")
    .replace(/[\s\u200c-]+/g," ").trim()
}
export function search(rows: Exercise[], input:string) {
  const q = normalize(input)
  return q ? rows.filter(row => [row.title,row.name,row.alias].some(label=>label && normalize(label).includes(q))) : rows
}
