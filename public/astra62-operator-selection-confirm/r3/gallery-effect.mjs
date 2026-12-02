import {fixturePair,makeGate as makeSelectionGate} from './selection.mjs?gitBlob=3b53d1304598833af6e44eeae9d7f39a0697d74c';
export {version,lifetimeMs,makeCue} from './selection.mjs?gitBlob=3b53d1304598833af6e44eeae9d7f39a0697d74c';
export function fixtureEvent(mode,id){return fixturePair(mode,id);}
function bridgeMakeGate(){const accept=makeSelectionGate();return pair=>Array.isArray(pair)&&pair.length===2?accept(pair[0],pair[1]):null;}
export {bridgeMakeGate as makeGate};
