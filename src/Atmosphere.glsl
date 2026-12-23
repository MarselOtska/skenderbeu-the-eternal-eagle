varying vec3 worldPoint;
varying vec2 tex;
uniform float time;
uniform float density;
float hash(vec2 p){return fract(sin(dot(mod(p,123.),vec2(41.7,289.1)))*4375.32);}
float field(vec2 p){
 vec2 a=floor(p), b=fract(p);b=b*b*(3.-2.*b);
 return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);
}
void main(){
 vec2 uv=worldPoint.xy*vec2(.24,.62)+vec2(time*.03,worldPoint.z*.23);
 float n=.6*field(uv)+.27*field(uv*2.35)+.13*field(uv*5.);
 float w=smoothstep(.0,.24,tex.y)*(1.-smoothstep(.19,1.,tex.y));
 float proximity=smoothstep(.2,4.,distance(worldPoint,cameraPosition));
 gl_FragColor=vec4(mix(vec3(.33,.39,.45),vec3(.93,.79,.60),n),density*w*proximity*(.3+n));
 #include <colorspace_fragment>
}
