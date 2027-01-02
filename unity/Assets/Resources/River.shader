Shader "Sunpost/River" {
SubShader {
Tags { "Queue"="Transparent" }
Pass {
Cull Off ZWrite Off
CGPROGRAM
#pragma vertex vert
#pragma fragment frag
#include "../Water.cginc"
ENDCG
}
}
}
