"""Stage a separate release build from a Git revision. No installation, signing or device I/O."""
import argparse
import subprocess
from pathlib import Path

package = "com.specwithcode.android.fleetlab"
sources = ["apps/android", "apps/ios/SWCKit/Sources/Weave/Resources/Mermaid",
           "packages/shared/src/threadStatusGroups.json", "packages/shared/src/threadList.cases.json",
           "packages/shared/src/threadStatusCases", "packages/shared/src/transcriptDetail.cases.json"]


def patch(path, needle, value):
    source = path.read_text()
    if source.count(needle) != 1:
        raise ValueError(f"Expected a single {needle} in {path}")
    path.write_text(source.replace(needle, value))


def stage(repo, revision, destination, reconnect=None):
    destination.mkdir(mode=0o700, parents=True, exist_ok=False)
    commit = subprocess.check_output(["git", "rev-parse", "--verify", revision + "^{commit}"], cwd=repo, text=True).strip()
    with subprocess.Popen(["git", "archive", commit, *sources], cwd=repo, stdout=subprocess.PIPE) as archive:
        subprocess.run(["tar", "-x", "-C", destination], stdin=archive.stdout, check=True)
        if archive.wait():
            raise RuntimeError("Could not export Android sources")
    if reconnect:
        overlay = subprocess.check_output(["git", "diff", "--binary", "1da23e93ad..." + reconnect, "--", "apps/android"], cwd=repo)
        subprocess.run(["git", "apply", "-"], input=overlay, cwd=destination, check=True)
    app = destination / "apps/android/app"
    patch(app / "build.gradle.kts", 'applicationId = "com.specwithcode.android"', f'applicationId = "{package}"')
    main = app / "src/main"
    manifest = main / "AndroidManifest.xml"
    for scheme in ["studio", "studio-dev", "specwithcode", "clerk"]:
        patch(manifest, f'android:scheme="{scheme}"', f'android:scheme="fleetlab-{scheme}"')
    shortcuts = main / "res/xml/shortcuts.xml"
    shortcuts.write_text(shortcuts.read_text().replace('targetPackage="com.specwithcode.android"', f'targetPackage="{package}"'))
    strings = main / "res/values/strings.xml"
    patch(strings, 'name="app_name">Persi<', 'name="app_name">Persi performance lab<')
    code = main / "kotlin/com/specwithcode/android"
    activity = code / "MainActivity.kt"
    patch(activity, "    val sessions = AppSessionHolder", '''    init {
        check(BuildConfig.APPLICATION_ID == "com.specwithcode.android.fleetlab")
        val ready = File(appContext.filesDir, "fleet-prepared")
        if (!ready.exists()) kotlinx.coroutines.runBlocking(kotlinx.coroutines.Dispatchers.IO) {
            val hosts = (0 until 19).map { "lab-$it" }
            for ((index, id) in hosts.withIndex()) {
                val base = "127.0.0.1:${43190 + index}/"
                val route = com.specwithcode.transport.MachineRoute("http://$base", "ws://$base")
                registry.recordPairing(id, "Machine ${index + 1}", route)
                credentials.save(com.specwithcode.transport.MachineCredential(
                    "test-only", java.time.Instant.now().plusSeconds(86400 * 7), listOf("orchestration:read")
                ), id, route.address)
            }
            FleetCache(File(appContext.noBackupFilesDir, "fleet")).setHome(hosts.toSet())
            check(ready.createNewFile())
            FleetMarks.once("provisioned")
        }
    }
    val sessions = AppSessionHolder''')
    patch(activity, "        graph.warmUp()", '''        graph.warmUp()
        kotlinx.coroutines.MainScope().launch {
            graph.sessions.current.model.state.collect { state ->
                if (state.recentThreads.isNotEmpty()) FleetMarks.once("rows-model")
                val active = state.machines.count { it.status.isOnline && !it.isStale && it.caughtUpAt != null }
                if (active >= 10) FleetMarks.once("half")
                if (active == 18) FleetMarks.once("eighteen")
                if (active == 19 && state.allShellsLoaded && state.threadsByProject.values.sumOf { it.size } == 1900)
                    FleetMarks.once("all")
            }
        }''')
    patch(activity, "import android.app.Application", "import android.app.Application\nimport kotlinx.coroutines.launch")
    patch(activity, "        enableEdgeToEdge()", '''        enableEdgeToEdge()
        window.decorView.viewTreeObserver.addOnDrawListener { FleetMarks.once("first-draw") }''')
    patch(activity, "    override fun onNewIntent(intent: Intent) {", '''    override fun onNewIntent(intent: Intent) {
        if (intent.data != null) FleetMarks.once("open")''')
    patch(activity, "        super.onStart()", '''        super.onStart()
        FleetMarks.foreground()''')
    rows = code / "ui/home/HomeRows.kt"
    patch(rows, "import androidx.compose.runtime.Composable", "import androidx.compose.runtime.Composable\nimport androidx.compose.ui.draw.drawWithContent")
    patch(rows, "    val status = thread.statusLabel()\n    Row(\n        modifier", '''    val status = thread.statusLabel()
    Row(
        modifier.drawWithContent { drawContent(); com.specwithcode.android.FleetMarks.once("row-draw") }''')
    chat = code / "ui/chat/ChatScreen.kt"
    patch(chat, "import androidx.compose.ui.platform.testTag", "import androidx.compose.ui.platform.testTag\nimport androidx.compose.ui.draw.drawWithContent")
    patch(chat, 'items(window.rows, key = { it.id }) { row ->', '''items(window.rows, key = { it.id }) { row ->
                                    androidx.compose.foundation.layout.Box(Modifier.drawWithContent {
                                        drawContent()
                                        com.specwithcode.android.FleetMarks.once("chat-draw")
                                    }) {''')
    patch(chat, 'withheld = ui.withheld[row.id]) }', 'withheld = ui.withheld[row.id]) }\n                                    }')
    (code / "FleetMarks.kt").write_text('''package com.specwithcode.android

internal object FleetMarks {
    private val seen = mutableSetOf<String>()
    private var foregrounds = 0
    fun foreground() {
        if (++foregrounds > 1) {
            seen.clear()
            once("resume")
        }
    }

    fun once(label: String) {
        if (!seen.add(label)) return
        val elapsed = android.os.SystemClock.elapsedRealtime() - android.os.Process.getStartElapsedRealtime()
        android.util.Log.i("PersiFleetLab", "$label $elapsed ${android.os.Process.getElapsedCpuTime()}")
    }
}
''')
    print(commit, package, destination)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("repo", type=Path)
    parser.add_argument("revision")
    parser.add_argument("destination", type=Path)
    parser.add_argument("--reconnect")
    args = parser.parse_args()
    stage(**vars(args))
