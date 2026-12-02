import {fixturePair,makeGate as makeSelectionGate} from './selection.mjs?gitBlob=7ac67e90a067f89bb63d8ec1262feb857884b703';
export {version,lifetimeMs,makeCue} from './selection.mjs?gitBlob=7ac67e90a067f89bb63d8ec1262feb857884b703';
export function fixtureEvent(mode,id){return fixturePair(mode,id);}
function bridgeMakeGate(){const accept=makeSelectionGate();return pair=>Array.isArray(pair)&&pair.length===2?accept(pair[0],pair[1]):null;}
export {bridgeMakeGate as makeGate};
