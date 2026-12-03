# /// script
# dependencies=["websockets"]
# ///
import json,os,hashlib,base64,sys,time
from websockets.sync.client import connect
P=json.load(open(os.path.expanduser('~/Library/Application Support/obs-studio/plugin_config/obs-websocket/config.json')))['server_password']
class O:
    def __init__(s):
        s.w=connect('ws://127.0.0.1:4455',max_size=None);h=json.loads(s.w.recv())['d']['authentication']
        f=lambda x:base64.b64encode(hashlib.sha256(x.encode()).digest()).decode()
        s.w.send(json.dumps({'op':1,'d':{'rpcVersion':1,'eventSubscriptions':0,'authentication':f(f(P+h['salt'])+h['challenge'])}}));s.w.recv()
    def __call__(s,t,**k):
        s.w.send(json.dumps({'op':6,'d':{'requestType':t,'requestId':'1','requestData':k}}))
        r=json.loads(s.w.recv())['d']
        if not r['requestStatus']['result']: raise Exception(t+str(r['requestStatus']))
        return r.get('responseData',{})
