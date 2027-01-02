using UnityEngine;
using System.Runtime.InteropServices;

public partial class Sunpost : MonoBehaviour {
    [DllImport("__Internal")] static extern int ReadCourse([In,Out] float[] values);
    readonly float[] f=new float[1024];
    void Start(){
        Application.targetFrameRate=-1;
        WebGLInput.captureAllKeyboardInput=false;
    }
    void Update(){
        if(ReadCourse(f)==0){if(lens)lens.enabled=false;return;}
        if(lens)lens.enabled=true;
        Draw();
    }
    partial void Draw();
}
