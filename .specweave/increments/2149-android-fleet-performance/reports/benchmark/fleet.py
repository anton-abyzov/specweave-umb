"""Scripted Persi peers for the isolated benchmark package. Bind only to loopback."""
import argparse
import asyncio
from copy import deepcopy
import json
from pathlib import Path
import time

FIRST_PORT = 43190
HOSTS = 19
ROWS = 100


def build(root, host):
    fixtures = root / "apps/android/wire/src/test/resources/fixtures"
    descriptor = dict(environmentId=f"lab-{host}", label=f"Machine {host + 1}",
                      platform=dict(os="darwin", arch="arm64"), serverVersion="1.0.0",
                      orchestrationProtocolVersion=2, capabilities=dict(connectionProbe=True))
    shell = json.loads((fixtures / "shellStreamItem.snapshot.json").read_text())["snapshot"]
    shell["projects"][0].update(title=f"Project {host + 1}", workspaceRoot=f"/work/project-{host}")
    # A user project auto-opens its coordinator. Keep the list visible for row-draw.
    shell["projects"][0]["workspaceSettings"]["origin"] = "automated"
    template = shell["threads"][0]
    shell["threads"] = []
    for row in range(ROWS):
        thread = deepcopy(template)
        ident = f"thr_{row + 1}"
        thread.update(id=ident, title=f"Review {host + 1}.{row + 1}")
        thread["lineage"]["rootThreadId"] = ident
        shell["threads"].append(thread)
    chat = json.loads((fixtures / "threadStreamItem.snapshot.json").read_text())
    chat["projection"]["thread"]["title"] = shell["threads"][0]["title"]
    # 150 two-message exchanges in a single full history response.
    messages = chat["projection"]["messages"]
    template = messages.pop()
    turn_templates = json.loads((fixtures / "turnItems.json").read_text())
    chat["projection"].update(turnItems=[], visibleTurnItems=[])
    for i in range(300):
        stamp = f"2026-10-18T05:{i // 60:02}:{i % 60:02}.000Z"
        text = f"Check {i//2 + 1}" if i % 2 == 0 else f"**Checked {i//2 + 1}**. The build finished.\n\n- Tests passed\n- No pending updates"
        messages.append(dict(template, id=f"msg_{i+1}", role="assistant" if i % 2 else "user",
                             text=text, createdAt=stamp, updatedAt=stamp))
        item = dict(turn_templates[i % 2], id=f"item_{i+1}", ordinal=i, messageId=f"msg_{i+1}",
                    text=text, startedAt=stamp, updatedAt=stamp, completedAt=stamp, status="completed")
        if i % 2:
            item["streaming"] = False
        chat["projection"]["turnItems"].append(item)
        chat["projection"]["visibleTurnItems"].append(dict(position=i, visibility="local",
                sourceThreadId="thr_1", sourceItemId=item["id"], item=item))
    return descriptor, shell, chat


async def serve(options):
    from aiohttp import web, WSMsgType
    runners = []
    for host in range(HOSTS):
        info, shell, chat = build(options.repo, host)
        body = json.dumps(shell, separators=(",", ":")).encode()
        async def handle(request, host=host, info=info, body=body, chat=chat):
            p = request.path
            print(time.monotonic_ns(), host, p, flush=True)
            if host in options.hang:
                await asyncio.sleep(120)
                raise web.HTTPServiceUnavailable()
            await asyncio.sleep((35 + 3 * (host % 5)) / 1000)
            if p == "/.well-known/studio/environment":
                return web.json_response(info)
            if p == "/api/auth/websocket-ticket":
                return web.json_response(dict(ticket="lab.sig", expiresAt="2099-01-01T00:00:00.000Z"))
            if p == "/api/auth/session":
                return web.json_response(dict(authenticated=True, scopes=["orchestration:read"]))
            if p == "/api/orchestration/shell":
                return web.Response(body=body, content_type="application/json")
            if p == "/api/orchestration/threads/thr_1":
                return web.json_response(chat)
            if p != "/ws":
                raise web.HTTPNotFound()
            ws = web.WebSocketResponse()
            await ws.prepare(request)
            async for msg in ws:
                if msg.type != WSMsgType.TEXT:
                    continue
                batch = msg.json()
                for frame in batch if isinstance(batch, list) else [batch]:
                    if frame["_tag"] == "Ping":
                        await ws.send_json(dict(_tag="Pong"))
                    if frame["_tag"] != "Request":
                        continue
                    tag, rid = frame["tag"], str(frame["id"])
                    print(time.monotonic_ns(), host, tag, flush=True)
                    if tag == "server.getConfig":
                        await asyncio.sleep(0.04)
                        config = dict(environment=info, providers=[], shellResumeCompletionMarker=True)
                        await ws.send_json(dict(_tag="Exit", requestId=rid, exit=dict(_tag="Success", value=config)))
                    elif tag == "orchestration.subscribeShell":
                        if frame.get("payload", {}).get("afterSequence") != 42:
                            raise RuntimeError("Missing or incorrect HTTP seed")
                        await asyncio.sleep(0.035)
                        await ws.send_json(dict(_tag="Chunk", requestId=rid, values=[dict(kind="synchronized")]))
                    elif tag == "orchestration.subscribeThread":
                        await ws.send_json(dict(_tag="Chunk", requestId=rid, values=[dict(kind="synchronized")]))
            return ws
        app = web.Application()
        app.router.add_route("*", "/{path:.*}", handle)
        runner = web.AppRunner(app, access_log=None)
        await runner.setup()
        await web.TCPSite(runner, "127.0.0.1", FIRST_PORT + host).start()
        runners.append(runner)
    print("19 listeners ready", flush=True)
    await asyncio.Event().wait()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("repo", type=Path)
    parser.add_argument("--hang", type=int, nargs="*", default=[])
    asyncio.run(serve(parser.parse_args()))
