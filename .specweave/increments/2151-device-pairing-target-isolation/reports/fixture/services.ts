export * from "./studio/connectDevices.logic";
export const scene = location.pathname.slice(1);
const remote = scene === "remote" || scene === "settings";
const target = remote ? "elm" : "oak";
const phone = { id: "request-test", kind: "connect", label: "Test phone", named: true,
  device: "synthetic-handset", deviceType: "mobile", system: "Android", app: "Persi",
  askedAt: new Date().toISOString(), expiresAt: new Date(Date.now()+600000).toISOString() };
export const state = {host: remote ? "Elm" : "Oak", attempts: 0, deferrals: 0, connection: "Waiting",
  event: remote ? "Elm selected Oak for general alerts." : "The test phone is waiting for Oak.",
  read: { oak: 0, elm: 0 }, accepted: false, rejected: false };
let draw = () => {};
export const repaint = (fn) => { draw = fn; };
let release;
const slowReply = new Promise<void>(resolve => { release = resolve; });
window.testHost = { state, release, retry() {
  state.connection = state.accepted ? "Connected" : "Waiting";
  state.event = state.accepted ? "The next simulated retry reached Oak." :
    state.deferrals ? "The request is hidden. The phone still waits." : "The first answer failed. The phone still waits.";
  draw();
} };
export const usePrimaryEnvironmentId = () => "oak";
export const usePrimaryEnvironment = () => ({ environmentId: "oak", entry: { target: {
  _tag: "PrimaryConnectionTarget", environmentId: "oak", httpBaseUrl: "http://127.0.0.1:4100/"
}}, connection: {phase: "connected"} });
export const useEnvironments = () => ({ environments: [{environmentId:"elm",label:"Elm",connection:{phase:"connected"}}] });
export const useServerConfigs = () => new Map(["oak","elm"].map(id => [id,{environment:{capabilities:{deviceApproval:true}}}]));
export const connectDevices = {
  list: async id => {
    state.read[id]++;
    return { machine: id === "oak" ? "Oak" : "Elm", health:"ok", devices:[], needsReview:false,
      notices:[], canApprove:true, canRepair:id==="oak", pending: id===target && !state.accepted ? [phone] : [],
      later: id===target && state.deferrals ? [phone.device] : [] };
  },
  approve: async (id, input) => {
    if (id!==target) throw Error("Wrong target");
    state.attempts++;
    if (state.attempts===1) {
      state.event = "Allow is pending. A second click tries Later.";
      draw();
      await slowReply;
      state.rejected = true;
      return {status:"not-found"};
    }
    if (input !== "TEST23") throw Error("Unexpected synthetic answer");
    state.accepted = true;
    return {status:"approved",device:{...phone,key:"fixture-handset"}};
  },
  later: async (id, ids) => {
    if (id!==target || ids.join()!==phone.id) throw Error("Wrong deferral");
    state.deferrals++;
    draw();
    return {done:true};
  }
};
export const isNotificationOwner = () => true;
export const backgroundActivityClientId = () => "test-window";
export const appClientId = id => id;
export const readNotificationTarget = async () => ({status:"known",target:{clientId:"test-window"}});
export const isNotificationTarget = (read, id) => read.target.clientId === id;
export const hasCloudPublicConfig = () => false;
export const useUser = () => ({user:null});
export const requestConfirmDialog = async () => false;
export const toastManager = { add() {}, close() {} };
export const stackedThreadToast = message => message;
export const SettingsSection = () => null;
export const ApproveFromFleetMachine = () => null;
export const readOwnDeviceForJoinCodes = async () => null;
export const hideWaitingCodes = () => {};
export const useWaitingCodeHidden = () => false;
export const useWaitingCodes = () => [];
export const useOwnDeviceShortId = () => null;
export const requestAccountMachineConnect = () => false;
export const accountAutoConnectStates = () => new Map();
export const subscribeAccountAutoConnectStates = () => () => {};
export const DraftId = { make: () => { throw Error("Unexpected draft access"); } };
