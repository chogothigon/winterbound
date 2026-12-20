// Evaluates the given script files, concatenated, in KubeJS's own Rhino build (dev.latvian.mods.rhino) and prints
// RESULT <value> or THROW <error>. Used by tools/Test-RhinoArena.mjs; not shipped.
import dev.latvian.mods.rhino.*;
import java.nio.file.*;
public class RhinoRun {
  public static void main(String[] a) throws Exception {
    Context cx = Context.enter();
    Scriptable scope = cx.initStandardObjects();
    StringBuilder sb = new StringBuilder();
    for (String f : a) sb.append(new String(Files.readAllBytes(Paths.get(f)))).append("\n");
    try { Object r = cx.evaluateString(scope, sb.toString(), "all", 1, null); System.out.println("RESULT " + String.valueOf(r)); }
    catch (Throwable t) { System.out.println("THROW " + t); }
  }
}
