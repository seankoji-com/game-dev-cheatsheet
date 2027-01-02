#include "UnityCG.cginc"
sampler2D _Grain;
#ifdef RIVER_REFLECTIONS
sampler2D _Bank;
#endif
float4 _Current;
struct Pixel { float4 pos:SV_POSITION; float4 grab:TEXCOORD0; float2 water:TEXCOORD1; };
Pixel vert(float4 vertex:POSITION){
    Pixel o;
    float4 p=mul(unity_ObjectToWorld,vertex);
    o.water=float2(p.x,-p.y-250.);
    o.pos=mul(UNITY_MATRIX_VP,p);
    o.grab=ComputeGrabScreenPos(o.pos);
    return o;
}
float grain(float2 p){return tex2D(_Grain,p/256.).r;}
fixed4 frag(Pixel i):SV_Target {
    float t=_Current.x*.012;
    float x=i.water.x;
    float crest=1.6*sin(x*.064+t*1.95)+1.1*sin(x*.116-t*1.4)+.6*sin(x*.18+t*3.3);
    float depth=i.water.y-crest;
    clip(depth);
    float2 r=float2(x*.092-t*.65,depth*.65+t*.4);
    float swell=grain(r*.33)*.5+grain(r)*.35+grain(r*2.3)*.15;
    #ifdef RIVER_REFLECTIONS
    float2 uv=i.grab.xy/i.grab.w;
    float2 delta=float2(grain(r*.52)-.5,swell-.5)*float2(.019,.035);
    float2 mirror=uv;
    #if UNITY_UV_STARTS_AT_TOP
        mirror.y-=2.*depth/_Current.y;
    #else
        mirror.y+=2.*depth/_Current.y;
    #endif
    float3 bank=tex2D(_Bank,mirror+delta).rgb;
    #endif
    float3 deep=lerp(float3(.035,.59,.64),float3(.018,.065,.165),1.-exp(-depth*.045));
    float shafts=grain(float2(x*.051+depth*.03,t*.3));
    deep+=float3(.06,.26,.23)*shafts*exp(-depth*.047);
    float3 color=deep;
    #ifdef RIVER_REFLECTIONS
        color=lerp(deep,bank*float3(.73,1.,1.),.71*exp(-depth*.055));
    #endif
    float sheen=smoothstep(.57,.82,swell)*exp(-depth*.036);
    color+=sheen*float3(.41,.69,.73);
    float shore=1.-smoothstep(0.,1.9,depth);
    float foam=1.-smoothstep(.15,.8,abs(depth-1.3-1.8*sin(x*.13+t)+swell*2.));
    color=lerp(color,float3(.79,1.,.96),saturate(shore*.87+foam*.49));
    return fixed4(color,1.);
}
