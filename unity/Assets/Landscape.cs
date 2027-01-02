using UnityEngine;
using static UnityEngine.Mathf;

public partial class Sunpost {
    static void Tower(Model m,float x,float y,float r,int wall,int roof,bool clock){
        m.Spool(x,y,0,r,r+4,375-y,wall);
        m.Spool(x,y-4,0,r+4,r+1,9,bronze,shine);
        for(int i=0;i<3;i++){
            float dx=(i-1)*r*.56f;
            float z=-Sqrt(r*r-dx*dx);
            for(int j=0;j<3;j++){
                float h=y+19+j*37+(clock?2*r:0);
                m.Round(x+dx,h,z,2,9,1.8f,slate,126,7,4);
                m.Box(x+dx,h,z-1.7f,1.5f,10,1,lamp,0,lit);
            }
        }
        if(clock)m.Dial(x,y+r+4,-r,r*.86f,bronze,lamp);
        m.Round(x,y-5,0,r*1.09f,r*1.3f,r*1.09f,roof,shine,24,14);
        for(int j=0;j<4;j++){
            float a=j*.36f;
            m.Spool(x,y-5-r*1.29f*Sin(a),0,r*1.12f*Cos(a),r*1.13f*Cos(a),1.5f,gold,shine);
        }
        float v=y-6-r*1.3f;
        m.Spool(x,v-24,0,.1f,r*.17f,25,bronze,shine);
        m.Round(x,v-6,0,2,3,2,gold,shine);
    }
    static void Fir(Model m,float x,float y,float z,float size,int color){
        m.Box(x,y-size*.34f,z,1,size*.68f,1,bronze);
        for(int j=0;j<4;j++)m.Spool(x,y-size*(1-j*.16f),z,0,size*(.09f+j*.022f),size*.37f,color,126,7);
    }
    static Mesh Country(int room,bool far){
        var m=new Model();
        var rand=new System.Random(731+room);
        float R()=> (float)rand.NextDouble();
        int wall=room==1?0xf2bb79:room==3?0x686094:0xc78076;
        int roof=room==1?bronze:room==3?0x663c85:teal;
        if(far){
            for(int i=0;i<66;i++){
                float x=i*32-85,y=146+26*Sin(i*.64f)+35*R();
                if(room==2){
                    m.Spool(x,y-78,0,1,151,245,0x466383,126,6);
                    m.Spool(x,y-79,-1,1,28,44,0xfff5e7,126,6);
                }else{
                    m.Round(x,y+99,60,94,119,38,0x63467a,126,10,7);
                    m.Spool(x,y,0,8,22,200,slate,126,9);
                    m.Spool(x,y-36,0,0,12,36,roof,126,10);
                    if(i%11==1)Tower(m,x,y-26,12,wall,roof,false);
                }
            }
        }else{
            for(int i=0;i<21;i++){
                float x=i*101,y=148+R()*41;
                if(room==2){
                    float h=45+R()*106;
                    for(int j=0;j<5;j++){
                        float u=x+j*16,v=h+R()*35;
                        m.Spool(u,v,0,12+R()*8,45,290,0x225368,126,7);
                        m.Round(u,v,-1,15,6,15,0x61b89d,126,9,4);
                        Fir(m,u,v,-4,10+R()*45,0x134458);
                    }
                    if(i%3==1){
                        for(int j=0;j<5;j++)m.Box(x+20+j*5,h+116,-40,5.1f,184,4,0x7bccdd,0,5);
                    }
                    continue;
                }
                if(room==3){
                    // The last district is suspended between hanging lanterns.
                    for(int j=0;j<16;j++){
                        float a=j/16f,b=(j+1)/16f;
                        float u=x+a*101,v=83+Sin(a*PI)*31;
                        m.Rod(u,v,x+b*101,83+Sin(b*PI)*31,-25,.9f,slate);
                        if(j%4==2){
                            m.Rod(u,v,u,v+6,-25,.6f,bronze);
                            m.Round(u,v+9,-25,2,3,2,lamp,lit,8,5);
                        }
                    }
                    m.Spool(x,77,0,1.2f,4,116,slate);
                    if(i%3==1){
                        Tower(m,x,108,21,wall,roof,false);
                        m.Spool(x,25,0,0,5,65,gold,shine);
                        for(int j=0;j<3;j++){
                            m.Round(x,57,0,24-j*4,2,13,gold,shine,32,7,j*55-55);
                        }
                        m.Round(x,57,-5,7,7,7,0xb2fbff,lit);
                    }
                    for(int j=0;j<4;j++){
                        float u=x+j*25,v=155+R()*41;
                        m.Spool(u,v,0,14,25,138,wall);
                        m.Spool(u,v-32,0,0,19,32,roof);
                        for(int k=-1;k<=1;k++)m.Round(u+6*k,v+11,-14,1.8f,5,2,lamp,lit,7,4);
                    }
                    continue;
                }
                // A chain of stone arches links the observatories.
                m.Viaduct(x,wall);
                for(int j=0;j<3;j++){
                    float u=x+j*33,v=y-11-R()*50;
                    m.Box(u,v+82,30,30,164,24,wall);
                    m.Spool(u,v-26,30,1,24,26,roof,126,5);
                    for(int k=0;k<3;k++)m.Box(u-8+k*8,v+12,17,3,9,2,lamp,0,lit);
                }
                if(room==1){
                    if(i%3==1)Tower(m,x,83,23,wall,bronze,false);
                    for(int j=0;j<4;j++)Fir(m,x+j*19,202,-27,50+48*R(),0x466647);
                }else if(i%3==1)Tower(m,x,80,24,wall,roof,true);
                else if(i%3==2)Tower(m,x-45,123,13,wall,roof,false);
                else {
                    m.Spool(x,101,-12,2,5,52,slate);
                    for(int j=0;j<6;j++)m.Round(x+(R()-.5f)*26,113+R()*21,-12,12,14,10,room==3?0x9f5079:0xd05d3f,126,9,6);
                }
            }
        }
        return m.Finish();
    }
    static Mesh Sails(){
        var m=new Model();
        for(int j=0;j<4;j++){
            float a=j*PI/2,x=Cos(a),y=Sin(a);
            m.Rod(0,0,60*x,60*y,0,2,bronze);
            m.Box(36*x-6*y,36*y+6*x,0,43,11,1,ivory,-90*j);
            for(int k=15;k<=58;k+=7)m.Rod(k*x,k*y,k*x-12*y,k*y+12*x,-1,1,bronze);
        }
        m.Round(0,0,-2,6,6,4,gold,shine);
        return m.Finish();
    }
    static Mesh Platform(float width,float drop,int kind,int room,int seed,float top){
        var m=new Model();
        bool thin=kind!=0,wood=kind>=2;
        int stone=room==2?0x215969:room==1?0x754137:0x463456;
        int rim=wood?0xe69446:room==2?0x6abaaa:0xd78251;
        var rand=new System.Random(seed+427);
        float R()=> (float)rand.NextDouble();
        int count=CeilToInt(width/28);
        float b=width/count,angle=-Atan2(drop,width)*Rad2Deg;
        if(kind==3){
            // The collision deck stays fixed. Trussed stilts carry the high
            // sections down to curved copper floats just below the crests.
            float waterline=250-top;
            if(waterline>22){
                for(int j=0;j<count;j++){
                    float u=j*b;
                    m.Box(u+4,(waterline+6)*.5f,0,5,waterline-6,20,bronze);
                    m.Rod(u+4,8,u+b-3,waterline,-11,3,slate);
                    m.Rod(u+4,waterline,u+b-3,8,-11,2,bronze);
                    m.Round(u+4,10,-12,1.4f,1.4f,1,gold,shine,8,5);
                }
            }
            for(int j=0;j<count;j++){
                float u=(j+.5f)*b;
                m.Round(u,waterline,0,b*.59f,8,13,bronze,shine);
                m.Round(u,waterline,0,3,8.5f,13.5f,gold,shine);
            }
        }
        if(!thin){
            m.Box(width/2,drop/2+140,0,width,275,32,ink,angle);
            for(int j=0;j<6;j++){
                for(int k=0;k<count;k++){
                    float x=(k+.5f)*b;
                    m.Box(x,x/width*drop+22+j*17,-14,b-.65f,16.3f,6+R()*3,j%2==0?stone:slate,angle);
                }
            }
            for(int j=0;j<count;j+=3){
                float x=(j+.5f)*b,y=drop*x/width;
                m.Box(x,y+73,-18,11,131,10,stone);
                m.Box(x,y+15,-18,18,7,12,rim);
                m.Box(x,y+21,-18,13,4,11,bronze);
                m.Round(x,y+16,-25,2,2,1,gold,shine,8,4);
                if(j+2<count){
                    m.Round(x+b*1.5f,y+42,-19,12,23,3,ink,126,16,8);
                    for(int k=-1;k<=1;k++)m.Round(x+b*1.5f+k*5,y+39,-22,1.5f,11-Abs(k)*3,1,lamp,lit,7,5);
                }
            }
        }
        m.Box(width/2,drop/2+7,0,width,7,38,wood?bronze:slate,angle);
        m.Box(width/2,drop/2+6,-19,width,1,1,gold,angle,shine);
        for(int j=0;j<count;j++){
            float x=(j+.5f)*b,y=x*drop/width;
            m.Box(x,y+2,0,b-.3f,4,40,rim,angle);
            m.Box(x,y+.45f,-20,b-.4f,1,1,wood?gold:ivory,angle,shine);
            if(!thin){
                for(int k=0;k<4;k++){
                    float u=x+(R()-.5f)*b;
                    m.Round(u,y+8+R()*5,-22,2+R()*3,1+R()*4,2,room==1?0xcc6142:0x25857b,126,6,4);
                }
                if(j%5==3){
                    m.Box(x,y-12,16,2,24,2,slate);
                    m.Spool(x,y-29,16,.5f,5,6,bronze);
                    m.Round(x,y-21,16,3,4,3,lamp,lit);
                }
            }
        }
        return m.Finish();
    }
}
