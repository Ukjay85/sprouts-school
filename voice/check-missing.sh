MS=$1; ONLY=$2; OF=$3; export OUT=$4
rm -f "$TEMP"/audx*.txt
one(){ p=$1; s=$((p%4)); for t in 1 2 3 4 5; do "/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless --disable-gpu --mute-audio --user-data-dir="$TEMP/edgeaud$s" --dump-dom "http://localhost:8123/audit.html?p=$p&of=$OF&ms=$MS&only=$ONLY&v=$RANDOM" 2>/dev/null > "$TEMP/audx$p.txt"; grep -q "RES{" "$TEMP/audx$p.txt" && break; done; }
for s in 0 1 2 3; do ( for ((p=s;p<OF;p+=4)); do one $p; done ) & done; wait
python - <<'P'
import re,json,html,os,collections,glob
T=os.environ['TEMP'];M=collections.defaultdict(set);E={};runs=0;bad=[]
for f in glob.glob(T+'/audx*.txt'):
    t=open(f,encoding='utf-8',errors='ignore').read();m=re.findall(r'RES(\{.*\})END',t,re.S)
    if not m: bad.append((os.path.basename(f),len(t)));continue
    d=json.loads(html.unescape(m[-1]));runs+=d['runs'];E.update(d['errs'])
    for k,v in d['miss'].items(): M[re.sub(r' \d+$','',k)]|=set(v)
al=set().union(*M.values()) if M else set()
json.dump(sorted(al),open(T+'/'+os.environ['OUT']+'.json','w',encoding='utf-8'),ensure_ascii=False)
print('runs',runs,'games',len(M),'pieces',len(al),'no result',bad);print('errors',len(E),list(E.items())[:12])
for k,v in sorted(M.items(),key=lambda x:-len(x[1])): print(k,len(v),sorted(v)[:5])
P
