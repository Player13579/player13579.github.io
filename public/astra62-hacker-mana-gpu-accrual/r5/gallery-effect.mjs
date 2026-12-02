import {makeCue as makeAccrualCue} from './accrual.mjs?rev=mana-gpu-accrual-gallery-embed-r5';
export {version,lifetimeMs,fixtureEvent,makeGate} from './accrual.mjs?rev=mana-gpu-accrual-gallery-embed-r5';
function makeSingleCue(rate){return makeAccrualCue(rate,1);}
export {makeSingleCue as makeCue};