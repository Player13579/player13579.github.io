import {fixturePair,makeGate as makeSelectionGate} from './selection.mjs?gitBlob=4f7c059658dccaeb4787039ab4d0d9b16fcce832';
export {version,lifetimeMs,makeCue} from './selection.mjs?gitBlob=4f7c059658dccaeb4787039ab4d0d9b16fcce832';
export function fixtureEvent(mode,id){return fixturePair(mode,id);}
function bridgeMakeGate(){const accept=makeSelectionGate();return pair=>Array.isArray(pair)&&pair.length===2?accept(pair[0],pair[1]):null;}
export {bridgeMakeGate as makeGate};
