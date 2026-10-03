// Shared linear-light environment for the sky, water and architectural glass.
export const harborLighting = `
const float PI=3.14159265359;
vec3 sunDirection(){return normalize(vec3(-.62,.58,.52));}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return noise(p)*.53+noise(p*2.03)*.27+noise(p*4.07)*.13+noise(p*8.13)*.07;}
vec3 atmosphere(vec3 direction){
 vec3 d=normalize(direction);
 float elevation=max(d.y,0.);
 vec3 sky=mix(vec3(.38,.47,.53),vec3(.035,.10,.20),pow(elevation,.45));
 float halo=pow(max(dot(d,sunDirection()),0.),16.);
 sky+=vec3(.8,.58,.32)*halo*.35;
 vec2 cloudUV=d.xz/max(.12,d.y+.22)*.38;
 float cloud=fbm(cloudUV*3.2+vec2(2.,5.));
 float wisps=smoothstep(.48,.76,cloud)*smoothstep(.025,.3,d.y);
 sky=mix(sky,vec3(.48,.51,.53),wisps*.55);
 float disk=smoothstep(.99965,.9999,dot(d,sunDirection()));
 return sky+vec3(9.,7.5,5.5)*disk;
}
vec3 fresnelSchlick(float cosine,vec3 f0){return f0+(1.-f0)*pow(1.-clamp(cosine,0.,1.),5.);}
vec3 surfaceLight(vec3 albedo,vec3 n,vec3 v,float roughness,float metal,float shadow){
 vec3 l=sunDirection(),h=normalize(l+v);
 float nl=max(dot(n,l),0.),nv=max(dot(n,v),.001),nh=max(dot(n,h),0.);
 float a=roughness*roughness,a2=a*a;
 float denominator=nh*nh*(a2-1.)+1.;
 float distribution=a2/max(PI*denominator*denominator,.00001);
 float k=(roughness+1.)*(roughness+1.)/8.;
 float geometry=nv/(nv*(1.-k)+k)*nl/(nl*(1.-k)+k);
 vec3 f0=mix(vec3(.04),albedo,metal);
 vec3 f=fresnelSchlick(max(dot(h,v),0.),f0);
 vec3 specular=distribution*geometry*f/max(4.*nv*nl,.001);
 vec3 direct=((1.-f)*(1.-metal)*albedo/PI+specular)*vec3(3.7,3.25,2.65)*nl*shadow;
 vec3 ambient=mix(vec3(.055,.063,.065),vec3(.23,.31,.36),n.y*.5+.5);
 vec3 environment=atmosphere(reflect(-v,n));
 return direct+albedo*ambient*(1.-metal*.65)+environment*fresnelSchlick(nv,f0)*(.38-roughness*.22);
}
`
