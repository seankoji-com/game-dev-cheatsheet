using UnityEngine;
using System.Collections.Generic;
using static UnityEngine.Mathf;

// Author in course units, positive Y down. The shader projects depth along
// the viewing angle, leaving the z=0 plane exactly on the JS collision line.
public partial class Sunpost {
    static Vector3 V(float x,float y,float z=0)=>new Vector3(x,-y,z);
    static Color32 Paint(int c,byte finish=126)=>new Color32((byte)(c>>16),(byte)(c>>8),(byte)c,finish);
    const int gold=0xffb547, ivory=0xffedbd, slate=0x34395a, bronze=0xaf5440, teal=0x208491, lamp=0xffdc89, ink=0x151832;
    const byte shine=210, lit=255;
    class Model {
        readonly List<Vector3> positions=new List<Vector3>(), normals=new List<Vector3>();
        readonly List<Color32> colors=new List<Color32>();
        readonly List<int> indices=new List<int>();
        public Mesh Finish() {
            var mesh=new Mesh();
            if(positions.Count>65535)mesh.indexFormat=UnityEngine.Rendering.IndexFormat.UInt32;
            mesh.SetVertices(positions);mesh.SetNormals(normals);mesh.SetColors(colors);
            mesh.SetTriangles(indices,0);
            mesh.bounds=new Bounds(Vector3.zero,Vector3.one*50000);
            mesh.UploadMeshData(true);
            return mesh;
        }
        void Vertex(Vector3 v,Vector3 n,Color32 c){positions.Add(v);normals.Add(n);colors.Add(c);}
        void Face(int a,int b,int c,int d){
            indices.Add(a);indices.Add(b);indices.Add(c);indices.Add(b);indices.Add(d);indices.Add(c);
        }
        public void Box(float x,float y,float z,float w,float h,float depth,int color,float angle=0,byte finish=126){
            var center=V(x,y,z);
            var turn=Quaternion.AngleAxis(angle,Vector3.forward);
            for(int side=0;side<6;side++){
                int axis=side%3, index=positions.Count;
                Vector3 normal=Vector3.zero;normal[axis]=side<3?-1:1;
                for(int k=0;k<4;k++){
                    Vector3 p=normal;
                    p[(axis+1)%3]=(k%2)*2-1;p[(axis+2)%3]=(k/2)*2-1;
                    Vertex(center+turn*Vector3.Scale(p,new Vector3(w,h,depth)*.5f),turn*normal,Paint(color,finish));
                }
                Face(index,index+1,index+2,index+3);
            }
        }
        // Revolve a profile around the local vertical. Use varying radii for
        // flared roofs, columns and curved armour, with smooth surface normals.
        public void Round(float x,float y,float z,float rx,float ry,float rz,int color,byte finish=126,int sides=16,int rings=9,float tilt=0){
            var turn=Quaternion.AngleAxis(tilt,Vector3.forward);
            for(int j=0;j<=rings;j++){
                float q=PI*j/rings;
                for(int k=0;k<sides;k++){
                    float a=2*PI*k/sides;
                    var n=new Vector3(Cos(a)*Sin(q),Cos(q),Sin(a)*Sin(q));
                    Vertex(V(x,y,z)+turn*Vector3.Scale(n,new Vector3(rx,ry,rz)),turn*new Vector3(n.x/rx,n.y/ry,n.z/rz).normalized,Paint(color,finish));
                    if(j==0)continue;
                    int b=positions.Count-1,d=b+(k==sides-1?1-sides:1);
                    Face(b-sides,d-sides,b,d);
                }
            }
        }
        public void Spool(float x,float y,float z,float top,float bottom,float h,int color,byte finish=126,int sides=16){
            for(int k=0;k<sides;k++){
                float a=2*PI*k/sides;
                var n=new Vector3(Cos(a),(bottom-top)/h,Sin(a)).normalized;
                int b=positions.Count,d=k==sides-1?b-2*k:b+2;
                Vertex(V(x+top*Cos(a),y,z+top*Sin(a)),n,Paint(color,finish));
                Vertex(V(x+bottom*Cos(a),y+h,z+bottom*Sin(a)),n,Paint(color,finish));
                Face(b,b+1,d,d+1);
            }
        }
        public void Rod(float x,float y,float u,float v,float z,float r,int color,byte finish=126){
            float a=Atan2(x-u,v-y)*Rad2Deg;
            Box((x+u)/2,(y+v)/2,z,r,Vector2.Distance(new Vector2(x,y),new Vector2(u,v))+r*.25f,r,color,-a,finish);
        }
        // A shared spring line and matching arc endpoints keep the underside
        // continuous. The front of the span sits behind the tower silhouettes.
        public void Viaduct(float x,int wall){
            const int steps=48;
            const float radius=40.5f, center=50.5f, spring=207, front=1, back=16;
            for(int j=0;j<=steps;j++){
                float a=j*PI/steps, dx=Cos(a), dy=Sin(a);
                var inner=V(x+center+radius*dx,spring-radius*dy,front);
                var outer=V(x+center+49*dx,spring-49*dy,front);
                var normal=V(-dx,dy);
                int b=positions.Count;
                Vertex(inner,normal,Paint(slate));
                Vertex(inner+Vector3.forward*(back-front),normal,Paint(slate));
                Vertex(inner,Vector3.back,Paint(bronze));
                Vertex(outer,Vector3.back,Paint(bronze));
                Vertex(outer,Vector3.back,Paint(wall));
                Vertex(V(outer.x,156,front),Vector3.back,Paint(wall));
                if(j>0)for(int k=b;k<b+6;k+=2)Face(k-6,k-5,k,k+1);
            }
            Box(x,267,8.5f,20,120,15,wall);
            Box(x,205,8,23,5,16,bronze);
            Box(x+center,154,8,101,6,16,wall);
            Box(x+center,150,8,101,2,16,gold);
            Box(x+center,160,0,5,9,2,gold);
        }
        public void Dial(float x,float y,float z,float r,int color,int face){
            Round(x,y,z,r,r,r*.2f,color,shine,24);
            Round(x,y,z-r*.16f,r*.82f,r*.82f,r*.09f,face,lit,24);
            for(int i=0;i<12;i++){
                float a=PI*i/6;
                Box(x+Sin(a)*r*.69f,y-Cos(a)*r*.69f,z-r*.26f,.8f,r*.13f,1,color,-i*30);
            }
            Rod(x,y,x-r*.43f,y-r*.25f,z-r*.3f,1.3f,slate);
            Rod(x,y,x+r*.29f,y-r*.51f,z-r*.3f,1.1f,slate);
        }
    }
}
