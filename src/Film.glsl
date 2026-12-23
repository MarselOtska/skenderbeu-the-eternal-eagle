uniform sampler2D tDiffuse;
uniform vec2 pixel;
uniform float edgeFocus;
varying vec2 vUv;
void main(){
 vec3 c=texture2D(tDiffuse,vUv).rgb;
 // Restrict diffusion to the frame periphery and the highest luminance.
 vec2 q=vUv-.5;
 float peripheral=smoothstep(.22,.62,length(q));
 vec3 adjacent=vec3(0.);
 for(int i=0;i<8;i++){
   float phi=float(i)*.785398;
   adjacent+=texture2D(tDiffuse,vUv+pixel*vec2(cos(phi),sin(phi))*(2.5+edgeFocus*3.)).rgb*.125;
 }
 c=mix(c,adjacent,peripheral*edgeFocus*.44);
 c+=max(adjacent-vec3(.82),vec3(0.))*.045;
 float grain=fract(52.982*((fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))))-.5;
 gl_FragColor=vec4(c*(1.-peripheral*.08)+grain*.002,1.);
}
