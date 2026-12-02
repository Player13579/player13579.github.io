struct View {
  size:vec2f, ageMs:f32, scale:f32, reduced:f32, activeFlag:f32, slot:f32, pad:f32,
}
@group(0) @binding(0) var<uniform> view:View;

@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f {
  let v=array<vec2f,3>(vec2f(-1,-1),vec2f(3,-1),vec2f(-1,3));
  return vec4f(v[i],0,1);
}
fn srgb(c:vec3f)->vec3f {
  let x=clamp(c,vec3f(0),vec3f(1));
  return select(12.92*x,1.055*pow(x,vec3f(1.0/2.4))-vec3f(0.055),x>vec3f(0.0031308));
}
fn cov(d:f32,aa:f32)->f32 { return 1.0-smoothstep(-aa,aa,d); }
fn rounded(p:vec2f,h:vec2f,r:f32)->f32 {
  let d=abs(p)-h+vec2f(r);
  return length(max(d,vec2f(0)))+min(max(d.x,d.y),0.0)-r;
}
fn distLine(p:vec2f,a:vec2f,b:vec2f)->f32 {
  let e=b-a;
  return length(p-a-e*clamp(dot(p-a,e)/max(dot(e,e),0.00001),0.0,1.0));
}

@fragment fn fs(@builtin(position) screen:vec4f)->@location(0) vec4f {
  let p=(screen.xy-view.size*0.5)/view.scale;
  let aa=0.66/view.scale;
  let isRight=p.x>=0.0;
  let local=p-vec2f(select(-34.0,34.0,isRight),0.0);
  let body=rounded(local,vec2f(18,22),4.0);
  let inner=rounded(local,vec2f(16.8,20.8),3.4);
  let bodyCov=cov(body,aa);
  let innerCov=cov(inner,aa);
  var color=mix(vec3f(0.013,0.021,0.032),vec3f(0.25,0.32,0.40),bodyCov);
  color=mix(color,vec3f(0.055,0.081,0.116),innerCov);
  let chevron=min(distLine(local,vec2f(-7,3),vec2f(0,-4.5)),distLine(local,vec2f(0,-4.5),vec2f(7,3)));
  let glyph=select(chevron,abs(length(local)-6.25),isRight);
  let glyphCov=cov(glyph-1.55,aa);
  color=mix(color,vec3f(0.47,0.59,0.69),glyphCov);
  if(view.activeFlag<0.5 || view.ageMs>=1070.0) { return vec4f(srgb(color),1); }

  let rightSlot=view.slot>0.5;
  let q=p-vec2f(select(-34.0,34.0,rightSlot),0);
  let t=view.ageMs;
  let alpha=smoothstep(20.0,113.0,t)*(1.0-smoothstep(801.0,1045.0,t));
  let close=smoothstep(55.0,412.0,t);
  let gap=(1.0-close)*mix(12.0,2.5,view.reduced);
  let side=abs(q.x);
  let leftTip=17.4+gap;
  let outer=21.2+gap;
  let flank=rounded(vec2f(side-outer,q.y-2.0),vec2f(2.25,15.0),1.6);
  let topLip=distLine(vec2f(side,q.y),vec2f(leftTip,-12.8),vec2f(outer,-12.8))-2.15;
  let bottomLip=distLine(vec2f(side,q.y),vec2f(leftTip-1.4,16.6),vec2f(outer,16.6))-2.15;
  let jaw=min(flank,min(topLip,bottomLip));
  let bevel=clamp((outer+2.0-side)*0.34,0.0,1.0);
  let metal=mix(vec3f(0.19,0.29,0.53),vec3f(0.50,0.63,0.89),bevel);
  let lock=smoothstep(315.0,412.0,t);
  let tabPoint=vec2f(q.x,q.y-(16.6+mix(5.5,1.4,view.reduced)*(1.0-lock)));
  let tab=rounded(tabPoint,vec2f(17.2,2.05),1.3);

  // The two ends of the lower bar are the first contact points.
  // A short confirmation sweep fills the selected card inward and upward from them.
  let contact = smoothstep(412.0, 432.0, t);
  let hold = 1.0 - smoothstep(560.0, 786.0, t);
  let drive = select(0.0, contact * hold, isRight == rightSlot);
  let travelled = 0.72 * max(17.2 - side, 0.0) + 0.48 * abs(q.y - 16.6);
  let reach = mix(0.9, 34.0, smoothstep(412.0, 536.0, t));
  let seated = 1.0 - smoothstep(reach - 2.7, reach + 2.2, travelled);
  let fitting = min(jaw, tab);
  let receive = exp(-0.15 * max(fitting, 0.0));
  let guideRGB = vec3f(0.085, 0.52, 0.32);
  // The metal rim returns a narrow glint; the inset card face carries a broad, softer reflection.
  let lowerFace = 1.0 - smoothstep(0.0, 36.0, abs(q.y - 16.6));
  let faceResponse = 0.84 - 0.78 * glyphCov;
  let satin = innerCov * faceResponse * (0.29 + 0.39 * lowerFace + 0.10 * receive);
  let bevelStrip = max(0.0, bodyCov - innerCov);
  let bevelDirection = 0.42 + 0.58 * smoothstep(5.0, 17.2, side);
  let bezel = bevelStrip * bevelDirection * (0.57 + 0.30 * receive);
  color += drive * seated * (guideRGB * satin + vec3f(0.14, 0.51, 0.44) * bezel);
  let outside = max(0.0, min(body, fitting));
  let falloff = 1.0 - smoothstep(0.0, 3.0, outside);
  let spillGain = (1.0 - bodyCov) * 0.15 * falloff * falloff * seated;
  color += drive * guideRGB * spillGain;

  // The moving steel catches a cool face reflection as the gap closes.
  // Keep this weaker than the seated confirmation and leave the other card idle.
  let approach = smoothstep(73.0, 155.0, t) * (1.0 - smoothstep(328.0, 405.0, t));
  let travelBand = 1.0 - smoothstep(2.2, 13.0, abs(q.y + 4.0));
  let faceTurn = mix(0.56, 1.0, close) * (0.24 + 0.76 * bevel);
  let steelReflection = approach * faceTurn * (0.39 + 0.61 * travelBand) * vec3f(0.09, 0.145, 0.19);

  // The matching card gets a narrow cool return as the fitting approaches.
  let nearJaw = 1.0 - smoothstep(1.2, 9.5, max(jaw, 0.0));
  let sideFace = smoothstep(8.5, 17.8, side) * (1.0 - smoothstep(12.5, 21.5, abs(q.y)));
  let cardReturn = select(0.0, approach * alpha * nearJaw * sideFace, isRight == rightSlot);
  color += bodyCov * (1.0 - glyphCov) * cardReturn * vec3f(0.018, 0.035, 0.052);

  // The seating light and amber check keep their original timing.
  let jawLight=vec3f(0.10,0.34,0.10)*(0.20+0.80*bevel*bevel);
  color=mix(color,metal+steelReflection+drive*seated*jawLight,cov(jaw,aa)*alpha);
  let core=1.0-smoothstep(0.55,1.65,abs(tabPoint.y));
  let tabLight=vec3f(0.17,0.50,0.28)*(0.32+0.68*core);
  color=mix(color,vec3f(0.43,0.49,0.70)+drive*seated*tabLight,cov(tab,aa)*alpha*lock);

  let mark=q-vec2f(0,28);
  let a=vec2f(-5.7,-0.8);
  let b=vec2f(-1.3,3.4);
  let c=vec2f(6.5,-4.2);
  let one=smoothstep(412.0,456.0,t);
  let two=smoothstep(456.0,529.0,t);
  let tick=min(distLine(mark,a,mix(a,b,one)),distLine(mark,b,mix(b,c,two))+20.0*(1.0-step(0.001,two)));
  color=mix(color,vec3f(0.94,0.59,0.26),cov(tick-1.65,aa)*alpha*one);
  return vec4f(srgb(color),1);
}