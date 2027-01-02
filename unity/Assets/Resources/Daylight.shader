Shader "Sunpost/Daylight" {
SubShader {
Pass {
Cull Off
CGPROGRAM
#pragma vertex vert
#pragma fragment frag
#include "UnityCG.cginc"
struct Input { float4 vertex:POSITION; float3 normal:NORMAL; fixed4 color:COLOR; };
struct Pixel { float4 pos:SV_POSITION; float3 p:TEXCOORD0; float3 n:TEXCOORD1; float4 color:COLOR; };
sampler2D _Grain;
float _Contrast;
float4 _View, _Sky, _Mist, _Sun, _Clock, _Light, _Runner;
Pixel vert(Input v) {
    Pixel o;
    float4 p=mul(unity_ObjectToWorld,v.vertex);
    o.p=p.xyz;
    p.y+=p.z*.245;
    o.pos=mul(UNITY_MATRIX_VP,p);
    o.color=v.color;
    o.n=UnityObjectToWorldNormal(v.normal);
    return o;
}
float noise(float2 q) { return tex2D(_Grain,q/256.).r; }
float cloud(float2 q){
    return noise(q)*.52+noise(q*2.1)*.27+noise(q*4.3)*.14+noise(q*8.5)*.07;
}
fixed4 frag(Pixel i):SV_Target {
    float3 p=i.p;
    float2 uv=float2((p.x-_View.x)/_View.z,(-p.y-p.z*.245-_View.y)/_View.w);
    float2 screen=(uv-.5)*_View.zw+float2(0,145);
    float2 delta=screen-float2(_View.z*.165,61);
    float d=length(delta);
    float night=_Clock.w;
    float haze=_Light.x;
    float3 mist=_Mist.rgb;
    if (p.z>800.) {
        float2 q=(screen+float2(_Clock.y*.05+_Clock.x*.018,0))*float2(.016,.048);
        float height=saturate((screen.y+22.)/162.);
        float3 sky=lerp(_Sky.rgb,mist,height);
        float billow=cloud(q+noise(q*.27)*1.5);
        float c=smoothstep(.46,.74,billow)*smoothstep(0.,.3,height);
        sky=lerp(sky,lerp(mist,_Sun.rgb,smoothstep(.55,.77,billow)),c*(.62-.37*night));
        sky+=_Sun.rgb*(.33+haze*.15)*exp(-d*.019);
        sky=lerp(sky,_Sun.rgb,1.-smoothstep(23.,23.7,d));
        float2 star=screen*.12;
        sky+=night*step(.92,noise(floor(star)+.5))*(1.-smoothstep(.01,.125,length(frac(star)-.5)));
        return fixed4(sky,1.);
    }
    float3 n=normalize(i.n);
    float3 key=normalize(float3(.8,.78,-.28));
    float rim=pow(saturate(1.+n.z),3.);
    float sunny=saturate(dot(n,key));
    float3 c=i.color.rgb;
    float metal=step(.7,i.color.a);
    float3 base=c*(float3(.47,.51,.66)+sunny*_Sun.rgb*.84+.16*n.y);
    base+=rim*_Sun.rgb*(.12+.24*sunny);
    base+=_Light.y*c*float3(.22,.17,.09)*saturate(-n.x);
    base*=lerp(float3(1,1,1),float3(.58,.73,1),night*.75);
    base+=pow(saturate(dot(n,normalize(key+float3(0,.25,-1)))),20.)*metal*_Sun.rgb*.65;
    base+=_Clock.z*metal*float3(.12,.21,.28)*smoothstep(.15,.92,reflect(float3(0,-.24,1),n).y);
    if(i.color.a>.94)base=c*(1.04+_Light.z*.35);
    if(i.color.a<.1){
        float2 w=p.xy+float2(0,_Clock.x*.4);
        float streak=cloud(w*float2(.37,.018));
        base=lerp(float3(.14,.52,.64),float3(.88,1,1),streak);
    }
    if (p.z>65.) {
        float fog=saturate(.03+p.z*.00102+haze*.09+smoothstep(82.,210.,screen.y)*.38);
        base=lerp(base*float3(.7,.69,.92),mist,fog);
        base+=_Sun.rgb*exp(-d*.017)*.24;
        base*=1.-(.26+.22*_Contrast)*smoothstep(123.,230.,screen.y);
    } else {
        if(i.color.a<.6){
            float2 w=float2(p.x+p.z*.63,p.y+p.z*.82);
            base*=.78+.25*cloud(w*.42);
            base+=.04*(noise(w*2.)-.5);
        }
        float2 r=p.xz-float2(_Runner.x,0.);
        if(abs(p.y+_Runner.y)<4. && n.y>.7 && _Runner.z>0.)
            base*=1.-(.36+.33*_Runner.w)*exp(-dot(r,r)*.008);
        base+=_Light.w*float3(.04,.11,.16)*exp(-length(p.xy-float2(_Runner.x,14.-_Runner.y))*.055);
        base*=1.-.75*smoothstep(218.,318.,screen.y);
    }
    return fixed4(base,1.);
}
ENDCG
}
}
}
