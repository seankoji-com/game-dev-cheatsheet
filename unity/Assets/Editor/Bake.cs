using UnityEngine;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEditor.Build;
using UnityEditor.Build.Reporting;
using System.IO;

public static class Bake {
    public static void Web() {
        var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene);
        new GameObject("Sunpost").AddComponent<Sunpost>();
        EditorSceneManager.SaveScene(scene, "Assets/Sunpost.unity");
        PlayerSettings.WebGL.compressionFormat = WebGLCompressionFormat.Disabled;
        PlayerSettings.WebGL.dataCaching = false;
        PlayerSettings.SplashScreen.show = false;
        PlayerSettings.SetManagedStrippingLevel(NamedBuildTarget.WebGL, ManagedStrippingLevel.High);
        PlayerSettings.SetIl2CppCodeGeneration(NamedBuildTarget.WebGL, Il2CppCodeGeneration.OptimizeSize);
        PlayerSettings.productName = "Sunpost";
        PlayerSettings.companyName = "Course";
        var build = BuildPipeline.BuildPlayer(new[]{"Assets/Sunpost.unity"}, "Web", BuildTarget.WebGL, BuildOptions.None);
        if (build.summary.result != BuildResult.Succeeded) throw new System.Exception("Web build failed");
    }
}
