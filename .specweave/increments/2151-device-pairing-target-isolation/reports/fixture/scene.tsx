// Synthetic inputs only. The hosts, form, dialog, action lock and styles are product code.
import { createRoot } from "react-dom/client";
import { DeviceApprovalNoticesHost, DeviceApprovalPromptHost, RemoteWaitingDevices } from "./components/devices/ConnectDeviceHosts";
import "./index.css";
import { scene, state, repaint } from "fixture:services";

window.desktopBridge = { getLocalEnvironmentBootstraps: () => [{
  id: "primary", label: "Oak", httpBaseUrl: "http://127.0.0.1:4100/", wsBaseUrl: "ws://127.0.0.1:4100/",
}] };
createRoot(document.getElementById("app")).render(
  <>
    <DeviceApprovalPromptHost />
    <DeviceApprovalNoticesHost />
    {scene === "settings" ? <div id="settings"><h2>Settings › Machines</h2><RemoteWaitingDevices /></div> : null}
  </>
);
const panel = document.createElement("aside");
panel.id = "observer";
document.body.append(panel);
let last = ""; const update = () => {
  const dialog = document.querySelector("[data-device-approval-prompt]");
  const destination = dialog?.querySelector("h2")?.textContent || dialog?.querySelector('[data-slot="dialog-title"]')?.textContent;
  const modal = !dialog ? "None" : destination?.includes("Elm") ? "Elm" : "Oak";
  const rows = [
    ["Open desktop", "Oak"], ["Requested host", state.host], ["Visible prompt", modal],
    ["Allow submissions", state.attempts], ["Later writes", state.deferrals], ["Retry result", state.connection]
  ];
  const heading = scene === "remote" ? "Remote request" : scene === "settings" ? "Deliberate review" :
    scene === "defer" ? "Later on target" : "Competing clicks";
  const html = '<small>PAIRING TEST &nbsp; / &nbsp; ' + STAGE.toUpperCase() + '</small><h1>' + heading +
    '</h1><p>' + state.event + '</p>' +
    rows.map(([label,value]) => '<div><span>' + label + '</span><b>' + value + '</b></div>').join('') +
    '<footer>Test phone · Simulated host responses</footer>';
  if (last !== html) panel.innerHTML = last = html;
};
new MutationObserver(update).observe(document.body,{subtree:true,childList:true,characterData:true});
repaint(update);
update();
