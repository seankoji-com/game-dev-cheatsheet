Shader "Sunpost/ReflectingRiver" {
SubShader {
Tags { "Queue"="Transparent" }
GrabPass { "_Bank" }
Pass {
Cull Off ZWrite Off
CGPROGRAM
#pragma vertex vert
#pragma fragment frag
#define RIVER_REFLECTIONS
#include "../Water.cginc"
ENDCG
}
}
}
