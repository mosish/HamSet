export const minutesOptions=[20,50,70,90]
export const nearestMinutes=(n:number)=>minutesOptions.reduce((a,b)=>Math.abs(n-b)<Math.abs(n-a)?b:a)
