package com.specwithcode.sync

import java.lang.management.ManagementFactory
import java.time.Instant
import kotlin.test.Test
import kotlin.test.assertEquals

/** Run from a scratch source set. The phone experiment separately includes transport and UI. */
class FleetWorkload {
    @Test fun recover() {
        val clock = ManagementFactory.getThreadMXBean()
        check(clock.isCurrentThreadCpuTimeSupported)
        clock.isThreadCpuTimeEnabled = true
        val now = Instant.parse("2026-11-01T12:00:00Z")
        val template = TestData.thread()
        val fleet = List(19) { host ->
            ShellSummaries.Machine("host-$host", "Host $host", false, TestData.shell(
                threads = List(100) { row ->
                    val id = "row-$row"
                    template.copy(id = id, title = "Work $host/$row", lineage = template.lineage.copy(rootThreadId = id),
                        createdAt = now.minusSeconds((host * 101L + row) * 17 % 2311), updatedAt = now.minusSeconds(row.toLong()))
                },
            ), settling = true)
        }
        val ready = fleet.map { it.copy(online = true, settling = false, lastSeenAt = now) }
        val reference = ShellSummaries.build(ready, now = now)
        repeat(15) { round ->
            val cache = ShellSummaries.Cache()
            val live = fleet.toMutableList()
            var result = ShellSummaries.build(live, cache = cache, now = now)
            val wall = System.nanoTime()
            val cpu = clock.currentThreadCpuTime
            for (i in live.indices) {
                live[i] = ready[i]
                result = ShellSummaries.build(live, cache = cache, now = now)
            }
            val cpuNs = clock.currentThreadCpuTime - cpu
            val wallNs = System.nanoTime() - wall
            assertEquals(reference, result)
            assertEquals(1900, result.threadsByProject.values.sumOf { it.size })
            if (round >= 5) println("FLEET,$round,$cpuNs,$wallNs")
        }
    }
}
