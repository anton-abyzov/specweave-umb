import json,re,sys,statistics as st
P=json.load(open("phrases.json"))
TERMS=["percy","coordinator","pull request","increment","specweave","specwithcode","worktree","codex","claude code","vskill","github","перси","координатор","инкремент"]
def norm(s): return re.sub(r"[^\w\s]"," ",s.lower().replace("ё","е")).split()
def ed(a,b):
    d=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        p=d[:];d[0]=i
        for j,y in enumerate(b,1): d[j]=min(p[j]+1,d[j-1]+1,p[j-1]+(x!=y))
    return d[-1]
def score(path,loc):
    R={}
    for line in open(path):
        r=json.loads(line)
        if "file" not in r: continue
        m=re.match(rf"{loc}-(\d+)-(\w+)\.wav",r["file"]); i=int(m.group(1)); c=m.group(2)
        ref=P[loc][i]; a=norm(ref); b=norm(r["text"])
        tr=[t for t in TERMS if t in " ".join(a)]; th=[t for t in tr if t in " ".join(b)]
        x=R.setdefault(c,{"e":0,"n":0,"t":0,"th":0,"s":[],"exact":0,"k":0})
        x["e"]+=ed(a,b); x["n"]+=len(a); x["t"]+=len(tr); x["th"]+=len(th); x["s"].append(r["seconds"]); x["exact"]+= a==b; x["k"]+=1
    return R
if __name__=="__main__":
    for path,loc,label in [l.split(",") for l in sys.argv[1:]]:
        for c,x in sorted(score(path,loc).items()):
            print(f"{label:28} {loc} {c:6} WER {100*x['e']/x['n']:5.1f}%  exact {x['exact']:2}/{x['k']}  terms {x['th']:2}/{x['t']}  median {st.median(x['s']):.2f}s max {max(x['s']):.2f}s")
