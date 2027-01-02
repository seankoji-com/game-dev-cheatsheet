using UnityEngine;
using static UnityEngine.Mathf;

public partial class Sunpost {
    Camera lens;
    Material daylight,river,reflectingRiver;
    Mesh water;
    Mesh sky,sails,coin,drone,body,head,eyes,limb,shoe,scarf,hand,pack,gun,plume;
    readonly Mesh[] country=new Mesh[8], ledge=new Mesh[64];
    readonly int[] skies={0x43407b,0x155776,0x113d62,0x131237};
    readonly int[] mists={0xffb582,0xffdb91,0x96e6dd,0xba8fd3};
    readonly int[] suns={0xfff6c8,0xfff1af,0xe6fff7,0xc3edff};
    const int jade=0x3be2ba, silk=0xf24938;
    void Init(){
        QualitySettings.antiAliasing=0;
        lens=gameObject.AddComponent<Camera>();
        lens.orthographic=true;lens.nearClipPlane=.1f;lens.farClipPlane=2000;
        lens.clearFlags=CameraClearFlags.SolidColor;lens.backgroundColor=Color.black;
        lens.allowHDR=false;lens.allowMSAA=false;
        daylight=new Material(Resources.Load<Shader>("Daylight"));
        var grain=new Texture2D(256,256,TextureFormat.RGBA32,true);
        var colors=new Color32[65536];var random=new System.Random(19);
        for(int j=0;j<colors.Length;j++)colors[j]=new Color32((byte)random.Next(256),0,0,255);
        grain.SetPixels32(colors);grain.Apply(true,true);daylight.SetTexture("_Grain",grain);
        river=new Material(Resources.Load<Shader>("River"));
        river.SetTexture("_Grain",grain);
        reflectingRiver=new Material(Resources.Load<Shader>("ReflectingRiver"));
        reflectingRiver.SetTexture("_Grain",grain);
        water=new Mesh();
        water.vertices=new[]{V(5720,244,-35),V(6900,244,-35),V(5720,1300,-35),V(6900,1300,-35)};
        water.triangles=new[]{0,1,2,2,1,3};
        var m=new Model();m.Box(0,0,0,1,1,.1f,ivory);sky=m.Finish();
        sails=Sails();
        m=new Model();
        m.Round(0,0,0,6.4f,7.8f,2,bronze,shine);
        m.Round(0,0,-1,5.7f,7.2f,2,gold,lit);
        m.Round(0,0,-2,4.4f,5.6f,1.2f,0xec821c,shine);
        m.Box(0,0,-3.3f,4,4,1,ivory,45,lit);coin=m.Finish();
        m=new Model();
        m.Round(0,0,0,11,8.5f,7,0xd23348,shine);
        m.Round(-1,0,-4,9,5.3f,5,ink,shine);
        m.Round(-4,0,-9,3,2,1,0xffeb9c,lit);
        for(int k=-1;k<=1;k+=2){
            m.Round(k*10,-2,0,4,5,4,bronze,shine);
            m.Round(k*10,2,0,3,1,2,gold,lit);
            m.Box(k*10,-7,0,12,1,2,slate);
        }
        drone=m.Finish();
        m=new Model();
        m.Round(0,-3,0,5.6f,6.7f,4.6f,teal,shine);
        m.Spool(0,-3,0,5,6.4f,4,jade);
        m.Spool(0,-2.1f,0,5.8f,6.1f,1.1f,bronze);
        m.Round(3,-1,-5,1.5f,1.4f,.5f,gold,shine);
        m.Round(0,-7,0,6.6f,2.5f,5.4f,silk,shine);body=m.Finish();
        m=new Model();
        for(int k=-1;k<=1;k+=2){
            m.Round(k*5,-6,0,2.3f,5,2.4f,jade,shine,14,9,k*-21);
            m.Round(k*5,-6,-1,1.3f,3,1.5f,teal,shine,12,7,k*-21);
        }
        m.Round(0,0,0,8.6f,8,7.7f,jade,shine,28,16);
        m.Round(2,1,-4,7.2f,5.9f,4.7f,ivory,shine,24,12);
        m.Round(2.5f,1,-5,6.6f,5.3f,4.7f,ink,shine,24,12);
        m.Round(-6,1,-4,2.3f,2.4f,2,gold,shine);
        m.Round(-6,1,-6,1.3f,1.4f,.5f,bronze,shine);
        m.Box(.7f,-5,-6,2.5f,2.5f,1,gold,45,shine);head=m.Finish();
        m=new Model();
        for(int j=0;j<2;j++)m.Round(j*4.7f,0,j*.8f,1,2.1f,1.1f,0xabfff5,lit);
        eyes=m.Finish();
        m=new Model();m.Round(0,.5f,0,1.8f,.68f,1.8f,ink,shine);limb=m.Finish();
        m=new Model();m.Round(.8f,0,0,3.5f,2,2.5f,bronze,shine);
        m.Round(1,1,0,3.5f,1.2f,2.5f,gold,shine);shoe=m.Finish();
        m=new Model();m.Round(0,0,0,2.6f,2.9f,2.5f,ivory,shine);hand=m.Finish();
        m=new Model();m.Round(-3,0,0,4.4f,2.1f,1.5f,silk,shine);scarf=m.Finish();
        m=new Model();m.Round(0,0,0,3.8f,5,4,bronze);m.Box(0,-1,-3,6,1.5f,2,gold);pack=m.Finish();
        m=new Model();m.Round(4,0,0,6,2.3f,2.7f,gold,shine);m.Box(8,0,0,5,2,4,slate);gun=m.Finish();
        m=new Model();m.Round(-3,0,0,5,1.3f,1,0xff8252,shine);plume=m.Finish();
    }
    void Put(Mesh mesh,Matrix4x4 matrix){
        Graphics.DrawMesh(mesh,matrix,daylight,0,lens,0,null,UnityEngine.Rendering.ShadowCastingMode.Off,false,null,UnityEngine.Rendering.LightProbeUsage.Off);
    }
    static Matrix4x4 At(float x,float y,float z,float degrees=0,float sx=1,float sy=1){
        return Matrix4x4.TRS(V(x,y,z),Quaternion.AngleAxis(-degrees,Vector3.forward),new Vector3(sx,sy,1));
    }
    void Courier(){
        float gait=f[13]*PI*2/27,speed=Clamp01(Abs(f[12])/150),jump=Clamp(f[14]/300,-1,1);
        bool air=f[15]<0,hang=f[16]>0;
        float tuck=f[17],roll=f[18],swing=f[19],idle=f[20],tick=f[5];
        float bounce=air?0:Abs(Sin(gait))*speed*1.45f+idle*Sin(tick*.047f)*.75f;
        var root=At(f[8]+f[21],f[9]-9-bounce,-3,roll, f[10]*(1+tuck),1-tuck);
        var chest=root*At(0,0,0,f[22]+speed*9+(air?jump*9:0));
        var hood=chest*At(1,-13,0,-speed*4);
        Put(pack,chest*At(-5+f[23]*.3f,-4,2));
        var tail=chest*At(-4,-7,2,f[24]-speed*8);
        for(int j=0;j<3;j++){
            Put(scarf,tail);
            tail*=At(-5,0,0,Sin(tick*.08f-j)*14*speed+f[25],.91f,.85f);
        }
        Put(body,chest);Put(head,hood);
        Put(eyes,hood*At(1,1,-9.5f,0,1,f[26]));
        if(f[27]!=0)Put(plume,hood*At(-4,-7,-1,24+f[27]));
        for(int k=-1;k<=1;k+=2){
            float step=Sin(gait)*speed*k, lift=Max(0,Cos(gait)*k)*speed;
            float x=air?k*(hang?3:5):k*2.9f+step*5.5f;
            float y=air?4+k*(2+jump):7+bounce-lift*(3+f[28]);
            float knee=x*.5f+2+lift*1.4f;
            Limb(root,1,0,knee,y*.43f,k*2);
            Limb(root,knee,y*.43f,x,y,k*2);
            Put(shoe,root*At(x,y,k*2,air?18*k:lift*24));
            float a=-step*5+k*3,b=-.5f-lift*2;
            if(hang){a=9+k;b=-15;}
            else if(air){a=k*7;b=-6-jump*3;}
            if(k<0&&f[29]>0){
                a=4+Cos(f[30])*f[29]-f[31];b=-5+Sin(f[30])*f[29];
                Put(gun,chest*At(a,b,-6,f[32]));
            }
            if(k<0&&swing>0){a=10*Cos(swing);b=-6-10*Sin(swing);}
            if(k>0&&f[33]>0){a=-8;b=-13+Sin(f[33]*.25f)*3;}
            float elbow=a*.5f-2;
            Limb(chest,0,-5,elbow,b*.54f-2,k*5);
            Limb(chest,elbow,b*.54f-2,a,b,k*5);
            Put(hand,chest*At(a,b,k*5));
        }
    }
    void Limb(Matrix4x4 root,float x,float y,float u,float v,float z){
        Put(limb,root*At(x,y,z,Atan2(x-u,v-y)*Rad2Deg,1,Sqrt((x-u)*(x-u)+(v-y)*(v-y))));
    }
    partial void Draw(){
        if(!lens)Init();
        float left=f[0],top=f[1],width=f[2],height=f[3],tick=f[5];
        int room=(int)f[4];
        lens.orthographicSize=height/2;lens.aspect=width/height;
        lens.transform.position=V(left+width/2,top+height/2,-500);
        daylight.SetVector("_View",new Vector4(left,top,width,height));
        daylight.SetVector("_Clock",new Vector4(tick,f[6],f[39],room==3?1:0));
        daylight.SetVector("_Runner",new Vector4(f[8],f[9],f[15]+1,f[34]));
        daylight.SetVector("_Light",new Vector4(f[35],f[36],f[37],f[38]));
        daylight.SetFloat("_Contrast",f[40]);
        daylight.SetColor("_Sky",Paint(skies[room]));
        daylight.SetColor("_Mist",Paint(mists[room]));
        daylight.SetColor("_Sun",Paint(suns[room]));
        Put(sky,At(left+width/2,top+height/2+220.5f,900,0,width+3,height+3));
        for(int layer=0;layer<2;layer++){
            int index=room*2+layer;
            if(!country[index])country[index]=Country(room,layer==0);
            float z=layer==0?535:245;
            float x=left-f[6]*(layer==0?.12f:.32f);
            Put(country[index],At(x,z*.245f,z));
            if(room==1&&layer==1)for(int j=1;j<21;j+=3)
                Put(sails,At(x+101*j,88+205*.245f,205,tick*.095f+26));
        }
        int offset=65;
        for(int i=0;i<(int)f[64];i++){
            int id=(int)f[offset];
            if(!ledge[id])ledge[id]=Platform(f[offset+3],f[offset+4],(int)f[offset+5],(int)f[offset+6],id,f[offset+2]);
            Put(ledge[id],At(f[offset+1],f[offset+2],0));
            offset+=7;
        }
        for(int count=(int)f[offset++];count>0;count--){
            float x=f[offset++],y=f[offset++];
            Put(coin,At(x,y-2,-8,0,.78f+.22f*Cos(tick*.045f+x)));
        }
        for(int count=(int)f[offset++];count>0;count--){
            float x=f[offset++],y=f[offset++];
            Put(drone,At(x,y-2,-8,Sin(tick*.04f+x)*6));
        }
        Courier();
        if(left+width>5720&&left<6900){
            var surface=f[39]>0?reflectingRiver:river;
            surface.SetVector("_Current",new Vector4(tick,height,0,0));
            Graphics.DrawMesh(water,Matrix4x4.identity,surface,0,lens);
        }
    }
}
