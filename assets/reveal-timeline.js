// One shared 36-second score for the silent teaser and the original soundtrack.
export const DURATION=36;
const ease=(a,b,t)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x);};
export function sampleReveal(seconds,still=false){
  const t=((seconds%DURATION)+DURATION)%DURATION;
  if(still)return {t,light:1,bloom:.65,pulse:0,sweep:.55,sweepStrength:0,scale:1,turn:0,convergence:.5};
  const opening=ease(1,7,t),gather=ease(6,14,t),reveal=ease(14,20,t),withdraw=ease(29,36,t);
  const light=(.045+.10*opening+.24*gather+.615*reveal)*(1-.955*withdraw);
  const pulse=Math.pow(Math.max(0,1-(t%1)/.55),3)*(1-ease(27,34,t));
  return {
    t,light,bloom:ease(8,20,t)*(1-.92*withdraw),pulse,
    sweep:.12+.76*ease(0,20,t),
    sweepStrength:(.2+.7*gather)*(1-ease(18,24,t))*(1-withdraw),
    scale:.93+.07*reveal*(1-withdraw),turn:-.34*(1-reveal+withdraw),
    convergence:ease(0,18,t)*(1-withdraw)
  };
}
