package com.specwithcode.sync

import com.specwithcode.transport.*
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.withTimeout
import java.io.File
import java.nio.file.Files
import java.time.Instant
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/** Exercise the same HTTP and RPC peers as the isolated APK without needing a phone. */
class FleetProtocol {
    @Test fun allPeers() = checkPeers(19)
    @Test fun oneSilent() = checkPeers(18)

    private fun checkPeers(expected: Int) = runBlocking {
        val dir = Files.createTempDirectory("fleet-lab").toFile()
        val registry = MachineRegistry(File(dir, "machines.json"))
        val cache = FleetCache(File(dir, "fleet"))
        val credentials = InMemoryCredentialStore()
        val hosts = List(19) { "lab-$it" }
        for ((i, host) in hosts.withIndex()) {
            val base = "127.0.0.1:${43190 + i}/"
            val route = MachineRoute("http://$base", "ws://$base")
            registry.recordPairing(host, "Machine ${i + 1}", route)
            credentials.save(MachineCredential("test-only", Instant.now().plusSeconds(86_400),
                listOf("orchestration:read")), host, route.address)
        }
        cache.setHome(hosts.toSet())
        val live = LiveEngine(registry, credentials, "Test phone", fleetCache = cache)
        val model = AppModel(live)
        try {
            live.setActive(true)
            withTimeout(45_000) {
                val state = model.state.first { state ->
                    state.machines.count { it.status.isOnline && it.caughtUpAt != null && !it.isStale } == expected &&
                        state.threadsByProject.values.sumOf { it.size } == expected * 100
                }
                assertEquals(19, state.machines.size)
                assertTrue(state.recentThreads.isNotEmpty())
                assertEquals(expected, state.automatedProjects.size)
                assertEquals(null, PersiRouting.defaultLanding(state.aide, state.projects))
                if (expected == 19) assertTrue(state.allShellsLoaded)
                val session = model.session(ChatTarget.Thread(ThreadRef("lab-0", "thr_1")))
                model.openSession(session)
                val chat = session.state.first { it.isLoaded && it.rows.isNotEmpty() }
                println("PEERS,$expected,${state.threadsByProject.values.sumOf { it.size }},${chat.rows.size}")
                assertEquals(300, chat.rows.size)
                model.closeSession(session)
            }
        } catch (error: Throwable) {
            println(model.value.machines.map { Triple(it.status, it.isStale, it.caughtUpAt) })
            println("rows " + model.value.threadsByProject.values.sumOf { it.size })
            throw error
        } finally {
            live.shutdown()
            dir.deleteRecursively()
        }
        Unit
    }
}
