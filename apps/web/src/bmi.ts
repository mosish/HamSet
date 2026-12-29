// CDC adult screening categories. Round bounds inward to one decimal kg.
export function bmiGuide(age:number,height:number,weight:number){
  if(!Number.isInteger(age)||age<20||age>120||!Number.isFinite(height)||height<=0||height>300||
    !Number.isFinite(weight)||weight<1||weight>700)return
  const area=(height/100)**2
  const low=Math.ceil(185*area-1e-8)/10,high=Math.floor(249*area+1e-8)/10
  if(low<1||high<=low)return
  const bmi=weight/area
  const target=bmi>=18.5&&bmi<25?weight:bmi<18.5?low:high
  return {low,high,bmi,target}
}
