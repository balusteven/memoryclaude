import json,sys
w=json.load(open('words.json'))
# concat with char->time map
s='';ts=[]
for a,b,t in w:
    for ch in t: s+=ch.lower(); ts.append(a)
def find(sub,after=0):
    sub=sub.lower().replace(' ','')
    i=0
    while True:
        i=s.find(sub,i)
        if i<0: return None
        if ts[i]>=after: return round(ts[i],2)
        i+=1
Q=[('pajangan',0),('16',0),('kabutasap',0),('1848',0),('roshan',0),('4bibit',0),('bogor',20),('reunion',0),('amsterdam',0),('teasman',0),('koleksi',0),('ternyata',0),('1853',0),('berbuah',0),('1875',0),('delhi',0),('minyaknya',0),('penghias',0),('anjian',0),('kongo',0),('kaget',0),('lebihcepat',0),('1919',0),('asahan',0),('pabriksawitpertama',0),('aceh',0),('eropa',90),('sambun',0),('dilin',0),('lemakhewan',0),('margarin',0),('pohon-pohon',0),('tidakcukup',0),('1hektar',0),('10kali',0),('delay',120),('pulang',0),('sumaterabisa',0),('benar',0),('meluas',0),('4pohon',0),('duradelay',0),('46',0),('60%',0),('dunia',150)]
out={k:find(k,a) for k,a in Q}
print(json.dumps(out))
json.dump(out,open('cues.json','w'))
