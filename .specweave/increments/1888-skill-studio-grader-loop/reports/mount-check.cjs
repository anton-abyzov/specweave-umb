const {buildSync}=require(process.cwd()+'/node_modules/esbuild')
const path = './src/eval-ui/src/pages/workspace/TestsPanel.tsx'
const fs=require("node:fs")
const src=fs.readFileSync(path,"utf8").replace('import { useWorkspace } from "./WorkspaceContext";','const useWorkspace=()=>globalThis.fixture;')
.replace('import { ParameterStorePanel } from "./ParameterStorePanel";','const ParameterStorePanel=()=>null;')
const checks=`
import {renderToStaticMarkup} from "react-dom/server";
for(const canEdit of [true,false]) for(const embedded of [false,true]) for(const populated of [false,true]){
  const state={plugin:"fixture",skill:"verdict",skillContent:"demo",evals:populated?{skill_name:"verdict",evals:[{id:1,name:"label",prompt:"test",assertions:[],files:[],expected_output:"answer"}]}:null,inlineResults:new Map(),caseRunStates:new Map(),selectedCaseId:null,generateEvalsProgress:[]}
  globalThis.fixture={state,canEdit,canRun:populated};
  const html=renderToStaticMarkup(<TestsPanel embedded={embedded}/>);
  const shown=html.includes("Improve with exact answers");
  if(shown!==(canEdit&&!embedded))throw Error(JSON.stringify({canEdit,embedded,populated,shown}));
  console.log({canEdit,embedded,populated,shown})
}`
const js=buildSync({stdin:{contents:src+checks,loader:"tsx",resolveDir:require("node:path").resolve(require("node:path").dirname(path))},bundle:true,jsx:"automatic",platform:"node",format:"cjs",write:false}).outputFiles[0].text
new Function('require', 'module','exports',js)(require,module,exports)
