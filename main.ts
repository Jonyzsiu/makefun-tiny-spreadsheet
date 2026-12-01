import fs from"node:fs";
let[DV,VL,RF,NA,NM,CC]=["#DIV/0!","#VALUE!","#REF!","#N/A","#NUM!","#CIRC!"].map(c=>({e:c}));
let NR=/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?%?$/;
let FN=new Set("SUM AVERAGE MIN MAX COUNT IF VLOOKUP INDEX MATCH CONCAT LEFT RIGHT LEN DATE YEAR MONTH DAY".split(" "));
let OP=["=<><><=>=>=","&","+-","*/","^"];
let rc=r=>[r.charCodeAt(0)-65,+r.slice(1)];
let rf=(c,r)=>String.fromCharCode(65+c)+r;
let rt=(a,b)=>{let[c1,r1]=rc(a),[c2,r2]=rc(b),o=[];for(let y=Math.min(r1,r2);y<=Math.max(r1,r2);y++)for(let x=Math.min(c1,c2);x<=Math.max(c1,c2);x++)o.push(rf(x,y));return o};
let fin=r=>isFinite(r)?r:NM;
let tn=v=>typeof v=="number"?v:typeof v=="boolean"?v?1:0:v===null?0:typeof v!="string"?v:(()=>{let s=v.trim();if(!NR.test(s))return VL;let q=s.endsWith("%"),x=q?+s.slice(0,-1):+s;return q?x/100:x})();
let tx=v=>typeof v=="string"?v:v===null?"":typeof v=="boolean"?v?"TRUE":"FALSE":typeof v=="number"?""+ +v.toPrecision(15):v;
let tb=v=>v===null?false:typeof v=="object"?v:typeof v!="string"?!!v:{TRUE:true,FALSE:false}[v.toUpperCase()]??VL;
let rk=v=>typeof v=="number"?0:typeof v=="string"?1:2;
let cp=(a,b)=>{let df=(v,w)=>v===null?(typeof w=="number"?0:typeof w=="string"?"":false):v;a=df(a,b);b=df(b,a);let x=rk(a)-rk(b);if(x)return x;if(typeof a=="string"){a=a.toLowerCase();b=b.toLowerCase();return(a>b)-(a<b)}return a-b};
let ps=(s,S)=>{let T=[],R=/"((?:""|[^"])*)"|(\d*\.?\d+)|(\$?[A-Za-z]\$?\d+)|([A-Za-z]\w*)|(<=|>=|<>|[=<>+*/^%(),:&-])|\s+/g,m;while(m=R.exec(s)){let j=m.slice(1).findIndex(x=>x!=null);if(j<0)continue;let v=m[j+1];T.push(["snfwo"[j],j==0?v.replace(/""/g,'"'):j==1?+v:j>1&&j<4?v.toUpperCase().replace(/\$/g,""):v])}let p=0;let op=o=>T[p]?.[0]=="o"&&T[p]?.[1]==o;
let ex=l=>{let x;if(l==6){if(op("-")){p++;return["o","-",["n",0],ex(6)]}if(op("+")){p++;return ex(6)}if(op("(")){p++;let e=ex(0);if(op(")"))p++;return e}let t=T[p++]||["e","#NAME?"];if("ns".includes(t[0]))return t;if(t[0]=="f"){if(op(":")){p++;let u=T[p++];S.push(...rt(t[1],u[1]));return["g",t[1],u[1]]}S.push(t[1]);return t}if(t[0]=="w"){if(t[1]=="TRUE"||t[1]=="FALSE")return["b",t[1]=="TRUE"];if(op("(")){p++;let a=[];for(;!op(")");){a.push(ex(0));if(op(","))p++}if(op(")"))p++;if(FN.has(t[1]))return["c",t[1],a]}}return["e","#NAME?"]}if(l==5){x=ex(6);while(op("%")){p++;x=["p",x]}return x}x=ex(l+1);let t;while((t=T[p])&&t[0]=="o"&&OP[l].includes(t[1])){p++;x=["o",t[1],x,ex(l+1)]}return x};
return ex(0)};
let runBook=text=>{let G={},eg={};
for(let line of text.split("\n")){if(!line)continue;let[ref,c]=line.split("\t");if(c[0]=="="){let s=[];G[ref]=ps(c.slice(1),s);eg[ref]=s}else G[ref]=c[0]=="'"?c.slice(1):c=="TRUE"?true:c=="FALSE"?false:/^-?\d+(\.\d+)?$/.test(c)?+c:c}
let bd=(r,s,t)=>eg[r].some(x=>x==t||eg[x]&&!s.has(x)&&s.add(x)&&bd(x,s,t));
let circ={};for(let ref in eg)if(bd(ref,new Set(),ref))circ[ref]=1;
let memo={};
let C=r=>{let c=G[r];if(c==null)return null;if(!Array.isArray(c))return c;if(circ[r])return CC;let v=memo[r];if(v===undefined)v=memo[r]=vl(c);return v};
let rr=a=>{let R=a[0]=="f"?[a[1]]:a[0]=="g"?rt(a[1],a[2]):null;if(!R)return null;let[c1,r1]=rc(R[0]),[c2,r2]=rc(R.at(-1));return{refs:R,c1,c2,r1,r2}};
let rd=a=>{let x=tn(vl(a));return x?.e?x:Math.trunc(x)};
let lk=(v,refs,ty,st)=>{let vt=rk(v),best=-1,p=0;for(let i=0;i<refs.length;i+=st,p++){let cv=C(refs[i]);if(cv==null||cv?.e||rk(cv)!=vt)continue;let c=cp(cv,v);if(c==0&&ty==0)return p;if(ty==1&&c>0||ty==-1&&c<0)break;if(ty!=0)best=p}return best};
let vl=n=>{let k=n[0];if("nsb".includes(k))return n[1];if(k=="e"||k=="f")return k=="e"?{e:n[1]}:C(n[1]);if(k=="g")return VL;if(k=="p"){let m=tn(vl(n[1]));return m?.e?m:m/100}if(k=="o"){let o=n[1],a=vl(n[2]),b=vl(n[3]);if(a?.e)return a;if(o=="&"){if(b?.e)return b;return tx(a)+tx(b)}if(OP[0].includes(o)){if(b?.e)return b;let c=cp(a,b);return{"=":c==0,"<>":c!=0,"<":c<0,">":c>0,"<=":c<=0,">=":c>=0}[o]}a=tn(a);if(a?.e)return a;b=tn(b);if(b?.e)return b;if(o=="^"){if(a==0){if(b==0)return NM;if(b<0)return DV}return fin(a**b)}let r={"+":a+b,"-":a-b,"*":a*b,"/":b==0?DV:a/b}[o];return r?.e?r:fin(r)}
let f=n[1],A=n[2];let ar=(l,h)=>A.length<l||A.length>h;let vs=a=>{let T=rr(a);return T?[1,T.refs.map(r=>C(r))]:[0,[vl(a)]]};
if("SUM,AVERAGE,MIN,MAX,".includes(f+",")){if(!A.length)return VL;let s=0,c=0,m=null;for(let a of A){let[g,ws]=vs(a);for(let v of ws){if(v?.e)return v;let x=g&&typeof v!="number"?null:tn(v);if(x?.e)return x;if(x===null)continue;s+=x;c++;m=m===null?x:Math[f=="MIN"?"min":"max"](m,x)}}if(f=="SUM")return fin(s);if(f=="AVERAGE"){if(!c)return DV;return fin(s/c)}return c?m:0}
if(f=="COUNT"){if(!A.length)return VL;let c=0;for(let a of A){let[g,ws]=vs(a);for(let v of ws){if(typeof v=="number")c++;else if(!g&&(typeof v=="boolean"||typeof v=="string"&&!tn(v)?.e))c++}}return c}
if(f=="IF"){if(ar(2,3))return VL;let b=tb(vl(A[0]));if(b?.e)return b;return vl(b?A[1]:A.length>2?A[2]:["b",false])}
if(f=="VLOOKUP"){if(ar(3,4))return VL;let v=vl(A[0]);if(v?.e)return v;if(v===null)return NA;let T=rr(A[1]);if(!T)return VL;let cn=rd(A[2]);if(cn?.e)return cn;let ap=A.length>3?tb(vl(A[3])):true;if(ap?.e)return ap;let w=T.c2-T.c1+1;if(cn<1||cn>w)return cn<1?VL:RF;let i=lk(v,T.refs,ap?1:0,w);if(i<0)return NA;return C(rf(T.c1+cn-1,T.r1+i))}
if(f=="INDEX"){if(ar(2,3))return VL;let T=rr(A[0]);if(!T)return VL;let row=1,col=1,h=T.r2-T.r1+1,w=T.c2-T.c1+1;let x=rd(A[1]);if(x?.e)return x;if(A.length==2){if(h==1&&w>1)col=x;else row=x}else{row=x;col=rd(A[2]);if(col?.e)return col}if(row<1||col<1)return VL;if(row>h||col>w)return RF;return C(rf(T.c1+col-1,T.r1+row-1))}
if(f=="MATCH"){if(ar(2,3))return VL;let v=vl(A[0]);if(v?.e)return v;if(v===null)return NA;let T=rr(A[1]);if(!T)return VL;let ty=A.length>2?rd(A[2]):1;if(ty?.e)return ty;ty=ty>0?1:ty<0?-1:0;if(T.r2>T.r1&&T.c2>T.c1)return NA;let i=lk(v,T.refs,ty,1);return i<0?NA:i+1}
if(f=="CONCAT"){if(!A.length)return VL;let s="";for(let a of A)for(let v of vs(a)[1]){let t=tx(v);if(typeof t!="string")return t;s+=t}return s}
if(f=="LEFT"||f=="RIGHT"||f=="LEN"){if(ar(1,f=="LEN"?1:2))return VL;let t=tx(vl(A[0]));if(typeof t!="string")return t;if(f=="LEN")return t.length;let nn=A.length>1?rd(A[1]):1;if(nn?.e)return nn;if(nn<0)return VL;return t.slice(...f=="LEFT"?[0,nn]:[t.length-nn])}
if(f=="DATE"){if(ar(3,3))return VL;let p=A.map(rd);for(let x of p)if(x?.e)return x;if(p[0]<1900||p[0]>9999)return NM;let s=Date.UTC(p[0],p[1]-1,p[2])/864e5+25569;return s<61||s>2958465?NM:s}
if(f=="YEAR"||f=="MONTH"||f=="DAY"){if(ar(1,1))return VL;let x=tn(vl(A[0]));if(x?.e)return x;let s=Math.floor(x);if(s<61||s>2958465)return NM;let d=new Date((s-25569)*864e5);return{YEAR:d.getUTCFullYear(),MONTH:d.getUTCMonth()+1,DAY:d.getUTCDate()}[f]}
return VL};
let o=[];for(let ref in G)if(Array.isArray(G[ref])){let v=C(ref);o.push(ref+"\t"+(v==null?"0":typeof v=="number"?""+v:typeof v=="string"?JSON.stringify(v):typeof v=="boolean"?v?"TRUE":"FALSE":v.e))}
return o.join("\n")+(o[0]?"\n":"")};
for(let id of fs.readdirSync("/input")){let p="/input/"+id+"/workbook.txt";fs.mkdirSync("/output/"+id,{recursive:true});fs.writeFileSync("/output/"+id+"/values.txt",runBook(fs.readFileSync(p,"utf8")))}
