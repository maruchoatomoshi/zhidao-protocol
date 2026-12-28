(()=>{var Qh=0,oc=1,$h=2;var ac=1,aa=2,In=3,Wn=0,Wt=1,qt=2,Jn=0,Ii=1,Ts=2,lc=3,cc=4,eu=5,fi=100,tu=101,nu=102,iu=103,su=104,ru=200,ou=201,au=202,lu=203,Io=204,Po=205,cu=206,hu=207,uu=208,fu=209,du=210,pu=211,mu=212,gu=213,xu=214,la=0,ca=1,ha=2,Pi=3,ua=4,fa=5,da=6,pa=7,ma=0,ga=1,vu=2,Kn=0,yu=1,Mu=2,Su=3,bu=4,_u=5,Tu=6,Eu=7;var hc=300,Oi=301,Fi=302,Es=303,xa=304,Pr=306,us=1e3,hi=1001,Uo=1002,cn=1003,wu=1004;var Ur=1005;var Mn=1006,va=1007;var xi=1008;var bn=1009,uc=1010,fc=1011,ws=1012,ya=1013,vi=1014,Pn=1015,As=1016,Ma=1017,Sa=1018,Rs=1020,dc=35902,pc=35899,mc=1021,gc=1022,un=1023,fs=1026,Cs=1027,xc=1028,ba=1029,vc=1030,_a=1031;var Ta=1033,Lr=33776,Dr=33777,Nr=33778,Or=33779,Ea=35840,wa=35841,Aa=35842,Ra=35843,Ca=36196,Ia=37492,Pa=37496,Ua=37808,La=37809,Da=37810,Na=37811,Oa=37812,Fa=37813,za=37814,Ba=37815,ka=37816,Ha=37817,Ga=37818,Va=37819,Wa=37820,Xa=37821,Ya=36492,Za=36494,qa=36495,Ja=36283,Ka=36284,ja=36285,Qa=36286;var ir=2300,Lo=2301,Co=2302,Ql=2400,$l=2401,ec=2402;var Au=3200,Ru=3201;var yc=0,Cu=1,jn="",Vt="srgb",Ui="srgb-linear",sr="linear",je="srgb";var Ci=7680;var tc=519,Iu=512,Pu=513,Uu=514,Mc=515,Lu=516,Du=517,Nu=518,Ou=519,Do=35044;var Sc="300 es",yn=2e3,rr=2001;var Xn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},Dt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var _l=Math.PI/180,No=180/Math.PI;function ui(){let [i,e,t,n]=globalThis.crypto.getRandomValues(new Uint32Array(4));return(Dt[i&255]+Dt[i>>8&255]+Dt[i>>16&255]+Dt[i>>24&255]+"-"+Dt[e&255]+Dt[e>>8&255]+"-"+Dt[e>>16&15|64]+Dt[e>>24&255]+"-"+Dt[t&63|128]+Dt[t>>8&255]+"-"+Dt[t>>16&255]+Dt[t>>24&255]+Dt[n&255]+Dt[n>>8&255]+Dt[n>>16&255]+Dt[n>>24&255]).toLowerCase()}function Ve(i,e,t){return Math.max(e,Math.min(t,i))}function bd(i,e){return(i%e+e)%e}function Tl(i,e,t){return(1-t)*i+t*e}function An(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function $e(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var ye=class i{constructor(e=0,t=0){i.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Ve(this.x,e.x,t.x),this.y=Ve(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Ve(this.x,e,t),this.y=Ve(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ve(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Ve(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*s+e.x,this.y=r*s+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Yn=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,o,a){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3],p=r[o+0],f=r[o+1],g=r[o+2],v=r[o+3];if(a===0){e[t+0]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u;return}if(a===1){e[t+0]=p,e[t+1]=f,e[t+2]=g,e[t+3]=v;return}if(u!==v||l!==p||c!==f||h!==g){let m=1-a,d=l*p+c*f+h*g+u*v,E=d>=0?1:-1,T=1-d*d;if(T>Number.EPSILON){let R=Math.sqrt(T),A=Math.atan2(R,d*E);m=Math.sin(m*A)/R,a=Math.sin(a*A)/R}let M=a*E;if(l=l*m+p*M,c=c*m+f*M,h=h*m+g*M,u=u*m+v*M,m===1-a){let R=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=R,c*=R,h*=R,u*=R}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,s,r,o){let a=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[o],p=r[o+1],f=r[o+2],g=r[o+3];return e[t]=a*g+h*u+l*f-c*p,e[t+1]=l*g+h*p+c*u-a*f,e[t+2]=c*g+h*f+a*p-l*u,e[t+3]=h*g-a*u-l*p-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(s/2),u=a(r/2),p=l(n/2),f=l(s/2),g=l(r/2);switch(o){case"XYZ":this._x=p*h*u+c*f*g,this._y=c*f*u-p*h*g,this._z=c*h*g+p*f*u,this._w=c*h*u-p*f*g;break;case"YXZ":this._x=p*h*u+c*f*g,this._y=c*f*u-p*h*g,this._z=c*h*g-p*f*u,this._w=c*h*u+p*f*g;break;case"ZXY":this._x=p*h*u-c*f*g,this._y=c*f*u+p*h*g,this._z=c*h*g+p*f*u,this._w=c*h*u-p*f*g;break;case"ZYX":this._x=p*h*u-c*f*g,this._y=c*f*u+p*h*g,this._z=c*h*g-p*f*u,this._w=c*h*u+p*f*g;break;case"YZX":this._x=p*h*u+c*f*g,this._y=c*f*u+p*h*g,this._z=c*h*g-p*f*u,this._w=c*h*u-p*f*g;break;case"XZY":this._x=p*h*u-c*f*g,this._y=c*f*u-p*h*g,this._z=c*h*g+p*f*u,this._w=c*h*u+p*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],o=t[1],a=t[5],l=t[9],c=t[2],h=t[6],u=t[10],p=n+a+u;if(p>0){let f=.5/Math.sqrt(p+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(o-s)*f}else if(n>a&&n>u){let f=2*Math.sqrt(1+n-a-u);this._w=(h-l)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+c)/f}else if(a>u){let f=2*Math.sqrt(1+a-n-u);this._w=(r-c)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-n-a);this._w=(o-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Ve(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-n*c,this._z=r*h+o*c+n*l-s*a,this._w=o*h-n*a-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,s=this._y,r=this._z,o=this._w,a=o*e._w+n*e._x+s*e._y+r*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;let l=1-a*a;if(l<=Number.EPSILON){let f=1-t;return this._w=f*o+t*this._w,this._x=f*n+t*this._x,this._y=f*s+t*this._y,this._z=f*r+t*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,a),u=Math.sin((1-t)*h)/c,p=Math.sin(t*h)/c;return this._w=o*u+this._w*p,this._x=n*u+this._x*p,this._y=s*u+this._y*p,this._z=r*u+this._z*p,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},C=class i{constructor(e=0,t=0,n=0){i.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Ah.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Ah.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*s-a*n),h=2*(a*t-r*s),u=2*(r*n-o*t);return this.x=t+l*c+o*u-a*h,this.y=n+l*h+a*c-r*u,this.z=s+l*u+r*h-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Ve(this.x,e.x,t.x),this.y=Ve(this.y,e.y,t.y),this.z=Ve(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Ve(this.x,e,t),this.y=Ve(this.y,e,t),this.z=Ve(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ve(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,o=t.x,a=t.y,l=t.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return El.copy(this).projectOnVector(e),this.sub(El)}reflect(e){return this.sub(El.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Ve(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},El=new C,Ah=new Yn,Fe=class i{constructor(e,t,n,s,r,o,a,l,c){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,l,c)}set(e,t,n,s,r,o,a,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=a,h[3]=t,h[4]=r,h[5]=l,h[6]=n,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],h=n[4],u=n[7],p=n[2],f=n[5],g=n[8],v=s[0],m=s[3],d=s[6],E=s[1],T=s[4],M=s[7],R=s[2],A=s[5],I=s[8];return r[0]=o*v+a*E+l*R,r[3]=o*m+a*T+l*A,r[6]=o*d+a*M+l*I,r[1]=c*v+h*E+u*R,r[4]=c*m+h*T+u*A,r[7]=c*d+h*M+u*I,r[2]=p*v+f*E+g*R,r[5]=p*m+f*T+g*A,r[8]=p*d+f*M+g*I,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8];return t*o*h-t*a*c-n*r*h+n*a*l+s*r*c-s*o*l}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],u=h*o-a*c,p=a*l-h*r,f=c*r-o*l,g=t*u+n*p+s*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/g;return e[0]=u*v,e[1]=(s*c-h*n)*v,e[2]=(a*n-s*o)*v,e[3]=p*v,e[4]=(h*t-s*l)*v,e[5]=(s*r-a*t)*v,e[6]=f*v,e[7]=(n*l-c*t)*v,e[8]=(o*t-n*r)*v,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+e,-s*c,s*l,-s*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(wl.makeScale(e,t)),this}rotate(e){return this.premultiply(wl.makeRotation(-e)),this}translate(e,t){return this.premultiply(wl.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},wl=new Fe;function bc(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function or(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Fu(){let i=or("canvas");return i.style.display="block",i}var Rh={};function ds(i){i in Rh||(Rh[i]=!0,console.warn(i))}function zu(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var Ch=new Fe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Ih=new Fe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function _d(){let i={enabled:!0,workingColorSpace:Ui,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===je&&(s.r=Vn(s.r),s.g=Vn(s.g),s.b=Vn(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===je&&(s.r=hs(s.r),s.g=hs(s.g),s.b=hs(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===jn?sr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return ds("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return ds("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Ui]:{primaries:e,whitePoint:n,transfer:sr,toXYZ:Ch,fromXYZ:Ih,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Vt},outputColorSpaceConfig:{drawingBufferColorSpace:Vt}},[Vt]:{primaries:e,whitePoint:n,transfer:je,toXYZ:Ch,fromXYZ:Ih,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Vt}}}),i}var Ye=_d();function Vn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function hs(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var qi,Oo=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{qi===void 0&&(qi=or("canvas")),qi.width=e.width,qi.height=e.height;let s=qi.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=qi}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=or("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Vn(r[o]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Vn(t[n]/255)*255):t[n]=Vn(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Td=0,ps=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Td++}),this.uuid=ui(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Al(s[o].image)):r.push(Al(s[o]))}else r=Al(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function Al(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Oo.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Ed=0,Rl=new C,Yt=class i extends Xn{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=hi,s=hi,r=Mn,o=xi,a=un,l=bn,c=i.DEFAULT_ANISOTROPY,h=jn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Ed++}),this.uuid=ui(),this.name="",this.source=new ps(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new ye(0,0),this.repeat=new ye(1,1),this.center=new ye(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Fe,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Rl).x}get height(){return this.source.getSize(Rl).y}get depth(){return this.source.getSize(Rl).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==hc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case us:e.x=e.x-Math.floor(e.x);break;case hi:e.x=e.x<0?0:1;break;case Uo:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case us:e.y=e.y-Math.floor(e.y);break;case hi:e.y=e.y<0?0:1;break;case Uo:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Yt.DEFAULT_IMAGE=null;Yt.DEFAULT_MAPPING=hc;Yt.DEFAULT_ANISOTROPY=1;var Ke=class i{constructor(e=0,t=0,n=0,s=1){i.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,l=e.elements,c=l[0],h=l[4],u=l[8],p=l[1],f=l[5],g=l[9],v=l[2],m=l[6],d=l[10];if(Math.abs(h-p)<.01&&Math.abs(u-v)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+p)<.1&&Math.abs(u+v)<.1&&Math.abs(g+m)<.1&&Math.abs(c+f+d-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let T=(c+1)/2,M=(f+1)/2,R=(d+1)/2,A=(h+p)/4,I=(u+v)/4,D=(g+m)/4;return T>M&&T>R?T<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(T),s=A/n,r=I/n):M>R?M<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),n=A/s,r=D/s):R<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(R),n=I/r,s=D/r),this.set(n,s,r,t),this}let E=Math.sqrt((m-g)*(m-g)+(u-v)*(u-v)+(p-h)*(p-h));return Math.abs(E)<.001&&(E=1),this.x=(m-g)/E,this.y=(u-v)/E,this.z=(p-h)/E,this.w=Math.acos((c+f+d-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Ve(this.x,e.x,t.x),this.y=Ve(this.y,e.y,t.y),this.z=Ve(this.z,e.z,t.z),this.w=Ve(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Ve(this.x,e,t),this.y=Ve(this.y,e,t),this.z=Ve(this.z,e,t),this.w=Ve(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ve(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Fo=class extends Xn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Mn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Ke(0,0,e,t),this.scissorTest=!1,this.viewport=new Ke(0,0,e,t);let s={width:e,height:t,depth:n.depth},r=new Yt(s);this.textures=[];let o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){let t={minFilter:Mn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new ps(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Rn=class extends Fo{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},ar=class extends Yt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=cn,this.minFilter=cn,this.wrapR=hi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var zo=class extends Yt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=cn,this.minFilter=cn,this.wrapR=hi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var di=class{constructor(e=new C(1/0,1/0,1/0),t=new C(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(gn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(gn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=gn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,gn):gn.fromBufferAttribute(r,o),gn.applyMatrix4(e.matrixWorld),this.expandByPoint(gn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),oo.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),oo.copy(n.boundingBox)),oo.applyMatrix4(e.matrixWorld),this.union(oo)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,gn),gn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Zs),ao.subVectors(this.max,Zs),Ji.subVectors(e.a,Zs),Ki.subVectors(e.b,Zs),ji.subVectors(e.c,Zs),si.subVectors(Ki,Ji),ri.subVectors(ji,Ki),Ei.subVectors(Ji,ji);let t=[0,-si.z,si.y,0,-ri.z,ri.y,0,-Ei.z,Ei.y,si.z,0,-si.x,ri.z,0,-ri.x,Ei.z,0,-Ei.x,-si.y,si.x,0,-ri.y,ri.x,0,-Ei.y,Ei.x,0];return!Cl(t,Ji,Ki,ji,ao)||(t=[1,0,0,0,1,0,0,0,1],!Cl(t,Ji,Ki,ji,ao))?!1:(lo.crossVectors(si,ri),t=[lo.x,lo.y,lo.z],Cl(t,Ji,Ki,ji,ao))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,gn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(gn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(On[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),On[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),On[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),On[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),On[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),On[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),On[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),On[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(On),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},On=[new C,new C,new C,new C,new C,new C,new C,new C],gn=new C,oo=new di,Ji=new C,Ki=new C,ji=new C,si=new C,ri=new C,Ei=new C,Zs=new C,ao=new C,lo=new C,wi=new C;function Cl(i,e,t,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){wi.fromArray(i,r);let a=s.x*Math.abs(wi.x)+s.y*Math.abs(wi.y)+s.z*Math.abs(wi.z),l=e.dot(wi),c=t.dot(wi),h=n.dot(wi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var wd=new di,qs=new C,Il=new C,ms=class{constructor(e=new C,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):wd.setFromPoints(e).getCenter(n);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;qs.subVectors(e,this.center);let t=qs.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(qs,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Il.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(qs.copy(e.center).add(Il)),this.expandByPoint(qs.copy(e.center).sub(Il))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Fn=new C,Pl=new C,co=new C,oi=new C,Ul=new C,ho=new C,Ll=new C,lr=class{constructor(e=new C,t=new C(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Fn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Fn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Fn.copy(this.origin).addScaledVector(this.direction,t),Fn.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Pl.copy(e).add(t).multiplyScalar(.5),co.copy(t).sub(e).normalize(),oi.copy(this.origin).sub(Pl);let r=e.distanceTo(t)*.5,o=-this.direction.dot(co),a=oi.dot(this.direction),l=-oi.dot(co),c=oi.lengthSq(),h=Math.abs(1-o*o),u,p,f,g;if(h>0)if(u=o*l-a,p=o*a-l,g=r*h,u>=0)if(p>=-g)if(p<=g){let v=1/h;u*=v,p*=v,f=u*(u+o*p+2*a)+p*(o*u+p+2*l)+c}else p=r,u=Math.max(0,-(o*p+a)),f=-u*u+p*(p+2*l)+c;else p=-r,u=Math.max(0,-(o*p+a)),f=-u*u+p*(p+2*l)+c;else p<=-g?(u=Math.max(0,-(-o*r+a)),p=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+p*(p+2*l)+c):p<=g?(u=0,p=Math.min(Math.max(-r,-l),r),f=p*(p+2*l)+c):(u=Math.max(0,-(o*r+a)),p=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+p*(p+2*l)+c);else p=o>0?-r:r,u=Math.max(0,-(o*p+a)),f=-u*u+p*(p+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Pl).addScaledVector(co,p),f}intersectSphere(e,t){Fn.subVectors(e.center,this.origin);let n=Fn.dot(this.direction),s=Fn.dot(Fn)-n*n,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,p=this.origin;return c>=0?(n=(e.min.x-p.x)*c,s=(e.max.x-p.x)*c):(n=(e.max.x-p.x)*c,s=(e.min.x-p.x)*c),h>=0?(r=(e.min.y-p.y)*h,o=(e.max.y-p.y)*h):(r=(e.max.y-p.y)*h,o=(e.min.y-p.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(e.min.z-p.z)*u,l=(e.max.z-p.z)*u):(a=(e.max.z-p.z)*u,l=(e.min.z-p.z)*u),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Fn)!==null}intersectTriangle(e,t,n,s,r){Ul.subVectors(t,e),ho.subVectors(n,e),Ll.crossVectors(Ul,ho);let o=this.direction.dot(Ll),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;oi.subVectors(this.origin,e);let l=a*this.direction.dot(ho.crossVectors(oi,ho));if(l<0)return null;let c=a*this.direction.dot(Ul.cross(oi));if(c<0||l+c>o)return null;let h=-a*oi.dot(Ll);return h<0?null:this.at(h/o,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},lt=class i{constructor(e,t,n,s,r,o,a,l,c,h,u,p,f,g,v,m){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,l,c,h,u,p,f,g,v,m)}set(e,t,n,s,r,o,a,l,c,h,u,p,f,g,v,m){let d=this.elements;return d[0]=e,d[4]=t,d[8]=n,d[12]=s,d[1]=r,d[5]=o,d[9]=a,d[13]=l,d[2]=c,d[6]=h,d[10]=u,d[14]=p,d[3]=f,d[7]=g,d[11]=v,d[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,s=1/Qi.setFromMatrixColumn(e,0).length(),r=1/Qi.setFromMatrixColumn(e,1).length(),o=1/Qi.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let p=o*h,f=o*u,g=a*h,v=a*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=f+g*c,t[5]=p-v*c,t[9]=-a*l,t[2]=v-p*c,t[6]=g+f*c,t[10]=o*l}else if(e.order==="YXZ"){let p=l*h,f=l*u,g=c*h,v=c*u;t[0]=p+v*a,t[4]=g*a-f,t[8]=o*c,t[1]=o*u,t[5]=o*h,t[9]=-a,t[2]=f*a-g,t[6]=v+p*a,t[10]=o*l}else if(e.order==="ZXY"){let p=l*h,f=l*u,g=c*h,v=c*u;t[0]=p-v*a,t[4]=-o*u,t[8]=g+f*a,t[1]=f+g*a,t[5]=o*h,t[9]=v-p*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){let p=o*h,f=o*u,g=a*h,v=a*u;t[0]=l*h,t[4]=g*c-f,t[8]=p*c+v,t[1]=l*u,t[5]=v*c+p,t[9]=f*c-g,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){let p=o*l,f=o*c,g=a*l,v=a*c;t[0]=l*h,t[4]=v-p*u,t[8]=g*u+f,t[1]=u,t[5]=o*h,t[9]=-a*h,t[2]=-c*h,t[6]=f*u+g,t[10]=p-v*u}else if(e.order==="XZY"){let p=o*l,f=o*c,g=a*l,v=a*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=p*u+v,t[5]=o*h,t[9]=f*u-g,t[2]=g*u-f,t[6]=a*h,t[10]=v*u+p}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Ad,e,Rd)}lookAt(e,t,n){let s=this.elements;return Qt.subVectors(e,t),Qt.lengthSq()===0&&(Qt.z=1),Qt.normalize(),ai.crossVectors(n,Qt),ai.lengthSq()===0&&(Math.abs(n.z)===1?Qt.x+=1e-4:Qt.z+=1e-4,Qt.normalize(),ai.crossVectors(n,Qt)),ai.normalize(),uo.crossVectors(Qt,ai),s[0]=ai.x,s[4]=uo.x,s[8]=Qt.x,s[1]=ai.y,s[5]=uo.y,s[9]=Qt.y,s[2]=ai.z,s[6]=uo.z,s[10]=Qt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],h=n[1],u=n[5],p=n[9],f=n[13],g=n[2],v=n[6],m=n[10],d=n[14],E=n[3],T=n[7],M=n[11],R=n[15],A=s[0],I=s[4],D=s[8],b=s[12],S=s[1],U=s[5],F=s[9],k=s[13],V=s[2],Y=s[6],W=s[10],ne=s[14],H=s[3],oe=s[7],he=s[11],we=s[15];return r[0]=o*A+a*S+l*V+c*H,r[4]=o*I+a*U+l*Y+c*oe,r[8]=o*D+a*F+l*W+c*he,r[12]=o*b+a*k+l*ne+c*we,r[1]=h*A+u*S+p*V+f*H,r[5]=h*I+u*U+p*Y+f*oe,r[9]=h*D+u*F+p*W+f*he,r[13]=h*b+u*k+p*ne+f*we,r[2]=g*A+v*S+m*V+d*H,r[6]=g*I+v*U+m*Y+d*oe,r[10]=g*D+v*F+m*W+d*he,r[14]=g*b+v*k+m*ne+d*we,r[3]=E*A+T*S+M*V+R*H,r[7]=E*I+T*U+M*Y+R*oe,r[11]=E*D+T*F+M*W+R*he,r[15]=E*b+T*k+M*ne+R*we,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],o=e[1],a=e[5],l=e[9],c=e[13],h=e[2],u=e[6],p=e[10],f=e[14],g=e[3],v=e[7],m=e[11],d=e[15];return g*(+r*l*u-s*c*u-r*a*p+n*c*p+s*a*f-n*l*f)+v*(+t*l*f-t*c*p+r*o*p-s*o*f+s*c*h-r*l*h)+m*(+t*c*u-t*a*f-r*o*u+n*o*f+r*a*h-n*c*h)+d*(-s*a*h-t*l*u+t*a*p+s*o*u-n*o*p+n*l*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],u=e[9],p=e[10],f=e[11],g=e[12],v=e[13],m=e[14],d=e[15],E=u*m*c-v*p*c+v*l*f-a*m*f-u*l*d+a*p*d,T=g*p*c-h*m*c-g*l*f+o*m*f+h*l*d-o*p*d,M=h*v*c-g*u*c+g*a*f-o*v*f-h*a*d+o*u*d,R=g*u*l-h*v*l-g*a*p+o*v*p+h*a*m-o*u*m,A=t*E+n*T+s*M+r*R;if(A===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let I=1/A;return e[0]=E*I,e[1]=(v*p*r-u*m*r-v*s*f+n*m*f+u*s*d-n*p*d)*I,e[2]=(a*m*r-v*l*r+v*s*c-n*m*c-a*s*d+n*l*d)*I,e[3]=(u*l*r-a*p*r-u*s*c+n*p*c+a*s*f-n*l*f)*I,e[4]=T*I,e[5]=(h*m*r-g*p*r+g*s*f-t*m*f-h*s*d+t*p*d)*I,e[6]=(g*l*r-o*m*r-g*s*c+t*m*c+o*s*d-t*l*d)*I,e[7]=(o*p*r-h*l*r+h*s*c-t*p*c-o*s*f+t*l*f)*I,e[8]=M*I,e[9]=(g*u*r-h*v*r-g*n*f+t*v*f+h*n*d-t*u*d)*I,e[10]=(o*v*r-g*a*r+g*n*c-t*v*c-o*n*d+t*a*d)*I,e[11]=(h*a*r-o*u*r-h*n*c+t*u*c+o*n*f-t*a*f)*I,e[12]=R*I,e[13]=(h*v*s-g*u*s+g*n*p-t*v*p-h*n*m+t*u*m)*I,e[14]=(g*a*s-o*v*s-g*n*l+t*v*l+o*n*m-t*a*m)*I,e[15]=(o*u*s-h*a*s+h*n*l-t*u*l-o*n*p+t*a*p)*I,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,o=e.x,a=e.y,l=e.z,c=r*o,h=r*a;return this.set(c*o+n,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+n,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,o){return this.set(1,n,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,o=t._y,a=t._z,l=t._w,c=r+r,h=o+o,u=a+a,p=r*c,f=r*h,g=r*u,v=o*h,m=o*u,d=a*u,E=l*c,T=l*h,M=l*u,R=n.x,A=n.y,I=n.z;return s[0]=(1-(v+d))*R,s[1]=(f+M)*R,s[2]=(g-T)*R,s[3]=0,s[4]=(f-M)*A,s[5]=(1-(p+d))*A,s[6]=(m+E)*A,s[7]=0,s[8]=(g+T)*I,s[9]=(m-E)*I,s[10]=(1-(p+v))*I,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements,r=Qi.set(s[0],s[1],s[2]).length(),o=Qi.set(s[4],s[5],s[6]).length(),a=Qi.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],xn.copy(this);let c=1/r,h=1/o,u=1/a;return xn.elements[0]*=c,xn.elements[1]*=c,xn.elements[2]*=c,xn.elements[4]*=h,xn.elements[5]*=h,xn.elements[6]*=h,xn.elements[8]*=u,xn.elements[9]*=u,xn.elements[10]*=u,t.setFromRotationMatrix(xn),n.x=r,n.y=o,n.z=a,this}makePerspective(e,t,n,s,r,o,a=yn,l=!1){let c=this.elements,h=2*r/(t-e),u=2*r/(n-s),p=(t+e)/(t-e),f=(n+s)/(n-s),g,v;if(l)g=r/(o-r),v=o*r/(o-r);else if(a===yn)g=-(o+r)/(o-r),v=-2*o*r/(o-r);else if(a===rr)g=-o/(o-r),v=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=p,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,o,a=yn,l=!1){let c=this.elements,h=2/(t-e),u=2/(n-s),p=-(t+e)/(t-e),f=-(n+s)/(n-s),g,v;if(l)g=1/(o-r),v=o/(o-r);else if(a===yn)g=-2/(o-r),v=-(o+r)/(o-r);else if(a===rr)g=-1/(o-r),v=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=p,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=g,c[14]=v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Qi=new C,xn=new lt,Ad=new C(0,0,0),Rd=new C(1,1,1),ai=new C,uo=new C,Qt=new C,Ph=new lt,Uh=new Yn,Sn=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],u=s[2],p=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(Ve(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(p,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Ve(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ve(p,-1,1)),Math.abs(p)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Ve(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(p,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(Ve(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-Ve(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(p,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Ph.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Ph,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Uh.setFromEuler(this),this.setFromQuaternion(Uh,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Sn.DEFAULT_ORDER="XYZ";var gs=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Cd=0,Lh=new C,$i=new Yn,zn=new lt,fo=new C,Js=new C,Id=new C,Pd=new Yn,Dh=new C(1,0,0),Nh=new C(0,1,0),Oh=new C(0,0,1),Fh={type:"added"},Ud={type:"removed"},es={type:"childadded",child:null},Dl={type:"childremoved",child:null},Ct=class i extends Xn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Cd++}),this.uuid=ui(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new C,t=new Sn,n=new Yn,s=new C(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new lt},normalMatrix:{value:new Fe}}),this.matrix=new lt,this.matrixWorld=new lt,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new gs,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return $i.setFromAxisAngle(e,t),this.quaternion.multiply($i),this}rotateOnWorldAxis(e,t){return $i.setFromAxisAngle(e,t),this.quaternion.premultiply($i),this}rotateX(e){return this.rotateOnAxis(Dh,e)}rotateY(e){return this.rotateOnAxis(Nh,e)}rotateZ(e){return this.rotateOnAxis(Oh,e)}translateOnAxis(e,t){return Lh.copy(e).applyQuaternion(this.quaternion),this.position.add(Lh.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Dh,e)}translateY(e){return this.translateOnAxis(Nh,e)}translateZ(e){return this.translateOnAxis(Oh,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(zn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?fo.copy(e):fo.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Js.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?zn.lookAt(Js,fo,this.up):zn.lookAt(fo,Js,this.up),this.quaternion.setFromRotationMatrix(zn),s&&(zn.extractRotation(s.matrixWorld),$i.setFromRotationMatrix(zn),this.quaternion.premultiply($i.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Fh),es.child=e,this.dispatchEvent(es),es.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Ud),Dl.child=e,this.dispatchEvent(Dl),Dl.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),zn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),zn.multiply(e.parent.matrixWorld)),e.applyMatrix4(zn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Fh),es.child=e,this.dispatchEvent(es),es.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Js,e,Id),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Js,Pd,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(e.materials,this.material[l]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(e.animations,l))}}if(t){let a=o(e.geometries),l=o(e.materials),c=o(e.textures),h=o(e.images),u=o(e.shapes),p=o(e.skeletons),f=o(e.animations),g=o(e.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),p.length>0&&(n.skeletons=p),f.length>0&&(n.animations=f),g.length>0&&(n.nodes=g)}return n.object=s,n;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}};Ct.DEFAULT_UP=new C(0,1,0);Ct.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ct.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var vn=new C,Bn=new C,Nl=new C,kn=new C,ts=new C,ns=new C,zh=new C,Ol=new C,Fl=new C,zl=new C,Bl=new Ke,kl=new Ke,Hl=new Ke,Hn=class i{constructor(e=new C,t=new C,n=new C){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),vn.subVectors(e,t),s.cross(vn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){vn.subVectors(s,t),Bn.subVectors(n,t),Nl.subVectors(e,t);let o=vn.dot(vn),a=vn.dot(Bn),l=vn.dot(Nl),c=Bn.dot(Bn),h=Bn.dot(Nl),u=o*c-a*a;if(u===0)return r.set(0,0,0),null;let p=1/u,f=(c*l-a*h)*p,g=(o*h-a*l)*p;return r.set(1-f-g,g,f)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,kn)===null?!1:kn.x>=0&&kn.y>=0&&kn.x+kn.y<=1}static getInterpolation(e,t,n,s,r,o,a,l){return this.getBarycoord(e,t,n,s,kn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,kn.x),l.addScaledVector(o,kn.y),l.addScaledVector(a,kn.z),l)}static getInterpolatedAttribute(e,t,n,s,r,o){return Bl.setScalar(0),kl.setScalar(0),Hl.setScalar(0),Bl.fromBufferAttribute(e,t),kl.fromBufferAttribute(e,n),Hl.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(Bl,r.x),o.addScaledVector(kl,r.y),o.addScaledVector(Hl,r.z),o}static isFrontFacing(e,t,n,s){return vn.subVectors(n,t),Bn.subVectors(e,t),vn.cross(Bn).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return vn.subVectors(this.c,this.b),Bn.subVectors(this.a,this.b),vn.cross(Bn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,o,a;ts.subVectors(s,n),ns.subVectors(r,n),Ol.subVectors(e,n);let l=ts.dot(Ol),c=ns.dot(Ol);if(l<=0&&c<=0)return t.copy(n);Fl.subVectors(e,s);let h=ts.dot(Fl),u=ns.dot(Fl);if(h>=0&&u<=h)return t.copy(s);let p=l*u-h*c;if(p<=0&&l>=0&&h<=0)return o=l/(l-h),t.copy(n).addScaledVector(ts,o);zl.subVectors(e,r);let f=ts.dot(zl),g=ns.dot(zl);if(g>=0&&f<=g)return t.copy(r);let v=f*c-l*g;if(v<=0&&c>=0&&g<=0)return a=c/(c-g),t.copy(n).addScaledVector(ns,a);let m=h*g-f*u;if(m<=0&&u-h>=0&&f-g>=0)return zh.subVectors(r,s),a=(u-h)/(u-h+(f-g)),t.copy(s).addScaledVector(zh,a);let d=1/(m+v+p);return o=v*d,a=p*d,t.copy(n).addScaledVector(ts,o).addScaledVector(ns,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Bu={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},li={h:0,s:0,l:0},po={h:0,s:0,l:0};function Gl(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var ke=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Vt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ye.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=Ye.workingColorSpace){return this.r=e,this.g=t,this.b=n,Ye.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=Ye.workingColorSpace){if(e=bd(e,1),t=Ve(t,0,1),n=Ve(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=Gl(o,r,e+1/3),this.g=Gl(o,r,e),this.b=Gl(o,r,e-1/3)}return Ye.colorSpaceToWorking(this,s),this}setStyle(e,t=Vt){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Vt){let n=Bu[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Vn(e.r),this.g=Vn(e.g),this.b=Vn(e.b),this}copyLinearToSRGB(e){return this.r=hs(e.r),this.g=hs(e.g),this.b=hs(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Vt){return Ye.workingToColorSpace(Nt.copy(this),e),Math.round(Ve(Nt.r*255,0,255))*65536+Math.round(Ve(Nt.g*255,0,255))*256+Math.round(Ve(Nt.b*255,0,255))}getHexString(e=Vt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ye.workingColorSpace){Ye.workingToColorSpace(Nt.copy(this),t);let n=Nt.r,s=Nt.g,r=Nt.b,o=Math.max(n,s,r),a=Math.min(n,s,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=Ye.workingColorSpace){return Ye.workingToColorSpace(Nt.copy(this),t),e.r=Nt.r,e.g=Nt.g,e.b=Nt.b,e}getStyle(e=Vt){Ye.workingToColorSpace(Nt.copy(this),e);let t=Nt.r,n=Nt.g,s=Nt.b;return e!==Vt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(li),this.setHSL(li.h+e,li.s+t,li.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(li),e.getHSL(po);let n=Tl(li.h,po.h,t),s=Tl(li.s,po.s,t),r=Tl(li.l,po.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Nt=new ke;ke.NAMES=Bu;var Ld=0,Zn=class extends Xn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Ld++}),this.uuid=ui(),this.name="",this.type="Material",this.blending=Ii,this.side=Wn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Io,this.blendDst=Po,this.blendEquation=fi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ke(0,0,0),this.blendAlpha=0,this.depthFunc=Pi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=tc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ci,this.stencilZFail=Ci,this.stencilZPass=Ci,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Ii&&(n.blending=this.blending),this.side!==Wn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Io&&(n.blendSrc=this.blendSrc),this.blendDst!==Po&&(n.blendDst=this.blendDst),this.blendEquation!==fi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Pi&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==tc&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ci&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ci&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ci&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},qn=class extends Zn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ke(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Sn,this.combine=ma,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var Mt=new C,mo=new ye,Dd=0,Ot=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Dd++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Do,this.updateRanges=[],this.gpuType=Pn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)mo.fromBufferAttribute(this,t),mo.applyMatrix3(e),this.setXY(t,mo.x,mo.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Mt.fromBufferAttribute(this,t),Mt.applyMatrix3(e),this.setXYZ(t,Mt.x,Mt.y,Mt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Mt.fromBufferAttribute(this,t),Mt.applyMatrix4(e),this.setXYZ(t,Mt.x,Mt.y,Mt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Mt.fromBufferAttribute(this,t),Mt.applyNormalMatrix(e),this.setXYZ(t,Mt.x,Mt.y,Mt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Mt.fromBufferAttribute(this,t),Mt.transformDirection(e),this.setXYZ(t,Mt.x,Mt.y,Mt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=An(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=$e(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=An(t,this.array)),t}setX(e,t){return this.normalized&&(t=$e(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=An(t,this.array)),t}setY(e,t){return this.normalized&&(t=$e(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=An(t,this.array)),t}setZ(e,t){return this.normalized&&(t=$e(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=An(t,this.array)),t}setW(e,t){return this.normalized&&(t=$e(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=$e(t,this.array),n=$e(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=$e(t,this.array),n=$e(n,this.array),s=$e(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=$e(t,this.array),n=$e(n,this.array),s=$e(s,this.array),r=$e(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Do&&(e.usage=this.usage),e}};var cr=class extends Ot{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var hr=class extends Ot{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var nt=class extends Ot{constructor(e,t,n){super(new Float32Array(e),t,n)}},Nd=0,ln=new lt,Vl=new Ct,is=new C,$t=new di,Ks=new di,At=new C,bt=class i extends Xn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Nd++}),this.uuid=ui(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(bc(e)?hr:cr)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Fe().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return ln.makeRotationFromQuaternion(e),this.applyMatrix4(ln),this}rotateX(e){return ln.makeRotationX(e),this.applyMatrix4(ln),this}rotateY(e){return ln.makeRotationY(e),this.applyMatrix4(ln),this}rotateZ(e){return ln.makeRotationZ(e),this.applyMatrix4(ln),this}translate(e,t,n){return ln.makeTranslation(e,t,n),this.applyMatrix4(ln),this}scale(e,t,n){return ln.makeScale(e,t,n),this.applyMatrix4(ln),this}lookAt(e){return Vl.lookAt(e),Vl.updateMatrix(),this.applyMatrix4(Vl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(is).negate(),this.translate(is.x,is.y,is.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new nt(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new di);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new C(-1/0,-1/0,-1/0),new C(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];$t.setFromBufferAttribute(r),this.morphTargetsRelative?(At.addVectors(this.boundingBox.min,$t.min),this.boundingBox.expandByPoint(At),At.addVectors(this.boundingBox.max,$t.max),this.boundingBox.expandByPoint(At)):(this.boundingBox.expandByPoint($t.min),this.boundingBox.expandByPoint($t.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ms);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new C,1/0);return}if(e){let n=this.boundingSphere.center;if($t.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];Ks.setFromBufferAttribute(a),this.morphTargetsRelative?(At.addVectors($t.min,Ks.min),$t.expandByPoint(At),At.addVectors($t.max,Ks.max),$t.expandByPoint(At)):($t.expandByPoint(Ks.min),$t.expandByPoint(Ks.max))}$t.getCenter(n);let s=0;for(let r=0,o=e.count;r<o;r++)At.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(At));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)At.fromBufferAttribute(a,c),l&&(is.fromBufferAttribute(e,c),At.add(is)),s=Math.max(s,n.distanceToSquared(At))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ot(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],l=[];for(let D=0;D<n.count;D++)a[D]=new C,l[D]=new C;let c=new C,h=new C,u=new C,p=new ye,f=new ye,g=new ye,v=new C,m=new C;function d(D,b,S){c.fromBufferAttribute(n,D),h.fromBufferAttribute(n,b),u.fromBufferAttribute(n,S),p.fromBufferAttribute(r,D),f.fromBufferAttribute(r,b),g.fromBufferAttribute(r,S),h.sub(c),u.sub(c),f.sub(p),g.sub(p);let U=1/(f.x*g.y-g.x*f.y);isFinite(U)&&(v.copy(h).multiplyScalar(g.y).addScaledVector(u,-f.y).multiplyScalar(U),m.copy(u).multiplyScalar(f.x).addScaledVector(h,-g.x).multiplyScalar(U),a[D].add(v),a[b].add(v),a[S].add(v),l[D].add(m),l[b].add(m),l[S].add(m))}let E=this.groups;E.length===0&&(E=[{start:0,count:e.count}]);for(let D=0,b=E.length;D<b;++D){let S=E[D],U=S.start,F=S.count;for(let k=U,V=U+F;k<V;k+=3)d(e.getX(k+0),e.getX(k+1),e.getX(k+2))}let T=new C,M=new C,R=new C,A=new C;function I(D){R.fromBufferAttribute(s,D),A.copy(R);let b=a[D];T.copy(b),T.sub(R.multiplyScalar(R.dot(b))).normalize(),M.crossVectors(A,b);let U=M.dot(l[D])<0?-1:1;o.setXYZW(D,T.x,T.y,T.z,U)}for(let D=0,b=E.length;D<b;++D){let S=E[D],U=S.start,F=S.count;for(let k=U,V=U+F;k<V;k+=3)I(e.getX(k+0)),I(e.getX(k+1)),I(e.getX(k+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Ot(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let p=0,f=n.count;p<f;p++)n.setXYZ(p,0,0,0);let s=new C,r=new C,o=new C,a=new C,l=new C,c=new C,h=new C,u=new C;if(e)for(let p=0,f=e.count;p<f;p+=3){let g=e.getX(p+0),v=e.getX(p+1),m=e.getX(p+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,v),o.fromBufferAttribute(t,m),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(n,g),l.fromBufferAttribute(n,v),c.fromBufferAttribute(n,m),a.add(h),l.add(h),c.add(h),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(v,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let p=0,f=t.count;p<f;p+=3)s.fromBufferAttribute(t,p+0),r.fromBufferAttribute(t,p+1),o.fromBufferAttribute(t,p+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),n.setXYZ(p+0,h.x,h.y,h.z),n.setXYZ(p+1,h.x,h.y,h.z),n.setXYZ(p+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)At.fromBufferAttribute(e,t),At.normalize(),e.setXYZ(t,At.x,At.y,At.z)}toNonIndexed(){function e(a,l){let c=a.array,h=a.itemSize,u=a.normalized,p=new c.constructor(l.length*h),f=0,g=0;for(let v=0,m=l.length;v<m;v++){a.isInterleavedBufferAttribute?f=l[v]*a.data.stride+a.offset:f=l[v]*h;for(let d=0;d<h;d++)p[g++]=c[f++]}return new Ot(p,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=e(l,n);t.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,u=c.length;h<u;h++){let p=c[h],f=e(p,n);l.push(f)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,p=c.length;u<p;u++){let f=c[u];h.push(f.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let p=0,f=u.length;p<f;p++)h.push(u[p].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let c=0,h=o.length;c<h;c++){let u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Bh=new lt,Ai=new lr,go=new ms,kh=new C,xo=new C,vo=new C,yo=new C,Wl=new C,Mo=new C,Hh=new C,So=new C,Zt=class extends Ct{constructor(e=new bt,t=new qn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let a=this.morphTargetInfluences;if(r&&a){Mo.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=a[l],u=r[l];h!==0&&(Wl.fromBufferAttribute(u,e),o?Mo.addScaledVector(Wl,h):Mo.addScaledVector(Wl.sub(t),h))}t.add(Mo)}return t}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),go.copy(n.boundingSphere),go.applyMatrix4(r),Ai.copy(e.ray).recast(e.near),!(go.containsPoint(Ai.origin)===!1&&(Ai.intersectSphere(go,kh)===null||Ai.origin.distanceToSquared(kh)>(e.far-e.near)**2))&&(Bh.copy(r).invert(),Ai.copy(e.ray).applyMatrix4(Bh),!(n.boundingBox!==null&&Ai.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Ai)))}_computeIntersections(e,t,n){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,p=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,v=p.length;g<v;g++){let m=p[g],d=o[m.materialIndex],E=Math.max(m.start,f.start),T=Math.min(a.count,Math.min(m.start+m.count,f.start+f.count));for(let M=E,R=T;M<R;M+=3){let A=a.getX(M),I=a.getX(M+1),D=a.getX(M+2);s=bo(this,d,e,n,c,h,u,A,I,D),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let g=Math.max(0,f.start),v=Math.min(a.count,f.start+f.count);for(let m=g,d=v;m<d;m+=3){let E=a.getX(m),T=a.getX(m+1),M=a.getX(m+2);s=bo(this,o,e,n,c,h,u,E,T,M),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let g=0,v=p.length;g<v;g++){let m=p[g],d=o[m.materialIndex],E=Math.max(m.start,f.start),T=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let M=E,R=T;M<R;M+=3){let A=M,I=M+1,D=M+2;s=bo(this,d,e,n,c,h,u,A,I,D),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let g=Math.max(0,f.start),v=Math.min(l.count,f.start+f.count);for(let m=g,d=v;m<d;m+=3){let E=m,T=m+1,M=m+2;s=bo(this,o,e,n,c,h,u,E,T,M),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}};function Od(i,e,t,n,s,r,o,a){let l;if(e.side===Wt?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,e.side===Wn,a),l===null)return null;So.copy(a),So.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(So);return c<t.near||c>t.far?null:{distance:c,point:So.clone(),object:i}}function bo(i,e,t,n,s,r,o,a,l,c){i.getVertexPosition(a,xo),i.getVertexPosition(l,vo),i.getVertexPosition(c,yo);let h=Od(i,e,t,n,xo,vo,yo,Hh);if(h){let u=new C;Hn.getBarycoord(Hh,xo,vo,yo,u),s&&(h.uv=Hn.getInterpolatedAttribute(s,a,l,c,u,new ye)),r&&(h.uv1=Hn.getInterpolatedAttribute(r,a,l,c,u,new ye)),o&&(h.normal=Hn.getInterpolatedAttribute(o,a,l,c,u,new C),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let p={a,b:l,c,normal:new C,materialIndex:0};Hn.getNormal(xo,vo,yo,p.normal),h.face=p,h.barycoord=u}return h}var Cn=class i extends bt{constructor(e=1,t=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],u=[],p=0,f=0;g("z","y","x",-1,-1,n,t,e,o,r,0),g("z","y","x",1,-1,n,t,-e,o,r,1),g("x","z","y",1,1,e,n,t,s,o,2),g("x","z","y",1,-1,e,n,-t,s,o,3),g("x","y","z",1,-1,e,t,n,s,r,4),g("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new nt(c,3)),this.setAttribute("normal",new nt(h,3)),this.setAttribute("uv",new nt(u,2));function g(v,m,d,E,T,M,R,A,I,D,b){let S=M/I,U=R/D,F=M/2,k=R/2,V=A/2,Y=I+1,W=D+1,ne=0,H=0,oe=new C;for(let he=0;he<W;he++){let we=he*U-k;for(let Ge=0;Ge<Y;Ge++){let st=Ge*S-F;oe[v]=st*E,oe[m]=we*T,oe[d]=V,c.push(oe.x,oe.y,oe.z),oe[v]=0,oe[m]=0,oe[d]=A>0?1:-1,h.push(oe.x,oe.y,oe.z),u.push(Ge/I),u.push(1-he/D),ne+=1}}for(let he=0;he<D;he++)for(let we=0;we<I;we++){let Ge=p+we+Y*he,st=p+we+Y*(he+1),ct=p+(we+1)+Y*(he+1),qe=p+(we+1)+Y*he;l.push(Ge,st,qe),l.push(st,ct,qe),H+=6}a.addGroup(f,H,b),f+=H,p+=ne}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function zi(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function Ft(i){let e={};for(let t=0;t<i.length;t++){let n=zi(i[t]);for(let s in n)e[s]=n[s]}return e}function Fd(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function _c(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ye.workingColorSpace}var ku={clone:zi,merge:Ft},zd=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Bd=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,en=class extends Zn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=zd,this.fragmentShader=Bd,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=zi(e.uniforms),this.uniformsGroups=Fd(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},ur=class extends Ct{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new lt,this.projectionMatrix=new lt,this.projectionMatrixInverse=new lt,this.coordinateSystem=yn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},ci=new C,Gh=new ye,Vh=new ye,Rt=class extends ur{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=No*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(_l*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return No*2*Math.atan(Math.tan(_l*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){ci.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(ci.x,ci.y).multiplyScalar(-e/ci.z),ci.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ci.x,ci.y).multiplyScalar(-e/ci.z)}getViewSize(e,t){return this.getViewBounds(e,Gh,Vh),t.subVectors(Vh,Gh)}setViewOffset(e,t,n,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(_l*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,t-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},ss=-90,rs=1,Bo=class extends Ct{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Rt(ss,rs,e,t);s.layers=this.layers,this.add(s);let r=new Rt(ss,rs,e,t);r.layers=this.layers,this.add(r);let o=new Rt(ss,rs,e,t);o.layers=this.layers,this.add(o);let a=new Rt(ss,rs,e,t);a.layers=this.layers,this.add(a);let l=new Rt(ss,rs,e,t);l.layers=this.layers,this.add(l);let c=new Rt(ss,rs,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,o,a,l]=t;for(let c of t)this.remove(c);if(e===yn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===rr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,u=e.getRenderTarget(),p=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;let v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,o),e.setRenderTarget(n,2,s),e.render(t,a),e.setRenderTarget(n,3,s),e.render(t,l),e.setRenderTarget(n,4,s),e.render(t,c),n.texture.generateMipmaps=v,e.setRenderTarget(n,5,s),e.render(t,h),e.setRenderTarget(u,p,f),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},fr=class extends Yt{constructor(e=[],t=Oi,n,s,r,o,a,l,c,h){super(e,t,n,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},ko=class extends Rn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new fr(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Cn(5,5,5),r=new en({name:"CubemapFromEquirect",uniforms:zi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Wt,blending:Jn});r.uniforms.tEquirect.value=t;let o=new Zt(s,r),a=t.minFilter;return t.minFilter===xi&&(t.minFilter=Mn),new Bo(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,s);e.setRenderTarget(r)}},Gn=class extends Ct{constructor(){super(),this.isGroup=!0,this.type="Group"}},kd={type:"move"},xs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Gn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Gn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new C,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new C),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Gn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new C,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new C),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(let v of e.hand.values()){let m=t.getJointPose(v,n),d=this._getHandJoint(c,v);m!==null&&(d.matrix.fromArray(m.transform.matrix),d.matrix.decompose(d.position,d.rotation,d.scale),d.matrixWorldNeedsUpdate=!0,d.jointRadius=m.radius),d.visible=m!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],p=h.position.distanceTo(u.position),f=.02,g=.005;c.inputState.pinching&&p>f+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&p<=f-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(kd)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Gn;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},dr=class i{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new ke(e),this.density=t}clone(){return new i(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var pr=class extends Ct{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Sn,this.environmentIntensity=1,this.environmentRotation=new Sn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},mr=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Do,this.updateRanges=[],this.version=0,this.uuid=ui()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ui()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ui()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},Gt=new C,vs=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Gt.fromBufferAttribute(this,t),Gt.applyMatrix4(e),this.setXYZ(t,Gt.x,Gt.y,Gt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Gt.fromBufferAttribute(this,t),Gt.applyNormalMatrix(e),this.setXYZ(t,Gt.x,Gt.y,Gt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Gt.fromBufferAttribute(this,t),Gt.transformDirection(e),this.setXYZ(t,Gt.x,Gt.y,Gt.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=An(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=$e(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=$e(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=$e(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=$e(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=$e(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=An(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=An(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=An(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=An(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=$e(t,this.array),n=$e(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=$e(t,this.array),n=$e(n,this.array),s=$e(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=$e(t,this.array),n=$e(n,this.array),s=$e(s,this.array),r=$e(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new Ot(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},ys=class extends Zn{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new ke(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},os,js=new C,as=new C,ls=new C,cs=new ye,Qs=new ye,Hu=new lt,_o=new C,$s=new C,To=new C,Wh=new ye,Xl=new ye,Xh=new ye,gr=class extends Ct{constructor(e=new ys){if(super(),this.isSprite=!0,this.type="Sprite",os===void 0){os=new bt;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new mr(t,5);os.setIndex([0,1,2,0,2,3]),os.setAttribute("position",new vs(n,3,0,!1)),os.setAttribute("uv",new vs(n,2,3,!1))}this.geometry=os,this.material=e,this.center=new ye(.5,.5),this.count=1}raycast(e,t){e.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),as.setFromMatrixScale(this.matrixWorld),Hu.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),ls.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&as.multiplyScalar(-ls.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let o=this.center;Eo(_o.set(-.5,-.5,0),ls,o,as,s,r),Eo($s.set(.5,-.5,0),ls,o,as,s,r),Eo(To.set(.5,.5,0),ls,o,as,s,r),Wh.set(0,0),Xl.set(1,0),Xh.set(1,1);let a=e.ray.intersectTriangle(_o,$s,To,!1,js);if(a===null&&(Eo($s.set(-.5,.5,0),ls,o,as,s,r),Xl.set(0,1),a=e.ray.intersectTriangle(_o,To,$s,!1,js),a===null))return;let l=e.ray.origin.distanceTo(js);l<e.near||l>e.far||t.push({distance:l,point:js.clone(),uv:Hn.getInterpolation(js,_o,$s,To,Wh,Xl,Xh,new ye),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}};function Eo(i,e,t,n,s,r){cs.subVectors(i,t).addScalar(.5).multiply(n),s!==void 0?(Qs.x=r*cs.x-s*cs.y,Qs.y=s*cs.x+r*cs.y):Qs.copy(cs),i.copy(e),i.x+=Qs.x,i.y+=Qs.y,i.applyMatrix4(Hu)}var Yl=new C,Hd=new C,Gd=new Fe,wn=class{constructor(e=new C(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=Yl.subVectors(n,t).cross(Hd.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(Yl),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Gd.getNormalMatrix(e),s=this.coplanarPoint(Yl).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},Ri=new ms,Vd=new ye(.5,.5),wo=new C,Ms=class{constructor(e=new wn,t=new wn,n=new wn,s=new wn,r=new wn,o=new wn){this.planes=[e,t,n,s,r,o]}set(e,t,n,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=yn,n=!1){let s=this.planes,r=e.elements,o=r[0],a=r[1],l=r[2],c=r[3],h=r[4],u=r[5],p=r[6],f=r[7],g=r[8],v=r[9],m=r[10],d=r[11],E=r[12],T=r[13],M=r[14],R=r[15];if(s[0].setComponents(c-o,f-h,d-g,R-E).normalize(),s[1].setComponents(c+o,f+h,d+g,R+E).normalize(),s[2].setComponents(c+a,f+u,d+v,R+T).normalize(),s[3].setComponents(c-a,f-u,d-v,R-T).normalize(),n)s[4].setComponents(l,p,m,M).normalize(),s[5].setComponents(c-l,f-p,d-m,R-M).normalize();else if(s[4].setComponents(c-l,f-p,d-m,R-M).normalize(),t===yn)s[5].setComponents(c+l,f+p,d+m,R+M).normalize();else if(t===rr)s[5].setComponents(l,p,m,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ri.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ri.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ri)}intersectsSprite(e){Ri.center.set(0,0,0);let t=Vd.distanceTo(e.center);return Ri.radius=.7071067811865476+t,Ri.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ri)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(wo.x=s.normal.x>0?e.max.x:e.min.x,wo.y=s.normal.y>0?e.max.y:e.min.y,wo.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(wo)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var xr=class extends Yt{constructor(e,t,n,s,r,o,a,l,c){super(e,t,n,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},vr=class extends Yt{constructor(e,t,n=vi,s,r,o,a=cn,l=cn,c,h=fs,u=1){if(h!==fs&&h!==Cs)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let p={width:e,height:t,depth:u};super(p,s,r,o,a,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new ps(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},yr=class extends Yt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}};var Li=class i extends bt{constructor(e=1,t=1,n=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],p=[],f=[],g=0,v=[],m=n/2,d=0;E(),o===!1&&(e>0&&T(!0),t>0&&T(!1)),this.setIndex(h),this.setAttribute("position",new nt(u,3)),this.setAttribute("normal",new nt(p,3)),this.setAttribute("uv",new nt(f,2));function E(){let M=new C,R=new C,A=0,I=(t-e)/n;for(let D=0;D<=r;D++){let b=[],S=D/r,U=S*(t-e)+e;for(let F=0;F<=s;F++){let k=F/s,V=k*l+a,Y=Math.sin(V),W=Math.cos(V);R.x=U*Y,R.y=-S*n+m,R.z=U*W,u.push(R.x,R.y,R.z),M.set(Y,I,W).normalize(),p.push(M.x,M.y,M.z),f.push(k,1-S),b.push(g++)}v.push(b)}for(let D=0;D<s;D++)for(let b=0;b<r;b++){let S=v[b][D],U=v[b+1][D],F=v[b+1][D+1],k=v[b][D+1];(e>0||b!==0)&&(h.push(S,U,k),A+=3),(t>0||b!==r-1)&&(h.push(U,F,k),A+=3)}c.addGroup(d,A,0),d+=A}function T(M){let R=g,A=new ye,I=new C,D=0,b=M===!0?e:t,S=M===!0?1:-1;for(let F=1;F<=s;F++)u.push(0,m*S,0),p.push(0,S,0),f.push(.5,.5),g++;let U=g;for(let F=0;F<=s;F++){let V=F/s*l+a,Y=Math.cos(V),W=Math.sin(V);I.x=b*W,I.y=m*S,I.z=b*Y,u.push(I.x,I.y,I.z),p.push(0,S,0),A.x=Y*.5+.5,A.y=W*.5*S+.5,f.push(A.x,A.y),g++}for(let F=0;F<s;F++){let k=R+F,V=U+F;M===!0?h.push(V,V+1,k):h.push(V+1,V,k),D+=3}c.addGroup(d,D,M===!0?1:2),d+=D}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Mr=class i extends Li{constructor(e=1,t=1,n=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,e,t,n,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(e){return new i(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var hn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let o=1;o<=e;o++)n=this.getPoint(o/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),s=0,r=n.length,o;t?o=t:o=e*n[r-1];let a=0,l=r-1,c;for(;a<=l;)if(s=Math.floor(a+(l-a)/2),c=n[s]-o,c<0)a=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===o)return s/(r-1);let h=n[s],p=n[s+1]-h,f=(o-h)/p;return(s+f)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),l=t||(o.isVector2?new ye:new C);return l.copy(a).sub(o).normalize(),l}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new C,s=[],r=[],o=[],a=new C,l=new lt;for(let f=0;f<=e;f++){let g=f/e;s[f]=this.getTangentAt(g,new C)}r[0]=new C,o[0]=new C;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),p=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),p<=c&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let f=1;f<=e;f++){if(r[f]=r[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(s[f-1],s[f]),a.length()>Number.EPSILON){a.normalize();let g=Math.acos(Ve(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(a,g))}o[f].crossVectors(s[f],r[f])}if(t===!0){let f=Math.acos(Ve(r[0].dot(r[e]),-1,1));f/=e,s[0].dot(a.crossVectors(r[0],r[e]))>0&&(f=-f);for(let g=1;g<=e;g++)r[g].applyMatrix4(l.makeRotationAxis(s[g],f*g)),o[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},Sr=class extends hn{constructor(e=0,t=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=l}getPoint(e,t=new ye){let n=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),p=l-this.aX,f=c-this.aY;l=p*h-f*u+this.aX,c=p*u+f*h+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Ho=class extends Sr{constructor(e,t,n,s,r,o){super(e,t,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function Tc(){let i=0,e=0,t=0,n=0;function s(r,o,a,l){i=r,e=a,t=-3*r+3*o-2*a-l,n=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){s(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,h,u){let p=(o-r)/c-(a-r)/(c+h)+(a-o)/h,f=(a-o)/h-(l-o)/(h+u)+(l-a)/u;p*=h,f*=h,s(o,a,p,f)},calc:function(r){let o=r*r,a=o*r;return i+e*r+t*o+n*a}}}var Ao=new C,Zl=new Tc,ql=new Tc,Jl=new Tc,Ss=class extends hn{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new C){let n=t,s=this.points,r=s.length,o=(r-(this.closed?0:1))*e,a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,h;this.closed||a>0?c=s[(a-1)%r]:(Ao.subVectors(s[0],s[1]).add(s[0]),c=Ao);let u=s[a%r],p=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(Ao.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Ao),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,g=Math.pow(c.distanceToSquared(u),f),v=Math.pow(u.distanceToSquared(p),f),m=Math.pow(p.distanceToSquared(h),f);v<1e-4&&(v=1),g<1e-4&&(g=v),m<1e-4&&(m=v),Zl.initNonuniformCatmullRom(c.x,u.x,p.x,h.x,g,v,m),ql.initNonuniformCatmullRom(c.y,u.y,p.y,h.y,g,v,m),Jl.initNonuniformCatmullRom(c.z,u.z,p.z,h.z,g,v,m)}else this.curveType==="catmullrom"&&(Zl.initCatmullRom(c.x,u.x,p.x,h.x,this.tension),ql.initCatmullRom(c.y,u.y,p.y,h.y,this.tension),Jl.initCatmullRom(c.z,u.z,p.z,h.z,this.tension));return n.set(Zl.calc(l),ql.calc(l),Jl.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new C().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Yh(i,e,t,n,s){let r=(n-e)*.5,o=(s-t)*.5,a=i*i,l=i*a;return(2*t-2*n+r+o)*l+(-3*t+3*n-2*r-o)*a+r*i+t}function Wd(i,e){let t=1-i;return t*t*e}function Xd(i,e){return 2*(1-i)*i*e}function Yd(i,e){return i*i*e}function tr(i,e,t,n){return Wd(i,e)+Xd(i,t)+Yd(i,n)}function Zd(i,e){let t=1-i;return t*t*t*e}function qd(i,e){let t=1-i;return 3*t*t*i*e}function Jd(i,e){return 3*(1-i)*i*i*e}function Kd(i,e){return i*i*i*e}function nr(i,e,t,n,s){return Zd(i,e)+qd(i,t)+Jd(i,n)+Kd(i,s)}var Go=class extends hn{constructor(e=new ye,t=new ye,n=new ye,s=new ye){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new ye){let n=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(nr(e,s.x,r.x,o.x,a.x),nr(e,s.y,r.y,o.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Vo=class extends hn{constructor(e=new C,t=new C,n=new C,s=new C){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new C){let n=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(nr(e,s.x,r.x,o.x,a.x),nr(e,s.y,r.y,o.y,a.y),nr(e,s.z,r.z,o.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Wo=class extends hn{constructor(e=new ye,t=new ye){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new ye){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new ye){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Xo=class extends hn{constructor(e=new C,t=new C){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new C){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new C){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Yo=class extends hn{constructor(e=new ye,t=new ye,n=new ye){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new ye){let n=t,s=this.v0,r=this.v1,o=this.v2;return n.set(tr(e,s.x,r.x,o.x),tr(e,s.y,r.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},br=class extends hn{constructor(e=new C,t=new C,n=new C){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new C){let n=t,s=this.v0,r=this.v1,o=this.v2;return n.set(tr(e,s.x,r.x,o.x),tr(e,s.y,r.y,o.y),tr(e,s.z,r.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Zo=class extends hn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new ye){let n=t,s=this.points,r=(s.length-1)*e,o=Math.floor(r),a=r-o,l=s[o===0?o:o-1],c=s[o],h=s[o>s.length-2?s.length-1:o+1],u=s[o>s.length-3?s.length-1:o+2];return n.set(Yh(a,l.x,c.x,h.x,u.x),Yh(a,l.y,c.y,h.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new ye().fromArray(s))}return this}},jd=Object.freeze({__proto__:null,ArcCurve:Ho,CatmullRomCurve3:Ss,CubicBezierCurve:Go,CubicBezierCurve3:Vo,EllipseCurve:Sr,LineCurve:Wo,LineCurve3:Xo,QuadraticBezierCurve:Yo,QuadraticBezierCurve3:br,SplineCurve:Zo});var Di=class i extends bt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(n),l=Math.floor(s),c=a+1,h=l+1,u=e/a,p=t/l,f=[],g=[],v=[],m=[];for(let d=0;d<h;d++){let E=d*p-o;for(let T=0;T<c;T++){let M=T*u-r;g.push(M,-E,0),v.push(0,0,1),m.push(T/a),m.push(1-d/l)}}for(let d=0;d<l;d++)for(let E=0;E<a;E++){let T=E+c*d,M=E+c*(d+1),R=E+1+c*(d+1),A=E+1+c*d;f.push(T,M,A),f.push(M,R,A)}this.setIndex(f),this.setAttribute("position",new nt(g,3)),this.setAttribute("normal",new nt(v,3)),this.setAttribute("uv",new nt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};var _r=class i extends bt{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let l=Math.min(o+a,Math.PI),c=0,h=[],u=new C,p=new C,f=[],g=[],v=[],m=[];for(let d=0;d<=n;d++){let E=[],T=d/n,M=0;d===0&&o===0?M=.5/t:d===n&&l===Math.PI&&(M=-.5/t);for(let R=0;R<=t;R++){let A=R/t;u.x=-e*Math.cos(s+A*r)*Math.sin(o+T*a),u.y=e*Math.cos(o+T*a),u.z=e*Math.sin(s+A*r)*Math.sin(o+T*a),g.push(u.x,u.y,u.z),p.copy(u).normalize(),v.push(p.x,p.y,p.z),m.push(A+M,1-T),E.push(c++)}h.push(E)}for(let d=0;d<n;d++)for(let E=0;E<t;E++){let T=h[d][E+1],M=h[d][E],R=h[d+1][E],A=h[d+1][E+1];(d!==0||o>0)&&f.push(T,M,A),(d!==n-1||l<Math.PI)&&f.push(M,R,A)}this.setIndex(f),this.setAttribute("position",new nt(g,3)),this.setAttribute("normal",new nt(v,3)),this.setAttribute("uv",new nt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var Tr=class i extends bt{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);let o=[],a=[],l=[],c=[],h=new C,u=new C,p=new C;for(let f=0;f<=n;f++)for(let g=0;g<=s;g++){let v=g/s*r,m=f/n*Math.PI*2;u.x=(e+t*Math.cos(m))*Math.cos(v),u.y=(e+t*Math.cos(m))*Math.sin(v),u.z=t*Math.sin(m),a.push(u.x,u.y,u.z),h.x=e*Math.cos(v),h.y=e*Math.sin(v),p.subVectors(u,h).normalize(),l.push(p.x,p.y,p.z),c.push(g/s),c.push(f/n)}for(let f=1;f<=n;f++)for(let g=1;g<=s;g++){let v=(s+1)*f+g-1,m=(s+1)*(f-1)+g-1,d=(s+1)*(f-1)+g,E=(s+1)*f+g;o.push(v,m,E),o.push(m,d,E)}this.setIndex(o),this.setAttribute("position",new nt(a,3)),this.setAttribute("normal",new nt(l,3)),this.setAttribute("uv",new nt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}};var Er=class i extends bt{constructor(e=new br(new C(-1,-1,0),new C(-1,1,0),new C(1,1,0)),t=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:s,closed:r};let o=e.computeFrenetFrames(t,r);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;let a=new C,l=new C,c=new ye,h=new C,u=[],p=[],f=[],g=[];v(),this.setIndex(g),this.setAttribute("position",new nt(u,3)),this.setAttribute("normal",new nt(p,3)),this.setAttribute("uv",new nt(f,2));function v(){for(let T=0;T<t;T++)m(T);m(r===!1?t:0),E(),d()}function m(T){h=e.getPointAt(T/t,h);let M=o.normals[T],R=o.binormals[T];for(let A=0;A<=s;A++){let I=A/s*Math.PI*2,D=Math.sin(I),b=-Math.cos(I);l.x=b*M.x+D*R.x,l.y=b*M.y+D*R.y,l.z=b*M.z+D*R.z,l.normalize(),p.push(l.x,l.y,l.z),a.x=h.x+n*l.x,a.y=h.y+n*l.y,a.z=h.z+n*l.z,u.push(a.x,a.y,a.z)}}function d(){for(let T=1;T<=t;T++)for(let M=1;M<=s;M++){let R=(s+1)*(T-1)+(M-1),A=(s+1)*T+(M-1),I=(s+1)*T+M,D=(s+1)*(T-1)+M;g.push(R,A,D),g.push(A,I,D)}}function E(){for(let T=0;T<=t;T++)for(let M=0;M<=s;M++)c.x=T/t,c.y=M/s,f.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new i(new jd[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}};var pi=class extends Zn{constructor(e){super(),this.isMeshPhongMaterial=!0,this.type="MeshPhongMaterial",this.color=new ke(16777215),this.specular=new ke(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ke(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=yc,this.normalScale=new ye(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Sn,this.combine=ma,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.specular.copy(e.specular),this.shininess=e.shininess,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var qo=class extends Zn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Au,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Jo=class extends Zn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Ro(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function Qd(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var Ni=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=t[++n],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(n=2,r=a);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=t[--n-1],e>=r)break e}o=n,n=0;break t}break n}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=n[r+o];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Ko=class extends Ni{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ql,endingEnd:Ql}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case $l:r=e,a=2*t-n;break;case ec:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case $l:o=e,l=2*n-t;break;case ec:o=1,l=n+s[1]-s[0];break;default:o=e-1,l=t}let c=(n-t)*.5,h=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this._offsetPrev,u=this._offsetNext,p=this._weightPrev,f=this._weightNext,g=(n-t)/(s-t),v=g*g,m=v*g,d=-p*m+2*p*v-p*g,E=(1+p)*m+(-1.5-2*p)*v+(-.5+p)*g+1,T=(-1-f)*m+(1.5+f)*v+.5*g,M=f*m-f*v;for(let R=0;R!==a;++R)r[R]=d*o[h+R]+E*o[c+R]+T*o[l+R]+M*o[u+R];return r}},jo=class extends Ni{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=(n-t)/(s-t),u=1-h;for(let p=0;p!==a;++p)r[p]=o[c+p]*u+o[l+p]*h;return r}},Qo=class extends Ni{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},tn=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Ro(t,this.TimeBufferType),this.values=Ro(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Ro(e.times,Array),values:Ro(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Qo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new jo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Ko(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case ir:t=this.InterpolantFactoryMethodDiscrete;break;case Lo:t=this.InterpolantFactoryMethodLinear;break;case Co:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ir;case this.InterpolantFactoryMethodLinear:return Lo;case this.InterpolantFactoryMethodSmooth:return Co}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e}return this}trim(e,t){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<e;)++r;for(;o!==-1&&n[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(s!==void 0&&Qd(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Co,r=e.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=e[a],h=e[a+1];if(c!==h&&(a!==1||c!==e[0]))if(s)l=!0;else{let u=a*n,p=u-n,f=u+n;for(let g=0;g!==n;++g){let v=t[u+g];if(v!==t[p+g]||v!==t[f+g]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];let u=a*n,p=o*n;for(let f=0;f!==n;++f)t[p+f]=t[u+f]}++o}}if(r>0){e[o]=e[r];for(let a=r*n,l=o*n,c=0;c!==n;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};tn.prototype.ValueTypeName="";tn.prototype.TimeBufferType=Float32Array;tn.prototype.ValueBufferType=Float32Array;tn.prototype.DefaultInterpolation=Lo;var mi=class extends tn{constructor(e,t,n){super(e,t,n)}};mi.prototype.ValueTypeName="bool";mi.prototype.ValueBufferType=Array;mi.prototype.DefaultInterpolation=ir;mi.prototype.InterpolantFactoryMethodLinear=void 0;mi.prototype.InterpolantFactoryMethodSmooth=void 0;var $o=class extends tn{constructor(e,t,n,s){super(e,t,n,s)}};$o.prototype.ValueTypeName="color";var ea=class extends tn{constructor(e,t,n,s){super(e,t,n,s)}};ea.prototype.ValueTypeName="number";var ta=class extends Ni{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-t)/(s-t),c=e*a;for(let h=c+a;c!==h;c+=4)Yn.slerpFlat(r,0,o,c-a,o,c,l);return r}},wr=class extends tn{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new ta(this.times,this.values,this.getValueSize(),e)}};wr.prototype.ValueTypeName="quaternion";wr.prototype.InterpolantFactoryMethodSmooth=void 0;var gi=class extends tn{constructor(e,t,n){super(e,t,n)}};gi.prototype.ValueTypeName="string";gi.prototype.ValueBufferType=Array;gi.prototype.DefaultInterpolation=ir;gi.prototype.InterpolantFactoryMethodLinear=void 0;gi.prototype.InterpolantFactoryMethodSmooth=void 0;var na=class extends tn{constructor(e,t,n,s){super(e,t,n,s)}};na.prototype.ValueTypeName="vector";var ia=class{constructor(e,t,n){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.abortController=new AbortController,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,p=c.length;u<p;u+=2){let f=c[u],g=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return g}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},Gu=new ia,sa=class{constructor(e){this.manager=e!==void 0?e:Gu,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};sa.DEFAULT_MATERIAL_NAME="__DEFAULT";var bs=class extends Ct{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new ke(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},Ar=class extends bs{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ct.DEFAULT_UP),this.updateMatrix(),this.groundColor=new ke(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},Kl=new lt,Zh=new C,qh=new C,ra=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ye(512,512),this.mapType=bn,this.map=null,this.mapPass=null,this.matrix=new lt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ms,this._frameExtents=new ye(1,1),this._viewportCount=1,this._viewports=[new Ke(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;Zh.setFromMatrixPosition(e.matrixWorld),t.position.copy(Zh),qh.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(qh),t.updateMatrixWorld(),Kl.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Kl,t.coordinateSystem,t.reversedDepth),t.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Kl)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}};var Jh=new lt,er=new C,jl=new C,nc=class extends ra{constructor(){super(new Rt(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new ye(4,2),this._viewportCount=6,this._viewports=[new Ke(2,1,1,1),new Ke(0,1,1,1),new Ke(3,1,1,1),new Ke(1,1,1,1),new Ke(3,0,1,1),new Ke(1,0,1,1)],this._cubeDirections=[new C(1,0,0),new C(-1,0,0),new C(0,0,1),new C(0,0,-1),new C(0,1,0),new C(0,-1,0)],this._cubeUps=[new C(0,1,0),new C(0,1,0),new C(0,1,0),new C(0,1,0),new C(0,0,1),new C(0,0,-1)]}updateMatrices(e,t=0){let n=this.camera,s=this.matrix,r=e.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),er.setFromMatrixPosition(e.matrixWorld),n.position.copy(er),jl.copy(n.position),jl.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(jl),n.updateMatrixWorld(),s.makeTranslation(-er.x,-er.y,-er.z),Jh.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Jh,n.coordinateSystem,n.reversedDepth)}},_s=class extends bs{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new nc}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}},Rr=class extends ur{constructor(e=-1,t=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,o=n+e,a=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},ic=class extends ra{constructor(){super(new Rr(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Cr=class extends bs{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ct.DEFAULT_UP),this.updateMatrix(),this.target=new Ct,this.shadow=new ic}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var oa=class extends Rt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var Ec="\\[\\]\\.:\\/",$d=new RegExp("["+Ec+"]","g"),wc="[^"+Ec+"]",ep="[^"+Ec.replace("\\.","")+"]",tp=/((?:WC+[\/:])*)/.source.replace("WC",wc),np=/(WCOD+)?/.source.replace("WCOD",ep),ip=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",wc),sp=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",wc),rp=new RegExp("^"+tp+np+ip+sp+"$"),op=["material","materials","bones","map"],sc=class{constructor(e,t,n){let s=n||at.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},at=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace($d,"")}static parseTrackName(e){let t=rp.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);op.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let l=n(a.children);if(l)return l}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let o=e[s];if(o===void 0){let c=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};at.Composite=sc;at.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};at.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};at.prototype.GetterByBindingType=[at.prototype._getValue_direct,at.prototype._getValue_array,at.prototype._getValue_arrayElement,at.prototype._getValue_toArray];at.prototype.SetterByBindingTypeAndVersioning=[[at.prototype._setValue_direct,at.prototype._setValue_direct_setNeedsUpdate,at.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[at.prototype._setValue_array,at.prototype._setValue_array_setNeedsUpdate,at.prototype._setValue_array_setMatrixWorldNeedsUpdate],[at.prototype._setValue_arrayElement,at.prototype._setValue_arrayElement_setNeedsUpdate,at.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[at.prototype._setValue_fromArray,at.prototype._setValue_fromArray_setNeedsUpdate,at.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var fv=new Float32Array(1);var Kh=new lt,Ir=class{constructor(e,t,n=0,s=1/0){this.ray=new lr(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new gs,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Kh.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Kh),this}intersectObject(e,t=!0,n=[]){return rc(e,this,n,t),n.sort(jh),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)rc(e[s],this,n,t);return n.sort(jh),n}};function jh(i,e){return i.distance-e.distance}function rc(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let o=0,a=r.length;o<a;o++)rc(r[o],e,t,!0)}}function Ac(i,e,t,n){let s=ap(n);switch(t){case mc:return i*e;case xc:return i*e/s.components*s.byteLength;case ba:return i*e/s.components*s.byteLength;case vc:return i*e*2/s.components*s.byteLength;case _a:return i*e*2/s.components*s.byteLength;case gc:return i*e*3/s.components*s.byteLength;case un:return i*e*4/s.components*s.byteLength;case Ta:return i*e*4/s.components*s.byteLength;case Lr:case Dr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Nr:case Or:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case wa:case Ra:return Math.max(i,16)*Math.max(e,8)/4;case Ea:case Aa:return Math.max(i,8)*Math.max(e,8)/2;case Ca:case Ia:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Pa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Ua:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case La:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Da:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Na:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Oa:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Fa:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case za:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Ba:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case ka:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Ha:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Ga:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Va:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Wa:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Xa:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Ya:case Za:case qa:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Ja:case Ka:return Math.ceil(i/4)*Math.ceil(e/4)*8;case ja:case Qa:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function ap(i){switch(i){case bn:case uc:return{byteLength:1,components:1};case ws:case fc:case As:return{byteLength:2,components:1};case Ma:case Sa:return{byteLength:2,components:4};case vi:case ya:case Pn:return{byteLength:4,components:1};case dc:case pc:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");function df(){let i=null,e=!1,t=null,n=null;function s(r,o){t(r,o),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function dp(i){let e=new WeakMap;function t(a,l){let c=a.array,h=a.usage,u=c.byteLength,p=i.createBuffer();i.bindBuffer(l,p),i.bufferData(l,c,h),a.onUploadCallback();let f;if(c instanceof Float32Array)f=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=i.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=i.SHORT;else if(c instanceof Uint32Array)f=i.UNSIGNED_INT;else if(c instanceof Int32Array)f=i.INT;else if(c instanceof Int8Array)f=i.BYTE;else if(c instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:p,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,l,c){let h=l.array,u=l.updateRanges;if(i.bindBuffer(c,a),u.length===0)i.bufferSubData(c,0,h);else{u.sort((f,g)=>f.start-g.start);let p=0;for(let f=1;f<u.length;f++){let g=u[p],v=u[f];v.start<=g.start+g.count+1?g.count=Math.max(g.count,v.start+v.count-g.start):(++p,u[p]=v)}u.length=p+1;for(let f=0,g=u.length;f<g;f++){let v=u[f];i.bufferSubData(c,v.start*h.BYTES_PER_ELEMENT,h,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=e.get(a);l&&(i.deleteBuffer(l.buffer),e.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=e.get(a);if(c===void 0)e.set(a,t(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var pp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,mp=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,gp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,xp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,vp=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,yp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Mp=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT )
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN )
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Sp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,bp=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,_p=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Tp=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Ep=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,wp=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Ap=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Rp=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Cp=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Ip=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Pp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Up=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Lp=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Dp=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Np=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Op=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Fp=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,zp=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Bp=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,kp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Hp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Gp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Vp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Wp="gl_FragColor = linearToOutputTexel( gl_FragColor );",Xp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Yp=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Zp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif

#endif`,qp=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Jp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS

		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Kp=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,jp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Qp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,$p=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,em=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,tm=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,nm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,im=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,sm=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,rm=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,om=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,am=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lm=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,cm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,hm=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,um=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,fm=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,dm=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,pm=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,mm=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,gm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,xm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,vm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ym=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Mm=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Sm=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,bm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,_m=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Tm=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Em=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,wm=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Am=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Rm=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Cm=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Im=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Pm=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Um=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Lm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Dm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Nm=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Om=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Fm=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,zm=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Bm=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,km=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Hm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Gm=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Vm=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Wm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Xm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Ym=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Zm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,qm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Jm=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;

		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Km=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,jm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Qm=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,$m=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,e0=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,t0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,n0=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,i0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,s0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,r0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,o0=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,a0=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,l0=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,c0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,h0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,u0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,f0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,d0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,p0=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,m0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,g0=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,x0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,v0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,y0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,M0=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,S0=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,b0=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,_0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,T0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,E0=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,w0=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,A0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,R0=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,C0=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,I0=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,P0=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,U0=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,L0=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,D0=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,N0=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,O0=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,F0=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,z0=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,B0=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,k0=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,H0=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,G0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,V0=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,W0=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,X0=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Y0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,He={alphahash_fragment:pp,alphahash_pars_fragment:mp,alphamap_fragment:gp,alphamap_pars_fragment:xp,alphatest_fragment:vp,alphatest_pars_fragment:yp,aomap_fragment:Mp,aomap_pars_fragment:Sp,batching_pars_vertex:bp,batching_vertex:_p,begin_vertex:Tp,beginnormal_vertex:Ep,bsdfs:wp,iridescence_fragment:Ap,bumpmap_pars_fragment:Rp,clipping_planes_fragment:Cp,clipping_planes_pars_fragment:Ip,clipping_planes_pars_vertex:Pp,clipping_planes_vertex:Up,color_fragment:Lp,color_pars_fragment:Dp,color_pars_vertex:Np,color_vertex:Op,common:Fp,cube_uv_reflection_fragment:zp,defaultnormal_vertex:Bp,displacementmap_pars_vertex:kp,displacementmap_vertex:Hp,emissivemap_fragment:Gp,emissivemap_pars_fragment:Vp,colorspace_fragment:Wp,colorspace_pars_fragment:Xp,envmap_fragment:Yp,envmap_common_pars_fragment:Zp,envmap_pars_fragment:qp,envmap_pars_vertex:Jp,envmap_physical_pars_fragment:om,envmap_vertex:Kp,fog_vertex:jp,fog_pars_vertex:Qp,fog_fragment:$p,fog_pars_fragment:em,gradientmap_pars_fragment:tm,lightmap_pars_fragment:nm,lights_lambert_fragment:im,lights_lambert_pars_fragment:sm,lights_pars_begin:rm,lights_toon_fragment:am,lights_toon_pars_fragment:lm,lights_phong_fragment:cm,lights_phong_pars_fragment:hm,lights_physical_fragment:um,lights_physical_pars_fragment:fm,lights_fragment_begin:dm,lights_fragment_maps:pm,lights_fragment_end:mm,logdepthbuf_fragment:gm,logdepthbuf_pars_fragment:xm,logdepthbuf_pars_vertex:vm,logdepthbuf_vertex:ym,map_fragment:Mm,map_pars_fragment:Sm,map_particle_fragment:bm,map_particle_pars_fragment:_m,metalnessmap_fragment:Tm,metalnessmap_pars_fragment:Em,morphinstance_vertex:wm,morphcolor_vertex:Am,morphnormal_vertex:Rm,morphtarget_pars_vertex:Cm,morphtarget_vertex:Im,normal_fragment_begin:Pm,normal_fragment_maps:Um,normal_pars_fragment:Lm,normal_pars_vertex:Dm,normal_vertex:Nm,normalmap_pars_fragment:Om,clearcoat_normal_fragment_begin:Fm,clearcoat_normal_fragment_maps:zm,clearcoat_pars_fragment:Bm,iridescence_pars_fragment:km,opaque_fragment:Hm,packing:Gm,premultiplied_alpha_fragment:Vm,project_vertex:Wm,dithering_fragment:Xm,dithering_pars_fragment:Ym,roughnessmap_fragment:Zm,roughnessmap_pars_fragment:qm,shadowmap_pars_fragment:Jm,shadowmap_pars_vertex:Km,shadowmap_vertex:jm,shadowmask_pars_fragment:Qm,skinbase_vertex:$m,skinning_pars_vertex:e0,skinning_vertex:t0,skinnormal_vertex:n0,specularmap_fragment:i0,specularmap_pars_fragment:s0,tonemapping_fragment:r0,tonemapping_pars_fragment:o0,transmission_fragment:a0,transmission_pars_fragment:l0,uv_pars_fragment:c0,uv_pars_vertex:h0,uv_vertex:u0,worldpos_vertex:f0,background_vert:d0,background_frag:p0,backgroundCube_vert:m0,backgroundCube_frag:g0,cube_vert:x0,cube_frag:v0,depth_vert:y0,depth_frag:M0,distanceRGBA_vert:S0,distanceRGBA_frag:b0,equirect_vert:_0,equirect_frag:T0,linedashed_vert:E0,linedashed_frag:w0,meshbasic_vert:A0,meshbasic_frag:R0,meshlambert_vert:C0,meshlambert_frag:I0,meshmatcap_vert:P0,meshmatcap_frag:U0,meshnormal_vert:L0,meshnormal_frag:D0,meshphong_vert:N0,meshphong_frag:O0,meshphysical_vert:F0,meshphysical_frag:z0,meshtoon_vert:B0,meshtoon_frag:k0,points_vert:H0,points_frag:G0,shadow_vert:V0,shadow_frag:W0,sprite_vert:X0,sprite_frag:Y0},re={common:{diffuse:{value:new ke(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Fe},alphaMap:{value:null},alphaMapTransform:{value:new Fe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Fe}},envmap:{envMap:{value:null},envMapRotation:{value:new Fe},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Fe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Fe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Fe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Fe},normalScale:{value:new ye(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Fe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Fe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Fe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Fe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ke(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new ke(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Fe},alphaTest:{value:0},uvTransform:{value:new Fe}},sprite:{diffuse:{value:new ke(16777215)},opacity:{value:1},center:{value:new ye(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Fe},alphaMap:{value:null},alphaMapTransform:{value:new Fe},alphaTest:{value:0}}},Un={basic:{uniforms:Ft([re.common,re.specularmap,re.envmap,re.aomap,re.lightmap,re.fog]),vertexShader:He.meshbasic_vert,fragmentShader:He.meshbasic_frag},lambert:{uniforms:Ft([re.common,re.specularmap,re.envmap,re.aomap,re.lightmap,re.emissivemap,re.bumpmap,re.normalmap,re.displacementmap,re.fog,re.lights,{emissive:{value:new ke(0)}}]),vertexShader:He.meshlambert_vert,fragmentShader:He.meshlambert_frag},phong:{uniforms:Ft([re.common,re.specularmap,re.envmap,re.aomap,re.lightmap,re.emissivemap,re.bumpmap,re.normalmap,re.displacementmap,re.fog,re.lights,{emissive:{value:new ke(0)},specular:{value:new ke(1118481)},shininess:{value:30}}]),vertexShader:He.meshphong_vert,fragmentShader:He.meshphong_frag},standard:{uniforms:Ft([re.common,re.envmap,re.aomap,re.lightmap,re.emissivemap,re.bumpmap,re.normalmap,re.displacementmap,re.roughnessmap,re.metalnessmap,re.fog,re.lights,{emissive:{value:new ke(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:He.meshphysical_vert,fragmentShader:He.meshphysical_frag},toon:{uniforms:Ft([re.common,re.aomap,re.lightmap,re.emissivemap,re.bumpmap,re.normalmap,re.displacementmap,re.gradientmap,re.fog,re.lights,{emissive:{value:new ke(0)}}]),vertexShader:He.meshtoon_vert,fragmentShader:He.meshtoon_frag},matcap:{uniforms:Ft([re.common,re.bumpmap,re.normalmap,re.displacementmap,re.fog,{matcap:{value:null}}]),vertexShader:He.meshmatcap_vert,fragmentShader:He.meshmatcap_frag},points:{uniforms:Ft([re.points,re.fog]),vertexShader:He.points_vert,fragmentShader:He.points_frag},dashed:{uniforms:Ft([re.common,re.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:He.linedashed_vert,fragmentShader:He.linedashed_frag},depth:{uniforms:Ft([re.common,re.displacementmap]),vertexShader:He.depth_vert,fragmentShader:He.depth_frag},normal:{uniforms:Ft([re.common,re.bumpmap,re.normalmap,re.displacementmap,{opacity:{value:1}}]),vertexShader:He.meshnormal_vert,fragmentShader:He.meshnormal_frag},sprite:{uniforms:Ft([re.sprite,re.fog]),vertexShader:He.sprite_vert,fragmentShader:He.sprite_frag},background:{uniforms:{uvTransform:{value:new Fe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:He.background_vert,fragmentShader:He.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Fe}},vertexShader:He.backgroundCube_vert,fragmentShader:He.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:He.cube_vert,fragmentShader:He.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:He.equirect_vert,fragmentShader:He.equirect_frag},distanceRGBA:{uniforms:Ft([re.common,re.displacementmap,{referencePosition:{value:new C},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:He.distanceRGBA_vert,fragmentShader:He.distanceRGBA_frag},shadow:{uniforms:Ft([re.lights,re.fog,{color:{value:new ke(0)},opacity:{value:1}}]),vertexShader:He.shadow_vert,fragmentShader:He.shadow_frag}};Un.physical={uniforms:Ft([Un.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Fe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Fe},clearcoatNormalScale:{value:new ye(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Fe},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Fe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Fe},sheen:{value:0},sheenColor:{value:new ke(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Fe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Fe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Fe},transmissionSamplerSize:{value:new ye},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Fe},attenuationDistance:{value:0},attenuationColor:{value:new ke(0)},specularColor:{value:new ke(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Fe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Fe},anisotropyVector:{value:new ye},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Fe}}]),vertexShader:He.meshphysical_vert,fragmentShader:He.meshphysical_frag};var $a={r:0,b:0,g:0},Bi=new Sn,Z0=new lt;function q0(i,e,t,n,s,r,o){let a=new ke(0),l=r===!0?0:1,c,h,u=null,p=0,f=null;function g(T){let M=T.isScene===!0?T.background:null;return M&&M.isTexture&&(M=(T.backgroundBlurriness>0?t:e).get(M)),M}function v(T){let M=!1,R=g(T);R===null?d(a,l):R&&R.isColor&&(d(R,1),M=!0);let A=i.xr.getEnvironmentBlendMode();A==="additive"?n.buffers.color.setClear(0,0,0,1,o):A==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||M)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(T,M){let R=g(M);R&&(R.isCubeTexture||R.mapping===Pr)?(h===void 0&&(h=new Zt(new Cn(1,1,1),new en({name:"BackgroundCubeMaterial",uniforms:zi(Un.backgroundCube.uniforms),vertexShader:Un.backgroundCube.vertexShader,fragmentShader:Un.backgroundCube.fragmentShader,side:Wt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(A,I,D){this.matrixWorld.copyPosition(D.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),Bi.copy(M.backgroundRotation),Bi.x*=-1,Bi.y*=-1,Bi.z*=-1,R.isCubeTexture&&R.isRenderTargetTexture===!1&&(Bi.y*=-1,Bi.z*=-1),h.material.uniforms.envMap.value=R,h.material.uniforms.flipEnvMap.value=R.isCubeTexture&&R.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Z0.makeRotationFromEuler(Bi)),h.material.toneMapped=Ye.getTransfer(R.colorSpace)!==je,(u!==R||p!==R.version||f!==i.toneMapping)&&(h.material.needsUpdate=!0,u=R,p=R.version,f=i.toneMapping),h.layers.enableAll(),T.unshift(h,h.geometry,h.material,0,0,null)):R&&R.isTexture&&(c===void 0&&(c=new Zt(new Di(2,2),new en({name:"BackgroundMaterial",uniforms:zi(Un.background.uniforms),vertexShader:Un.background.vertexShader,fragmentShader:Un.background.fragmentShader,side:Wn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=R,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.toneMapped=Ye.getTransfer(R.colorSpace)!==je,R.matrixAutoUpdate===!0&&R.updateMatrix(),c.material.uniforms.uvTransform.value.copy(R.matrix),(u!==R||p!==R.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,u=R,p=R.version,f=i.toneMapping),c.layers.enableAll(),T.unshift(c,c.geometry,c.material,0,0,null))}function d(T,M){T.getRGB($a,_c(i)),n.buffers.color.setClear($a.r,$a.g,$a.b,M,o)}function E(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(T,M=1){a.set(T),l=M,d(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(T){l=T,d(a,l)},render:v,addToRenderList:m,dispose:E}}function J0(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=p(null),r=s,o=!1;function a(S,U,F,k,V){let Y=!1,W=u(k,F,U);r!==W&&(r=W,c(r.object)),Y=f(S,k,F,V),Y&&g(S,k,F,V),V!==null&&e.update(V,i.ELEMENT_ARRAY_BUFFER),(Y||o)&&(o=!1,M(S,U,F,k),V!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(V).buffer))}function l(){return i.createVertexArray()}function c(S){return i.bindVertexArray(S)}function h(S){return i.deleteVertexArray(S)}function u(S,U,F){let k=F.wireframe===!0,V=n[S.id];V===void 0&&(V={},n[S.id]=V);let Y=V[U.id];Y===void 0&&(Y={},V[U.id]=Y);let W=Y[k];return W===void 0&&(W=p(l()),Y[k]=W),W}function p(S){let U=[],F=[],k=[];for(let V=0;V<t;V++)U[V]=0,F[V]=0,k[V]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:U,enabledAttributes:F,attributeDivisors:k,object:S,attributes:{},index:null}}function f(S,U,F,k){let V=r.attributes,Y=U.attributes,W=0,ne=F.getAttributes();for(let H in ne)if(ne[H].location>=0){let he=V[H],we=Y[H];if(we===void 0&&(H==="instanceMatrix"&&S.instanceMatrix&&(we=S.instanceMatrix),H==="instanceColor"&&S.instanceColor&&(we=S.instanceColor)),he===void 0||he.attribute!==we||we&&he.data!==we.data)return!0;W++}return r.attributesNum!==W||r.index!==k}function g(S,U,F,k){let V={},Y=U.attributes,W=0,ne=F.getAttributes();for(let H in ne)if(ne[H].location>=0){let he=Y[H];he===void 0&&(H==="instanceMatrix"&&S.instanceMatrix&&(he=S.instanceMatrix),H==="instanceColor"&&S.instanceColor&&(he=S.instanceColor));let we={};we.attribute=he,he&&he.data&&(we.data=he.data),V[H]=we,W++}r.attributes=V,r.attributesNum=W,r.index=k}function v(){let S=r.newAttributes;for(let U=0,F=S.length;U<F;U++)S[U]=0}function m(S){d(S,0)}function d(S,U){let F=r.newAttributes,k=r.enabledAttributes,V=r.attributeDivisors;F[S]=1,k[S]===0&&(i.enableVertexAttribArray(S),k[S]=1),V[S]!==U&&(i.vertexAttribDivisor(S,U),V[S]=U)}function E(){let S=r.newAttributes,U=r.enabledAttributes;for(let F=0,k=U.length;F<k;F++)U[F]!==S[F]&&(i.disableVertexAttribArray(F),U[F]=0)}function T(S,U,F,k,V,Y,W){W===!0?i.vertexAttribIPointer(S,U,F,V,Y):i.vertexAttribPointer(S,U,F,k,V,Y)}function M(S,U,F,k){v();let V=k.attributes,Y=F.getAttributes(),W=U.defaultAttributeValues;for(let ne in Y){let H=Y[ne];if(H.location>=0){let oe=V[ne];if(oe===void 0&&(ne==="instanceMatrix"&&S.instanceMatrix&&(oe=S.instanceMatrix),ne==="instanceColor"&&S.instanceColor&&(oe=S.instanceColor)),oe!==void 0){let he=oe.normalized,we=oe.itemSize,Ge=e.get(oe);if(Ge===void 0)continue;let st=Ge.buffer,ct=Ge.type,qe=Ge.bytesPerElement,Z=ct===i.INT||ct===i.UNSIGNED_INT||oe.gpuType===ya;if(oe.isInterleavedBufferAttribute){let K=oe.data,pe=K.stride,De=oe.offset;if(K.isInstancedInterleavedBuffer){for(let Ee=0;Ee<H.locationSize;Ee++)d(H.location+Ee,K.meshPerAttribute);S.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=K.meshPerAttribute*K.count)}else for(let Ee=0;Ee<H.locationSize;Ee++)m(H.location+Ee);i.bindBuffer(i.ARRAY_BUFFER,st);for(let Ee=0;Ee<H.locationSize;Ee++)T(H.location+Ee,we/H.locationSize,ct,he,pe*qe,(De+we/H.locationSize*Ee)*qe,Z)}else{if(oe.isInstancedBufferAttribute){for(let K=0;K<H.locationSize;K++)d(H.location+K,oe.meshPerAttribute);S.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=oe.meshPerAttribute*oe.count)}else for(let K=0;K<H.locationSize;K++)m(H.location+K);i.bindBuffer(i.ARRAY_BUFFER,st);for(let K=0;K<H.locationSize;K++)T(H.location+K,we/H.locationSize,ct,he,we*qe,we/H.locationSize*K*qe,Z)}}else if(W!==void 0){let he=W[ne];if(he!==void 0)switch(he.length){case 2:i.vertexAttrib2fv(H.location,he);break;case 3:i.vertexAttrib3fv(H.location,he);break;case 4:i.vertexAttrib4fv(H.location,he);break;default:i.vertexAttrib1fv(H.location,he)}}}}E()}function R(){D();for(let S in n){let U=n[S];for(let F in U){let k=U[F];for(let V in k)h(k[V].object),delete k[V];delete U[F]}delete n[S]}}function A(S){if(n[S.id]===void 0)return;let U=n[S.id];for(let F in U){let k=U[F];for(let V in k)h(k[V].object),delete k[V];delete U[F]}delete n[S.id]}function I(S){for(let U in n){let F=n[U];if(F[S.id]===void 0)continue;let k=F[S.id];for(let V in k)h(k[V].object),delete k[V];delete F[S.id]}}function D(){b(),o=!0,r!==s&&(r=s,c(r.object))}function b(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:D,resetDefaultState:b,dispose:R,releaseStatesOfGeometry:A,releaseStatesOfProgram:I,initAttributes:v,enableAttribute:m,disableUnusedAttributes:E}}function K0(i,e,t){let n;function s(c){n=c}function r(c,h){i.drawArrays(n,c,h),t.update(h,n,1)}function o(c,h,u){u!==0&&(i.drawArraysInstanced(n,c,h,u),t.update(h,n,u))}function a(c,h,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let f=0;for(let g=0;g<u;g++)f+=h[g];t.update(f,n,1)}function l(c,h,u,p){if(u===0)return;let f=e.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<c.length;g++)o(c[g],h[g],p[g]);else{f.multiDrawArraysInstancedWEBGL(n,c,0,h,0,p,0,u);let g=0;for(let v=0;v<u;v++)g+=h[v]*p[v];t.update(g,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function j0(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let I=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(I.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(I){return!(I!==un&&n.convert(I)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(I){let D=I===As&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(I!==bn&&n.convert(I)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&I!==Pn&&!D)}function l(I){if(I==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";I="mediump"}return I==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=t.logarithmicDepthBuffer===!0,p=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),d=i.getParameter(i.MAX_VERTEX_ATTRIBS),E=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),T=i.getParameter(i.MAX_VARYING_VECTORS),M=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),R=g>0,A=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:p,maxTextures:f,maxVertexTextures:g,maxTextureSize:v,maxCubemapSize:m,maxAttributes:d,maxVertexUniforms:E,maxVaryings:T,maxFragmentUniforms:M,vertexTextures:R,maxSamples:A}}function Q0(i){let e=this,t=null,n=0,s=!1,r=!1,o=new wn,a=new Fe,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,p){let f=u.length!==0||p||n!==0||s;return s=p,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,p){t=h(u,p,0)},this.setState=function(u,p,f){let g=u.clippingPlanes,v=u.clipIntersection,m=u.clipShadows,d=i.get(u);if(!s||g===null||g.length===0||r&&!m)r?h(null):c();else{let E=r?0:n,T=E*4,M=d.clippingState||null;l.value=M,M=h(g,p,T,f);for(let R=0;R!==T;++R)M[R]=t[R];d.clippingState=M,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=E}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,p,f,g){let v=u!==null?u.length:0,m=null;if(v!==0){if(m=l.value,g!==!0||m===null){let d=f+v*4,E=p.matrixWorldInverse;a.getNormalMatrix(E),(m===null||m.length<d)&&(m=new Float32Array(d));for(let T=0,M=f;T!==v;++T,M+=4)o.copy(u[T]).applyMatrix4(E,a),o.normal.toArray(m,M),m[M+3]=o.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,m}}function $0(i){let e=new WeakMap;function t(o,a){return a===Es?o.mapping=Oi:a===xa&&(o.mapping=Fi),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===Es||a===xa)if(e.has(o)){let l=e.get(o).texture;return t(l,o.mapping)}else{let l=o.image;if(l&&l.height>0){let c=new ko(l.height);return c.fromEquirectangularTexture(i,o),e.set(o,c),o.addEventListener("dispose",s),t(c.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let l=e.get(a);l!==void 0&&(e.delete(a),l.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}var Ps=4,Vu=[.125,.215,.35,.446,.526,.582],Gi=20,Rc=new Rr,Wu=new ke,Cc=null,Ic=0,Pc=0,Uc=!1,Hi=(1+Math.sqrt(5))/2,Is=1/Hi,Xu=[new C(-Hi,Is,0),new C(Hi,Is,0),new C(-Is,0,Hi),new C(Is,0,Hi),new C(0,Hi,-Is),new C(0,Hi,Is),new C(-1,1,-1),new C(1,1,-1),new C(-1,1,1),new C(1,1,1)],eg=new C,nl=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100,r={}){let{size:o=256,position:a=eg}=r;Cc=this._renderer.getRenderTarget(),Ic=this._renderer.getActiveCubeFace(),Pc=this._renderer.getActiveMipmapLevel(),Uc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,n,s,l,a),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=qu(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Zu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(Cc,Ic,Pc),this._renderer.xr.enabled=Uc,e.scissorTest=!1,el(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Oi||e.mapping===Fi?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Cc=this._renderer.getRenderTarget(),Ic=this._renderer.getActiveCubeFace(),Pc=this._renderer.getActiveMipmapLevel(),Uc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:Mn,minFilter:Mn,generateMipmaps:!1,type:As,format:un,colorSpace:Ui,depthBuffer:!1},s=Yu(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Yu(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=tg(r)),this._blurMaterial=ng(r,e,t)}return s}_compileMaterial(e){let t=new Zt(this._lodPlanes[0],e);this._renderer.compile(t,Rc)}_sceneToCubeUV(e,t,n,s,r){let l=new Rt(90,1,t,n),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,p=u.autoClear,f=u.toneMapping;u.getClearColor(Wu),u.toneMapping=Kn,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(s),u.clearDepth(),u.setRenderTarget(null));let v=new qn({name:"PMREM.Background",side:Wt,depthWrite:!1,depthTest:!1}),m=new Zt(new Cn,v),d=!1,E=e.background;E?E.isColor&&(v.color.copy(E),e.background=null,d=!0):(v.color.copy(Wu),d=!0);for(let T=0;T<6;T++){let M=T%3;M===0?(l.up.set(0,c[T],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[T],r.y,r.z)):M===1?(l.up.set(0,0,c[T]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[T],r.z)):(l.up.set(0,c[T],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[T]));let R=this._cubeSize;el(s,M*R,T>2?R:0,R,R),u.setRenderTarget(s),d&&u.render(m,l),u.render(e,l)}m.geometry.dispose(),m.material.dispose(),u.toneMapping=f,u.autoClear=p,e.background=E}_textureToCubeUV(e,t){let n=this._renderer,s=e.mapping===Oi||e.mapping===Fi;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=qu()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Zu());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new Zt(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=e;let l=this._cubeSize;el(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(o,Rc)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=Xu[(s-r-1)%Xu.length];this._blur(e,r-1,r,o,a)}t.autoClear=n}_blur(e,t,n,s,r){let o=this._pingPongRenderTarget;this._halfBlur(e,o,t,n,s,"latitudinal",r),this._halfBlur(o,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,o,a){let l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new Zt(this._lodPlanes[s],c),p=c.uniforms,f=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*Gi-1),v=r/g,m=isFinite(r)?1+Math.floor(h*v):Gi;m>Gi&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Gi}`);let d=[],E=0;for(let I=0;I<Gi;++I){let D=I/v,b=Math.exp(-D*D/2);d.push(b),I===0?E+=b:I<m&&(E+=2*b)}for(let I=0;I<d.length;I++)d[I]=d[I]/E;p.envMap.value=e.texture,p.samples.value=m,p.weights.value=d,p.latitudinal.value=o==="latitudinal",a&&(p.poleAxis.value=a);let{_lodMax:T}=this;p.dTheta.value=g,p.mipInt.value=T-n;let M=this._sizeLods[s],R=3*M*(s>T-Ps?s-T+Ps:0),A=4*(this._cubeSize-M);el(t,R,A,3*M,2*M),l.setRenderTarget(t),l.render(u,Rc)}};function tg(i){let e=[],t=[],n=[],s=i,r=i-Ps+1+Vu.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);t.push(a);let l=1/a;o>i-Ps?l=Vu[o-i+Ps-1]:o===0&&(l=0),n.push(l);let c=1/(a-2),h=-c,u=1+c,p=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,g=6,v=3,m=2,d=1,E=new Float32Array(v*g*f),T=new Float32Array(m*g*f),M=new Float32Array(d*g*f);for(let A=0;A<f;A++){let I=A%3*2/3-1,D=A>2?0:-1,b=[I,D,0,I+2/3,D,0,I+2/3,D+1,0,I,D,0,I+2/3,D+1,0,I,D+1,0];E.set(b,v*g*A),T.set(p,m*g*A);let S=[A,A,A,A,A,A];M.set(S,d*g*A)}let R=new bt;R.setAttribute("position",new Ot(E,v)),R.setAttribute("uv",new Ot(T,m)),R.setAttribute("faceIndex",new Ot(M,d)),e.push(R),s>Ps&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function Yu(i,e,t){let n=new Rn(i,e,t);return n.texture.mapping=Pr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function el(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function ng(i,e,t){let n=new Float32Array(Gi),s=new C(0,1,0);return new en({name:"SphericalGaussianBlur",defines:{n:Gi,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Gc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Jn,depthTest:!1,depthWrite:!1})}function Zu(){return new en({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Gc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Jn,depthTest:!1,depthWrite:!1})}function qu(){return new en({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Gc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Jn,depthTest:!1,depthWrite:!1})}function Gc(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function ig(i){let e=new WeakMap,t=null;function n(a){if(a&&a.isTexture){let l=a.mapping,c=l===Es||l===xa,h=l===Oi||l===Fi;if(c||h){let u=e.get(a),p=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==p)return t===null&&(t=new nl(i)),u=c?t.fromEquirectangular(a,u):t.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),u.texture;if(u!==void 0)return u.texture;{let f=a.image;return c&&f&&f.height>0||h&&f&&s(f)?(t===null&&(t=new nl(i)),u=c?t.fromEquirectangular(a):t.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),a.addEventListener("dispose",r),u.texture):null}}}return a}function s(a){let l=0,c=6;for(let h=0;h<c;h++)a[h]!==void 0&&l++;return l===c}function r(a){let l=a.target;l.removeEventListener("dispose",r);let c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:o}}function sg(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&ds("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function rg(i,e,t,n){let s={},r=new WeakMap;function o(u){let p=u.target;p.index!==null&&e.remove(p.index);for(let g in p.attributes)e.remove(p.attributes[g]);p.removeEventListener("dispose",o),delete s[p.id];let f=r.get(p);f&&(e.remove(f),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,t.memory.geometries--}function a(u,p){return s[p.id]===!0||(p.addEventListener("dispose",o),s[p.id]=!0,t.memory.geometries++),p}function l(u){let p=u.attributes;for(let f in p)e.update(p[f],i.ARRAY_BUFFER)}function c(u){let p=[],f=u.index,g=u.attributes.position,v=0;if(f!==null){let E=f.array;v=f.version;for(let T=0,M=E.length;T<M;T+=3){let R=E[T+0],A=E[T+1],I=E[T+2];p.push(R,A,A,I,I,R)}}else if(g!==void 0){let E=g.array;v=g.version;for(let T=0,M=E.length/3-1;T<M;T+=3){let R=T+0,A=T+1,I=T+2;p.push(R,A,A,I,I,R)}}else return;let m=new(bc(p)?hr:cr)(p,1);m.version=v;let d=r.get(u);d&&e.remove(d),r.set(u,m)}function h(u){let p=r.get(u);if(p){let f=u.index;f!==null&&p.version<f.version&&c(u)}else c(u);return r.get(u)}return{get:a,update:l,getWireframeAttribute:h}}function og(i,e,t){let n;function s(p){n=p}let r,o;function a(p){r=p.type,o=p.bytesPerElement}function l(p,f){i.drawElements(n,f,r,p*o),t.update(f,n,1)}function c(p,f,g){g!==0&&(i.drawElementsInstanced(n,f,r,p*o,g),t.update(f,n,g))}function h(p,f,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,p,0,g);let m=0;for(let d=0;d<g;d++)m+=f[d];t.update(m,n,1)}function u(p,f,g,v){if(g===0)return;let m=e.get("WEBGL_multi_draw");if(m===null)for(let d=0;d<p.length;d++)c(p[d]/o,f[d],v[d]);else{m.multiDrawElementsInstancedWEBGL(n,f,0,r,p,0,v,0,g);let d=0;for(let E=0;E<g;E++)d+=f[E]*v[E];t.update(d,n,1)}}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function ag(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=a*(r/3);break;case i.LINES:t.lines+=a*(r/2);break;case i.LINE_STRIP:t.lines+=a*(r-1);break;case i.LINE_LOOP:t.lines+=a*r;break;case i.POINTS:t.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function lg(i,e,t){let n=new WeakMap,s=new Ke;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,p=n.get(a);if(p===void 0||p.count!==u){let b=function(){I.dispose(),n.delete(a),a.removeEventListener("dispose",b)};p!==void 0&&p.texture.dispose();let f=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,v=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],d=a.morphAttributes.normal||[],E=a.morphAttributes.color||[],T=0;f===!0&&(T=1),g===!0&&(T=2),v===!0&&(T=3);let M=a.attributes.position.count*T,R=1;M>e.maxTextureSize&&(R=Math.ceil(M/e.maxTextureSize),M=e.maxTextureSize);let A=new Float32Array(M*R*4*u),I=new ar(A,M,R,u);I.type=Pn,I.needsUpdate=!0;let D=T*4;for(let S=0;S<u;S++){let U=m[S],F=d[S],k=E[S],V=M*R*4*S;for(let Y=0;Y<U.count;Y++){let W=Y*D;f===!0&&(s.fromBufferAttribute(U,Y),A[V+W+0]=s.x,A[V+W+1]=s.y,A[V+W+2]=s.z,A[V+W+3]=0),g===!0&&(s.fromBufferAttribute(F,Y),A[V+W+4]=s.x,A[V+W+5]=s.y,A[V+W+6]=s.z,A[V+W+7]=0),v===!0&&(s.fromBufferAttribute(k,Y),A[V+W+8]=s.x,A[V+W+9]=s.y,A[V+W+10]=s.z,A[V+W+11]=k.itemSize===4?s.w:1)}}p={count:u,texture:I,size:new ye(M,R)},n.set(a,p),a.addEventListener("dispose",b)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let f=0;for(let v=0;v<c.length;v++)f+=c[v];let g=a.morphTargetsRelative?1:1-f;l.getUniforms().setValue(i,"morphTargetBaseInfluence",g),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",p.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",p.size)}return{update:r}}function cg(i,e,t,n){let s=new WeakMap;function r(l){let c=n.render.frame,h=l.geometry,u=e.get(l,h);if(s.get(u)!==c&&(e.update(u),s.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),s.get(l)!==c&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let p=l.skeleton;s.get(p)!==c&&(p.update(),s.set(p,c))}return u}function o(){s=new WeakMap}function a(l){let c=l.target;c.removeEventListener("dispose",a),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:o}}var pf=new Yt,Ju=new vr(1,1),mf=new ar,gf=new zo,xf=new fr,Ku=[],ju=[],Qu=new Float32Array(16),$u=new Float32Array(9),ef=new Float32Array(4);function Ls(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=Ku[s];if(r===void 0&&(r=new Float32Array(s),Ku[s]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,i[o].toArray(r,a)}return r}function _t(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Tt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function sl(i,e){let t=ju[e];t===void 0&&(t=new Int32Array(e),ju[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function hg(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function ug(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(_t(t,e))return;i.uniform2fv(this.addr,e),Tt(t,e)}}function fg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(_t(t,e))return;i.uniform3fv(this.addr,e),Tt(t,e)}}function dg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(_t(t,e))return;i.uniform4fv(this.addr,e),Tt(t,e)}}function pg(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(_t(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Tt(t,e)}else{if(_t(t,n))return;ef.set(n),i.uniformMatrix2fv(this.addr,!1,ef),Tt(t,n)}}function mg(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(_t(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Tt(t,e)}else{if(_t(t,n))return;$u.set(n),i.uniformMatrix3fv(this.addr,!1,$u),Tt(t,n)}}function gg(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(_t(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Tt(t,e)}else{if(_t(t,n))return;Qu.set(n),i.uniformMatrix4fv(this.addr,!1,Qu),Tt(t,n)}}function xg(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function vg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(_t(t,e))return;i.uniform2iv(this.addr,e),Tt(t,e)}}function yg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(_t(t,e))return;i.uniform3iv(this.addr,e),Tt(t,e)}}function Mg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(_t(t,e))return;i.uniform4iv(this.addr,e),Tt(t,e)}}function Sg(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function bg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(_t(t,e))return;i.uniform2uiv(this.addr,e),Tt(t,e)}}function _g(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(_t(t,e))return;i.uniform3uiv(this.addr,e),Tt(t,e)}}function Tg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(_t(t,e))return;i.uniform4uiv(this.addr,e),Tt(t,e)}}function Eg(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Ju.compareFunction=Mc,r=Ju):r=pf,t.setTexture2D(e||r,s)}function wg(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||gf,s)}function Ag(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||xf,s)}function Rg(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||mf,s)}function Cg(i){switch(i){case 5126:return hg;case 35664:return ug;case 35665:return fg;case 35666:return dg;case 35674:return pg;case 35675:return mg;case 35676:return gg;case 5124:case 35670:return xg;case 35667:case 35671:return vg;case 35668:case 35672:return yg;case 35669:case 35673:return Mg;case 5125:return Sg;case 36294:return bg;case 36295:return _g;case 36296:return Tg;case 35678:case 36198:case 36298:case 36306:case 35682:return Eg;case 35679:case 36299:case 36307:return wg;case 35680:case 36300:case 36308:case 36293:return Ag;case 36289:case 36303:case 36311:case 36292:return Rg}}function Ig(i,e){i.uniform1fv(this.addr,e)}function Pg(i,e){let t=Ls(e,this.size,2);i.uniform2fv(this.addr,t)}function Ug(i,e){let t=Ls(e,this.size,3);i.uniform3fv(this.addr,t)}function Lg(i,e){let t=Ls(e,this.size,4);i.uniform4fv(this.addr,t)}function Dg(i,e){let t=Ls(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function Ng(i,e){let t=Ls(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function Og(i,e){let t=Ls(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function Fg(i,e){i.uniform1iv(this.addr,e)}function zg(i,e){i.uniform2iv(this.addr,e)}function Bg(i,e){i.uniform3iv(this.addr,e)}function kg(i,e){i.uniform4iv(this.addr,e)}function Hg(i,e){i.uniform1uiv(this.addr,e)}function Gg(i,e){i.uniform2uiv(this.addr,e)}function Vg(i,e){i.uniform3uiv(this.addr,e)}function Wg(i,e){i.uniform4uiv(this.addr,e)}function Xg(i,e,t){let n=this.cache,s=e.length,r=sl(t,s);_t(n,r)||(i.uniform1iv(this.addr,r),Tt(n,r));for(let o=0;o!==s;++o)t.setTexture2D(e[o]||pf,r[o])}function Yg(i,e,t){let n=this.cache,s=e.length,r=sl(t,s);_t(n,r)||(i.uniform1iv(this.addr,r),Tt(n,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||gf,r[o])}function Zg(i,e,t){let n=this.cache,s=e.length,r=sl(t,s);_t(n,r)||(i.uniform1iv(this.addr,r),Tt(n,r));for(let o=0;o!==s;++o)t.setTextureCube(e[o]||xf,r[o])}function qg(i,e,t){let n=this.cache,s=e.length,r=sl(t,s);_t(n,r)||(i.uniform1iv(this.addr,r),Tt(n,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||mf,r[o])}function Jg(i){switch(i){case 5126:return Ig;case 35664:return Pg;case 35665:return Ug;case 35666:return Lg;case 35674:return Dg;case 35675:return Ng;case 35676:return Og;case 5124:case 35670:return Fg;case 35667:case 35671:return zg;case 35668:case 35672:return Bg;case 35669:case 35673:return kg;case 5125:return Hg;case 36294:return Gg;case 36295:return Vg;case 36296:return Wg;case 35678:case 36198:case 36298:case 36306:case 35682:return Xg;case 35679:case 36299:case 36307:return Yg;case 35680:case 36300:case 36308:case 36293:return Zg;case 36289:case 36303:case 36311:case 36292:return qg}}var Dc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Cg(t.type)}},Nc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Jg(t.type)}},Oc=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],n)}}},Lc=/(\w+)(\])?(\[|\.)?/g;function tf(i,e){i.seq.push(e),i.map[e.id]=e}function Kg(i,e,t){let n=i.name,s=n.length;for(Lc.lastIndex=0;;){let r=Lc.exec(n),o=Lc.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){tf(t,c===void 0?new Dc(a,i,e):new Nc(a,i,e));break}else{let u=t.map[a];u===void 0&&(u=new Oc(a),tf(t,u)),t=u}}}var Us=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=e.getActiveUniform(t,s),o=e.getUniformLocation(t,r.name);Kg(r,o,this)}}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&n.push(o)}return n}};function nf(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var jg=37297,Qg=0;function $g(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}var sf=new Fe;function ex(i){Ye._getMatrix(sf,Ye.workingColorSpace,i);let e=`mat3( ${sf.elements.map(t=>t.toFixed(4))} )`;switch(Ye.getTransfer(i)){case sr:return[e,"LinearTransferOETF"];case je:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function rf(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+$g(i.getShaderSource(e),a)}else return r}function tx(i,e){let t=ex(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function nx(i,e){let t;switch(e){case yu:t="Linear";break;case Mu:t="Reinhard";break;case Su:t="Cineon";break;case bu:t="ACESFilmic";break;case Tu:t="AgX";break;case Eu:t="Neutral";break;case _u:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var tl=new C;function ix(){Ye.getLuminanceCoefficients(tl);let i=tl.x.toFixed(4),e=tl.y.toFixed(4),t=tl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function sx(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Fr).join(`
`)}function rx(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function ox(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:i.getAttribLocation(e,o),locationSize:a}}return t}function Fr(i){return i!==""}function of(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function af(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var ax=/^[ \t]*#include +<([\w\d./]+)>/gm;function Fc(i){return i.replace(ax,cx)}var lx=new Map;function cx(i,e){let t=He[e];if(t===void 0){let n=lx.get(e);if(n!==void 0)t=He[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return Fc(t)}var hx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function lf(i){return i.replace(hx,ux)}function ux(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function cf(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function fx(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===ac?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===aa?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===In&&(e="SHADOWMAP_TYPE_VSM"),e}function dx(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Oi:case Fi:e="ENVMAP_TYPE_CUBE";break;case Pr:e="ENVMAP_TYPE_CUBE_UV";break}return e}function px(i){let e="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===Fi&&(e="ENVMAP_MODE_REFRACTION"),e}function mx(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case ma:e="ENVMAP_BLENDING_MULTIPLY";break;case ga:e="ENVMAP_BLENDING_MIX";break;case vu:e="ENVMAP_BLENDING_ADD";break}return e}function gx(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function xx(i,e,t,n){let s=i.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,l=fx(t),c=dx(t),h=px(t),u=mx(t),p=gx(t),f=sx(t),g=rx(r),v=s.createProgram(),m,d,E=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Fr).join(`
`),m.length>0&&(m+=`
`),d=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Fr).join(`
`),d.length>0&&(d+=`
`)):(m=[cf(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Fr).join(`
`),d=[cf(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",p?"#define CUBEUV_TEXEL_WIDTH "+p.texelWidth:"",p?"#define CUBEUV_TEXEL_HEIGHT "+p.texelHeight:"",p?"#define CUBEUV_MAX_MIP "+p.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Kn?"#define TONE_MAPPING":"",t.toneMapping!==Kn?He.tonemapping_pars_fragment:"",t.toneMapping!==Kn?nx("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",He.colorspace_pars_fragment,tx("linearToOutputTexel",t.outputColorSpace),ix(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Fr).join(`
`)),o=Fc(o),o=of(o,t),o=af(o,t),a=Fc(a),a=of(a,t),a=af(a,t),o=lf(o),a=lf(a),t.isRawShaderMaterial!==!0&&(E=`#version 300 es
`,m=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,d=["#define varying in",t.glslVersion===Sc?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Sc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+d);let T=E+m+o,M=E+d+a,R=nf(s,s.VERTEX_SHADER,T),A=nf(s,s.FRAGMENT_SHADER,M);s.attachShader(v,R),s.attachShader(v,A),t.index0AttributeName!==void 0?s.bindAttribLocation(v,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(v,0,"position"),s.linkProgram(v);function I(U){if(i.debug.checkShaderErrors){let F=s.getProgramInfoLog(v)||"",k=s.getShaderInfoLog(R)||"",V=s.getShaderInfoLog(A)||"",Y=F.trim(),W=k.trim(),ne=V.trim(),H=!0,oe=!0;if(s.getProgramParameter(v,s.LINK_STATUS)===!1)if(H=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,v,R,A);else{let he=rf(s,R,"vertex"),we=rf(s,A,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(v,s.VALIDATE_STATUS)+`

Material Name: `+U.name+`
Material Type: `+U.type+`

Program Info Log: `+Y+`
`+he+`
`+we)}else Y!==""?console.warn("THREE.WebGLProgram: Program Info Log:",Y):(W===""||ne==="")&&(oe=!1);oe&&(U.diagnostics={runnable:H,programLog:Y,vertexShader:{log:W,prefix:m},fragmentShader:{log:ne,prefix:d}})}s.deleteShader(R),s.deleteShader(A),D=new Us(s,v),b=ox(s,v)}let D;this.getUniforms=function(){return D===void 0&&I(this),D};let b;this.getAttributes=function(){return b===void 0&&I(this),b};let S=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return S===!1&&(S=s.getProgramParameter(v,jg)),S},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(v),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Qg++,this.cacheKey=e,this.usedTimes=1,this.program=v,this.vertexShader=R,this.fragmentShader=A,this}var vx=0,zc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(e);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Bc(e),t.set(e,n)),n}},Bc=class{constructor(e){this.id=vx++,this.code=e,this.usedTimes=0}};function yx(i,e,t,n,s,r,o){let a=new gs,l=new zc,c=new Set,h=[],u=s.logarithmicDepthBuffer,p=s.vertexTextures,f=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(b){return c.add(b),b===0?"uv":`uv${b}`}function m(b,S,U,F,k){let V=F.fog,Y=k.geometry,W=b.isMeshStandardMaterial?F.environment:null,ne=(b.isMeshStandardMaterial?t:e).get(b.envMap||W),H=ne&&ne.mapping===Pr?ne.image.height:null,oe=g[b.type];b.precision!==null&&(f=s.getMaxPrecision(b.precision),f!==b.precision&&console.warn("THREE.WebGLProgram.getParameters:",b.precision,"not supported, using",f,"instead."));let he=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,we=he!==void 0?he.length:0,Ge=0;Y.morphAttributes.position!==void 0&&(Ge=1),Y.morphAttributes.normal!==void 0&&(Ge=2),Y.morphAttributes.color!==void 0&&(Ge=3);let st,ct,qe,Z;if(oe){let Je=Un[oe];st=Je.vertexShader,ct=Je.fragmentShader}else st=b.vertexShader,ct=b.fragmentShader,l.update(b),qe=l.getVertexShaderID(b),Z=l.getFragmentShaderID(b);let K=i.getRenderTarget(),pe=i.state.buffers.depth.getReversed(),De=k.isInstancedMesh===!0,Ee=k.isBatchedMesh===!0,Xe=!!b.map,Lt=!!b.matcap,w=!!ne,ht=!!b.aoMap,Oe=!!b.lightMap,Ue=!!b.bumpMap,xe=!!b.normalMap,ut=!!b.displacementMap,ve=!!b.emissiveMap,Be=!!b.metalnessMap,wt=!!b.roughnessMap,vt=b.anisotropy>0,_=b.clearcoat>0,x=b.dispersion>0,O=b.iridescence>0,X=b.sheen>0,J=b.transmission>0,G=vt&&!!b.anisotropyMap,Te=_&&!!b.clearcoatMap,ie=_&&!!b.clearcoatNormalMap,Se=_&&!!b.clearcoatRoughnessMap,be=O&&!!b.iridescenceMap,$=O&&!!b.iridescenceThicknessMap,ce=X&&!!b.sheenColorMap,Pe=X&&!!b.sheenRoughnessMap,_e=!!b.specularMap,ae=!!b.specularColorMap,ze=!!b.specularIntensityMap,P=J&&!!b.transmissionMap,ee=J&&!!b.thicknessMap,se=!!b.gradientMap,fe=!!b.alphaMap,j=b.alphaTest>0,q=!!b.alphaHash,ge=!!b.extensions,Ne=Kn;b.toneMapped&&(K===null||K.isXRRenderTarget===!0)&&(Ne=i.toneMapping);let rt={shaderID:oe,shaderType:b.type,shaderName:b.name,vertexShader:st,fragmentShader:ct,defines:b.defines,customVertexShaderID:qe,customFragmentShaderID:Z,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:f,batching:Ee,batchingColor:Ee&&k._colorsTexture!==null,instancing:De,instancingColor:De&&k.instanceColor!==null,instancingMorph:De&&k.morphTexture!==null,supportsVertexTextures:p,outputColorSpace:K===null?i.outputColorSpace:K.isXRRenderTarget===!0?K.texture.colorSpace:Ui,alphaToCoverage:!!b.alphaToCoverage,map:Xe,matcap:Lt,envMap:w,envMapMode:w&&ne.mapping,envMapCubeUVHeight:H,aoMap:ht,lightMap:Oe,bumpMap:Ue,normalMap:xe,displacementMap:p&&ut,emissiveMap:ve,normalMapObjectSpace:xe&&b.normalMapType===Cu,normalMapTangentSpace:xe&&b.normalMapType===yc,metalnessMap:Be,roughnessMap:wt,anisotropy:vt,anisotropyMap:G,clearcoat:_,clearcoatMap:Te,clearcoatNormalMap:ie,clearcoatRoughnessMap:Se,dispersion:x,iridescence:O,iridescenceMap:be,iridescenceThicknessMap:$,sheen:X,sheenColorMap:ce,sheenRoughnessMap:Pe,specularMap:_e,specularColorMap:ae,specularIntensityMap:ze,transmission:J,transmissionMap:P,thicknessMap:ee,gradientMap:se,opaque:b.transparent===!1&&b.blending===Ii&&b.alphaToCoverage===!1,alphaMap:fe,alphaTest:j,alphaHash:q,combine:b.combine,mapUv:Xe&&v(b.map.channel),aoMapUv:ht&&v(b.aoMap.channel),lightMapUv:Oe&&v(b.lightMap.channel),bumpMapUv:Ue&&v(b.bumpMap.channel),normalMapUv:xe&&v(b.normalMap.channel),displacementMapUv:ut&&v(b.displacementMap.channel),emissiveMapUv:ve&&v(b.emissiveMap.channel),metalnessMapUv:Be&&v(b.metalnessMap.channel),roughnessMapUv:wt&&v(b.roughnessMap.channel),anisotropyMapUv:G&&v(b.anisotropyMap.channel),clearcoatMapUv:Te&&v(b.clearcoatMap.channel),clearcoatNormalMapUv:ie&&v(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Se&&v(b.clearcoatRoughnessMap.channel),iridescenceMapUv:be&&v(b.iridescenceMap.channel),iridescenceThicknessMapUv:$&&v(b.iridescenceThicknessMap.channel),sheenColorMapUv:ce&&v(b.sheenColorMap.channel),sheenRoughnessMapUv:Pe&&v(b.sheenRoughnessMap.channel),specularMapUv:_e&&v(b.specularMap.channel),specularColorMapUv:ae&&v(b.specularColorMap.channel),specularIntensityMapUv:ze&&v(b.specularIntensityMap.channel),transmissionMapUv:P&&v(b.transmissionMap.channel),thicknessMapUv:ee&&v(b.thicknessMap.channel),alphaMapUv:fe&&v(b.alphaMap.channel),vertexTangents:!!Y.attributes.tangent&&(xe||vt),vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!Y.attributes.color&&Y.attributes.color.itemSize===4,pointsUvs:k.isPoints===!0&&!!Y.attributes.uv&&(Xe||fe),fog:!!V,useFog:b.fog===!0,fogExp2:!!V&&V.isFogExp2,flatShading:b.flatShading===!0&&b.wireframe===!1,sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:pe,skinning:k.isSkinnedMesh===!0,morphTargets:Y.morphAttributes.position!==void 0,morphNormals:Y.morphAttributes.normal!==void 0,morphColors:Y.morphAttributes.color!==void 0,morphTargetsCount:we,morphTextureStride:Ge,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:b.dithering,shadowMapEnabled:i.shadowMap.enabled&&U.length>0,shadowMapType:i.shadowMap.type,toneMapping:Ne,decodeVideoTexture:Xe&&b.map.isVideoTexture===!0&&Ye.getTransfer(b.map.colorSpace)===je,decodeVideoTextureEmissive:ve&&b.emissiveMap.isVideoTexture===!0&&Ye.getTransfer(b.emissiveMap.colorSpace)===je,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===qt,flipSided:b.side===Wt,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:ge&&b.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ge&&b.extensions.multiDraw===!0||Ee)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return rt.vertexUv1s=c.has(1),rt.vertexUv2s=c.has(2),rt.vertexUv3s=c.has(3),c.clear(),rt}function d(b){let S=[];if(b.shaderID?S.push(b.shaderID):(S.push(b.customVertexShaderID),S.push(b.customFragmentShaderID)),b.defines!==void 0)for(let U in b.defines)S.push(U),S.push(b.defines[U]);return b.isRawShaderMaterial===!1&&(E(S,b),T(S,b),S.push(i.outputColorSpace)),S.push(b.customProgramCacheKey),S.join()}function E(b,S){b.push(S.precision),b.push(S.outputColorSpace),b.push(S.envMapMode),b.push(S.envMapCubeUVHeight),b.push(S.mapUv),b.push(S.alphaMapUv),b.push(S.lightMapUv),b.push(S.aoMapUv),b.push(S.bumpMapUv),b.push(S.normalMapUv),b.push(S.displacementMapUv),b.push(S.emissiveMapUv),b.push(S.metalnessMapUv),b.push(S.roughnessMapUv),b.push(S.anisotropyMapUv),b.push(S.clearcoatMapUv),b.push(S.clearcoatNormalMapUv),b.push(S.clearcoatRoughnessMapUv),b.push(S.iridescenceMapUv),b.push(S.iridescenceThicknessMapUv),b.push(S.sheenColorMapUv),b.push(S.sheenRoughnessMapUv),b.push(S.specularMapUv),b.push(S.specularColorMapUv),b.push(S.specularIntensityMapUv),b.push(S.transmissionMapUv),b.push(S.thicknessMapUv),b.push(S.combine),b.push(S.fogExp2),b.push(S.sizeAttenuation),b.push(S.morphTargetsCount),b.push(S.morphAttributeCount),b.push(S.numDirLights),b.push(S.numPointLights),b.push(S.numSpotLights),b.push(S.numSpotLightMaps),b.push(S.numHemiLights),b.push(S.numRectAreaLights),b.push(S.numDirLightShadows),b.push(S.numPointLightShadows),b.push(S.numSpotLightShadows),b.push(S.numSpotLightShadowsWithMaps),b.push(S.numLightProbes),b.push(S.shadowMapType),b.push(S.toneMapping),b.push(S.numClippingPlanes),b.push(S.numClipIntersection),b.push(S.depthPacking)}function T(b,S){a.disableAll(),S.supportsVertexTextures&&a.enable(0),S.instancing&&a.enable(1),S.instancingColor&&a.enable(2),S.instancingMorph&&a.enable(3),S.matcap&&a.enable(4),S.envMap&&a.enable(5),S.normalMapObjectSpace&&a.enable(6),S.normalMapTangentSpace&&a.enable(7),S.clearcoat&&a.enable(8),S.iridescence&&a.enable(9),S.alphaTest&&a.enable(10),S.vertexColors&&a.enable(11),S.vertexAlphas&&a.enable(12),S.vertexUv1s&&a.enable(13),S.vertexUv2s&&a.enable(14),S.vertexUv3s&&a.enable(15),S.vertexTangents&&a.enable(16),S.anisotropy&&a.enable(17),S.alphaHash&&a.enable(18),S.batching&&a.enable(19),S.dispersion&&a.enable(20),S.batchingColor&&a.enable(21),S.gradientMap&&a.enable(22),b.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.reversedDepthBuffer&&a.enable(4),S.skinning&&a.enable(5),S.morphTargets&&a.enable(6),S.morphNormals&&a.enable(7),S.morphColors&&a.enable(8),S.premultipliedAlpha&&a.enable(9),S.shadowMapEnabled&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),S.decodeVideoTextureEmissive&&a.enable(20),S.alphaToCoverage&&a.enable(21),b.push(a.mask)}function M(b){let S=g[b.type],U;if(S){let F=Un[S];U=ku.clone(F.uniforms)}else U=b.uniforms;return U}function R(b,S){let U;for(let F=0,k=h.length;F<k;F++){let V=h[F];if(V.cacheKey===S){U=V,++U.usedTimes;break}}return U===void 0&&(U=new xx(i,S,b,r),h.push(U)),U}function A(b){if(--b.usedTimes===0){let S=h.indexOf(b);h[S]=h[h.length-1],h.pop(),b.destroy()}}function I(b){l.remove(b)}function D(){l.dispose()}return{getParameters:m,getProgramCacheKey:d,getUniforms:M,acquireProgram:R,releaseProgram:A,releaseShaderCache:I,programs:h,dispose:D}}function Mx(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,l){i.get(o)[a]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function Sx(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function hf(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function uf(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function o(u,p,f,g,v,m){let d=i[e];return d===void 0?(d={id:u.id,object:u,geometry:p,material:f,groupOrder:g,renderOrder:u.renderOrder,z:v,group:m},i[e]=d):(d.id=u.id,d.object=u,d.geometry=p,d.material=f,d.groupOrder=g,d.renderOrder=u.renderOrder,d.z=v,d.group=m),e++,d}function a(u,p,f,g,v,m){let d=o(u,p,f,g,v,m);f.transmission>0?n.push(d):f.transparent===!0?s.push(d):t.push(d)}function l(u,p,f,g,v,m){let d=o(u,p,f,g,v,m);f.transmission>0?n.unshift(d):f.transparent===!0?s.unshift(d):t.unshift(d)}function c(u,p){t.length>1&&t.sort(u||Sx),n.length>1&&n.sort(p||hf),s.length>1&&s.sort(p||hf)}function h(){for(let u=e,p=i.length;u<p;u++){let f=i[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:a,unshift:l,finish:h,sort:c}}function bx(){let i=new WeakMap;function e(n,s){let r=i.get(n),o;return r===void 0?(o=new uf,i.set(n,[o])):s>=r.length?(o=new uf,r.push(o)):o=r[s],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function _x(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new C,color:new ke};break;case"SpotLight":t={position:new C,direction:new C,color:new ke,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new C,color:new ke,distance:0,decay:0};break;case"HemisphereLight":t={direction:new C,skyColor:new ke,groundColor:new ke};break;case"RectAreaLight":t={color:new ke,position:new C,halfWidth:new C,halfHeight:new C};break}return i[e.id]=t,t}}}function Tx(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ye};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ye};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ye,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var Ex=0;function wx(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Ax(i){let e=new _x,t=Tx(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new C);let s=new C,r=new lt,o=new lt;function a(c){let h=0,u=0,p=0;for(let b=0;b<9;b++)n.probe[b].set(0,0,0);let f=0,g=0,v=0,m=0,d=0,E=0,T=0,M=0,R=0,A=0,I=0;c.sort(wx);for(let b=0,S=c.length;b<S;b++){let U=c[b],F=U.color,k=U.intensity,V=U.distance,Y=U.shadow&&U.shadow.map?U.shadow.map.texture:null;if(U.isAmbientLight)h+=F.r*k,u+=F.g*k,p+=F.b*k;else if(U.isLightProbe){for(let W=0;W<9;W++)n.probe[W].addScaledVector(U.sh.coefficients[W],k);I++}else if(U.isDirectionalLight){let W=e.get(U);if(W.color.copy(U.color).multiplyScalar(U.intensity),U.castShadow){let ne=U.shadow,H=t.get(U);H.shadowIntensity=ne.intensity,H.shadowBias=ne.bias,H.shadowNormalBias=ne.normalBias,H.shadowRadius=ne.radius,H.shadowMapSize=ne.mapSize,n.directionalShadow[f]=H,n.directionalShadowMap[f]=Y,n.directionalShadowMatrix[f]=U.shadow.matrix,E++}n.directional[f]=W,f++}else if(U.isSpotLight){let W=e.get(U);W.position.setFromMatrixPosition(U.matrixWorld),W.color.copy(F).multiplyScalar(k),W.distance=V,W.coneCos=Math.cos(U.angle),W.penumbraCos=Math.cos(U.angle*(1-U.penumbra)),W.decay=U.decay,n.spot[v]=W;let ne=U.shadow;if(U.map&&(n.spotLightMap[R]=U.map,R++,ne.updateMatrices(U),U.castShadow&&A++),n.spotLightMatrix[v]=ne.matrix,U.castShadow){let H=t.get(U);H.shadowIntensity=ne.intensity,H.shadowBias=ne.bias,H.shadowNormalBias=ne.normalBias,H.shadowRadius=ne.radius,H.shadowMapSize=ne.mapSize,n.spotShadow[v]=H,n.spotShadowMap[v]=Y,M++}v++}else if(U.isRectAreaLight){let W=e.get(U);W.color.copy(F).multiplyScalar(k),W.halfWidth.set(U.width*.5,0,0),W.halfHeight.set(0,U.height*.5,0),n.rectArea[m]=W,m++}else if(U.isPointLight){let W=e.get(U);if(W.color.copy(U.color).multiplyScalar(U.intensity),W.distance=U.distance,W.decay=U.decay,U.castShadow){let ne=U.shadow,H=t.get(U);H.shadowIntensity=ne.intensity,H.shadowBias=ne.bias,H.shadowNormalBias=ne.normalBias,H.shadowRadius=ne.radius,H.shadowMapSize=ne.mapSize,H.shadowCameraNear=ne.camera.near,H.shadowCameraFar=ne.camera.far,n.pointShadow[g]=H,n.pointShadowMap[g]=Y,n.pointShadowMatrix[g]=U.shadow.matrix,T++}n.point[g]=W,g++}else if(U.isHemisphereLight){let W=e.get(U);W.skyColor.copy(U.color).multiplyScalar(k),W.groundColor.copy(U.groundColor).multiplyScalar(k),n.hemi[d]=W,d++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=re.LTC_FLOAT_1,n.rectAreaLTC2=re.LTC_FLOAT_2):(n.rectAreaLTC1=re.LTC_HALF_1,n.rectAreaLTC2=re.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=p;let D=n.hash;(D.directionalLength!==f||D.pointLength!==g||D.spotLength!==v||D.rectAreaLength!==m||D.hemiLength!==d||D.numDirectionalShadows!==E||D.numPointShadows!==T||D.numSpotShadows!==M||D.numSpotMaps!==R||D.numLightProbes!==I)&&(n.directional.length=f,n.spot.length=v,n.rectArea.length=m,n.point.length=g,n.hemi.length=d,n.directionalShadow.length=E,n.directionalShadowMap.length=E,n.pointShadow.length=T,n.pointShadowMap.length=T,n.spotShadow.length=M,n.spotShadowMap.length=M,n.directionalShadowMatrix.length=E,n.pointShadowMatrix.length=T,n.spotLightMatrix.length=M+R-A,n.spotLightMap.length=R,n.numSpotLightShadowsWithMaps=A,n.numLightProbes=I,D.directionalLength=f,D.pointLength=g,D.spotLength=v,D.rectAreaLength=m,D.hemiLength=d,D.numDirectionalShadows=E,D.numPointShadows=T,D.numSpotShadows=M,D.numSpotMaps=R,D.numLightProbes=I,n.version=Ex++)}function l(c,h){let u=0,p=0,f=0,g=0,v=0,m=h.matrixWorldInverse;for(let d=0,E=c.length;d<E;d++){let T=c[d];if(T.isDirectionalLight){let M=n.directional[u];M.direction.setFromMatrixPosition(T.matrixWorld),s.setFromMatrixPosition(T.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(m),u++}else if(T.isSpotLight){let M=n.spot[f];M.position.setFromMatrixPosition(T.matrixWorld),M.position.applyMatrix4(m),M.direction.setFromMatrixPosition(T.matrixWorld),s.setFromMatrixPosition(T.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(m),f++}else if(T.isRectAreaLight){let M=n.rectArea[g];M.position.setFromMatrixPosition(T.matrixWorld),M.position.applyMatrix4(m),o.identity(),r.copy(T.matrixWorld),r.premultiply(m),o.extractRotation(r),M.halfWidth.set(T.width*.5,0,0),M.halfHeight.set(0,T.height*.5,0),M.halfWidth.applyMatrix4(o),M.halfHeight.applyMatrix4(o),g++}else if(T.isPointLight){let M=n.point[p];M.position.setFromMatrixPosition(T.matrixWorld),M.position.applyMatrix4(m),p++}else if(T.isHemisphereLight){let M=n.hemi[v];M.direction.setFromMatrixPosition(T.matrixWorld),M.direction.transformDirection(m),v++}}}return{setup:a,setupView:l,state:n}}function ff(i){let e=new Ax(i),t=[],n=[];function s(h){c.camera=h,t.length=0,n.length=0}function r(h){t.push(h)}function o(h){n.push(h)}function a(){e.setup(t)}function l(h){e.setupView(t,h)}let c={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:a,setupLightsView:l,pushLight:r,pushShadow:o}}function Rx(i){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new ff(i),e.set(s,[a])):r>=o.length?(a=new ff(i),o.push(a)):a=o[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}var Cx=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Ix=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Px(i,e,t){let n=new Ms,s=new ye,r=new ye,o=new Ke,a=new qo({depthPacking:Ru}),l=new Jo,c={},h=t.maxTextureSize,u={[Wn]:Wt,[Wt]:Wn,[qt]:qt},p=new en({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ye},radius:{value:4}},vertexShader:Cx,fragmentShader:Ix}),f=p.clone();f.defines.HORIZONTAL_PASS=1;let g=new bt;g.setAttribute("position",new Ot(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new Zt(g,p),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ac;let d=this.type;this.render=function(A,I,D){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||A.length===0)return;let b=i.getRenderTarget(),S=i.getActiveCubeFace(),U=i.getActiveMipmapLevel(),F=i.state;F.setBlending(Jn),F.buffers.depth.getReversed()===!0?F.buffers.color.setClear(0,0,0,0):F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);let k=d!==In&&this.type===In,V=d===In&&this.type!==In;for(let Y=0,W=A.length;Y<W;Y++){let ne=A[Y],H=ne.shadow;if(H===void 0){console.warn("THREE.WebGLShadowMap:",ne,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;s.copy(H.mapSize);let oe=H.getFrameExtents();if(s.multiply(oe),r.copy(H.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/oe.x),s.x=r.x*oe.x,H.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/oe.y),s.y=r.y*oe.y,H.mapSize.y=r.y)),H.map===null||k===!0||V===!0){let we=this.type!==In?{minFilter:cn,magFilter:cn}:{};H.map!==null&&H.map.dispose(),H.map=new Rn(s.x,s.y,we),H.map.texture.name=ne.name+".shadowMap",H.camera.updateProjectionMatrix()}i.setRenderTarget(H.map),i.clear();let he=H.getViewportCount();for(let we=0;we<he;we++){let Ge=H.getViewport(we);o.set(r.x*Ge.x,r.y*Ge.y,r.x*Ge.z,r.y*Ge.w),F.viewport(o),H.updateMatrices(ne,we),n=H.getFrustum(),M(I,D,H.camera,ne,this.type)}H.isPointLightShadow!==!0&&this.type===In&&E(H,D),H.needsUpdate=!1}d=this.type,m.needsUpdate=!1,i.setRenderTarget(b,S,U)};function E(A,I){let D=e.update(v);p.defines.VSM_SAMPLES!==A.blurSamples&&(p.defines.VSM_SAMPLES=A.blurSamples,f.defines.VSM_SAMPLES=A.blurSamples,p.needsUpdate=!0,f.needsUpdate=!0),A.mapPass===null&&(A.mapPass=new Rn(s.x,s.y)),p.uniforms.shadow_pass.value=A.map.texture,p.uniforms.resolution.value=A.mapSize,p.uniforms.radius.value=A.radius,i.setRenderTarget(A.mapPass),i.clear(),i.renderBufferDirect(I,null,D,p,v,null),f.uniforms.shadow_pass.value=A.mapPass.texture,f.uniforms.resolution.value=A.mapSize,f.uniforms.radius.value=A.radius,i.setRenderTarget(A.map),i.clear(),i.renderBufferDirect(I,null,D,f,v,null)}function T(A,I,D,b){let S=null,U=D.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(U!==void 0)S=U;else if(S=D.isPointLight===!0?l:a,i.localClippingEnabled&&I.clipShadows===!0&&Array.isArray(I.clippingPlanes)&&I.clippingPlanes.length!==0||I.displacementMap&&I.displacementScale!==0||I.alphaMap&&I.alphaTest>0||I.map&&I.alphaTest>0||I.alphaToCoverage===!0){let F=S.uuid,k=I.uuid,V=c[F];V===void 0&&(V={},c[F]=V);let Y=V[k];Y===void 0&&(Y=S.clone(),V[k]=Y,I.addEventListener("dispose",R)),S=Y}if(S.visible=I.visible,S.wireframe=I.wireframe,b===In?S.side=I.shadowSide!==null?I.shadowSide:I.side:S.side=I.shadowSide!==null?I.shadowSide:u[I.side],S.alphaMap=I.alphaMap,S.alphaTest=I.alphaToCoverage===!0?.5:I.alphaTest,S.map=I.map,S.clipShadows=I.clipShadows,S.clippingPlanes=I.clippingPlanes,S.clipIntersection=I.clipIntersection,S.displacementMap=I.displacementMap,S.displacementScale=I.displacementScale,S.displacementBias=I.displacementBias,S.wireframeLinewidth=I.wireframeLinewidth,S.linewidth=I.linewidth,D.isPointLight===!0&&S.isMeshDistanceMaterial===!0){let F=i.properties.get(S);F.light=D}return S}function M(A,I,D,b,S){if(A.visible===!1)return;if(A.layers.test(I.layers)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&S===In)&&(!A.frustumCulled||n.intersectsObject(A))){A.modelViewMatrix.multiplyMatrices(D.matrixWorldInverse,A.matrixWorld);let k=e.update(A),V=A.material;if(Array.isArray(V)){let Y=k.groups;for(let W=0,ne=Y.length;W<ne;W++){let H=Y[W],oe=V[H.materialIndex];if(oe&&oe.visible){let he=T(A,oe,b,S);A.onBeforeShadow(i,A,I,D,k,he,H),i.renderBufferDirect(D,null,k,he,A,H),A.onAfterShadow(i,A,I,D,k,he,H)}}}else if(V.visible){let Y=T(A,V,b,S);A.onBeforeShadow(i,A,I,D,k,Y,null),i.renderBufferDirect(D,null,k,Y,A,null),A.onAfterShadow(i,A,I,D,k,Y,null)}}let F=A.children;for(let k=0,V=F.length;k<V;k++)M(F[k],I,D,b,S)}function R(A){A.target.removeEventListener("dispose",R);for(let D in c){let b=c[D],S=A.target.uuid;S in b&&(b[S].dispose(),delete b[S])}}}var Ux={[la]:ca,[ha]:da,[ua]:pa,[Pi]:fa,[ca]:la,[da]:ha,[pa]:ua,[fa]:Pi};function Lx(i,e){function t(){let P=!1,ee=new Ke,se=null,fe=new Ke(0,0,0,0);return{setMask:function(j){se!==j&&!P&&(i.colorMask(j,j,j,j),se=j)},setLocked:function(j){P=j},setClear:function(j,q,ge,Ne,rt){rt===!0&&(j*=Ne,q*=Ne,ge*=Ne),ee.set(j,q,ge,Ne),fe.equals(ee)===!1&&(i.clearColor(j,q,ge,Ne),fe.copy(ee))},reset:function(){P=!1,se=null,fe.set(-1,0,0,0)}}}function n(){let P=!1,ee=!1,se=null,fe=null,j=null;return{setReversed:function(q){if(ee!==q){let ge=e.get("EXT_clip_control");q?ge.clipControlEXT(ge.LOWER_LEFT_EXT,ge.ZERO_TO_ONE_EXT):ge.clipControlEXT(ge.LOWER_LEFT_EXT,ge.NEGATIVE_ONE_TO_ONE_EXT),ee=q;let Ne=j;j=null,this.setClear(Ne)}},getReversed:function(){return ee},setTest:function(q){q?K(i.DEPTH_TEST):pe(i.DEPTH_TEST)},setMask:function(q){se!==q&&!P&&(i.depthMask(q),se=q)},setFunc:function(q){if(ee&&(q=Ux[q]),fe!==q){switch(q){case la:i.depthFunc(i.NEVER);break;case ca:i.depthFunc(i.ALWAYS);break;case ha:i.depthFunc(i.LESS);break;case Pi:i.depthFunc(i.LEQUAL);break;case ua:i.depthFunc(i.EQUAL);break;case fa:i.depthFunc(i.GEQUAL);break;case da:i.depthFunc(i.GREATER);break;case pa:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}fe=q}},setLocked:function(q){P=q},setClear:function(q){j!==q&&(ee&&(q=1-q),i.clearDepth(q),j=q)},reset:function(){P=!1,se=null,fe=null,j=null,ee=!1}}}function s(){let P=!1,ee=null,se=null,fe=null,j=null,q=null,ge=null,Ne=null,rt=null;return{setTest:function(Je){P||(Je?K(i.STENCIL_TEST):pe(i.STENCIL_TEST))},setMask:function(Je){ee!==Je&&!P&&(i.stencilMask(Je),ee=Je)},setFunc:function(Je,Nn,En){(se!==Je||fe!==Nn||j!==En)&&(i.stencilFunc(Je,Nn,En),se=Je,fe=Nn,j=En)},setOp:function(Je,Nn,En){(q!==Je||ge!==Nn||Ne!==En)&&(i.stencilOp(Je,Nn,En),q=Je,ge=Nn,Ne=En)},setLocked:function(Je){P=Je},setClear:function(Je){rt!==Je&&(i.clearStencil(Je),rt=Je)},reset:function(){P=!1,ee=null,se=null,fe=null,j=null,q=null,ge=null,Ne=null,rt=null}}}let r=new t,o=new n,a=new s,l=new WeakMap,c=new WeakMap,h={},u={},p=new WeakMap,f=[],g=null,v=!1,m=null,d=null,E=null,T=null,M=null,R=null,A=null,I=new ke(0,0,0),D=0,b=!1,S=null,U=null,F=null,k=null,V=null,Y=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),W=!1,ne=0,H=i.getParameter(i.VERSION);H.indexOf("WebGL")!==-1?(ne=parseFloat(/^WebGL (\d)/.exec(H)[1]),W=ne>=1):H.indexOf("OpenGL ES")!==-1&&(ne=parseFloat(/^OpenGL ES (\d)/.exec(H)[1]),W=ne>=2);let oe=null,he={},we=i.getParameter(i.SCISSOR_BOX),Ge=i.getParameter(i.VIEWPORT),st=new Ke().fromArray(we),ct=new Ke().fromArray(Ge);function qe(P,ee,se,fe){let j=new Uint8Array(4),q=i.createTexture();i.bindTexture(P,q),i.texParameteri(P,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(P,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let ge=0;ge<se;ge++)P===i.TEXTURE_3D||P===i.TEXTURE_2D_ARRAY?i.texImage3D(ee,0,i.RGBA,1,1,fe,0,i.RGBA,i.UNSIGNED_BYTE,j):i.texImage2D(ee+ge,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,j);return q}let Z={};Z[i.TEXTURE_2D]=qe(i.TEXTURE_2D,i.TEXTURE_2D,1),Z[i.TEXTURE_CUBE_MAP]=qe(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Z[i.TEXTURE_2D_ARRAY]=qe(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Z[i.TEXTURE_3D]=qe(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),K(i.DEPTH_TEST),o.setFunc(Pi),Ue(!1),xe(oc),K(i.CULL_FACE),ht(Jn);function K(P){h[P]!==!0&&(i.enable(P),h[P]=!0)}function pe(P){h[P]!==!1&&(i.disable(P),h[P]=!1)}function De(P,ee){return u[P]!==ee?(i.bindFramebuffer(P,ee),u[P]=ee,P===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=ee),P===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=ee),!0):!1}function Ee(P,ee){let se=f,fe=!1;if(P){se=p.get(ee),se===void 0&&(se=[],p.set(ee,se));let j=P.textures;if(se.length!==j.length||se[0]!==i.COLOR_ATTACHMENT0){for(let q=0,ge=j.length;q<ge;q++)se[q]=i.COLOR_ATTACHMENT0+q;se.length=j.length,fe=!0}}else se[0]!==i.BACK&&(se[0]=i.BACK,fe=!0);fe&&i.drawBuffers(se)}function Xe(P){return g!==P?(i.useProgram(P),g=P,!0):!1}let Lt={[fi]:i.FUNC_ADD,[tu]:i.FUNC_SUBTRACT,[nu]:i.FUNC_REVERSE_SUBTRACT};Lt[iu]=i.MIN,Lt[su]=i.MAX;let w={[ru]:i.ZERO,[ou]:i.ONE,[au]:i.SRC_COLOR,[Io]:i.SRC_ALPHA,[du]:i.SRC_ALPHA_SATURATE,[uu]:i.DST_COLOR,[cu]:i.DST_ALPHA,[lu]:i.ONE_MINUS_SRC_COLOR,[Po]:i.ONE_MINUS_SRC_ALPHA,[fu]:i.ONE_MINUS_DST_COLOR,[hu]:i.ONE_MINUS_DST_ALPHA,[pu]:i.CONSTANT_COLOR,[mu]:i.ONE_MINUS_CONSTANT_COLOR,[gu]:i.CONSTANT_ALPHA,[xu]:i.ONE_MINUS_CONSTANT_ALPHA};function ht(P,ee,se,fe,j,q,ge,Ne,rt,Je){if(P===Jn){v===!0&&(pe(i.BLEND),v=!1);return}if(v===!1&&(K(i.BLEND),v=!0),P!==eu){if(P!==m||Je!==b){if((d!==fi||M!==fi)&&(i.blendEquation(i.FUNC_ADD),d=fi,M=fi),Je)switch(P){case Ii:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ts:i.blendFunc(i.ONE,i.ONE);break;case lc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case cc:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",P);break}else switch(P){case Ii:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ts:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case lc:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case cc:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",P);break}E=null,T=null,R=null,A=null,I.set(0,0,0),D=0,m=P,b=Je}return}j=j||ee,q=q||se,ge=ge||fe,(ee!==d||j!==M)&&(i.blendEquationSeparate(Lt[ee],Lt[j]),d=ee,M=j),(se!==E||fe!==T||q!==R||ge!==A)&&(i.blendFuncSeparate(w[se],w[fe],w[q],w[ge]),E=se,T=fe,R=q,A=ge),(Ne.equals(I)===!1||rt!==D)&&(i.blendColor(Ne.r,Ne.g,Ne.b,rt),I.copy(Ne),D=rt),m=P,b=!1}function Oe(P,ee){P.side===qt?pe(i.CULL_FACE):K(i.CULL_FACE);let se=P.side===Wt;ee&&(se=!se),Ue(se),P.blending===Ii&&P.transparent===!1?ht(Jn):ht(P.blending,P.blendEquation,P.blendSrc,P.blendDst,P.blendEquationAlpha,P.blendSrcAlpha,P.blendDstAlpha,P.blendColor,P.blendAlpha,P.premultipliedAlpha),o.setFunc(P.depthFunc),o.setTest(P.depthTest),o.setMask(P.depthWrite),r.setMask(P.colorWrite);let fe=P.stencilWrite;a.setTest(fe),fe&&(a.setMask(P.stencilWriteMask),a.setFunc(P.stencilFunc,P.stencilRef,P.stencilFuncMask),a.setOp(P.stencilFail,P.stencilZFail,P.stencilZPass)),ve(P.polygonOffset,P.polygonOffsetFactor,P.polygonOffsetUnits),P.alphaToCoverage===!0?K(i.SAMPLE_ALPHA_TO_COVERAGE):pe(i.SAMPLE_ALPHA_TO_COVERAGE)}function Ue(P){S!==P&&(P?i.frontFace(i.CW):i.frontFace(i.CCW),S=P)}function xe(P){P!==Qh?(K(i.CULL_FACE),P!==U&&(P===oc?i.cullFace(i.BACK):P===$h?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):pe(i.CULL_FACE),U=P}function ut(P){P!==F&&(W&&i.lineWidth(P),F=P)}function ve(P,ee,se){P?(K(i.POLYGON_OFFSET_FILL),(k!==ee||V!==se)&&(i.polygonOffset(ee,se),k=ee,V=se)):pe(i.POLYGON_OFFSET_FILL)}function Be(P){P?K(i.SCISSOR_TEST):pe(i.SCISSOR_TEST)}function wt(P){P===void 0&&(P=i.TEXTURE0+Y-1),oe!==P&&(i.activeTexture(P),oe=P)}function vt(P,ee,se){se===void 0&&(oe===null?se=i.TEXTURE0+Y-1:se=oe);let fe=he[se];fe===void 0&&(fe={type:void 0,texture:void 0},he[se]=fe),(fe.type!==P||fe.texture!==ee)&&(oe!==se&&(i.activeTexture(se),oe=se),i.bindTexture(P,ee||Z[P]),fe.type=P,fe.texture=ee)}function _(){let P=he[oe];P!==void 0&&P.type!==void 0&&(i.bindTexture(P.type,null),P.type=void 0,P.texture=void 0)}function x(){try{i.compressedTexImage2D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function O(){try{i.compressedTexImage3D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function X(){try{i.texSubImage2D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function J(){try{i.texSubImage3D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function G(){try{i.compressedTexSubImage2D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function Te(){try{i.compressedTexSubImage3D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function ie(){try{i.texStorage2D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function Se(){try{i.texStorage3D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function be(){try{i.texImage2D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function $(){try{i.texImage3D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function ce(P){st.equals(P)===!1&&(i.scissor(P.x,P.y,P.z,P.w),st.copy(P))}function Pe(P){ct.equals(P)===!1&&(i.viewport(P.x,P.y,P.z,P.w),ct.copy(P))}function _e(P,ee){let se=c.get(ee);se===void 0&&(se=new WeakMap,c.set(ee,se));let fe=se.get(P);fe===void 0&&(fe=i.getUniformBlockIndex(ee,P.name),se.set(P,fe))}function ae(P,ee){let fe=c.get(ee).get(P);l.get(ee)!==fe&&(i.uniformBlockBinding(ee,fe,P.__bindingPointIndex),l.set(ee,fe))}function ze(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},oe=null,he={},u={},p=new WeakMap,f=[],g=null,v=!1,m=null,d=null,E=null,T=null,M=null,R=null,A=null,I=new ke(0,0,0),D=0,b=!1,S=null,U=null,F=null,k=null,V=null,st.set(0,0,i.canvas.width,i.canvas.height),ct.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:K,disable:pe,bindFramebuffer:De,drawBuffers:Ee,useProgram:Xe,setBlending:ht,setMaterial:Oe,setFlipSided:Ue,setCullFace:xe,setLineWidth:ut,setPolygonOffset:ve,setScissorTest:Be,activeTexture:wt,bindTexture:vt,unbindTexture:_,compressedTexImage2D:x,compressedTexImage3D:O,texImage2D:be,texImage3D:$,updateUBOMapping:_e,uniformBlockBinding:ae,texStorage2D:ie,texStorage3D:Se,texSubImage2D:X,texSubImage3D:J,compressedTexSubImage2D:G,compressedTexSubImage3D:Te,scissor:ce,viewport:Pe,reset:ze}}function Dx(i,e,t,n,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ye,h=new WeakMap,u,p=new WeakMap,f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(_,x){return f?new OffscreenCanvas(_,x):or("canvas")}function v(_,x,O){let X=1,J=vt(_);if((J.width>O||J.height>O)&&(X=O/Math.max(J.width,J.height)),X<1)if(typeof HTMLImageElement<"u"&&_ instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&_ instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&_ instanceof ImageBitmap||typeof VideoFrame<"u"&&_ instanceof VideoFrame){let G=Math.floor(X*J.width),Te=Math.floor(X*J.height);u===void 0&&(u=g(G,Te));let ie=x?g(G,Te):u;return ie.width=G,ie.height=Te,ie.getContext("2d").drawImage(_,0,0,G,Te),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+J.width+"x"+J.height+") to ("+G+"x"+Te+")."),ie}else return"data"in _&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+J.width+"x"+J.height+")."),_;return _}function m(_){return _.generateMipmaps}function d(_){i.generateMipmap(_)}function E(_){return _.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:_.isWebGL3DRenderTarget?i.TEXTURE_3D:_.isWebGLArrayRenderTarget||_.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function T(_,x,O,X,J=!1){if(_!==null){if(i[_]!==void 0)return i[_];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+_+"'")}let G=x;if(x===i.RED&&(O===i.FLOAT&&(G=i.R32F),O===i.HALF_FLOAT&&(G=i.R16F),O===i.UNSIGNED_BYTE&&(G=i.R8)),x===i.RED_INTEGER&&(O===i.UNSIGNED_BYTE&&(G=i.R8UI),O===i.UNSIGNED_SHORT&&(G=i.R16UI),O===i.UNSIGNED_INT&&(G=i.R32UI),O===i.BYTE&&(G=i.R8I),O===i.SHORT&&(G=i.R16I),O===i.INT&&(G=i.R32I)),x===i.RG&&(O===i.FLOAT&&(G=i.RG32F),O===i.HALF_FLOAT&&(G=i.RG16F),O===i.UNSIGNED_BYTE&&(G=i.RG8)),x===i.RG_INTEGER&&(O===i.UNSIGNED_BYTE&&(G=i.RG8UI),O===i.UNSIGNED_SHORT&&(G=i.RG16UI),O===i.UNSIGNED_INT&&(G=i.RG32UI),O===i.BYTE&&(G=i.RG8I),O===i.SHORT&&(G=i.RG16I),O===i.INT&&(G=i.RG32I)),x===i.RGB_INTEGER&&(O===i.UNSIGNED_BYTE&&(G=i.RGB8UI),O===i.UNSIGNED_SHORT&&(G=i.RGB16UI),O===i.UNSIGNED_INT&&(G=i.RGB32UI),O===i.BYTE&&(G=i.RGB8I),O===i.SHORT&&(G=i.RGB16I),O===i.INT&&(G=i.RGB32I)),x===i.RGBA_INTEGER&&(O===i.UNSIGNED_BYTE&&(G=i.RGBA8UI),O===i.UNSIGNED_SHORT&&(G=i.RGBA16UI),O===i.UNSIGNED_INT&&(G=i.RGBA32UI),O===i.BYTE&&(G=i.RGBA8I),O===i.SHORT&&(G=i.RGBA16I),O===i.INT&&(G=i.RGBA32I)),x===i.RGB&&(O===i.UNSIGNED_INT_5_9_9_9_REV&&(G=i.RGB9_E5),O===i.UNSIGNED_INT_10F_11F_11F_REV&&(G=i.R11F_G11F_B10F)),x===i.RGBA){let Te=J?sr:Ye.getTransfer(X);O===i.FLOAT&&(G=i.RGBA32F),O===i.HALF_FLOAT&&(G=i.RGBA16F),O===i.UNSIGNED_BYTE&&(G=Te===je?i.SRGB8_ALPHA8:i.RGBA8),O===i.UNSIGNED_SHORT_4_4_4_4&&(G=i.RGBA4),O===i.UNSIGNED_SHORT_5_5_5_1&&(G=i.RGB5_A1)}return(G===i.R16F||G===i.R32F||G===i.RG16F||G===i.RG32F||G===i.RGBA16F||G===i.RGBA32F)&&e.get("EXT_color_buffer_float"),G}function M(_,x){let O;return _?x===null||x===vi||x===Rs?O=i.DEPTH24_STENCIL8:x===Pn?O=i.DEPTH32F_STENCIL8:x===ws&&(O=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):x===null||x===vi||x===Rs?O=i.DEPTH_COMPONENT24:x===Pn?O=i.DEPTH_COMPONENT32F:x===ws&&(O=i.DEPTH_COMPONENT16),O}function R(_,x){return m(_)===!0||_.isFramebufferTexture&&_.minFilter!==cn&&_.minFilter!==Mn?Math.log2(Math.max(x.width,x.height))+1:_.mipmaps!==void 0&&_.mipmaps.length>0?_.mipmaps.length:_.isCompressedTexture&&Array.isArray(_.image)?x.mipmaps.length:1}function A(_){let x=_.target;x.removeEventListener("dispose",A),D(x),x.isVideoTexture&&h.delete(x)}function I(_){let x=_.target;x.removeEventListener("dispose",I),S(x)}function D(_){let x=n.get(_);if(x.__webglInit===void 0)return;let O=_.source,X=p.get(O);if(X){let J=X[x.__cacheKey];J.usedTimes--,J.usedTimes===0&&b(_),Object.keys(X).length===0&&p.delete(O)}n.remove(_)}function b(_){let x=n.get(_);i.deleteTexture(x.__webglTexture);let O=_.source,X=p.get(O);delete X[x.__cacheKey],o.memory.textures--}function S(_){let x=n.get(_);if(_.depthTexture&&(_.depthTexture.dispose(),n.remove(_.depthTexture)),_.isWebGLCubeRenderTarget)for(let X=0;X<6;X++){if(Array.isArray(x.__webglFramebuffer[X]))for(let J=0;J<x.__webglFramebuffer[X].length;J++)i.deleteFramebuffer(x.__webglFramebuffer[X][J]);else i.deleteFramebuffer(x.__webglFramebuffer[X]);x.__webglDepthbuffer&&i.deleteRenderbuffer(x.__webglDepthbuffer[X])}else{if(Array.isArray(x.__webglFramebuffer))for(let X=0;X<x.__webglFramebuffer.length;X++)i.deleteFramebuffer(x.__webglFramebuffer[X]);else i.deleteFramebuffer(x.__webglFramebuffer);if(x.__webglDepthbuffer&&i.deleteRenderbuffer(x.__webglDepthbuffer),x.__webglMultisampledFramebuffer&&i.deleteFramebuffer(x.__webglMultisampledFramebuffer),x.__webglColorRenderbuffer)for(let X=0;X<x.__webglColorRenderbuffer.length;X++)x.__webglColorRenderbuffer[X]&&i.deleteRenderbuffer(x.__webglColorRenderbuffer[X]);x.__webglDepthRenderbuffer&&i.deleteRenderbuffer(x.__webglDepthRenderbuffer)}let O=_.textures;for(let X=0,J=O.length;X<J;X++){let G=n.get(O[X]);G.__webglTexture&&(i.deleteTexture(G.__webglTexture),o.memory.textures--),n.remove(O[X])}n.remove(_)}let U=0;function F(){U=0}function k(){let _=U;return _>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+_+" texture units while this GPU supports only "+s.maxTextures),U+=1,_}function V(_){let x=[];return x.push(_.wrapS),x.push(_.wrapT),x.push(_.wrapR||0),x.push(_.magFilter),x.push(_.minFilter),x.push(_.anisotropy),x.push(_.internalFormat),x.push(_.format),x.push(_.type),x.push(_.generateMipmaps),x.push(_.premultiplyAlpha),x.push(_.flipY),x.push(_.unpackAlignment),x.push(_.colorSpace),x.join()}function Y(_,x){let O=n.get(_);if(_.isVideoTexture&&Be(_),_.isRenderTargetTexture===!1&&_.isExternalTexture!==!0&&_.version>0&&O.__version!==_.version){let X=_.image;if(X===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(X.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Z(O,_,x);return}}else _.isExternalTexture&&(O.__webglTexture=_.sourceTexture?_.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,O.__webglTexture,i.TEXTURE0+x)}function W(_,x){let O=n.get(_);if(_.isRenderTargetTexture===!1&&_.version>0&&O.__version!==_.version){Z(O,_,x);return}t.bindTexture(i.TEXTURE_2D_ARRAY,O.__webglTexture,i.TEXTURE0+x)}function ne(_,x){let O=n.get(_);if(_.isRenderTargetTexture===!1&&_.version>0&&O.__version!==_.version){Z(O,_,x);return}t.bindTexture(i.TEXTURE_3D,O.__webglTexture,i.TEXTURE0+x)}function H(_,x){let O=n.get(_);if(_.version>0&&O.__version!==_.version){K(O,_,x);return}t.bindTexture(i.TEXTURE_CUBE_MAP,O.__webglTexture,i.TEXTURE0+x)}let oe={[us]:i.REPEAT,[hi]:i.CLAMP_TO_EDGE,[Uo]:i.MIRRORED_REPEAT},he={[cn]:i.NEAREST,[wu]:i.NEAREST_MIPMAP_NEAREST,[Ur]:i.NEAREST_MIPMAP_LINEAR,[Mn]:i.LINEAR,[va]:i.LINEAR_MIPMAP_NEAREST,[xi]:i.LINEAR_MIPMAP_LINEAR},we={[Iu]:i.NEVER,[Ou]:i.ALWAYS,[Pu]:i.LESS,[Mc]:i.LEQUAL,[Uu]:i.EQUAL,[Nu]:i.GEQUAL,[Lu]:i.GREATER,[Du]:i.NOTEQUAL};function Ge(_,x){if(x.type===Pn&&e.has("OES_texture_float_linear")===!1&&(x.magFilter===Mn||x.magFilter===va||x.magFilter===Ur||x.magFilter===xi||x.minFilter===Mn||x.minFilter===va||x.minFilter===Ur||x.minFilter===xi)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(_,i.TEXTURE_WRAP_S,oe[x.wrapS]),i.texParameteri(_,i.TEXTURE_WRAP_T,oe[x.wrapT]),(_===i.TEXTURE_3D||_===i.TEXTURE_2D_ARRAY)&&i.texParameteri(_,i.TEXTURE_WRAP_R,oe[x.wrapR]),i.texParameteri(_,i.TEXTURE_MAG_FILTER,he[x.magFilter]),i.texParameteri(_,i.TEXTURE_MIN_FILTER,he[x.minFilter]),x.compareFunction&&(i.texParameteri(_,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(_,i.TEXTURE_COMPARE_FUNC,we[x.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(x.magFilter===cn||x.minFilter!==Ur&&x.minFilter!==xi||x.type===Pn&&e.has("OES_texture_float_linear")===!1)return;if(x.anisotropy>1||n.get(x).__currentAnisotropy){let O=e.get("EXT_texture_filter_anisotropic");i.texParameterf(_,O.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(x.anisotropy,s.getMaxAnisotropy())),n.get(x).__currentAnisotropy=x.anisotropy}}}function st(_,x){let O=!1;_.__webglInit===void 0&&(_.__webglInit=!0,x.addEventListener("dispose",A));let X=x.source,J=p.get(X);J===void 0&&(J={},p.set(X,J));let G=V(x);if(G!==_.__cacheKey){J[G]===void 0&&(J[G]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,O=!0),J[G].usedTimes++;let Te=J[_.__cacheKey];Te!==void 0&&(J[_.__cacheKey].usedTimes--,Te.usedTimes===0&&b(x)),_.__cacheKey=G,_.__webglTexture=J[G].texture}return O}function ct(_,x,O){return Math.floor(Math.floor(_/O)/x)}function qe(_,x,O,X){let G=_.updateRanges;if(G.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,x.width,x.height,O,X,x.data);else{G.sort(($,ce)=>$.start-ce.start);let Te=0;for(let $=1;$<G.length;$++){let ce=G[Te],Pe=G[$],_e=ce.start+ce.count,ae=ct(Pe.start,x.width,4),ze=ct(ce.start,x.width,4);Pe.start<=_e+1&&ae===ze&&ct(Pe.start+Pe.count-1,x.width,4)===ae?ce.count=Math.max(ce.count,Pe.start+Pe.count-ce.start):(++Te,G[Te]=Pe)}G.length=Te+1;let ie=i.getParameter(i.UNPACK_ROW_LENGTH),Se=i.getParameter(i.UNPACK_SKIP_PIXELS),be=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,x.width);for(let $=0,ce=G.length;$<ce;$++){let Pe=G[$],_e=Math.floor(Pe.start/4),ae=Math.ceil(Pe.count/4),ze=_e%x.width,P=Math.floor(_e/x.width),ee=ae,se=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,ze),i.pixelStorei(i.UNPACK_SKIP_ROWS,P),t.texSubImage2D(i.TEXTURE_2D,0,ze,P,ee,se,O,X,x.data)}_.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,ie),i.pixelStorei(i.UNPACK_SKIP_PIXELS,Se),i.pixelStorei(i.UNPACK_SKIP_ROWS,be)}}function Z(_,x,O){let X=i.TEXTURE_2D;(x.isDataArrayTexture||x.isCompressedArrayTexture)&&(X=i.TEXTURE_2D_ARRAY),x.isData3DTexture&&(X=i.TEXTURE_3D);let J=st(_,x),G=x.source;t.bindTexture(X,_.__webglTexture,i.TEXTURE0+O);let Te=n.get(G);if(G.version!==Te.__version||J===!0){t.activeTexture(i.TEXTURE0+O);let ie=Ye.getPrimaries(Ye.workingColorSpace),Se=x.colorSpace===jn?null:Ye.getPrimaries(x.colorSpace),be=x.colorSpace===jn||ie===Se?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,x.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,x.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,be);let $=v(x.image,!1,s.maxTextureSize);$=wt(x,$);let ce=r.convert(x.format,x.colorSpace),Pe=r.convert(x.type),_e=T(x.internalFormat,ce,Pe,x.colorSpace,x.isVideoTexture);Ge(X,x);let ae,ze=x.mipmaps,P=x.isVideoTexture!==!0,ee=Te.__version===void 0||J===!0,se=G.dataReady,fe=R(x,$);if(x.isDepthTexture)_e=M(x.format===Cs,x.type),ee&&(P?t.texStorage2D(i.TEXTURE_2D,1,_e,$.width,$.height):t.texImage2D(i.TEXTURE_2D,0,_e,$.width,$.height,0,ce,Pe,null));else if(x.isDataTexture)if(ze.length>0){P&&ee&&t.texStorage2D(i.TEXTURE_2D,fe,_e,ze[0].width,ze[0].height);for(let j=0,q=ze.length;j<q;j++)ae=ze[j],P?se&&t.texSubImage2D(i.TEXTURE_2D,j,0,0,ae.width,ae.height,ce,Pe,ae.data):t.texImage2D(i.TEXTURE_2D,j,_e,ae.width,ae.height,0,ce,Pe,ae.data);x.generateMipmaps=!1}else P?(ee&&t.texStorage2D(i.TEXTURE_2D,fe,_e,$.width,$.height),se&&qe(x,$,ce,Pe)):t.texImage2D(i.TEXTURE_2D,0,_e,$.width,$.height,0,ce,Pe,$.data);else if(x.isCompressedTexture)if(x.isCompressedArrayTexture){P&&ee&&t.texStorage3D(i.TEXTURE_2D_ARRAY,fe,_e,ze[0].width,ze[0].height,$.depth);for(let j=0,q=ze.length;j<q;j++)if(ae=ze[j],x.format!==un)if(ce!==null)if(P){if(se)if(x.layerUpdates.size>0){let ge=Ac(ae.width,ae.height,x.format,x.type);for(let Ne of x.layerUpdates){let rt=ae.data.subarray(Ne*ge/ae.data.BYTES_PER_ELEMENT,(Ne+1)*ge/ae.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,j,0,0,Ne,ae.width,ae.height,1,ce,rt)}x.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,j,0,0,0,ae.width,ae.height,$.depth,ce,ae.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,j,_e,ae.width,ae.height,$.depth,0,ae.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else P?se&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,j,0,0,0,ae.width,ae.height,$.depth,ce,Pe,ae.data):t.texImage3D(i.TEXTURE_2D_ARRAY,j,_e,ae.width,ae.height,$.depth,0,ce,Pe,ae.data)}else{P&&ee&&t.texStorage2D(i.TEXTURE_2D,fe,_e,ze[0].width,ze[0].height);for(let j=0,q=ze.length;j<q;j++)ae=ze[j],x.format!==un?ce!==null?P?se&&t.compressedTexSubImage2D(i.TEXTURE_2D,j,0,0,ae.width,ae.height,ce,ae.data):t.compressedTexImage2D(i.TEXTURE_2D,j,_e,ae.width,ae.height,0,ae.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):P?se&&t.texSubImage2D(i.TEXTURE_2D,j,0,0,ae.width,ae.height,ce,Pe,ae.data):t.texImage2D(i.TEXTURE_2D,j,_e,ae.width,ae.height,0,ce,Pe,ae.data)}else if(x.isDataArrayTexture)if(P){if(ee&&t.texStorage3D(i.TEXTURE_2D_ARRAY,fe,_e,$.width,$.height,$.depth),se)if(x.layerUpdates.size>0){let j=Ac($.width,$.height,x.format,x.type);for(let q of x.layerUpdates){let ge=$.data.subarray(q*j/$.data.BYTES_PER_ELEMENT,(q+1)*j/$.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,q,$.width,$.height,1,ce,Pe,ge)}x.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,$.width,$.height,$.depth,ce,Pe,$.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,_e,$.width,$.height,$.depth,0,ce,Pe,$.data);else if(x.isData3DTexture)P?(ee&&t.texStorage3D(i.TEXTURE_3D,fe,_e,$.width,$.height,$.depth),se&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,$.width,$.height,$.depth,ce,Pe,$.data)):t.texImage3D(i.TEXTURE_3D,0,_e,$.width,$.height,$.depth,0,ce,Pe,$.data);else if(x.isFramebufferTexture){if(ee)if(P)t.texStorage2D(i.TEXTURE_2D,fe,_e,$.width,$.height);else{let j=$.width,q=$.height;for(let ge=0;ge<fe;ge++)t.texImage2D(i.TEXTURE_2D,ge,_e,j,q,0,ce,Pe,null),j>>=1,q>>=1}}else if(ze.length>0){if(P&&ee){let j=vt(ze[0]);t.texStorage2D(i.TEXTURE_2D,fe,_e,j.width,j.height)}for(let j=0,q=ze.length;j<q;j++)ae=ze[j],P?se&&t.texSubImage2D(i.TEXTURE_2D,j,0,0,ce,Pe,ae):t.texImage2D(i.TEXTURE_2D,j,_e,ce,Pe,ae);x.generateMipmaps=!1}else if(P){if(ee){let j=vt($);t.texStorage2D(i.TEXTURE_2D,fe,_e,j.width,j.height)}se&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,ce,Pe,$)}else t.texImage2D(i.TEXTURE_2D,0,_e,ce,Pe,$);m(x)&&d(X),Te.__version=G.version,x.onUpdate&&x.onUpdate(x)}_.__version=x.version}function K(_,x,O){if(x.image.length!==6)return;let X=st(_,x),J=x.source;t.bindTexture(i.TEXTURE_CUBE_MAP,_.__webglTexture,i.TEXTURE0+O);let G=n.get(J);if(J.version!==G.__version||X===!0){t.activeTexture(i.TEXTURE0+O);let Te=Ye.getPrimaries(Ye.workingColorSpace),ie=x.colorSpace===jn?null:Ye.getPrimaries(x.colorSpace),Se=x.colorSpace===jn||Te===ie?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,x.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,x.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Se);let be=x.isCompressedTexture||x.image[0].isCompressedTexture,$=x.image[0]&&x.image[0].isDataTexture,ce=[];for(let q=0;q<6;q++)!be&&!$?ce[q]=v(x.image[q],!0,s.maxCubemapSize):ce[q]=$?x.image[q].image:x.image[q],ce[q]=wt(x,ce[q]);let Pe=ce[0],_e=r.convert(x.format,x.colorSpace),ae=r.convert(x.type),ze=T(x.internalFormat,_e,ae,x.colorSpace),P=x.isVideoTexture!==!0,ee=G.__version===void 0||X===!0,se=J.dataReady,fe=R(x,Pe);Ge(i.TEXTURE_CUBE_MAP,x);let j;if(be){P&&ee&&t.texStorage2D(i.TEXTURE_CUBE_MAP,fe,ze,Pe.width,Pe.height);for(let q=0;q<6;q++){j=ce[q].mipmaps;for(let ge=0;ge<j.length;ge++){let Ne=j[ge];x.format!==un?_e!==null?P?se&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+q,ge,0,0,Ne.width,Ne.height,_e,Ne.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+q,ge,ze,Ne.width,Ne.height,0,Ne.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):P?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+q,ge,0,0,Ne.width,Ne.height,_e,ae,Ne.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+q,ge,ze,Ne.width,Ne.height,0,_e,ae,Ne.data)}}}else{if(j=x.mipmaps,P&&ee){j.length>0&&fe++;let q=vt(ce[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,fe,ze,q.width,q.height)}for(let q=0;q<6;q++)if($){P?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+q,0,0,0,ce[q].width,ce[q].height,_e,ae,ce[q].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+q,0,ze,ce[q].width,ce[q].height,0,_e,ae,ce[q].data);for(let ge=0;ge<j.length;ge++){let rt=j[ge].image[q].image;P?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+q,ge+1,0,0,rt.width,rt.height,_e,ae,rt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+q,ge+1,ze,rt.width,rt.height,0,_e,ae,rt.data)}}else{P?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+q,0,0,0,_e,ae,ce[q]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+q,0,ze,_e,ae,ce[q]);for(let ge=0;ge<j.length;ge++){let Ne=j[ge];P?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+q,ge+1,0,0,_e,ae,Ne.image[q]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+q,ge+1,ze,_e,ae,Ne.image[q])}}}m(x)&&d(i.TEXTURE_CUBE_MAP),G.__version=J.version,x.onUpdate&&x.onUpdate(x)}_.__version=x.version}function pe(_,x,O,X,J,G){let Te=r.convert(O.format,O.colorSpace),ie=r.convert(O.type),Se=T(O.internalFormat,Te,ie,O.colorSpace),be=n.get(x),$=n.get(O);if($.__renderTarget=x,!be.__hasExternalTextures){let ce=Math.max(1,x.width>>G),Pe=Math.max(1,x.height>>G);J===i.TEXTURE_3D||J===i.TEXTURE_2D_ARRAY?t.texImage3D(J,G,Se,ce,Pe,x.depth,0,Te,ie,null):t.texImage2D(J,G,Se,ce,Pe,0,Te,ie,null)}t.bindFramebuffer(i.FRAMEBUFFER,_),ve(x)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,X,J,$.__webglTexture,0,ut(x)):(J===i.TEXTURE_2D||J>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&J<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,X,J,$.__webglTexture,G),t.bindFramebuffer(i.FRAMEBUFFER,null)}function De(_,x,O){if(i.bindRenderbuffer(i.RENDERBUFFER,_),x.depthBuffer){let X=x.depthTexture,J=X&&X.isDepthTexture?X.type:null,G=M(x.stencilBuffer,J),Te=x.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ie=ut(x);ve(x)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ie,G,x.width,x.height):O?i.renderbufferStorageMultisample(i.RENDERBUFFER,ie,G,x.width,x.height):i.renderbufferStorage(i.RENDERBUFFER,G,x.width,x.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Te,i.RENDERBUFFER,_)}else{let X=x.textures;for(let J=0;J<X.length;J++){let G=X[J],Te=r.convert(G.format,G.colorSpace),ie=r.convert(G.type),Se=T(G.internalFormat,Te,ie,G.colorSpace),be=ut(x);O&&ve(x)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,be,Se,x.width,x.height):ve(x)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,be,Se,x.width,x.height):i.renderbufferStorage(i.RENDERBUFFER,Se,x.width,x.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Ee(_,x){if(x&&x.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,_),!(x.depthTexture&&x.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let X=n.get(x.depthTexture);X.__renderTarget=x,(!X.__webglTexture||x.depthTexture.image.width!==x.width||x.depthTexture.image.height!==x.height)&&(x.depthTexture.image.width=x.width,x.depthTexture.image.height=x.height,x.depthTexture.needsUpdate=!0),Y(x.depthTexture,0);let J=X.__webglTexture,G=ut(x);if(x.depthTexture.format===fs)ve(x)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,J,0,G):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,J,0);else if(x.depthTexture.format===Cs)ve(x)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,J,0,G):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,J,0);else throw new Error("Unknown depthTexture format")}function Xe(_){let x=n.get(_),O=_.isWebGLCubeRenderTarget===!0;if(x.__boundDepthTexture!==_.depthTexture){let X=_.depthTexture;if(x.__depthDisposeCallback&&x.__depthDisposeCallback(),X){let J=()=>{delete x.__boundDepthTexture,delete x.__depthDisposeCallback,X.removeEventListener("dispose",J)};X.addEventListener("dispose",J),x.__depthDisposeCallback=J}x.__boundDepthTexture=X}if(_.depthTexture&&!x.__autoAllocateDepthBuffer){if(O)throw new Error("target.depthTexture not supported in Cube render targets");let X=_.texture.mipmaps;X&&X.length>0?Ee(x.__webglFramebuffer[0],_):Ee(x.__webglFramebuffer,_)}else if(O){x.__webglDepthbuffer=[];for(let X=0;X<6;X++)if(t.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer[X]),x.__webglDepthbuffer[X]===void 0)x.__webglDepthbuffer[X]=i.createRenderbuffer(),De(x.__webglDepthbuffer[X],_,!1);else{let J=_.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,G=x.__webglDepthbuffer[X];i.bindRenderbuffer(i.RENDERBUFFER,G),i.framebufferRenderbuffer(i.FRAMEBUFFER,J,i.RENDERBUFFER,G)}}else{let X=_.texture.mipmaps;if(X&&X.length>0?t.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer),x.__webglDepthbuffer===void 0)x.__webglDepthbuffer=i.createRenderbuffer(),De(x.__webglDepthbuffer,_,!1);else{let J=_.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,G=x.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,G),i.framebufferRenderbuffer(i.FRAMEBUFFER,J,i.RENDERBUFFER,G)}}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Lt(_,x,O){let X=n.get(_);x!==void 0&&pe(X.__webglFramebuffer,_,_.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),O!==void 0&&Xe(_)}function w(_){let x=_.texture,O=n.get(_),X=n.get(x);_.addEventListener("dispose",I);let J=_.textures,G=_.isWebGLCubeRenderTarget===!0,Te=J.length>1;if(Te||(X.__webglTexture===void 0&&(X.__webglTexture=i.createTexture()),X.__version=x.version,o.memory.textures++),G){O.__webglFramebuffer=[];for(let ie=0;ie<6;ie++)if(x.mipmaps&&x.mipmaps.length>0){O.__webglFramebuffer[ie]=[];for(let Se=0;Se<x.mipmaps.length;Se++)O.__webglFramebuffer[ie][Se]=i.createFramebuffer()}else O.__webglFramebuffer[ie]=i.createFramebuffer()}else{if(x.mipmaps&&x.mipmaps.length>0){O.__webglFramebuffer=[];for(let ie=0;ie<x.mipmaps.length;ie++)O.__webglFramebuffer[ie]=i.createFramebuffer()}else O.__webglFramebuffer=i.createFramebuffer();if(Te)for(let ie=0,Se=J.length;ie<Se;ie++){let be=n.get(J[ie]);be.__webglTexture===void 0&&(be.__webglTexture=i.createTexture(),o.memory.textures++)}if(_.samples>0&&ve(_)===!1){O.__webglMultisampledFramebuffer=i.createFramebuffer(),O.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,O.__webglMultisampledFramebuffer);for(let ie=0;ie<J.length;ie++){let Se=J[ie];O.__webglColorRenderbuffer[ie]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,O.__webglColorRenderbuffer[ie]);let be=r.convert(Se.format,Se.colorSpace),$=r.convert(Se.type),ce=T(Se.internalFormat,be,$,Se.colorSpace,_.isXRRenderTarget===!0),Pe=ut(_);i.renderbufferStorageMultisample(i.RENDERBUFFER,Pe,ce,_.width,_.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ie,i.RENDERBUFFER,O.__webglColorRenderbuffer[ie])}i.bindRenderbuffer(i.RENDERBUFFER,null),_.depthBuffer&&(O.__webglDepthRenderbuffer=i.createRenderbuffer(),De(O.__webglDepthRenderbuffer,_,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(G){t.bindTexture(i.TEXTURE_CUBE_MAP,X.__webglTexture),Ge(i.TEXTURE_CUBE_MAP,x);for(let ie=0;ie<6;ie++)if(x.mipmaps&&x.mipmaps.length>0)for(let Se=0;Se<x.mipmaps.length;Se++)pe(O.__webglFramebuffer[ie][Se],_,x,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,Se);else pe(O.__webglFramebuffer[ie],_,x,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,0);m(x)&&d(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Te){for(let ie=0,Se=J.length;ie<Se;ie++){let be=J[ie],$=n.get(be),ce=i.TEXTURE_2D;(_.isWebGL3DRenderTarget||_.isWebGLArrayRenderTarget)&&(ce=_.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ce,$.__webglTexture),Ge(ce,be),pe(O.__webglFramebuffer,_,be,i.COLOR_ATTACHMENT0+ie,ce,0),m(be)&&d(ce)}t.unbindTexture()}else{let ie=i.TEXTURE_2D;if((_.isWebGL3DRenderTarget||_.isWebGLArrayRenderTarget)&&(ie=_.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ie,X.__webglTexture),Ge(ie,x),x.mipmaps&&x.mipmaps.length>0)for(let Se=0;Se<x.mipmaps.length;Se++)pe(O.__webglFramebuffer[Se],_,x,i.COLOR_ATTACHMENT0,ie,Se);else pe(O.__webglFramebuffer,_,x,i.COLOR_ATTACHMENT0,ie,0);m(x)&&d(ie),t.unbindTexture()}_.depthBuffer&&Xe(_)}function ht(_){let x=_.textures;for(let O=0,X=x.length;O<X;O++){let J=x[O];if(m(J)){let G=E(_),Te=n.get(J).__webglTexture;t.bindTexture(G,Te),d(G),t.unbindTexture()}}}let Oe=[],Ue=[];function xe(_){if(_.samples>0){if(ve(_)===!1){let x=_.textures,O=_.width,X=_.height,J=i.COLOR_BUFFER_BIT,G=_.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Te=n.get(_),ie=x.length>1;if(ie)for(let be=0;be<x.length;be++)t.bindFramebuffer(i.FRAMEBUFFER,Te.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+be,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,Te.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+be,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,Te.__webglMultisampledFramebuffer);let Se=_.texture.mipmaps;Se&&Se.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Te.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Te.__webglFramebuffer);for(let be=0;be<x.length;be++){if(_.resolveDepthBuffer&&(_.depthBuffer&&(J|=i.DEPTH_BUFFER_BIT),_.stencilBuffer&&_.resolveStencilBuffer&&(J|=i.STENCIL_BUFFER_BIT)),ie){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Te.__webglColorRenderbuffer[be]);let $=n.get(x[be]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,$,0)}i.blitFramebuffer(0,0,O,X,0,0,O,X,J,i.NEAREST),l===!0&&(Oe.length=0,Ue.length=0,Oe.push(i.COLOR_ATTACHMENT0+be),_.depthBuffer&&_.resolveDepthBuffer===!1&&(Oe.push(G),Ue.push(G),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,Ue)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Oe))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ie)for(let be=0;be<x.length;be++){t.bindFramebuffer(i.FRAMEBUFFER,Te.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+be,i.RENDERBUFFER,Te.__webglColorRenderbuffer[be]);let $=n.get(x[be]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,Te.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+be,i.TEXTURE_2D,$,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Te.__webglMultisampledFramebuffer)}else if(_.depthBuffer&&_.resolveDepthBuffer===!1&&l){let x=_.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[x])}}}function ut(_){return Math.min(s.maxSamples,_.samples)}function ve(_){let x=n.get(_);return _.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&x.__useRenderToTexture!==!1}function Be(_){let x=o.render.frame;h.get(_)!==x&&(h.set(_,x),_.update())}function wt(_,x){let O=_.colorSpace,X=_.format,J=_.type;return _.isCompressedTexture===!0||_.isVideoTexture===!0||O!==Ui&&O!==jn&&(Ye.getTransfer(O)===je?(X!==un||J!==bn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",O)),x}function vt(_){return typeof HTMLImageElement<"u"&&_ instanceof HTMLImageElement?(c.width=_.naturalWidth||_.width,c.height=_.naturalHeight||_.height):typeof VideoFrame<"u"&&_ instanceof VideoFrame?(c.width=_.displayWidth,c.height=_.displayHeight):(c.width=_.width,c.height=_.height),c}this.allocateTextureUnit=k,this.resetTextureUnits=F,this.setTexture2D=Y,this.setTexture2DArray=W,this.setTexture3D=ne,this.setTextureCube=H,this.rebindTextures=Lt,this.setupRenderTarget=w,this.updateRenderTargetMipmap=ht,this.updateMultisampleRenderTarget=xe,this.setupDepthRenderbuffer=Xe,this.setupFrameBufferTexture=pe,this.useMultisampledRTT=ve}function Nx(i,e){function t(n,s=jn){let r,o=Ye.getTransfer(s);if(n===bn)return i.UNSIGNED_BYTE;if(n===Ma)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Sa)return i.UNSIGNED_SHORT_5_5_5_1;if(n===dc)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===pc)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===uc)return i.BYTE;if(n===fc)return i.SHORT;if(n===ws)return i.UNSIGNED_SHORT;if(n===ya)return i.INT;if(n===vi)return i.UNSIGNED_INT;if(n===Pn)return i.FLOAT;if(n===As)return i.HALF_FLOAT;if(n===mc)return i.ALPHA;if(n===gc)return i.RGB;if(n===un)return i.RGBA;if(n===fs)return i.DEPTH_COMPONENT;if(n===Cs)return i.DEPTH_STENCIL;if(n===xc)return i.RED;if(n===ba)return i.RED_INTEGER;if(n===vc)return i.RG;if(n===_a)return i.RG_INTEGER;if(n===Ta)return i.RGBA_INTEGER;if(n===Lr||n===Dr||n===Nr||n===Or)if(o===je)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Lr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Dr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Nr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Or)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Lr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Dr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Nr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Or)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Ea||n===wa||n===Aa||n===Ra)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Ea)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===wa)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Aa)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Ra)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Ca||n===Ia||n===Pa)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Ca||n===Ia)return o===je?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Pa)return o===je?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Ua||n===La||n===Da||n===Na||n===Oa||n===Fa||n===za||n===Ba||n===ka||n===Ha||n===Ga||n===Va||n===Wa||n===Xa)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Ua)return o===je?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===La)return o===je?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Da)return o===je?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Na)return o===je?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Oa)return o===je?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Fa)return o===je?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===za)return o===je?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Ba)return o===je?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ka)return o===je?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Ha)return o===je?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Ga)return o===je?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Va)return o===je?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Wa)return o===je?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Xa)return o===je?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Ya||n===Za||n===qa)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Ya)return o===je?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Za)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===qa)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Ja||n===Ka||n===ja||n===Qa)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Ja)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Ka)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===ja)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Qa)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Rs?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var Ox=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Fx=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,kc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new yr(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new en({vertexShader:Ox,fragmentShader:Fx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Zt(new Di(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Hc=class extends Xn{constructor(e,t){super();let n=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,u=null,p=null,f=null,g=null,v=typeof XRWebGLBinding<"u",m=new kc,d={},E=t.getContextAttributes(),T=null,M=null,R=[],A=[],I=new ye,D=null,b=new Rt;b.viewport=new Ke;let S=new Rt;S.viewport=new Ke;let U=[b,S],F=new oa,k=null,V=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let K=R[Z];return K===void 0&&(K=new xs,R[Z]=K),K.getTargetRaySpace()},this.getControllerGrip=function(Z){let K=R[Z];return K===void 0&&(K=new xs,R[Z]=K),K.getGripSpace()},this.getHand=function(Z){let K=R[Z];return K===void 0&&(K=new xs,R[Z]=K),K.getHandSpace()};function Y(Z){let K=A.indexOf(Z.inputSource);if(K===-1)return;let pe=R[K];pe!==void 0&&(pe.update(Z.inputSource,Z.frame,c||o),pe.dispatchEvent({type:Z.type,data:Z.inputSource}))}function W(){s.removeEventListener("select",Y),s.removeEventListener("selectstart",Y),s.removeEventListener("selectend",Y),s.removeEventListener("squeeze",Y),s.removeEventListener("squeezestart",Y),s.removeEventListener("squeezeend",Y),s.removeEventListener("end",W),s.removeEventListener("inputsourceschange",ne);for(let Z=0;Z<R.length;Z++){let K=A[Z];K!==null&&(A[Z]=null,R[Z].disconnect(K))}k=null,V=null,m.reset();for(let Z in d)delete d[Z];e.setRenderTarget(T),f=null,p=null,u=null,s=null,M=null,qe.stop(),n.isPresenting=!1,e.setPixelRatio(D),e.setSize(I.width,I.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){r=Z,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){a=Z,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(Z){c=Z},this.getBaseLayer=function(){return p!==null?p:f},this.getBinding=function(){return u===null&&v&&(u=new XRWebGLBinding(s,t)),u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(Z){if(s=Z,s!==null){if(T=e.getRenderTarget(),s.addEventListener("select",Y),s.addEventListener("selectstart",Y),s.addEventListener("selectend",Y),s.addEventListener("squeeze",Y),s.addEventListener("squeezestart",Y),s.addEventListener("squeezeend",Y),s.addEventListener("end",W),s.addEventListener("inputsourceschange",ne),E.xrCompatible!==!0&&await t.makeXRCompatible(),D=e.getPixelRatio(),e.getSize(I),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let pe=null,De=null,Ee=null;E.depth&&(Ee=E.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,pe=E.stencil?Cs:fs,De=E.stencil?Rs:vi);let Xe={colorFormat:t.RGBA8,depthFormat:Ee,scaleFactor:r};u=this.getBinding(),p=u.createProjectionLayer(Xe),s.updateRenderState({layers:[p]}),e.setPixelRatio(1),e.setSize(p.textureWidth,p.textureHeight,!1),M=new Rn(p.textureWidth,p.textureHeight,{format:un,type:bn,depthTexture:new vr(p.textureWidth,p.textureHeight,De,void 0,void 0,void 0,void 0,void 0,void 0,pe),stencilBuffer:E.stencil,colorSpace:e.outputColorSpace,samples:E.antialias?4:0,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}else{let pe={antialias:E.antialias,alpha:!0,depth:E.depth,stencil:E.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,pe),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),M=new Rn(f.framebufferWidth,f.framebufferHeight,{format:un,type:bn,colorSpace:e.outputColorSpace,stencilBuffer:E.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),qe.setContext(s),qe.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function ne(Z){for(let K=0;K<Z.removed.length;K++){let pe=Z.removed[K],De=A.indexOf(pe);De>=0&&(A[De]=null,R[De].disconnect(pe))}for(let K=0;K<Z.added.length;K++){let pe=Z.added[K],De=A.indexOf(pe);if(De===-1){for(let Xe=0;Xe<R.length;Xe++)if(Xe>=A.length){A.push(pe),De=Xe;break}else if(A[Xe]===null){A[Xe]=pe,De=Xe;break}if(De===-1)break}let Ee=R[De];Ee&&Ee.connect(pe)}}let H=new C,oe=new C;function he(Z,K,pe){H.setFromMatrixPosition(K.matrixWorld),oe.setFromMatrixPosition(pe.matrixWorld);let De=H.distanceTo(oe),Ee=K.projectionMatrix.elements,Xe=pe.projectionMatrix.elements,Lt=Ee[14]/(Ee[10]-1),w=Ee[14]/(Ee[10]+1),ht=(Ee[9]+1)/Ee[5],Oe=(Ee[9]-1)/Ee[5],Ue=(Ee[8]-1)/Ee[0],xe=(Xe[8]+1)/Xe[0],ut=Lt*Ue,ve=Lt*xe,Be=De/(-Ue+xe),wt=Be*-Ue;if(K.matrixWorld.decompose(Z.position,Z.quaternion,Z.scale),Z.translateX(wt),Z.translateZ(Be),Z.matrixWorld.compose(Z.position,Z.quaternion,Z.scale),Z.matrixWorldInverse.copy(Z.matrixWorld).invert(),Ee[10]===-1)Z.projectionMatrix.copy(K.projectionMatrix),Z.projectionMatrixInverse.copy(K.projectionMatrixInverse);else{let vt=Lt+Be,_=w+Be,x=ut-wt,O=ve+(De-wt),X=ht*w/_*vt,J=Oe*w/_*vt;Z.projectionMatrix.makePerspective(x,O,X,J,vt,_),Z.projectionMatrixInverse.copy(Z.projectionMatrix).invert()}}function we(Z,K){K===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(K.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(s===null)return;let K=Z.near,pe=Z.far;m.texture!==null&&(m.depthNear>0&&(K=m.depthNear),m.depthFar>0&&(pe=m.depthFar)),F.near=S.near=b.near=K,F.far=S.far=b.far=pe,(k!==F.near||V!==F.far)&&(s.updateRenderState({depthNear:F.near,depthFar:F.far}),k=F.near,V=F.far),F.layers.mask=Z.layers.mask|6,b.layers.mask=F.layers.mask&3,S.layers.mask=F.layers.mask&5;let De=Z.parent,Ee=F.cameras;we(F,De);for(let Xe=0;Xe<Ee.length;Xe++)we(Ee[Xe],De);Ee.length===2?he(F,b,S):F.projectionMatrix.copy(b.projectionMatrix),Ge(Z,F,De)};function Ge(Z,K,pe){pe===null?Z.matrix.copy(K.matrixWorld):(Z.matrix.copy(pe.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(K.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(K.projectionMatrix),Z.projectionMatrixInverse.copy(K.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=No*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return F},this.getFoveation=function(){if(!(p===null&&f===null))return l},this.setFoveation=function(Z){l=Z,p!==null&&(p.fixedFoveation=Z),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Z)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(F)},this.getCameraTexture=function(Z){return d[Z]};let st=null;function ct(Z,K){if(h=K.getViewerPose(c||o),g=K,h!==null){let pe=h.views;f!==null&&(e.setRenderTargetFramebuffer(M,f.framebuffer),e.setRenderTarget(M));let De=!1;pe.length!==F.cameras.length&&(F.cameras.length=0,De=!0);for(let w=0;w<pe.length;w++){let ht=pe[w],Oe=null;if(f!==null)Oe=f.getViewport(ht);else{let xe=u.getViewSubImage(p,ht);Oe=xe.viewport,w===0&&(e.setRenderTargetTextures(M,xe.colorTexture,xe.depthStencilTexture),e.setRenderTarget(M))}let Ue=U[w];Ue===void 0&&(Ue=new Rt,Ue.layers.enable(w),Ue.viewport=new Ke,U[w]=Ue),Ue.matrix.fromArray(ht.transform.matrix),Ue.matrix.decompose(Ue.position,Ue.quaternion,Ue.scale),Ue.projectionMatrix.fromArray(ht.projectionMatrix),Ue.projectionMatrixInverse.copy(Ue.projectionMatrix).invert(),Ue.viewport.set(Oe.x,Oe.y,Oe.width,Oe.height),w===0&&(F.matrix.copy(Ue.matrix),F.matrix.decompose(F.position,F.quaternion,F.scale)),De===!0&&F.cameras.push(Ue)}let Ee=s.enabledFeatures;if(Ee&&Ee.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&v){u=n.getBinding();let w=u.getDepthInformation(pe[0]);w&&w.isValid&&w.texture&&m.init(w,s.renderState)}if(Ee&&Ee.includes("camera-access")&&v){e.state.unbindTexture(),u=n.getBinding();for(let w=0;w<pe.length;w++){let ht=pe[w].camera;if(ht){let Oe=d[ht];Oe||(Oe=new yr,d[ht]=Oe);let Ue=u.getCameraImage(ht);Oe.sourceTexture=Ue}}}}for(let pe=0;pe<R.length;pe++){let De=A[pe],Ee=R[pe];De!==null&&Ee!==void 0&&Ee.update(De,K,c||o)}st&&st(Z,K),K.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:K}),g=null}let qe=new df;qe.setAnimationLoop(ct),this.setAnimationLoop=function(Z){st=Z},this.dispose=function(){}}},ki=new Sn,zx=new lt;function Bx(i,e){function t(m,d){m.matrixAutoUpdate===!0&&m.updateMatrix(),d.value.copy(m.matrix)}function n(m,d){d.color.getRGB(m.fogColor.value,_c(i)),d.isFog?(m.fogNear.value=d.near,m.fogFar.value=d.far):d.isFogExp2&&(m.fogDensity.value=d.density)}function s(m,d,E,T,M){d.isMeshBasicMaterial||d.isMeshLambertMaterial?r(m,d):d.isMeshToonMaterial?(r(m,d),u(m,d)):d.isMeshPhongMaterial?(r(m,d),h(m,d)):d.isMeshStandardMaterial?(r(m,d),p(m,d),d.isMeshPhysicalMaterial&&f(m,d,M)):d.isMeshMatcapMaterial?(r(m,d),g(m,d)):d.isMeshDepthMaterial?r(m,d):d.isMeshDistanceMaterial?(r(m,d),v(m,d)):d.isMeshNormalMaterial?r(m,d):d.isLineBasicMaterial?(o(m,d),d.isLineDashedMaterial&&a(m,d)):d.isPointsMaterial?l(m,d,E,T):d.isSpriteMaterial?c(m,d):d.isShadowMaterial?(m.color.value.copy(d.color),m.opacity.value=d.opacity):d.isShaderMaterial&&(d.uniformsNeedUpdate=!1)}function r(m,d){m.opacity.value=d.opacity,d.color&&m.diffuse.value.copy(d.color),d.emissive&&m.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity),d.map&&(m.map.value=d.map,t(d.map,m.mapTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,t(d.alphaMap,m.alphaMapTransform)),d.bumpMap&&(m.bumpMap.value=d.bumpMap,t(d.bumpMap,m.bumpMapTransform),m.bumpScale.value=d.bumpScale,d.side===Wt&&(m.bumpScale.value*=-1)),d.normalMap&&(m.normalMap.value=d.normalMap,t(d.normalMap,m.normalMapTransform),m.normalScale.value.copy(d.normalScale),d.side===Wt&&m.normalScale.value.negate()),d.displacementMap&&(m.displacementMap.value=d.displacementMap,t(d.displacementMap,m.displacementMapTransform),m.displacementScale.value=d.displacementScale,m.displacementBias.value=d.displacementBias),d.emissiveMap&&(m.emissiveMap.value=d.emissiveMap,t(d.emissiveMap,m.emissiveMapTransform)),d.specularMap&&(m.specularMap.value=d.specularMap,t(d.specularMap,m.specularMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest);let E=e.get(d),T=E.envMap,M=E.envMapRotation;T&&(m.envMap.value=T,ki.copy(M),ki.x*=-1,ki.y*=-1,ki.z*=-1,T.isCubeTexture&&T.isRenderTargetTexture===!1&&(ki.y*=-1,ki.z*=-1),m.envMapRotation.value.setFromMatrix4(zx.makeRotationFromEuler(ki)),m.flipEnvMap.value=T.isCubeTexture&&T.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=d.reflectivity,m.ior.value=d.ior,m.refractionRatio.value=d.refractionRatio),d.lightMap&&(m.lightMap.value=d.lightMap,m.lightMapIntensity.value=d.lightMapIntensity,t(d.lightMap,m.lightMapTransform)),d.aoMap&&(m.aoMap.value=d.aoMap,m.aoMapIntensity.value=d.aoMapIntensity,t(d.aoMap,m.aoMapTransform))}function o(m,d){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,d.map&&(m.map.value=d.map,t(d.map,m.mapTransform))}function a(m,d){m.dashSize.value=d.dashSize,m.totalSize.value=d.dashSize+d.gapSize,m.scale.value=d.scale}function l(m,d,E,T){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,m.size.value=d.size*E,m.scale.value=T*.5,d.map&&(m.map.value=d.map,t(d.map,m.uvTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,t(d.alphaMap,m.alphaMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest)}function c(m,d){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,m.rotation.value=d.rotation,d.map&&(m.map.value=d.map,t(d.map,m.mapTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,t(d.alphaMap,m.alphaMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest)}function h(m,d){m.specular.value.copy(d.specular),m.shininess.value=Math.max(d.shininess,1e-4)}function u(m,d){d.gradientMap&&(m.gradientMap.value=d.gradientMap)}function p(m,d){m.metalness.value=d.metalness,d.metalnessMap&&(m.metalnessMap.value=d.metalnessMap,t(d.metalnessMap,m.metalnessMapTransform)),m.roughness.value=d.roughness,d.roughnessMap&&(m.roughnessMap.value=d.roughnessMap,t(d.roughnessMap,m.roughnessMapTransform)),d.envMap&&(m.envMapIntensity.value=d.envMapIntensity)}function f(m,d,E){m.ior.value=d.ior,d.sheen>0&&(m.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen),m.sheenRoughness.value=d.sheenRoughness,d.sheenColorMap&&(m.sheenColorMap.value=d.sheenColorMap,t(d.sheenColorMap,m.sheenColorMapTransform)),d.sheenRoughnessMap&&(m.sheenRoughnessMap.value=d.sheenRoughnessMap,t(d.sheenRoughnessMap,m.sheenRoughnessMapTransform))),d.clearcoat>0&&(m.clearcoat.value=d.clearcoat,m.clearcoatRoughness.value=d.clearcoatRoughness,d.clearcoatMap&&(m.clearcoatMap.value=d.clearcoatMap,t(d.clearcoatMap,m.clearcoatMapTransform)),d.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=d.clearcoatRoughnessMap,t(d.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),d.clearcoatNormalMap&&(m.clearcoatNormalMap.value=d.clearcoatNormalMap,t(d.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(d.clearcoatNormalScale),d.side===Wt&&m.clearcoatNormalScale.value.negate())),d.dispersion>0&&(m.dispersion.value=d.dispersion),d.iridescence>0&&(m.iridescence.value=d.iridescence,m.iridescenceIOR.value=d.iridescenceIOR,m.iridescenceThicknessMinimum.value=d.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=d.iridescenceThicknessRange[1],d.iridescenceMap&&(m.iridescenceMap.value=d.iridescenceMap,t(d.iridescenceMap,m.iridescenceMapTransform)),d.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=d.iridescenceThicknessMap,t(d.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),d.transmission>0&&(m.transmission.value=d.transmission,m.transmissionSamplerMap.value=E.texture,m.transmissionSamplerSize.value.set(E.width,E.height),d.transmissionMap&&(m.transmissionMap.value=d.transmissionMap,t(d.transmissionMap,m.transmissionMapTransform)),m.thickness.value=d.thickness,d.thicknessMap&&(m.thicknessMap.value=d.thicknessMap,t(d.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=d.attenuationDistance,m.attenuationColor.value.copy(d.attenuationColor)),d.anisotropy>0&&(m.anisotropyVector.value.set(d.anisotropy*Math.cos(d.anisotropyRotation),d.anisotropy*Math.sin(d.anisotropyRotation)),d.anisotropyMap&&(m.anisotropyMap.value=d.anisotropyMap,t(d.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=d.specularIntensity,m.specularColor.value.copy(d.specularColor),d.specularColorMap&&(m.specularColorMap.value=d.specularColorMap,t(d.specularColorMap,m.specularColorMapTransform)),d.specularIntensityMap&&(m.specularIntensityMap.value=d.specularIntensityMap,t(d.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,d){d.matcap&&(m.matcap.value=d.matcap)}function v(m,d){let E=e.get(d).light;m.referencePosition.value.setFromMatrixPosition(E.matrixWorld),m.nearDistance.value=E.shadow.camera.near,m.farDistance.value=E.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function kx(i,e,t,n){let s={},r={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(E,T){let M=T.program;n.uniformBlockBinding(E,M)}function c(E,T){let M=s[E.id];M===void 0&&(g(E),M=h(E),s[E.id]=M,E.addEventListener("dispose",m));let R=T.program;n.updateUBOMapping(E,R);let A=e.render.frame;r[E.id]!==A&&(p(E),r[E.id]=A)}function h(E){let T=u();E.__bindingPointIndex=T;let M=i.createBuffer(),R=E.__size,A=E.usage;return i.bindBuffer(i.UNIFORM_BUFFER,M),i.bufferData(i.UNIFORM_BUFFER,R,A),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,T,M),M}function u(){for(let E=0;E<a;E++)if(o.indexOf(E)===-1)return o.push(E),E;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function p(E){let T=s[E.id],M=E.uniforms,R=E.__cache;i.bindBuffer(i.UNIFORM_BUFFER,T);for(let A=0,I=M.length;A<I;A++){let D=Array.isArray(M[A])?M[A]:[M[A]];for(let b=0,S=D.length;b<S;b++){let U=D[b];if(f(U,A,b,R)===!0){let F=U.__offset,k=Array.isArray(U.value)?U.value:[U.value],V=0;for(let Y=0;Y<k.length;Y++){let W=k[Y],ne=v(W);typeof W=="number"||typeof W=="boolean"?(U.__data[0]=W,i.bufferSubData(i.UNIFORM_BUFFER,F+V,U.__data)):W.isMatrix3?(U.__data[0]=W.elements[0],U.__data[1]=W.elements[1],U.__data[2]=W.elements[2],U.__data[3]=0,U.__data[4]=W.elements[3],U.__data[5]=W.elements[4],U.__data[6]=W.elements[5],U.__data[7]=0,U.__data[8]=W.elements[6],U.__data[9]=W.elements[7],U.__data[10]=W.elements[8],U.__data[11]=0):(W.toArray(U.__data,V),V+=ne.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,F,U.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(E,T,M,R){let A=E.value,I=T+"_"+M;if(R[I]===void 0)return typeof A=="number"||typeof A=="boolean"?R[I]=A:R[I]=A.clone(),!0;{let D=R[I];if(typeof A=="number"||typeof A=="boolean"){if(D!==A)return R[I]=A,!0}else if(D.equals(A)===!1)return D.copy(A),!0}return!1}function g(E){let T=E.uniforms,M=0,R=16;for(let I=0,D=T.length;I<D;I++){let b=Array.isArray(T[I])?T[I]:[T[I]];for(let S=0,U=b.length;S<U;S++){let F=b[S],k=Array.isArray(F.value)?F.value:[F.value];for(let V=0,Y=k.length;V<Y;V++){let W=k[V],ne=v(W),H=M%R,oe=H%ne.boundary,he=H+oe;M+=oe,he!==0&&R-he<ne.storage&&(M+=R-he),F.__data=new Float32Array(ne.storage/Float32Array.BYTES_PER_ELEMENT),F.__offset=M,M+=ne.storage}}}let A=M%R;return A>0&&(M+=R-A),E.__size=M,E.__cache={},this}function v(E){let T={boundary:0,storage:0};return typeof E=="number"||typeof E=="boolean"?(T.boundary=4,T.storage=4):E.isVector2?(T.boundary=8,T.storage=8):E.isVector3||E.isColor?(T.boundary=16,T.storage=12):E.isVector4?(T.boundary=16,T.storage=16):E.isMatrix3?(T.boundary=48,T.storage=48):E.isMatrix4?(T.boundary=64,T.storage=64):E.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",E),T}function m(E){let T=E.target;T.removeEventListener("dispose",m);let M=o.indexOf(T.__bindingPointIndex);o.splice(M,1),i.deleteBuffer(s[T.id]),delete s[T.id],delete r[T.id]}function d(){for(let E in s)i.deleteBuffer(s[E]);o=[],s={},r={}}return{bind:l,update:c,dispose:d}}var il=class{constructor(e={}){let{canvas:t=Fu(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:p=!1}=e;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=o;let g=new Uint32Array(4),v=new Int32Array(4),m=null,d=null,E=[],T=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Kn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let M=this,R=!1;this._outputColorSpace=Vt;let A=0,I=0,D=null,b=-1,S=null,U=new Ke,F=new Ke,k=null,V=new ke(0),Y=0,W=t.width,ne=t.height,H=1,oe=null,he=null,we=new Ke(0,0,W,ne),Ge=new Ke(0,0,W,ne),st=!1,ct=new Ms,qe=!1,Z=!1,K=new lt,pe=new C,De=new Ke,Ee={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Xe=!1;function Lt(){return D===null?H:1}let w=n;function ht(y,L){return t.getContext(y,L)}try{let y={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"180"}`),t.addEventListener("webglcontextlost",se,!1),t.addEventListener("webglcontextrestored",fe,!1),t.addEventListener("webglcontextcreationerror",j,!1),w===null){let L="webgl2";if(w=ht(L,y),w===null)throw ht(L)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(y){throw console.error("THREE.WebGLRenderer: "+y.message),y}let Oe,Ue,xe,ut,ve,Be,wt,vt,_,x,O,X,J,G,Te,ie,Se,be,$,ce,Pe,_e,ae,ze;function P(){Oe=new sg(w),Oe.init(),_e=new Nx(w,Oe),Ue=new j0(w,Oe,e,_e),xe=new Lx(w,Oe),Ue.reversedDepthBuffer&&p&&xe.buffers.depth.setReversed(!0),ut=new ag(w),ve=new Mx,Be=new Dx(w,Oe,xe,ve,Ue,_e,ut),wt=new $0(M),vt=new ig(M),_=new dp(w),ae=new J0(w,_),x=new rg(w,_,ut,ae),O=new cg(w,x,_,ut),$=new lg(w,Ue,Be),ie=new Q0(ve),X=new yx(M,wt,vt,Oe,Ue,ae,ie),J=new Bx(M,ve),G=new bx,Te=new Rx(Oe),be=new q0(M,wt,vt,xe,O,f,l),Se=new Px(M,O,Ue),ze=new kx(w,ut,Ue,xe),ce=new K0(w,Oe,ut),Pe=new og(w,Oe,ut),ut.programs=X.programs,M.capabilities=Ue,M.extensions=Oe,M.properties=ve,M.renderLists=G,M.shadowMap=Se,M.state=xe,M.info=ut}P();let ee=new Hc(M,w);this.xr=ee,this.getContext=function(){return w},this.getContextAttributes=function(){return w.getContextAttributes()},this.forceContextLoss=function(){let y=Oe.get("WEBGL_lose_context");y&&y.loseContext()},this.forceContextRestore=function(){let y=Oe.get("WEBGL_lose_context");y&&y.restoreContext()},this.getPixelRatio=function(){return H},this.setPixelRatio=function(y){y!==void 0&&(H=y,this.setSize(W,ne,!1))},this.getSize=function(y){return y.set(W,ne)},this.setSize=function(y,L,z=!0){if(ee.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}W=y,ne=L,t.width=Math.floor(y*H),t.height=Math.floor(L*H),z===!0&&(t.style.width=y+"px",t.style.height=L+"px"),this.setViewport(0,0,y,L)},this.getDrawingBufferSize=function(y){return y.set(W*H,ne*H).floor()},this.setDrawingBufferSize=function(y,L,z){W=y,ne=L,H=z,t.width=Math.floor(y*z),t.height=Math.floor(L*z),this.setViewport(0,0,y,L)},this.getCurrentViewport=function(y){return y.copy(U)},this.getViewport=function(y){return y.copy(we)},this.setViewport=function(y,L,z,B){y.isVector4?we.set(y.x,y.y,y.z,y.w):we.set(y,L,z,B),xe.viewport(U.copy(we).multiplyScalar(H).round())},this.getScissor=function(y){return y.copy(Ge)},this.setScissor=function(y,L,z,B){y.isVector4?Ge.set(y.x,y.y,y.z,y.w):Ge.set(y,L,z,B),xe.scissor(F.copy(Ge).multiplyScalar(H).round())},this.getScissorTest=function(){return st},this.setScissorTest=function(y){xe.setScissorTest(st=y)},this.setOpaqueSort=function(y){oe=y},this.setTransparentSort=function(y){he=y},this.getClearColor=function(y){return y.copy(be.getClearColor())},this.setClearColor=function(){be.setClearColor(...arguments)},this.getClearAlpha=function(){return be.getClearAlpha()},this.setClearAlpha=function(){be.setClearAlpha(...arguments)},this.clear=function(y=!0,L=!0,z=!0){let B=0;if(y){let N=!1;if(D!==null){let Q=D.texture.format;N=Q===Ta||Q===_a||Q===ba}if(N){let Q=D.texture.type,le=Q===bn||Q===vi||Q===ws||Q===Rs||Q===Ma||Q===Sa,me=be.getClearColor(),ue=be.getClearAlpha(),Ie=me.r,Le=me.g,Ae=me.b;le?(g[0]=Ie,g[1]=Le,g[2]=Ae,g[3]=ue,w.clearBufferuiv(w.COLOR,0,g)):(v[0]=Ie,v[1]=Le,v[2]=Ae,v[3]=ue,w.clearBufferiv(w.COLOR,0,v))}else B|=w.COLOR_BUFFER_BIT}L&&(B|=w.DEPTH_BUFFER_BIT),z&&(B|=w.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),w.clear(B)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",se,!1),t.removeEventListener("webglcontextrestored",fe,!1),t.removeEventListener("webglcontextcreationerror",j,!1),be.dispose(),G.dispose(),Te.dispose(),ve.dispose(),wt.dispose(),vt.dispose(),O.dispose(),ae.dispose(),ze.dispose(),X.dispose(),ee.dispose(),ee.removeEventListener("sessionstart",En),ee.removeEventListener("sessionend",Sh),_i.stop()};function se(y){y.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),R=!0}function fe(){console.log("THREE.WebGLRenderer: Context Restored."),R=!1;let y=ut.autoReset,L=Se.enabled,z=Se.autoUpdate,B=Se.needsUpdate,N=Se.type;P(),ut.autoReset=y,Se.enabled=L,Se.autoUpdate=z,Se.needsUpdate=B,Se.type=N}function j(y){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",y.statusMessage)}function q(y){let L=y.target;L.removeEventListener("dispose",q),ge(L)}function ge(y){Ne(y),ve.remove(y)}function Ne(y){let L=ve.get(y).programs;L!==void 0&&(L.forEach(function(z){X.releaseProgram(z)}),y.isShaderMaterial&&X.releaseShaderCache(y))}this.renderBufferDirect=function(y,L,z,B,N,Q){L===null&&(L=Ee);let le=N.isMesh&&N.matrixWorld.determinant()<0,me=gd(y,L,z,B,N);xe.setMaterial(B,le);let ue=z.index,Ie=1;if(B.wireframe===!0){if(ue=x.getWireframeAttribute(z),ue===void 0)return;Ie=2}let Le=z.drawRange,Ae=z.attributes.position,We=Le.start*Ie,Qe=(Le.start+Le.count)*Ie;Q!==null&&(We=Math.max(We,Q.start*Ie),Qe=Math.min(Qe,(Q.start+Q.count)*Ie)),ue!==null?(We=Math.max(We,0),Qe=Math.min(Qe,ue.count)):Ae!=null&&(We=Math.max(We,0),Qe=Math.min(Qe,Ae.count));let mt=Qe-We;if(mt<0||mt===1/0)return;ae.setup(N,B,me,z,ue);let ot,tt=ce;if(ue!==null&&(ot=_.get(ue),tt=Pe,tt.setIndex(ot)),N.isMesh)B.wireframe===!0?(xe.setLineWidth(B.wireframeLinewidth*Lt()),tt.setMode(w.LINES)):tt.setMode(w.TRIANGLES);else if(N.isLine){let Re=B.linewidth;Re===void 0&&(Re=1),xe.setLineWidth(Re*Lt()),N.isLineSegments?tt.setMode(w.LINES):N.isLineLoop?tt.setMode(w.LINE_LOOP):tt.setMode(w.LINE_STRIP)}else N.isPoints?tt.setMode(w.POINTS):N.isSprite&&tt.setMode(w.TRIANGLES);if(N.isBatchedMesh)if(N._multiDrawInstances!==null)ds("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),tt.renderMultiDrawInstances(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount,N._multiDrawInstances);else if(Oe.get("WEBGL_multi_draw"))tt.renderMultiDraw(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount);else{let Re=N._multiDrawStarts,ft=N._multiDrawCounts,Ze=N._multiDrawCount,Kt=ue?_.get(ue).bytesPerElement:1,Zi=ve.get(B).currentProgram.getUniforms();for(let jt=0;jt<Ze;jt++)Zi.setValue(w,"_gl_DrawID",jt),tt.render(Re[jt]/Kt,ft[jt])}else if(N.isInstancedMesh)tt.renderInstances(We,mt,N.count);else if(z.isInstancedBufferGeometry){let Re=z._maxInstanceCount!==void 0?z._maxInstanceCount:1/0,ft=Math.min(z.instanceCount,Re);tt.renderInstances(We,mt,ft)}else tt.render(We,mt)};function rt(y,L,z){y.transparent===!0&&y.side===qt&&y.forceSinglePass===!1?(y.side=Wt,y.needsUpdate=!0,ro(y,L,z),y.side=Wn,y.needsUpdate=!0,ro(y,L,z),y.side=qt):ro(y,L,z)}this.compile=function(y,L,z=null){z===null&&(z=y),d=Te.get(z),d.init(L),T.push(d),z.traverseVisible(function(N){N.isLight&&N.layers.test(L.layers)&&(d.pushLight(N),N.castShadow&&d.pushShadow(N))}),y!==z&&y.traverseVisible(function(N){N.isLight&&N.layers.test(L.layers)&&(d.pushLight(N),N.castShadow&&d.pushShadow(N))}),d.setupLights();let B=new Set;return y.traverse(function(N){if(!(N.isMesh||N.isPoints||N.isLine||N.isSprite))return;let Q=N.material;if(Q)if(Array.isArray(Q))for(let le=0;le<Q.length;le++){let me=Q[le];rt(me,z,N),B.add(me)}else rt(Q,z,N),B.add(Q)}),d=T.pop(),B},this.compileAsync=function(y,L,z=null){let B=this.compile(y,L,z);return new Promise(N=>{function Q(){if(B.forEach(function(le){ve.get(le).currentProgram.isReady()&&B.delete(le)}),B.size===0){N(y);return}setTimeout(Q,10)}Oe.get("KHR_parallel_shader_compile")!==null?Q():setTimeout(Q,10)})};let Je=null;function Nn(y){Je&&Je(y)}function En(){_i.stop()}function Sh(){_i.start()}let _i=new df;_i.setAnimationLoop(Nn),typeof self<"u"&&_i.setContext(self),this.setAnimationLoop=function(y){Je=y,ee.setAnimationLoop(y),y===null?_i.stop():_i.start()},ee.addEventListener("sessionstart",En),ee.addEventListener("sessionend",Sh),this.render=function(y,L){if(L!==void 0&&L.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(R===!0)return;if(y.matrixWorldAutoUpdate===!0&&y.updateMatrixWorld(),L.parent===null&&L.matrixWorldAutoUpdate===!0&&L.updateMatrixWorld(),ee.enabled===!0&&ee.isPresenting===!0&&(ee.cameraAutoUpdate===!0&&ee.updateCamera(L),L=ee.getCamera()),y.isScene===!0&&y.onBeforeRender(M,y,L,D),d=Te.get(y,T.length),d.init(L),T.push(d),K.multiplyMatrices(L.projectionMatrix,L.matrixWorldInverse),ct.setFromProjectionMatrix(K,yn,L.reversedDepth),Z=this.localClippingEnabled,qe=ie.init(this.clippingPlanes,Z),m=G.get(y,E.length),m.init(),E.push(m),ee.enabled===!0&&ee.isPresenting===!0){let Q=M.xr.getDepthSensingMesh();Q!==null&&Sl(Q,L,-1/0,M.sortObjects)}Sl(y,L,0,M.sortObjects),m.finish(),M.sortObjects===!0&&m.sort(oe,he),Xe=ee.enabled===!1||ee.isPresenting===!1||ee.hasDepthSensing()===!1,Xe&&be.addToRenderList(m,y),this.info.render.frame++,qe===!0&&ie.beginShadows();let z=d.state.shadowsArray;Se.render(z,y,L),qe===!0&&ie.endShadows(),this.info.autoReset===!0&&this.info.reset();let B=m.opaque,N=m.transmissive;if(d.setupLights(),L.isArrayCamera){let Q=L.cameras;if(N.length>0)for(let le=0,me=Q.length;le<me;le++){let ue=Q[le];_h(B,N,y,ue)}Xe&&be.render(y);for(let le=0,me=Q.length;le<me;le++){let ue=Q[le];bh(m,y,ue,ue.viewport)}}else N.length>0&&_h(B,N,y,L),Xe&&be.render(y),bh(m,y,L);D!==null&&I===0&&(Be.updateMultisampleRenderTarget(D),Be.updateRenderTargetMipmap(D)),y.isScene===!0&&y.onAfterRender(M,y,L),ae.resetDefaultState(),b=-1,S=null,T.pop(),T.length>0?(d=T[T.length-1],qe===!0&&ie.setGlobalState(M.clippingPlanes,d.state.camera)):d=null,E.pop(),E.length>0?m=E[E.length-1]:m=null};function Sl(y,L,z,B){if(y.visible===!1)return;if(y.layers.test(L.layers)){if(y.isGroup)z=y.renderOrder;else if(y.isLOD)y.autoUpdate===!0&&y.update(L);else if(y.isLight)d.pushLight(y),y.castShadow&&d.pushShadow(y);else if(y.isSprite){if(!y.frustumCulled||ct.intersectsSprite(y)){B&&De.setFromMatrixPosition(y.matrixWorld).applyMatrix4(K);let le=O.update(y),me=y.material;me.visible&&m.push(y,le,me,z,De.z,null)}}else if((y.isMesh||y.isLine||y.isPoints)&&(!y.frustumCulled||ct.intersectsObject(y))){let le=O.update(y),me=y.material;if(B&&(y.boundingSphere!==void 0?(y.boundingSphere===null&&y.computeBoundingSphere(),De.copy(y.boundingSphere.center)):(le.boundingSphere===null&&le.computeBoundingSphere(),De.copy(le.boundingSphere.center)),De.applyMatrix4(y.matrixWorld).applyMatrix4(K)),Array.isArray(me)){let ue=le.groups;for(let Ie=0,Le=ue.length;Ie<Le;Ie++){let Ae=ue[Ie],We=me[Ae.materialIndex];We&&We.visible&&m.push(y,le,We,z,De.z,Ae)}}else me.visible&&m.push(y,le,me,z,De.z,null)}}let Q=y.children;for(let le=0,me=Q.length;le<me;le++)Sl(Q[le],L,z,B)}function bh(y,L,z,B){let N=y.opaque,Q=y.transmissive,le=y.transparent;d.setupLightsView(z),qe===!0&&ie.setGlobalState(M.clippingPlanes,z),B&&xe.viewport(U.copy(B)),N.length>0&&so(N,L,z),Q.length>0&&so(Q,L,z),le.length>0&&so(le,L,z),xe.buffers.depth.setTest(!0),xe.buffers.depth.setMask(!0),xe.buffers.color.setMask(!0),xe.setPolygonOffset(!1)}function _h(y,L,z,B){if((z.isScene===!0?z.overrideMaterial:null)!==null)return;d.state.transmissionRenderTarget[B.id]===void 0&&(d.state.transmissionRenderTarget[B.id]=new Rn(1,1,{generateMipmaps:!0,type:Oe.has("EXT_color_buffer_half_float")||Oe.has("EXT_color_buffer_float")?As:bn,minFilter:xi,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Ye.workingColorSpace}));let Q=d.state.transmissionRenderTarget[B.id],le=B.viewport||U;Q.setSize(le.z*M.transmissionResolutionScale,le.w*M.transmissionResolutionScale);let me=M.getRenderTarget(),ue=M.getActiveCubeFace(),Ie=M.getActiveMipmapLevel();M.setRenderTarget(Q),M.getClearColor(V),Y=M.getClearAlpha(),Y<1&&M.setClearColor(16777215,.5),M.clear(),Xe&&be.render(z);let Le=M.toneMapping;M.toneMapping=Kn;let Ae=B.viewport;if(B.viewport!==void 0&&(B.viewport=void 0),d.setupLightsView(B),qe===!0&&ie.setGlobalState(M.clippingPlanes,B),so(y,z,B),Be.updateMultisampleRenderTarget(Q),Be.updateRenderTargetMipmap(Q),Oe.has("WEBGL_multisampled_render_to_texture")===!1){let We=!1;for(let Qe=0,mt=L.length;Qe<mt;Qe++){let ot=L[Qe],tt=ot.object,Re=ot.geometry,ft=ot.material,Ze=ot.group;if(ft.side===qt&&tt.layers.test(B.layers)){let Kt=ft.side;ft.side=Wt,ft.needsUpdate=!0,Th(tt,z,B,Re,ft,Ze),ft.side=Kt,ft.needsUpdate=!0,We=!0}}We===!0&&(Be.updateMultisampleRenderTarget(Q),Be.updateRenderTargetMipmap(Q))}M.setRenderTarget(me,ue,Ie),M.setClearColor(V,Y),Ae!==void 0&&(B.viewport=Ae),M.toneMapping=Le}function so(y,L,z){let B=L.isScene===!0?L.overrideMaterial:null;for(let N=0,Q=y.length;N<Q;N++){let le=y[N],me=le.object,ue=le.geometry,Ie=le.group,Le=le.material;Le.allowOverride===!0&&B!==null&&(Le=B),me.layers.test(z.layers)&&Th(me,L,z,ue,Le,Ie)}}function Th(y,L,z,B,N,Q){y.onBeforeRender(M,L,z,B,N,Q),y.modelViewMatrix.multiplyMatrices(z.matrixWorldInverse,y.matrixWorld),y.normalMatrix.getNormalMatrix(y.modelViewMatrix),N.onBeforeRender(M,L,z,B,y,Q),N.transparent===!0&&N.side===qt&&N.forceSinglePass===!1?(N.side=Wt,N.needsUpdate=!0,M.renderBufferDirect(z,L,B,N,y,Q),N.side=Wn,N.needsUpdate=!0,M.renderBufferDirect(z,L,B,N,y,Q),N.side=qt):M.renderBufferDirect(z,L,B,N,y,Q),y.onAfterRender(M,L,z,B,N,Q)}function ro(y,L,z){L.isScene!==!0&&(L=Ee);let B=ve.get(y),N=d.state.lights,Q=d.state.shadowsArray,le=N.state.version,me=X.getParameters(y,N.state,Q,L,z),ue=X.getProgramCacheKey(me),Ie=B.programs;B.environment=y.isMeshStandardMaterial?L.environment:null,B.fog=L.fog,B.envMap=(y.isMeshStandardMaterial?vt:wt).get(y.envMap||B.environment),B.envMapRotation=B.environment!==null&&y.envMap===null?L.environmentRotation:y.envMapRotation,Ie===void 0&&(y.addEventListener("dispose",q),Ie=new Map,B.programs=Ie);let Le=Ie.get(ue);if(Le!==void 0){if(B.currentProgram===Le&&B.lightsStateVersion===le)return wh(y,me),Le}else me.uniforms=X.getUniforms(y),y.onBeforeCompile(me,M),Le=X.acquireProgram(me,ue),Ie.set(ue,Le),B.uniforms=me.uniforms;let Ae=B.uniforms;return(!y.isShaderMaterial&&!y.isRawShaderMaterial||y.clipping===!0)&&(Ae.clippingPlanes=ie.uniform),wh(y,me),B.needsLights=vd(y),B.lightsStateVersion=le,B.needsLights&&(Ae.ambientLightColor.value=N.state.ambient,Ae.lightProbe.value=N.state.probe,Ae.directionalLights.value=N.state.directional,Ae.directionalLightShadows.value=N.state.directionalShadow,Ae.spotLights.value=N.state.spot,Ae.spotLightShadows.value=N.state.spotShadow,Ae.rectAreaLights.value=N.state.rectArea,Ae.ltc_1.value=N.state.rectAreaLTC1,Ae.ltc_2.value=N.state.rectAreaLTC2,Ae.pointLights.value=N.state.point,Ae.pointLightShadows.value=N.state.pointShadow,Ae.hemisphereLights.value=N.state.hemi,Ae.directionalShadowMap.value=N.state.directionalShadowMap,Ae.directionalShadowMatrix.value=N.state.directionalShadowMatrix,Ae.spotShadowMap.value=N.state.spotShadowMap,Ae.spotLightMatrix.value=N.state.spotLightMatrix,Ae.spotLightMap.value=N.state.spotLightMap,Ae.pointShadowMap.value=N.state.pointShadowMap,Ae.pointShadowMatrix.value=N.state.pointShadowMatrix),B.currentProgram=Le,B.uniformsList=null,Le}function Eh(y){if(y.uniformsList===null){let L=y.currentProgram.getUniforms();y.uniformsList=Us.seqWithValue(L.seq,y.uniforms)}return y.uniformsList}function wh(y,L){let z=ve.get(y);z.outputColorSpace=L.outputColorSpace,z.batching=L.batching,z.batchingColor=L.batchingColor,z.instancing=L.instancing,z.instancingColor=L.instancingColor,z.instancingMorph=L.instancingMorph,z.skinning=L.skinning,z.morphTargets=L.morphTargets,z.morphNormals=L.morphNormals,z.morphColors=L.morphColors,z.morphTargetsCount=L.morphTargetsCount,z.numClippingPlanes=L.numClippingPlanes,z.numIntersection=L.numClipIntersection,z.vertexAlphas=L.vertexAlphas,z.vertexTangents=L.vertexTangents,z.toneMapping=L.toneMapping}function gd(y,L,z,B,N){L.isScene!==!0&&(L=Ee),Be.resetTextureUnits();let Q=L.fog,le=B.isMeshStandardMaterial?L.environment:null,me=D===null?M.outputColorSpace:D.isXRRenderTarget===!0?D.texture.colorSpace:Ui,ue=(B.isMeshStandardMaterial?vt:wt).get(B.envMap||le),Ie=B.vertexColors===!0&&!!z.attributes.color&&z.attributes.color.itemSize===4,Le=!!z.attributes.tangent&&(!!B.normalMap||B.anisotropy>0),Ae=!!z.morphAttributes.position,We=!!z.morphAttributes.normal,Qe=!!z.morphAttributes.color,mt=Kn;B.toneMapped&&(D===null||D.isXRRenderTarget===!0)&&(mt=M.toneMapping);let ot=z.morphAttributes.position||z.morphAttributes.normal||z.morphAttributes.color,tt=ot!==void 0?ot.length:0,Re=ve.get(B),ft=d.state.lights;if(qe===!0&&(Z===!0||y!==S)){let Ht=y===S&&B.id===b;ie.setState(B,y,Ht)}let Ze=!1;B.version===Re.__version?(Re.needsLights&&Re.lightsStateVersion!==ft.state.version||Re.outputColorSpace!==me||N.isBatchedMesh&&Re.batching===!1||!N.isBatchedMesh&&Re.batching===!0||N.isBatchedMesh&&Re.batchingColor===!0&&N.colorTexture===null||N.isBatchedMesh&&Re.batchingColor===!1&&N.colorTexture!==null||N.isInstancedMesh&&Re.instancing===!1||!N.isInstancedMesh&&Re.instancing===!0||N.isSkinnedMesh&&Re.skinning===!1||!N.isSkinnedMesh&&Re.skinning===!0||N.isInstancedMesh&&Re.instancingColor===!0&&N.instanceColor===null||N.isInstancedMesh&&Re.instancingColor===!1&&N.instanceColor!==null||N.isInstancedMesh&&Re.instancingMorph===!0&&N.morphTexture===null||N.isInstancedMesh&&Re.instancingMorph===!1&&N.morphTexture!==null||Re.envMap!==ue||B.fog===!0&&Re.fog!==Q||Re.numClippingPlanes!==void 0&&(Re.numClippingPlanes!==ie.numPlanes||Re.numIntersection!==ie.numIntersection)||Re.vertexAlphas!==Ie||Re.vertexTangents!==Le||Re.morphTargets!==Ae||Re.morphNormals!==We||Re.morphColors!==Qe||Re.toneMapping!==mt||Re.morphTargetsCount!==tt)&&(Ze=!0):(Ze=!0,Re.__version=B.version);let Kt=Re.currentProgram;Ze===!0&&(Kt=ro(B,L,N));let Zi=!1,jt=!1,Ys=!1,dt=Kt.getUniforms(),on=Re.uniforms;if(xe.useProgram(Kt.program)&&(Zi=!0,jt=!0,Ys=!0),B.id!==b&&(b=B.id,jt=!0),Zi||S!==y){xe.buffers.depth.getReversed()&&y.reversedDepth!==!0&&(y._reversedDepth=!0,y.updateProjectionMatrix()),dt.setValue(w,"projectionMatrix",y.projectionMatrix),dt.setValue(w,"viewMatrix",y.matrixWorldInverse);let Xt=dt.map.cameraPosition;Xt!==void 0&&Xt.setValue(w,pe.setFromMatrixPosition(y.matrixWorld)),Ue.logarithmicDepthBuffer&&dt.setValue(w,"logDepthBufFC",2/(Math.log(y.far+1)/Math.LN2)),(B.isMeshPhongMaterial||B.isMeshToonMaterial||B.isMeshLambertMaterial||B.isMeshBasicMaterial||B.isMeshStandardMaterial||B.isShaderMaterial)&&dt.setValue(w,"isOrthographic",y.isOrthographicCamera===!0),S!==y&&(S=y,jt=!0,Ys=!0)}if(N.isSkinnedMesh){dt.setOptional(w,N,"bindMatrix"),dt.setOptional(w,N,"bindMatrixInverse");let Ht=N.skeleton;Ht&&(Ht.boneTexture===null&&Ht.computeBoneTexture(),dt.setValue(w,"boneTexture",Ht.boneTexture,Be))}N.isBatchedMesh&&(dt.setOptional(w,N,"batchingTexture"),dt.setValue(w,"batchingTexture",N._matricesTexture,Be),dt.setOptional(w,N,"batchingIdTexture"),dt.setValue(w,"batchingIdTexture",N._indirectTexture,Be),dt.setOptional(w,N,"batchingColorTexture"),N._colorsTexture!==null&&dt.setValue(w,"batchingColorTexture",N._colorsTexture,Be));let an=z.morphAttributes;if((an.position!==void 0||an.normal!==void 0||an.color!==void 0)&&$.update(N,z,Kt),(jt||Re.receiveShadow!==N.receiveShadow)&&(Re.receiveShadow=N.receiveShadow,dt.setValue(w,"receiveShadow",N.receiveShadow)),B.isMeshGouraudMaterial&&B.envMap!==null&&(on.envMap.value=ue,on.flipEnvMap.value=ue.isCubeTexture&&ue.isRenderTargetTexture===!1?-1:1),B.isMeshStandardMaterial&&B.envMap===null&&L.environment!==null&&(on.envMapIntensity.value=L.environmentIntensity),jt&&(dt.setValue(w,"toneMappingExposure",M.toneMappingExposure),Re.needsLights&&xd(on,Ys),Q&&B.fog===!0&&J.refreshFogUniforms(on,Q),J.refreshMaterialUniforms(on,B,H,ne,d.state.transmissionRenderTarget[y.id]),Us.upload(w,Eh(Re),on,Be)),B.isShaderMaterial&&B.uniformsNeedUpdate===!0&&(Us.upload(w,Eh(Re),on,Be),B.uniformsNeedUpdate=!1),B.isSpriteMaterial&&dt.setValue(w,"center",N.center),dt.setValue(w,"modelViewMatrix",N.modelViewMatrix),dt.setValue(w,"normalMatrix",N.normalMatrix),dt.setValue(w,"modelMatrix",N.matrixWorld),B.isShaderMaterial||B.isRawShaderMaterial){let Ht=B.uniformsGroups;for(let Xt=0,bl=Ht.length;Xt<bl;Xt++){let Ti=Ht[Xt];ze.update(Ti,Kt),ze.bind(Ti,Kt)}}return Kt}function xd(y,L){y.ambientLightColor.needsUpdate=L,y.lightProbe.needsUpdate=L,y.directionalLights.needsUpdate=L,y.directionalLightShadows.needsUpdate=L,y.pointLights.needsUpdate=L,y.pointLightShadows.needsUpdate=L,y.spotLights.needsUpdate=L,y.spotLightShadows.needsUpdate=L,y.rectAreaLights.needsUpdate=L,y.hemisphereLights.needsUpdate=L}function vd(y){return y.isMeshLambertMaterial||y.isMeshToonMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isShadowMaterial||y.isShaderMaterial&&y.lights===!0}this.getActiveCubeFace=function(){return A},this.getActiveMipmapLevel=function(){return I},this.getRenderTarget=function(){return D},this.setRenderTargetTextures=function(y,L,z){let B=ve.get(y);B.__autoAllocateDepthBuffer=y.resolveDepthBuffer===!1,B.__autoAllocateDepthBuffer===!1&&(B.__useRenderToTexture=!1),ve.get(y.texture).__webglTexture=L,ve.get(y.depthTexture).__webglTexture=B.__autoAllocateDepthBuffer?void 0:z,B.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(y,L){let z=ve.get(y);z.__webglFramebuffer=L,z.__useDefaultFramebuffer=L===void 0};let yd=w.createFramebuffer();this.setRenderTarget=function(y,L=0,z=0){D=y,A=L,I=z;let B=!0,N=null,Q=!1,le=!1;if(y){let ue=ve.get(y);if(ue.__useDefaultFramebuffer!==void 0)xe.bindFramebuffer(w.FRAMEBUFFER,null),B=!1;else if(ue.__webglFramebuffer===void 0)Be.setupRenderTarget(y);else if(ue.__hasExternalTextures)Be.rebindTextures(y,ve.get(y.texture).__webglTexture,ve.get(y.depthTexture).__webglTexture);else if(y.depthBuffer){let Ae=y.depthTexture;if(ue.__boundDepthTexture!==Ae){if(Ae!==null&&ve.has(Ae)&&(y.width!==Ae.image.width||y.height!==Ae.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Be.setupDepthRenderbuffer(y)}}let Ie=y.texture;(Ie.isData3DTexture||Ie.isDataArrayTexture||Ie.isCompressedArrayTexture)&&(le=!0);let Le=ve.get(y).__webglFramebuffer;y.isWebGLCubeRenderTarget?(Array.isArray(Le[L])?N=Le[L][z]:N=Le[L],Q=!0):y.samples>0&&Be.useMultisampledRTT(y)===!1?N=ve.get(y).__webglMultisampledFramebuffer:Array.isArray(Le)?N=Le[z]:N=Le,U.copy(y.viewport),F.copy(y.scissor),k=y.scissorTest}else U.copy(we).multiplyScalar(H).floor(),F.copy(Ge).multiplyScalar(H).floor(),k=st;if(z!==0&&(N=yd),xe.bindFramebuffer(w.FRAMEBUFFER,N)&&B&&xe.drawBuffers(y,N),xe.viewport(U),xe.scissor(F),xe.setScissorTest(k),Q){let ue=ve.get(y.texture);w.framebufferTexture2D(w.FRAMEBUFFER,w.COLOR_ATTACHMENT0,w.TEXTURE_CUBE_MAP_POSITIVE_X+L,ue.__webglTexture,z)}else if(le){let ue=L;for(let Ie=0;Ie<y.textures.length;Ie++){let Le=ve.get(y.textures[Ie]);w.framebufferTextureLayer(w.FRAMEBUFFER,w.COLOR_ATTACHMENT0+Ie,Le.__webglTexture,z,ue)}}else if(y!==null&&z!==0){let ue=ve.get(y.texture);w.framebufferTexture2D(w.FRAMEBUFFER,w.COLOR_ATTACHMENT0,w.TEXTURE_2D,ue.__webglTexture,z)}b=-1},this.readRenderTargetPixels=function(y,L,z,B,N,Q,le,me=0){if(!(y&&y.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ue=ve.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&le!==void 0&&(ue=ue[le]),ue){xe.bindFramebuffer(w.FRAMEBUFFER,ue);try{let Ie=y.textures[me],Le=Ie.format,Ae=Ie.type;if(!Ue.textureFormatReadable(Le)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Ue.textureTypeReadable(Ae)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}L>=0&&L<=y.width-B&&z>=0&&z<=y.height-N&&(y.textures.length>1&&w.readBuffer(w.COLOR_ATTACHMENT0+me),w.readPixels(L,z,B,N,_e.convert(Le),_e.convert(Ae),Q))}finally{let Ie=D!==null?ve.get(D).__webglFramebuffer:null;xe.bindFramebuffer(w.FRAMEBUFFER,Ie)}}},this.readRenderTargetPixelsAsync=async function(y,L,z,B,N,Q,le,me=0){if(!(y&&y.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ue=ve.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&le!==void 0&&(ue=ue[le]),ue)if(L>=0&&L<=y.width-B&&z>=0&&z<=y.height-N){xe.bindFramebuffer(w.FRAMEBUFFER,ue);let Ie=y.textures[me],Le=Ie.format,Ae=Ie.type;if(!Ue.textureFormatReadable(Le))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Ue.textureTypeReadable(Ae))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let We=w.createBuffer();w.bindBuffer(w.PIXEL_PACK_BUFFER,We),w.bufferData(w.PIXEL_PACK_BUFFER,Q.byteLength,w.STREAM_READ),y.textures.length>1&&w.readBuffer(w.COLOR_ATTACHMENT0+me),w.readPixels(L,z,B,N,_e.convert(Le),_e.convert(Ae),0);let Qe=D!==null?ve.get(D).__webglFramebuffer:null;xe.bindFramebuffer(w.FRAMEBUFFER,Qe);let mt=w.fenceSync(w.SYNC_GPU_COMMANDS_COMPLETE,0);return w.flush(),await zu(w,mt,4),w.bindBuffer(w.PIXEL_PACK_BUFFER,We),w.getBufferSubData(w.PIXEL_PACK_BUFFER,0,Q),w.deleteBuffer(We),w.deleteSync(mt),Q}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(y,L=null,z=0){let B=Math.pow(2,-z),N=Math.floor(y.image.width*B),Q=Math.floor(y.image.height*B),le=L!==null?L.x:0,me=L!==null?L.y:0;Be.setTexture2D(y,0),w.copyTexSubImage2D(w.TEXTURE_2D,z,0,0,le,me,N,Q),xe.unbindTexture()};let Md=w.createFramebuffer(),Sd=w.createFramebuffer();this.copyTextureToTexture=function(y,L,z=null,B=null,N=0,Q=null){Q===null&&(N!==0?(ds("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),Q=N,N=0):Q=0);let le,me,ue,Ie,Le,Ae,We,Qe,mt,ot=y.isCompressedTexture?y.mipmaps[Q]:y.image;if(z!==null)le=z.max.x-z.min.x,me=z.max.y-z.min.y,ue=z.isBox3?z.max.z-z.min.z:1,Ie=z.min.x,Le=z.min.y,Ae=z.isBox3?z.min.z:0;else{let an=Math.pow(2,-N);le=Math.floor(ot.width*an),me=Math.floor(ot.height*an),y.isDataArrayTexture?ue=ot.depth:y.isData3DTexture?ue=Math.floor(ot.depth*an):ue=1,Ie=0,Le=0,Ae=0}B!==null?(We=B.x,Qe=B.y,mt=B.z):(We=0,Qe=0,mt=0);let tt=_e.convert(L.format),Re=_e.convert(L.type),ft;L.isData3DTexture?(Be.setTexture3D(L,0),ft=w.TEXTURE_3D):L.isDataArrayTexture||L.isCompressedArrayTexture?(Be.setTexture2DArray(L,0),ft=w.TEXTURE_2D_ARRAY):(Be.setTexture2D(L,0),ft=w.TEXTURE_2D),w.pixelStorei(w.UNPACK_FLIP_Y_WEBGL,L.flipY),w.pixelStorei(w.UNPACK_PREMULTIPLY_ALPHA_WEBGL,L.premultiplyAlpha),w.pixelStorei(w.UNPACK_ALIGNMENT,L.unpackAlignment);let Ze=w.getParameter(w.UNPACK_ROW_LENGTH),Kt=w.getParameter(w.UNPACK_IMAGE_HEIGHT),Zi=w.getParameter(w.UNPACK_SKIP_PIXELS),jt=w.getParameter(w.UNPACK_SKIP_ROWS),Ys=w.getParameter(w.UNPACK_SKIP_IMAGES);w.pixelStorei(w.UNPACK_ROW_LENGTH,ot.width),w.pixelStorei(w.UNPACK_IMAGE_HEIGHT,ot.height),w.pixelStorei(w.UNPACK_SKIP_PIXELS,Ie),w.pixelStorei(w.UNPACK_SKIP_ROWS,Le),w.pixelStorei(w.UNPACK_SKIP_IMAGES,Ae);let dt=y.isDataArrayTexture||y.isData3DTexture,on=L.isDataArrayTexture||L.isData3DTexture;if(y.isDepthTexture){let an=ve.get(y),Ht=ve.get(L),Xt=ve.get(an.__renderTarget),bl=ve.get(Ht.__renderTarget);xe.bindFramebuffer(w.READ_FRAMEBUFFER,Xt.__webglFramebuffer),xe.bindFramebuffer(w.DRAW_FRAMEBUFFER,bl.__webglFramebuffer);for(let Ti=0;Ti<ue;Ti++)dt&&(w.framebufferTextureLayer(w.READ_FRAMEBUFFER,w.COLOR_ATTACHMENT0,ve.get(y).__webglTexture,N,Ae+Ti),w.framebufferTextureLayer(w.DRAW_FRAMEBUFFER,w.COLOR_ATTACHMENT0,ve.get(L).__webglTexture,Q,mt+Ti)),w.blitFramebuffer(Ie,Le,le,me,We,Qe,le,me,w.DEPTH_BUFFER_BIT,w.NEAREST);xe.bindFramebuffer(w.READ_FRAMEBUFFER,null),xe.bindFramebuffer(w.DRAW_FRAMEBUFFER,null)}else if(N!==0||y.isRenderTargetTexture||ve.has(y)){let an=ve.get(y),Ht=ve.get(L);xe.bindFramebuffer(w.READ_FRAMEBUFFER,Md),xe.bindFramebuffer(w.DRAW_FRAMEBUFFER,Sd);for(let Xt=0;Xt<ue;Xt++)dt?w.framebufferTextureLayer(w.READ_FRAMEBUFFER,w.COLOR_ATTACHMENT0,an.__webglTexture,N,Ae+Xt):w.framebufferTexture2D(w.READ_FRAMEBUFFER,w.COLOR_ATTACHMENT0,w.TEXTURE_2D,an.__webglTexture,N),on?w.framebufferTextureLayer(w.DRAW_FRAMEBUFFER,w.COLOR_ATTACHMENT0,Ht.__webglTexture,Q,mt+Xt):w.framebufferTexture2D(w.DRAW_FRAMEBUFFER,w.COLOR_ATTACHMENT0,w.TEXTURE_2D,Ht.__webglTexture,Q),N!==0?w.blitFramebuffer(Ie,Le,le,me,We,Qe,le,me,w.COLOR_BUFFER_BIT,w.NEAREST):on?w.copyTexSubImage3D(ft,Q,We,Qe,mt+Xt,Ie,Le,le,me):w.copyTexSubImage2D(ft,Q,We,Qe,Ie,Le,le,me);xe.bindFramebuffer(w.READ_FRAMEBUFFER,null),xe.bindFramebuffer(w.DRAW_FRAMEBUFFER,null)}else on?y.isDataTexture||y.isData3DTexture?w.texSubImage3D(ft,Q,We,Qe,mt,le,me,ue,tt,Re,ot.data):L.isCompressedArrayTexture?w.compressedTexSubImage3D(ft,Q,We,Qe,mt,le,me,ue,tt,ot.data):w.texSubImage3D(ft,Q,We,Qe,mt,le,me,ue,tt,Re,ot):y.isDataTexture?w.texSubImage2D(w.TEXTURE_2D,Q,We,Qe,le,me,tt,Re,ot.data):y.isCompressedTexture?w.compressedTexSubImage2D(w.TEXTURE_2D,Q,We,Qe,ot.width,ot.height,tt,ot.data):w.texSubImage2D(w.TEXTURE_2D,Q,We,Qe,le,me,tt,Re,ot);w.pixelStorei(w.UNPACK_ROW_LENGTH,Ze),w.pixelStorei(w.UNPACK_IMAGE_HEIGHT,Kt),w.pixelStorei(w.UNPACK_SKIP_PIXELS,Zi),w.pixelStorei(w.UNPACK_SKIP_ROWS,jt),w.pixelStorei(w.UNPACK_SKIP_IMAGES,Ys),Q===0&&L.generateMipmaps&&w.generateMipmap(ft),xe.unbindTexture()},this.initRenderTarget=function(y){ve.get(y).__webglFramebuffer===void 0&&Be.setupRenderTarget(y)},this.initTexture=function(y){y.isCubeTexture?Be.setTextureCube(y,0):y.isData3DTexture?Be.setTexture3D(y,0):y.isDataArrayTexture||y.isCompressedArrayTexture?Be.setTexture2DArray(y,0):Be.setTexture2D(y,0),xe.unbindTexture()},this.resetState=function(){A=0,I=0,D=null,xe.reset(),ae.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return yn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Ye._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ye._getUnpackColorSpace()}};var zr=new C;function fn(i,e,t,n,s,r){let o=2*Math.PI*s/4,a=Math.max(r-2*s,0),l=Math.PI/4;zr.copy(e),zr[n]=0,zr.normalize();let c=.5*o/(o+a),h=1-zr.angleTo(i)/l;return Math.sign(zr[t])===1?h*c:a/(o+a)+c+c*(1-h)}var rl=class i extends Cn{constructor(e=1,t=1,n=1,s=2,r=.1){let o=s*2+1;if(r=Math.min(e/2,t/2,n/2,r),super(1,1,1,o,o,o),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:n,segments:s,radius:r},o===1)return;let a=this.toNonIndexed();this.index=null,this.attributes.position=a.attributes.position,this.attributes.normal=a.attributes.normal,this.attributes.uv=a.attributes.uv;let l=new C,c=new C,h=new C(e,t,n).divideScalar(2).subScalar(r),u=this.attributes.position.array,p=this.attributes.normal.array,f=this.attributes.uv.array,g=u.length/6,v=new C,m=.5/o;for(let d=0,E=0;d<u.length;d+=3,E+=2)switch(l.fromArray(u,d),c.copy(l),c.x-=Math.sign(c.x)*m,c.y-=Math.sign(c.y)*m,c.z-=Math.sign(c.z)*m,c.normalize(),u[d+0]=h.x*Math.sign(l.x)+c.x*r,u[d+1]=h.y*Math.sign(l.y)+c.y*r,u[d+2]=h.z*Math.sign(l.z)+c.z*r,p[d+0]=c.x,p[d+1]=c.y,p[d+2]=c.z,Math.floor(d/g)){case 0:v.set(1,0,0),f[E+0]=fn(v,c,"z","y",r,n),f[E+1]=1-fn(v,c,"y","z",r,t);break;case 1:v.set(-1,0,0),f[E+0]=1-fn(v,c,"z","y",r,n),f[E+1]=1-fn(v,c,"y","z",r,t);break;case 2:v.set(0,1,0),f[E+0]=1-fn(v,c,"x","z",r,e),f[E+1]=fn(v,c,"z","x",r,n);break;case 3:v.set(0,-1,0),f[E+0]=1-fn(v,c,"x","z",r,e),f[E+1]=1-fn(v,c,"z","x",r,n);break;case 4:v.set(0,0,1),f[E+0]=1-fn(v,c,"x","y",r,e),f[E+1]=1-fn(v,c,"y","x",r,t);break;case 5:v.set(0,0,-1),f[E+0]=fn(v,c,"x","y",r,e),f[E+1]=1-fn(v,c,"y","x",r,t);break}}static fromJSON(e){return new i(e.width,e.height,e.depth,e.segments,e.radius)}};function yf(i,e=!1){let t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},o={},a=i[0].morphTargetsRelative,l=new bt,c=0;for(let h=0;h<i.length;++h){let u=i[h],p=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let f in u.attributes){if(!n.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+f+'" attribute exists among all geometries, or in none of them.'),null;r[f]===void 0&&(r[f]=[]),r[f].push(u.attributes[f]),p++}if(p!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(a!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let f in u.morphAttributes){if(!s.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;o[f]===void 0&&(o[f]=[]),o[f].push(u.morphAttributes[f])}if(e){let f;if(t)f=u.index.count;else if(u.attributes.position!==void 0)f=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,f,h),c+=f}}if(t){let h=0,u=[];for(let p=0;p<i.length;++p){let f=i[p].index;for(let g=0;g<f.count;++g)u.push(f.getX(g)+h);h+=i[p].attributes.position.count}l.setIndex(u)}for(let h in r){let u=vf(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(let h in o){let u=o[h][0].length;if(u===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let p=0;p<u;++p){let f=[];for(let v=0;v<o[h].length;++v)f.push(o[h][v][p]);let g=vf(f);if(!g)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(g)}}return l}function vf(i){let e,t,n,s=-1,r=0;for(let c=0;c<i.length;++c){let h=i[c];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=h.gpuType),s!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*t}let o=new e(r),a=new Ot(o,t,n),l=0;for(let c=0;c<i.length;++c){let h=i[c];if(h.isInterleavedBufferAttribute){let u=l/t;for(let p=0,f=h.count;p<f;p++)for(let g=0;g<t;g++){let v=h.getComponent(p,g);a.setComponent(p+u,g,v)}}else o.set(h.array,l);l+=h.count*t}return s!==void 0&&(a.gpuType=s),a}var te=i=>document.getElementById(i),Et=Math.PI,$r=2*Et,{sin:pt,cos:Ln,pow:bS,sqrt:Gx}=Math,Vx=(...i)=>new C(...i),qr=(i,e=0,t=1)=>Math.min(t,Math.max(e,i)),Kc=(i,e,t)=>i+t*(e-i),oh=i=>(i=qr(i),i*i*(3-2*i)),Mf=9216,Mi=()=>(Mf=Mf*16807%2147483647)/2147483647,Dn=new pr,Si=new Rt(40,1,.08,120),Bs=new il({canvas:te("view"),antialias:!0,powerPreference:"high-performance"}),_S=matchMedia("(pointer:coarse)").matches||innerWidth<660,yi=matchMedia("(prefers-reduced-motion:reduce)").matches;Dn.background=new ke(202523);Dn.fog=new dr(800824,.003);Bs.shadowMap.enabled=!1;Bs.shadowMap.type=aa;Bs.shadowMap.autoUpdate=!1;var Cf=new Ar(16447743,8754629,1.74);Dn.add(Cf);function If(i,e,t,n,s){let r=new Cr(i,e);return r.position.set(t,n,s),Dn.add(r),r}var Gs=If(16766380,2.31,-5,5,3),Wx=If(9099007,2.12,4,3,-5);Gs.castShadow=!0;Gs.shadow.mapSize.set(1024,1024);Object.assign(Gs.shadow.camera,{left:-6,right:6,bottom:-6,top:6,near:.25,far:21});Gs.shadow.normalBias=.012;Gs.shadow.bias=-34e-5;var Pf=new _s(4325307,0,5,1.5);Pf.position.set(0,1.43,0);Dn.add(Pf);function ii(i,e,t){let n=document.createElement("canvas");n.width=i,n.height=e,t(n.getContext("2d"),i,e);let s=new xr(n);return s.colorSpace=Vt,s.anisotropy=4,s}var pn=8624820,Uf=12639217,xl=532553,Vc=133919;var Lf=1127518,Sf=16745486,Df=ii(512,256,(i,e,t)=>{let n=i.createLinearGradient(0,0,0,t);for(let[s,r]of[[0,"#4379bd"],[.29,"#c6ffff"],[.38,"#0e2844"],[.52,"#75deff"],[.53,"#122649"],[.96,"#6f8fc8"]])n.addColorStop(s,r);i.fillStyle=n,i.fillRect(0,0,e,t);for(let s=0;s<12;s++)i.fillStyle="#fbffff",i.fillRect(s*45,38,17,58),i.fillRect(s*45,161,25,6)});Df.mapping=Es;var Wc=new Map,Xc=new Map,Xx=new _r(1,18,12),Nf=new Di,Yx=new Cn,kt=i=>new qn({color:i}),TS=kt(5439478),Yc=kt(15794175),Of=kt(16755748),ES=kt(16744485);function ah(i){return i.isMaterial?i:(Wc.has(i)||Wc.set(i,new pi({color:i,envMap:Df,reflectivity:i===pn?.27:i===Uf?.11:.045,combine:ga,specular:i===pn?11001343:3228765,shininess:64})),Wc.get(i))}function lh(i,e,t,n,s){return e.position.set(t,n,s),i.add(e),e}var St=(i=Dn,e=0,t=0,n=0)=>lh(i,new Gn,e,t,n);function Jt(i,e,t,n=0,s=0,r=0){let o=lh(i,new Zt(e,ah(t)),n,s,r);return o.castShadow=!o.material.isMeshBasicMaterial,o.receiveShadow=o.castShadow,o}function ch(i,e){return Xc.has(i)||Xc.set(i,e()),Xc.get(i)}function de(i,e,t,n,s,r,o,a,l=0){if(!l){let c=Jt(i,Yx,a,e,t,n);return c.scale.set(s,r,o),c}return Jt(i,ch("b"+[s,r,o,l],()=>new rl(s,r,o,1,l)),a,e,t,n)}function hl(i,e,t,n,s,r,o,a){let l=Jt(i,Xx,a,e,t,n);return l.scale.set(s,r,o),l}function Bt(i,e,t,n,s,r,o,a=s,l=48){return Jt(i,ch("c"+[s,a,r,l],()=>new Li(s,a,r,l)),o,e,t,n)}function al(i,e,t,n,s,r=1,o=0,a=72){let l=Jt(i,ch("t"+[t,n,r,a],()=>new Tr(t,n,6,a,$r*r)),s,0,e,0);return l.rotation.set(-Et/2,0,o),l}function eo(i,e=!0){i.updateWorldMatrix(!0,!0);let t=i.matrixWorld.clone().invert(),n=new Map;i.traverse(s=>{if(s.isMesh&&!s.material.transparent){let r=n.get(s.material)||[];r.push(s),n.set(s.material,r)}});for(let[s,r]of n){if(r.length<2){r[0].castShadow&&=e;continue}let o=r.map(a=>{let l=a.geometry.index?a.geometry.toNonIndexed():a.geometry.clone();return l.applyMatrix4(t.clone().multiply(a.matrixWorld)),a.removeFromParent(),l});Jt(i,yf(o),s).castShadow&&=e,o.forEach(a=>a.dispose())}}function Wi(i,e,t,n,s,r,o,a=0,l=0,c=!1){let h=Jt(i,Nf,new qn({map:o,transparent:c,depthWrite:!c}),e,t,n);return h.rotation.set(l,a,0,"YXZ"),h.scale.set(s,r,1),h}function it(i,e,t,n,s,r="#fff",o="Arial,SC",a="center"){i.fillStyle=r,i.font="bold "+s+"px "+o,i.textAlign=a,i.textBaseline="middle",i.fillText(e,t,n)}var Ff=ii(128,128,i=>{let e=i.createRadialGradient(64,64,0,64,64,64);e.addColorStop(0,"#00102bfe"),e.addColorStop(.68,"#001228c0"),e.addColorStop(1,"#00122800"),i.fillStyle=e,i.fillRect(0,0,128,128)}),zf=ii(128,128,i=>{let e=i.createRadialGradient(64,64,0,64,64,64);for(let[t,n]of[[0,"#fff"],[.12,"#ffffffaf"],[.41,"#ffffff3b"],[1,"#ffffff00"]])e.addColorStop(t,n);i.fillStyle=e,i.fillRect(0,0,128,128)});function ul(i,e,t,n,s,r,o,a=.6){let l=lh(i,new gr(new ys({map:zf,color:o,blending:Ts,transparent:!0,depthWrite:!1,opacity:a})),e,t,n);return l.scale.set(s,r,1),l}var Wr={version:1,note_ru:"\u0412\u0438\u0442\u0440\u0438\u043D\u0430 \u0434\u043D\u044F. \u0420\u0435\u0448\u0435\u043D\u0438\u044F \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044F 2026-09-11: \u043A\u043E\u0441\u043C\u0435\u0442\u0438\u043A\u0430 20\u201360\u2605, \xAB+30 \u043C\u0438\u043D\u0443\u0442\xBB 120\u2605; \u0443 \u0442\u043E\u0432\u0430\u0440\u0430 3\u20135 \u0448\u0442\u0443\u043A \u043D\u0430 \u0434\u0435\u043D\u044C; \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0435 \u0432 07:00 \u043F\u043E \u043F\u043E\u044F\u0441\u0443 \u0441\u0435\u0437\u043E\u043D\u0430. \u041A\u043E\u0441\u043C\u0435\u0442\u0438\u043A\u0430 \u0441\u0432\u043E\u044F (CSS/SVG, \u0441\u0438\u043D\u0442\u0435\u0437 \u0437\u0432\u0443\u043A\u0430), \u0431\u0435\u0437 \u0447\u0443\u0436\u0438\u0445 \u0430\u0441\u0441\u0435\u0442\u043E\u0432.",refresh_hour:7,cosmetics_per_day:5,stock_min:3,stock_max:5,cosmetic_price_min:20,cosmetic_price_max:60,items:[{code:"walk",kind:"coupon",slot:null,price:120,name_ru:"+30 \u043C\u0438\u043D\u0443\u0442 \u0441\u0432\u043E\u0431\u043E\u0434\u044B",note_ru:"\u0413\u0430\u0441\u0438\u0442 \u0432\u043E\u0436\u0430\u0442\u044B\u0439, \u043A\u043E\u0433\u0434\u0430 \u0432\u044B \u043E\u0442\u043F\u0440\u0430\u0448\u0438\u0432\u0430\u0435\u0442\u0435\u0441\u044C."},{code:"wp_live_market",kind:"cosmetic",slot:"wallpaper",price:50,name_ru:"\u041D\u043E\u0447\u043D\u043E\u0439 \u043A\u0432\u0430\u0440\u0442\u0430\u043B",note_ru:"\u041E\u0431\u043E\u0438: \u0447\u0430\u0439\u043D\u044B\u0435, \u0444\u043E\u043D\u0430\u0440\u0438 \u0438 \u043F\u0440\u043E\u0445\u043E\u0436\u0438\u0435. \u041C\u0435\u043D\u044F\u044E\u0442\u0441\u044F \u0432\u043C\u0435\u0441\u0442\u0435 \u0441\u043E \u0432\u0440\u0435\u043C\u0435\u043D\u0435\u043C \u0441\u0443\u0442\u043E\u043A."},{code:"wp_live_karst",kind:"cosmetic",slot:"wallpaper",price:50,name_ru:"\u0420\u0435\u043A\u0430 \u041B\u0438\u0446\u0437\u044F\u043D",note_ru:"\u041E\u0431\u043E\u0438: \u0433\u043E\u0440\u044B, \u043C\u043E\u0441\u0442 \u0438 \u043B\u043E\u0434\u043E\u0447\u043D\u0438\u043A \u0441 \u0431\u0430\u043A\u043B\u0430\u043D\u0430\u043C\u0438. \u041D\u043E\u0447\u044C\u044E \u043B\u0435\u0442\u044F\u0442 \u0441\u0432\u0435\u0442\u043B\u044F\u0447\u043A\u0438."},{code:"wp_live_city",kind:"cosmetic",slot:"wallpaper",price:50,name_ru:"\u041E\u0433\u043D\u0438 \u0437\u0430\u043B\u0438\u0432\u0430",note_ru:"\u041E\u0431\u043E\u0438: \u043D\u0435\u0431\u043E\u0441\u043A\u0440\u0451\u0431\u044B, \u043F\u043E\u0435\u0437\u0434 \u0438 \u043A\u043E\u043B\u0435\u0441\u043E \u043E\u0431\u043E\u0437\u0440\u0435\u043D\u0438\u044F. \u041D\u043E\u0447\u044C\u044E \u0441\u0430\u043B\u044E\u0442."},{code:"wp_live_reef",kind:"cosmetic",slot:"wallpaper",price:50,name_ru:"\u0414\u0432\u043E\u0440\u0435\u0446 \u0434\u0440\u0430\u043A\u043E\u043D\u0430",note_ru:"\u041E\u0431\u043E\u0438: \u0440\u0438\u0444 \u0441 \u0447\u0435\u0440\u0435\u043F\u0430\u0445\u043E\u0439 \u0438 \u0437\u0430\u0442\u043E\u043D\u0443\u0432\u0448\u0438\u043C\u0438 \u0432\u043E\u0440\u043E\u0442\u0430\u043C\u0438. \u041D\u043E\u0447\u044C\u044E \u0432\u0441\u043F\u043B\u044B\u0432\u0430\u044E\u0442 \u043C\u0435\u0434\u0443\u0437\u044B."},{code:"wp_live_beach",kind:"cosmetic",slot:"wallpaper",price:50,name_ru:"\u041f\u043b\u044f\u0436 \u0421\u0430\u043d\u044c\u0438",note_ru:"\u041e\u0431\u043e\u0438: \u0432\u043e\u043b\u043d\u044b, \u043f\u0430\u043b\u044c\u043c\u044b \u0438 \u0432\u043e\u0437\u0434\u0443\u0448\u043d\u044b\u0439 \u0437\u043c\u0435\u0439. \u041d\u043e\u0447\u044c\u044e \u043a\u043e\u0441\u0442\u0451\u0440 \u0438 \u043c\u0430\u044f\u043a."},{code:"wp_live_terraces",kind:"cosmetic",slot:"wallpaper",price:50,name_ru:"\u0420\u0438\u0441\u043e\u0432\u044b\u0435 \u0442\u0435\u0440\u0440\u0430\u0441\u044b",note_ru:"\u041e\u0431\u043e\u0438: \u0431\u0443\u0439\u0432\u043e\u043b\u044b, \u0443\u0442\u043a\u0438 \u0438 \u0432\u043e\u0434\u044f\u043d\u043e\u0435 \u043a\u043e\u043b\u0435\u0441\u043e. \u041d\u043e\u0447\u044c\u044e \u043f\u043b\u044b\u0432\u0443\u0442 \u0444\u043e\u043d\u0430\u0440\u0438\u043a\u0438."},{code:"wp_live_rocket",kind:"cosmetic",slot:"wallpaper",price:50,name_ru:"\u041a\u043e\u0441\u043c\u043e\u0434\u0440\u043e\u043c \u0412\u044d\u043d\u044c\u0447\u0430\u043d",note_ru:"\u041e\u0431\u043e\u0438: \u043d\u0430 \u0425\u0430\u0439\u043d\u0430\u043d\u0435 \u0441\u0442\u0430\u0440\u0442\u0443\u0435\u0442 \u0440\u0430\u043a\u0435\u0442\u0430, \u0430 \u043b\u044e\u0434\u0438 \u043c\u0430\u0448\u0443\u0442 \u0444\u043b\u0430\u0436\u043a\u0430\u043c\u0438."},{code:"wp_live_forest",kind:"cosmetic",slot:"wallpaper",price:50,name_ru:"\u0422\u0440\u043e\u043f\u0438\u0447\u0435\u0441\u043a\u0438\u0439 \u043b\u0435\u0441",note_ru:"\u041e\u0431\u043e\u0438: \u0432\u043e\u0434\u043e\u043f\u0430\u0434, \u043f\u043e\u0434\u0432\u0435\u0441\u043d\u043e\u0439 \u043c\u043e\u0441\u0442 \u0438 \u0433\u0438\u0431\u0431\u043e\u043d\u044b. \u041d\u043e\u0447\u044c\u044e \u0441\u0432\u0435\u0442\u044f\u0442\u0441\u044f \u0433\u0440\u0438\u0431\u044b."},{code:"fr_chrome",kind:"cosmetic",slot:"frame",price:20,name_ru:"\u0425\u0440\u043E\u043C\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u0430\u044F \u0440\u0430\u043C\u043A\u0430",note_ru:"\u0420\u0430\u043C\u043A\u0430 \u043F\u0440\u043E\u0444\u0438\u043B\u044F: \u0445\u043E\u043B\u043E\u0434\u043D\u044B\u0439 \u043C\u0435\u0442\u0430\u043B\u043B."},{code:"fr_aqua",kind:"cosmetic",slot:"frame",price:30,name_ru:"\u0410\u043A\u0432\u0430-\u0441\u0442\u0435\u043A\u043B\u043E",note_ru:"\u0420\u0430\u043C\u043A\u0430 \u043F\u0440\u043E\u0444\u0438\u043B\u044F: \u0433\u043E\u043B\u0443\u0431\u043E\u0435 \u0441\u0442\u0435\u043A\u043B\u043E \u0441 \u0431\u043B\u0438\u043A\u043E\u043C."},{code:"fr_pixel",kind:"cosmetic",slot:"frame",price:30,name_ru:"\u041F\u0438\u043A\u0441\u0435\u043B\u044C\u043D\u0430\u044F \u0440\u0430\u043C\u043A\u0430",note_ru:"\u0420\u0430\u043C\u043A\u0430 \u043F\u0440\u043E\u0444\u0438\u043B\u044F: \u0441\u0442\u0443\u043F\u0435\u043D\u0447\u0430\u0442\u044B\u0439 \u043A\u0440\u0430\u0439."},{code:"fr_neon",kind:"cosmetic",slot:"frame",price:40,name_ru:"\u041D\u0435\u043E\u043D NetWatch",note_ru:"\u0420\u0430\u043C\u043A\u0430 \u043F\u0440\u043E\u0444\u0438\u043B\u044F: \u043F\u0443\u0440\u043F\u0443\u0440\u043D\u043E\u0435 \u0441\u0432\u0435\u0447\u0435\u043D\u0438\u0435."},{code:"fr_jade",kind:"cosmetic",slot:"frame",price:50,name_ru:"\u041D\u0435\u0444\u0440\u0438\u0442",note_ru:"\u0420\u0430\u043C\u043A\u0430 \u043F\u0440\u043E\u0444\u0438\u043B\u044F: \u0437\u0435\u043B\u0451\u043D\u044B\u0439 \u043A\u0430\u043C\u0435\u043D\u044C \u7389."},{code:"fr_gold",kind:"cosmetic",slot:"frame",price:60,name_ru:"\u0417\u043E\u043B\u043E\u0442\u043E \u0426\u0430\u0439\u0448\u044D\u043D\u044F",note_ru:"\u0420\u0430\u043C\u043A\u0430 \u043F\u0440\u043E\u0444\u0438\u043B\u044F: \u0437\u043E\u043B\u043E\u0442\u043E \u0441 \u043A\u0440\u0430\u0441\u043D\u044B\u043C \u0448\u043D\u0443\u0440\u043E\u043C."},{code:"fr_cup",kind:"award",slot:"frame",name_ru:"\u041A\u0443\u0431\u043E\u043A \u0444\u0440\u0430\u043A\u0446\u0438\u0438",note_ru:"\u0420\u0430\u043C\u043A\u0430 \u043F\u043E\u0431\u0435\u0434\u0438\u0442\u0435\u043B\u0435\u0439 \u0432\u043E\u0439\u043D\u044B \u0444\u0440\u0430\u043A\u0446\u0438\u0439 \u0432 \u0417\u0430\u0445\u0432\u0430\u0442\u0435 \u043A\u0430\u043C\u043F\u0443\u0441\u0430. \u041D\u0435 \u043F\u0440\u043E\u0434\u0430\u0451\u0442\u0441\u044F."},{code:"fr_agent",kind:"award",slot:"frame",name_ru:"\u0422\u0430\u0439\u043D\u044B\u0439 \u0430\u0433\u0435\u043D\u0442",note_ru:"\u0420\u0430\u043C\u043A\u0430 \u043B\u0443\u0447\u0448\u0435\u0433\u043E \u0430\u0433\u0435\u043D\u0442\u0430 \u0441\u043C\u0435\u043D\u044B \u0432 \xAB\u0422\u0430\u0439\u043D\u043E\u043C \u0430\u0433\u0435\u043D\u0442\u0435\xBB. \u041D\u0435 \u043F\u0440\u043E\u0434\u0430\u0451\u0442\u0441\u044F."},{code:"fr_architect",kind:"award",slot:"frame",name_ru:"\u041F\u043E\u0441\u043B\u0430\u043D\u0438\u0435 \u0410\u0440\u0445\u0438\u0442\u0435\u043A\u0442\u043E\u0440\u0430",note_ru:"\u0420\u0430\u043C\u043A\u0430 \u0432\u0441\u0435\u0445 \u0443\u0447\u0430\u0441\u0442\u043D\u0438\u043A\u043E\u0432 \u0441\u0435\u0437\u043E\u043D\u0430, \u043A\u043E\u0433\u0434\u0430 \u0441\u043E\u0431\u0440\u0430\u043D\u043E \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0435 \u0410\u0440\u0445\u0438\u0442\u0435\u043A\u0442\u043E\u0440\u0430 \u0432 \u0441\u043A\u0440\u044B\u0442\u044B\u0445 \u0444\u0430\u0439\u043B\u0430\u0445. \u041D\u0435 \u043F\u0440\u043E\u0434\u0430\u0451\u0442\u0441\u044F."},{code:"snd_modem",kind:"cosmetic",slot:"sounds",price:40,name_ru:"\u0417\u0432\u0443\u043A\u0438 \xAB\u041C\u043E\u0434\u0435\u043C\xBB",note_ru:"\u041F\u0438\u0441\u043A \u0438 \u0442\u0440\u0435\u043B\u044C \u0441\u043E\u0435\u0434\u0438\u043D\u0435\u043D\u0438\u044F \u043D\u0430 \u0441\u043E\u0431\u044B\u0442\u0438\u044F \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044F."},{code:"snd_arcade",kind:"cosmetic",slot:"sounds",price:40,name_ru:"\u0417\u0432\u0443\u043A\u0438 \xAB\u0410\u0440\u043A\u0430\u0434\u0430\xBB",note_ru:"\u0412\u043E\u0441\u044C\u043C\u0438\u0431\u0438\u0442\u043D\u044B\u0435 \u0441\u0438\u0433\u043D\u0430\u043B\u044B \u043D\u0430 \u0441\u043E\u0431\u044B\u0442\u0438\u044F \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044F."},{code:"snd_crystal",kind:"cosmetic",slot:"sounds",price:50,name_ru:"\u0417\u0432\u0443\u043A\u0438 \xAB\u041A\u0440\u0438\u0441\u0442\u0430\u043B\u043B\xBB",note_ru:"\u0421\u0442\u0435\u043A\u043B\u044F\u043D\u043D\u044B\u0435 \u043A\u043E\u043B\u043E\u043A\u043E\u043B\u044C\u0447\u0438\u043A\u0438 \u043D\u0430 \u0441\u043E\u0431\u044B\u0442\u0438\u044F \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044F."}]},Zx="data:image/png;base64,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",Vs=location.hash==="#frames";var gt=(i,e,t)=>oh((i-e)/(t-e)),jc=i=>i[Math.floor(Mi()*i.length)],Bf=15073277;var nn=St(),kf=[],hh=St(),Hf=[],ks=new en({depthTest:!1,depthWrite:!1,uniforms:{night:{value:0},t:{value:0},ratio:{value:1},sun:{value:.175},level:{value:.45}},vertexShader:"varying vec2 v;void main(){v=uv;gl_Position=vec4(2.*uv-1.,.999,1.);}",fragmentShader:`varying vec2 v;uniform float night,t,ratio,sun,level;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*4375.545);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
void main(){vec2 p=vec2((v.x-sun)*ratio,v.y-level);float r=length(p-vec2(0.,.086));
vec3 sky=mix(vec3(1.,.41,.17),vec3(.79,.23,.45),smoothstep(0.,.225,p.y));
sky=mix(sky,vec3(.115,.19,.65),smoothstep(.1,.52,p.y));
sky=mix(sky,vec3(.017,.12,.49),smoothstep(.38,.57,p.y));
vec2 u=p*vec2(3.5,16.)+vec2(t*.035,25.);
float c=.66*noise(u)+.26*noise(2.3*u)+.08*noise(u*6.);
sky=mix(sky,vec3(1.,.65,.51),smoothstep(.54,.73,c)*.56);
sky+=vec3(1.,.61,.24)*.52*exp(-7.*r)+vec3(.7,.8,.59)*(1.-smoothstep(.047,.049,r));
float h=.016+.056*noise(vec2(p.x*8.+13.,9.))+.014*noise(vec2(p.x*38.,51.))-.04*exp(-8.*abs(p.x));
if(p.y<h)sky=mix(vec3(.2,.172,.345),sky,.21);
if(p.y<0.){float d=-p.y;vec2 w=p*vec2(32.,430.)/(1.+8.*d);
float n=.66*noise(w+vec2(.33*t,t))+.34*noise(w*2.-vec2(t,.9*t));
sky=mix(vec3(.29,.36,.75),vec3(.012,.19,.32),smoothstep(0.,.25,d));
sky+=vec3(.45,.61,.96)*.32*(n-.45);
sky+=vec3(1.,.53,.16)*exp(-abs(p.x)*15.)*(.32+1.48*smoothstep(.32,.79,n));
sky+=vec3(.58,.77,.91)*smoothstep(.73,.853,n);}
if(night>.001){
vec3 dusk=mix(vec3(.29,.064,.37),vec3(.014,.013,.118),smoothstep(.04,.37,p.y));
float moon=length(p-vec2(.01,.148));
dusk+=vec3(.33,.55,1.)*.55*exp(-13.*moon)+vec3(.8,.94,1.)*(1.-smoothstep(.039,.041,moon));
vec2 grid=p*57.;float st=hash(floor(grid));
dusk+=step(.969,st)*(.69+.28*sin(t*2.+st*126.))*max(0.,1.-length(fract(grid)-.5)*12.);
if(p.y<h)dusk=vec3(.046,.029,.118);
float a=floor(p.x*42.);float city=.013+.059*hash(vec2(a,61.));
if(p.y<city&&fract(p.x*42.)>.07){
dusk=vec3(.012,.021,.093);
if(fract(p.x*161.)>.49&&fract(p.y*175.)>.36&&hash(floor(p*vec2(161.,175.)))>.48)dusk+=mix(vec3(.21,.76,1.),vec3(1.,.47,.17),hash(vec2(a,17.)));
}
if(p.y<0.)dusk=sky*vec3(.082,.23,.51)+vec3(.38,.26,.69)*exp(-abs(p.x)*15.)*sky.r;
sky=mix(sky,dusk,night);}
gl_FragColor=vec4(sky,1.);
#include <colorspace_fragment>
}`}),Gf=Jt(Dn,Nf,ks);Gf.frustumCulled=!1;Gf.renderOrder=-15;var fl=ii(1024,1024,(i,e,t)=>{for(let n=0;n<8;n++){i.fillStyle=jc(["#6b6785","#636986","#565e81","#766885"]),i.fillRect(0,n*128,e,128);for(let s=0;s<310;s++)i.fillStyle=jc(["#28346438","#dbc8be24","#08154418"]),i.fillRect(Mi()*e,n*128+Mi()*128,Mi()*400,1);i.fillStyle="#152543",i.fillRect(0,n*128,1024,5),i.fillStyle="#ada1a7",i.fillRect(0,n*128+6,1024,2);for(let s of[15,1004])for(let r of[20,100])i.fillStyle="#132444",i.fillRect(s,n*128+r,6,6)}});fl.wrapS=fl.wrapT=us;fl.repeat.set(5,3);de(nn,0,-.148,5.15,33,.28,16,new pi({map:fl,specular:6911642,shininess:27}));function Vf(i,e,t,n,s,r,o=.95){let a=Wi(i,e,t,n,s,r,Ff,0,-Et/2,!0);a.material.opacity=o}Vf(nn,0,.015,.1,7.2,4.5);Vf(nn,0,.018,.05,6.1,3.3);for(let[i,e,t]of[[-1.51,1.42,4258559],[1.4,1.31,3173631],[-3.9,-1.67,16743217],[4.8,-2.12,16742470]]){let n=Wi(nn,i,.025,e,2.68,4.1,zf,0,-Et/2,!0);n.material.blending=Ts,n.material.opacity=.7,n.material.color.set(t)}var Jr=3163496;for(let i=-7;i<=7;i++){let e=i*2.55;if(Bt(nn,e,.7,-2.49,.065,1.4,Jr,.088,10),Bt(nn,e,1.423,-2.49,.14,.144,pn),Bt(nn,e,1.518,-2.49,.117,.08,Of),i<7)for(let t=0;t<5;t++)Bt(nn,e+.43+t*.43,.715,-2.49,.018,1.28,Jr,.022,5)}for(let i of[.17,1.19,1.37])Bt(nn,0,i,-2.49,.058,36,Jr,.058,12).rotation.z=Et/2;function vl(i,e,t,n){let s=St(nn,i,0,e);s.rotation.z=n,Bt(s,0,t/2,0,.114,t,4400956,.24,9);for(let o=0;o<15;o++)Bt(s,0,t*o/15,0,.25-.008*o,.064,2629437,.24-.008*o,9);let r=St(hh,i-t*pt(n),t*Ln(n),e);for(let o=0;o<12;o++){let a=St(r);a.rotation.y=o*2.4;let l=2.1+Mi()*1.85,c=o%3*.54+.22,h=u=>[u*l,c*pt(u*2.9)-1.38*u*u,0];for(let u=0;u<14;u++){let p=u/14,f=(u+1)/14,g=.48*pt(Et*f)+.13;for(let v of[1,-1]){let[m,d]=h(p+.1),[E,T]=h(f+.07),M=new bt;M.setAttribute("position",new nt([...h(p),m,d-.27,v*g,...h(f),m,d-.27,v*g,E,T-.28,v*g*.85,...h(f)],3)),M.computeVertexNormals();let R=ah(jc([406090,348261,476245,1255497]));R.side=qt,Jt(a,M,R)}}}}vl(-5.41,-1.22,5.69,-.117);vl(5.36,-1.91,6.87,.18);vl(-9,-1.7,7,-.29);vl(8.4,-.47,5.21,.11);eo(hh);var Wf={value:0};hh.traverse(i=>{i.isMesh&&(i.material.onBeforeCompile=e=>{e.uniforms.wind=Wf,e.vertexShader=`uniform float wind;
`+e.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
transformed.y+=.069*sin(position.x*1.26+position.z*.9+wind*2.2);`)})});var Xf=[];for(let i=-12;i<=12;i++){let e=i*1.04,t=5.71+.016*e*e+.31*pt(i*.66);Xf.push(Vx(e,t,-2.03));let n=St(Dn,e,t,-2.03);if(kf.push(n),Bt(n,0,-.12,0,.018,.26,Lf,.018,6),i%2==0){hl(n,0,-.61,0,.357,.399,.337,kt(16729126));for(let s=-3;s<=3;s++)al(n,-.61+s*.092,.354*Gx(1-(s*.235)**2),.009,12133160,1,0,24);for(let s of[1,-1])Bt(n,0,-.61+s*.378,0,.168,.081,8857403);Bt(n,0,-1.116,0,.04,.21,Of,.065,7),ul(n,0,-.613,.29,1.9,1.54,16742208,.47),eo(n)}else hl(n,0,-.33,0,.099,.135,.1,kt(16773537)),ul(n,0,-.32,.094,.94,.92,16755777,.68)}Jt(nn,new Er(new Ss(Xf),100,.016,6,!1),xl);for(let i=0;i<7;i++){let e=St(Dn);Hf.push(e);for(let t of[-1,1]){let n=St(e),s=new bt;s.setAttribute("position",new nt([0,0,0,t*.22,.1,0,t*.47,.01,0,0,0,0,t*.47,.01,0,t*.22,.04,0],3));let r=kt(3289691);r.side=qt,Jt(n,s,r)}}for(let i=0;i<7;i++){let e=St(nn,(i-3)*6.94,-.66,-14-Mi()*5);de(e,0,.06,0,1.43,.22,.47,2239058),Bt(e,0,.86,0,.025,1.78,5650770);let t=new bt;t.setAttribute("position",new nt([.05,.31,0,.05,1.7,0,.83,.31,0],3));let n=kt(16768957);n.side=qt,Jt(e,t,n)}eo(nn);function qx(i){Wf.value=ks.uniforms.t.value=i,kf.forEach((e,t)=>e.rotation.z=.13*pt(i*1.4+t*.71)),Hf.forEach((e,t)=>{e.position.set((i*1.18+t*.9+7)%39-19.5,4.92+.5*pt(t*2.3)+.4*pt(i*.8+t),-12-t*.31),e.children.forEach((n,s)=>n.rotation.z=(s?1:-1)*.39*pt(t*2+i*4))})}var uh=new Image;uh.src=Zx;var Qc={wp_live_market:["#ff6a3a","#5a0f2a","\u8857","\u591C\u8857"],wp_live_karst:["#8fe0a0","#0e4a52","\u6C5F","\u6F13\u6C5F"],wp_live_city:["#8ab8ff","#2a1a6a","\u6E7E","\u6D77\u6E7E"],wp_live_reef:["#22e2db","#123a7a","\u9F99","\u9F99\u5BAB"],wp_live_beach:["#ffd36a", "#0e7a8a", "\u6d77", "\u6d77\u6ee9"],wp_live_terraces:["#c8e86a", "#24561e", "\u7530", "\u68af\u7530"],wp_live_rocket:["#ff9a5a", "#14326a", "\u7bad", "\u706b\u7bad"],wp_live_forest:["#7af0a0", "#0a4a2a", "\u6797", "\u96e8\u6797"],fr_chrome:["#d9edff","#657490","\u94F6","\u94F6\u8FB9"],fr_aqua:["#46fff4","#057ed1","\u51B0","\u51B0\u6676"],fr_pixel:["#c0ff39","#1942cf","\u661F","\u50CF\u7D20"],fr_neon:["#f333fa","#421083","\u5149","\u9713\u8679"],fr_jade:["#3fffa6","#027355","\u7389","\u7FE1\u7FE0"],fr_gold:["#ffd844","#bc250e","\u91D1","\u62DB\u8D22"],snd_modem:["#d7fc5f","#296464","\u7535","\u62E8\u53F7"],snd_arcade:["#ff6ec8","#6421bb","\u97F3","\u8857\u673A"],snd_crystal:["#80d2ff","#513dba","\u6676","\u6C34\u6676"],walk:["#ffe755","#ff7324","\u65F6","30\u5206\u949F"]},Jx={wallpaper:"\u041E\u0431\u043E\u0438",frame:"\u0420\u0430\u043C\u043A\u0430",sounds:"\u0417\u0432\u0443\u043A\u0438",null:"\u041A\u0443\u043F\u043E\u043D"},ni=Object.fromEntries(Wr.items.filter(i=>i.kind!="award").map(i=>[i.code,{...i,type:Jx[i.slot],art:Qc[i.code]}]));function dn(i,e,...t){let n=i.createLinearGradient(0,0,0,e);return t.forEach((s,r)=>n.addColorStop(r/(t.length-1),s)),n}function Pt(i,e,t,n,s){i.fillStyle=s,i.beginPath(),i.arc(e,t,n,0,$r),i.fill()}function dl(i,e,t,n){switch(i.save(),i.scale(t/512,n/300),i.fillStyle=dn(i,300,"#109dea","#80efef"),i.fillRect(0,0,512,300),e){case"basic":i.fillStyle=dn(i,300,"#034d9e","#41bafa","#124ca0"),i.fillRect(0,0,512,300);for(let s=0;s<16;s++)i.strokeStyle="#e2ffff36",i.lineWidth=2,i.beginPath(),i.moveTo(-42,65+s*20),i.bezierCurveTo(143,399,341,-42,586,203+s*10),i.stroke();break;case"wp_bubbles":for(let s=0;s<24;s++){let r=s*73%520,o=s*123%306,a=10+s*1.33,l=i.createRadialGradient(r-a*.19,o-a*.31,0,r,o,a);for(let[c,h]of[[0,"#00bfff15"],[.55,"#99ffff22"],[.84,"#508eff96"],[.95,"#f5fffece"],[1,"#a3f1ffa3"]])l.addColorStop(c,h);Pt(i,r,o,a,l),Pt(i,r-a*.39,o-a*.57,a*.15,"#fff")}break;case"wp_grid":i.fillStyle=dn(i,300,"#0d0c3b","#0570c4","#101337"),i.fillRect(0,0,512,300),i.strokeStyle="#53ffff",i.lineWidth=1.5;for(let s=0;s<24;s++)i.beginPath(),i.moveTo(256,100),i.lineTo(s*47-285,300),i.stroke(),i.fillStyle="#36eeff",i.fillRect(0,100+s*s*.81,512,1);break;case"wp_luna":i.fillStyle=dn(i,300,"#183889","#4ebdea","#1b5eb6"),i.fillRect(0,0,512,300);for(let s=0;s<300;s+=6)i.fillStyle="#ffffff38",i.fillRect(0,s,512,2);Pt(i,405,84,54,"#e4fbff"),Pt(i,383,66,51,"#4079bc");break;case"wp_bamboo":i.fillStyle=dn(i,300,"#004338","#93e466"),i.fillRect(0,0,512,300);for(let s=0;s<9;s++){i.save(),i.translate(s*70,0),i.rotate(.12*Ln(s*3));for(let r=0;r<4;r++)i.fillStyle=s%2?"#0d7256":"#57ba54",i.fillRect(0,85*r,15,82),i.fillStyle="#024d3a",i.beginPath(),i.ellipse(37,85*r+14,27,5,r%2?.54:-.54,0,$r),i.fill();i.restore()}break;case"wp_night_market":i.fillStyle=dn(i,300,"#19194a","#802750"),i.fillRect(0,0,512,300);for(let s=0;s<10;s++){let r=s*60,o=80+62*pt(s*.74);i.fillStyle="#ffc16f",i.fillRect(r,0,2,o+33),Pt(i,r,o,25,"#ff4b2f"),Pt(i,r,o,17,"#ffa135")}it(i,"\u591C\u5E02",418,222,59,"#ffdc78","SC");break;default:if(parent.shopLive&&parent.shopLive.paint(i,e))break;i.fillStyle=dn(i,300,"#743ccb","#f5658d","#ffae55","#68499f","#212776"),i.fillRect(0,0,512,300),Pt(i,368,127,62,"#ffec8f");for(let s=0;s<19;s++)i.fillStyle="#db5c8c",i.fillRect(300,124+s*8,140,2+s*.36);i.fillStyle="#714483",i.fillRect(0,172,512,4);for(let s=0;s<220;s++)i.fillStyle=s%3?"#f8aeb57a":"#3759b780",i.fillRect(s*113%512,179+s*49%124,15+s%21,4)}i.restore()}function av19(i,s){let f=parent.shopLive&&parent.shopLive.face&&parent.shopLive.face();return f?(i.save(),i.beginPath(),i.arc(0,0,s*.82,0,7),i.clip(),i.drawImage(f,-s*.82,-s*.82,s*1.64,s*1.64),i.restore(),!0):!1}function Yf(i,e,t,n,s){let[r,o]=Qc[e]||["#fff","#71aaee"];i.save(),i.translate(t,n);let a=i.createLinearGradient(0,-s,0,s);if([r,"#fff",o,r,o].forEach((l,c)=>a.addColorStop(c/4,l)),i.shadowBlur=14,i.shadowColor=r,e=="fr_pixel"?(i.fillStyle=r,i.fillRect(-s,-s,s*2,s*2)):Pt(i,0,0,s,a),i.shadowBlur=0,Pt(i,0,0,s*.84,"#034590"),av19(i,s)||i.drawImage(uh,-s*.78,-s*.8,s*1.56,s*1.59),(e=="fr_gold"||e=="fr_jade"||Qc[e]&&Qc[e][4])&&(Pt(i,s*.72,s*.64,s*.28,o),it(i,Qc[e][2],s*.72,s*.62,s*.33,"#fff396","SC")),_L&&parent.shopLive.frame(i,e,s),e){for(let l=0;l<10;l++){let c=$r*(l+.5)/10;Pt(i,s*.925*Ln(c),s*.925*pt(c),s*.024,"#fff8bb")}i.save(),i.translate(-.62*s,-.63*s),i.fillStyle="white",i.beginPath();for(let l=0;l<8;l++){let c=l*Et/4,h=s*(l%2?.065:.245);i.lineTo(Ln(c)*h,pt(c)*h)}i.fill(),i.restore()}i.restore()}function Kx(i){let[e,t,n,s]=i.art;return ii(768,512,(r,o,a)=>{if(r.fillStyle=dn(r,a,t,e,t),r.fillRect(0,0,o,a),r.save(),r.beginPath(),r.rect(0,148,o,318),r.clip(),i.slot=="wallpaper")r.translate(0,143),dl(r,i.code,768,334);else for(let l=0;l<58;l++)r.strokeStyle="#ffffff47",r.lineWidth=2,r.beginPath(),r.moveTo(o*.5,a*.5),r.lineTo(384+Ln(l*.109)*553,256+pt(l*.109)*515),r.stroke();r.restore();for(let l of[15,449])r.fillStyle="#ffffffde",r.fillRect(0,l,o,9),r.fillStyle=t,r.fillRect(0,l+11,o,8);for(let l of[192,576])Pt(r,l,228,125,"#ffffff51"),Pt(r,l,225,113,t),r.shadowColor=e,r.shadowBlur=12,it(r,n,l,210,158,"#ffffff","SC"),r.shadowBlur=0,r.fillStyle=t,r.fillRect(l-147,336,294,79),r.strokeStyle=e,r.lineWidth=4,r.strokeRect(l-146,335,292,80),it(r,s,l,374,56,"white","SC"),it(r,"\u77E5\u9053\u5546\u5E97",l,64,39,"#ffffff","SC"),it(r,"\u6D77\u5357\u9650\u5B9A",l,482,24,"#fff","SC");for(let l of[0,384]){r.fillStyle="white",r.fillRect(l-25,76,50,284);for(let c=0;c<45;c++)r.fillStyle="#00142f",r.fillRect(l-18,90+c*5.68,36,1+Mi()*3)}})}function cp19(n){let g=(a,b,...c)=>{let q=n.createLinearGradient(0,a,0,b);return c.forEach((v,j)=>q.addColorStop(j/(c.length-1),v)),q},P=Math.PI,x=36,y=34,w=440,h=232,k=356;n.fillStyle=g(0,300,"#1463b8","#04204a"),n.fillRect(0,0,512,300),n.save(),n.translate(196,150),n.fillStyle="#ffffff14";for(let a=0;a<14;a++)n.rotate(P/7),n.beginPath(),n.moveTo(0,0),n.lineTo(430,-36),n.lineTo(430,36),n.fill();n.restore(),n.save(),n.translate(256,150),n.rotate(-.04),n.translate(-256,-150),n.shadowColor="#000b",n.shadowBlur=20,n.shadowOffsetY=10,n.beginPath(),n.moveTo(x+24,y),n.lineTo(k-17,y),n.arc(k,y,17,P,0,!0),n.lineTo(x+w-24,y),n.arcTo(x+w,y,x+w,y+24,24),n.lineTo(x+w,y+h-24),n.arcTo(x+w,y+h,x+w-24,y+h,24),n.lineTo(k+17,y+h),n.arc(k,y+h,17,0,P,!0),n.lineTo(x+24,y+h),n.arcTo(x,y+h,x,y+h-24,24),n.lineTo(x,y+24),n.arcTo(x,y,x+24,y,24),n.closePath(),n.fillStyle=g(y,y+h,"#fffbe0","#ffe36b","#ffc62e","#f7941a"),n.fill(),n.shadowColor="transparent",n.lineWidth=3,n.strokeStyle="#fff7c0",n.stroke(),n.lineWidth=2,n.strokeStyle="#b96408",n.beginPath(),n.roundRect(x+11,y+11,k-x-32,h-22,14),n.stroke(),n.setLineDash([9,9]),n.lineWidth=3,n.beginPath(),n.moveTo(k,y+26),n.lineTo(k,y+h-26),n.stroke(),n.setLineDash([]),it(n,"ZHIDAO \xB7 \u041A\u0423\u041F\u041E\u041D",196,68,21,"#8a3d00"),it(n,"+30",196,135,108,"#5a2200"),it(n,"\u041C\u0418\u041D\u0423\u0422 \u0421\u0412\u041E\u0411\u041E\u0414\u042B",196,207,29,"#5a2200"),it(n,"\u81EA\u7531\u65F6\u95F4",196,240,22,"#8a3d00","SC"),it(n,"\u6D77\u5357",416,82,34,"#8a3d00","SC"),Pt(n,416,158,40,"#c92b22"),n.strokeStyle="#ffe9b0",n.lineWidth=2,n.beginPath(),n.arc(416,158,33,0,2*P),n.stroke(),it(n,"\u5238",416,160,40,"#fff6dc","SC"),it(n,"\u9650\u7528\u4E00\u6B21",416,232,19,"#8a3d00","SC"),n.restore()}function yl(i,e,t){let n=i.getContext("2d"),s=i.width=512,r=i.height=300;if(e?.kind=="coupon")return void cp19(n);if(e?.slot=="wallpaper")return void(parent.shopLive&&parent.shopLive.screen?parent.shopLive.screen(i,e.code):dl(n,e.code,s,r));if(e?.slot=="frame"){dl(n,"basic",s,r),Yf(n,e.code,256,150,118);return}dl(n,e?.slot=="wallpaper"?e.code:t.wallpaper||"basic",s,r),Yf(n,e?.slot=="frame"?e.code:t.frame,93,145,71),n.save(),n.translate(187,131),n.transform(1,0,-.098,1,4,0),n.fillStyle="#001540ad",n.beginPath(),n.roundRect(0,-12,235,80,9),n.fill(),n.fillStyle="#77ffff",n.fillRect(0,0,4,57),(w=>(n.font="bold 32px SC",it(n,w,112,11,Math.floor(32*Math.min(1,212/n.measureText(w).width)),"white","SC")))(parent.shopLive&&parent.shopLive.who?parent.shopLive.who():"\u7279\u5DE5  07"),it(n,"\u77E5\u9053  /  \u6D77\u5357",116,46,13,"#b2faff"),n.restore()}function Ml(i,e,t=te("sample")){let n=t.getContext("2d"),[s,r,,o]=i.art;n.fillStyle=dn(n,300,r,"#07062b"),n.fillRect(0,0,512,300),it(n,"\u97F3\u6548  /  "+o,253,52,30,"#fff");for(let a=0;a<31;a++){let l=6+4*pt(e*4+a*.36)+2*Ln(a*9+e*6);for(let c=0;c<l;c++)n.fillStyle=c>8?"#ffee77":c>5?s:"#51fff2",n.fillRect(28+a*15,222-c*12,12,9)}}var mn=St(),jx=St(mn),Zf=[],Kr=[],Zc=new Map,Qx=ah(Bf);Qx.reflectivity=.16;var wS=kt(35583),bf=kt(16771381),AS=kt(6024959);function qf(i,e,t,n){let s=Bt(i,e,t,n,.033,.017,pn,.033,10);s.rotation.x=Et/2,de(i,e,t,n+.011,.046,.008,.008,xl).rotation.z=Mi()*Et}function Jf(i){let e=St(i),t=Jt(e,new Li(.314,.314,.795,48,1,!0),new pi({color:16777215,specular:12442097,shininess:31,emissive:5263440}));for(let s of[-1,1])Bt(e,0,.423*s,0,s==1?.266:.313,.057,pn,s==1?.313:.266),al(e,.455*s,.265,.017,$x),Bt(e,0,s*.453,0,.261,.015,pn);al(e,.465,.202,.005,Lf),hl(e,0,.465,-.089,.075,.003,.083,xl);let n=al(e,.481,.072,.02,Bf);n.scale.x=.69,n.position.z=.039;let _c=e.children.slice(),_m=t.material,_k=(g,k)=>{g.visible=!1;g.rotation.y=Et/2;g.userData.k=k;e.add(g);return g},_bx=(w,h,d)=>{let q=new Cn(w,h,d),u=q.attributes.uv;for(let f=4;f<6;f++)for(let j=0;j<4;j++){let a=f*4+j;u.setX(a,u.getX(a)*.5+(f-4)*.5)}return q},_mm=(g,q,sx=1,sy=1,sz=1)=>{let o=new Zt(q,_m);o.scale.set(sx,sy,sz);o.castShadow=o.receiveShadow=!0;g.add(o);return o};let _p=_k(St(),"post");_mm(_p,_bx(.64,.795,.2));Jt(_p,new Cn(.7,.85,.15),pn);let _q=_k(St(),"cap");_mm(_q,new _r(.36,40,28),1,1.1,1);Bt(_q,0,0,0,.367,.024,pn,.367,40);let _s=_k(St(),"cas");_mm(_s,_bx(.62,.795,.14));Jt(_s,new Cn(.68,.84,.1),pn);Jt(_s,new Cn(.46,.1,.16),It,0,-.36,0);e.userData.alts={can:_c,post:_p,cap:_q,cas:_s};return{b:e,shell:t}}var $x=14742015,$c=ii(352,156,()=>{});function ev(i){let e=$c.image.getContext("2d");e.fillStyle="#01151d",e.fillRect(0,0,352,156),it(e,i,176,79,89,"#7effdc","monospace");for(let t=0;t<156;t+=5)e.fillStyle="#00123133",e.fillRect(0,t,352,1);$c.needsUpdate=!0}function Kf(i,e){let _a=i.parent&&i.parent.userData.alts;if(_a){let k=e.slot=="wallpaper"?"post":e.slot=="frame"?"cap":e.slot=="sounds"?"cas":"can";for(let n in _a){let v=_a[n];if(Array.isArray(v))v.forEach(x=>x.visible=k=="can");else v.visible=n==k}}Zc.has(e.code)||Zc.set(e.code,Kx(e)),i.material.map=Zc.get(e.code),i.material.emissiveMap=i.material.map,i.material.needsUpdate=!0}function tv(){Kr.forEach((i,e)=>{let t=ni[Me.day[e]],n=gh(t),s=i.mask.image.getContext("2d"),r=e==Ut;i.p!=t&&(i.p=t,Kf(i.shell,t)),s.clearRect(0,0,396,106),s.fillStyle=r?"#ffd534":n?"#bed2d9":"#fffdf4",s.beginPath(),s.roundRect(0,0,396,106,17),s.fill(),it(s,"0"+(e+1),49,54,57,"#153254","monospace"),s.fillStyle="#7198a7",s.fillRect(97,13,3,80),it(s,n==="\u041A\u0443\u043F\u043B\u0435\u043D\u043E"?"\u2713":n==="\u0420\u0430\u0441\u043F\u0440\u043E\u0434\u0430\u043D\u043E"?"\u2014":t.price+"\u2605",247,54,85,"#101b2b"),i.mask.needsUpdate=!0,i.ledRing.color.set(r?16762898:n?3359834:30169),i.shine.material.color.set(r?16763697:9826047)}),ev(String(Me.stars)+"\u2605")}var sn=-.579,Ds=14026265,Br=8456477,Ns=15660274,It=1384493,RS=kt(16318457),Os=13687520,Ce=jx,jf=St(mn),_n=St(jf,0,.578,2.22),CS=kt(16727818),IS=kt(29904),Xr=kt(8059064),fh=[];function Fs(i,e,t,n,s,r,o,a=0){let l=Math.min(1536,Math.max(256,Math.round(320*s))),c=Math.round(l*r/s),h=ii(l,c,()=>{});return fh.push(()=>{let u=h.image.getContext("2d");u.save(),u.scale(l/1e3,c/(r/s*1e3)),o(u,1e3,r/s*1e3),u.restore(),h.needsUpdate=!0}),Wi(i,e,t,n,s,r,h,a)}function ll(i,e,t,n,s,r,o){let a=Bt(i,e,t,n,s,r,o,s,40);return a.rotation.x=Et/2,a}function kr(i,e,t,n,s,r,o,a){let l=sn-1.11,c=sn+1.11,h=e-s/2,u=e+s/2;for(let[p,f]of[[i-n/2,l],[c,i+n/2]])f>p&&de(Ce,(p+f)/2,e,t,f-p,s,r,o,Math.min(.035,a));u>1.44&&de(Ce,sn,(u+1.44)/2,t,2.22,u-1.44,r,o,.007),h<.49&&de(Ce,sn,(h+.49)/2,t,2.22,.49-h,r,o,.007)}function nv(){for(let i of[-1.65,1.65])for(let e of[-.57,.79])Bt(Ce,i,.107,e,.167,.21,It,.178,14);de(Ce,0,3.18,-.592,4.17,6.07,.806,Ds,.077);for(let i of[-1,1])de(Ce,i*1.998,3.18,.452,.174,6.07,1.294,Ds,.065);de(Ce,0,6.121,.45,3.98,.2,1.29,Ds,.05),de(Ce,0,.304,.45,3.98,.318,1.29,Ds,.05),de(Ce,sn,1.06,.042,2.28,1.32,.058,Vc);for(let i of[-1,1])de(Ce,sn+i*1.13,.986,.904,.045,1.045,1.692,It);for(let i=0;i<7;i++)de(Ce,sn,.695+i*.116,.082,2.2,.025,.032,Jr);de(Ce,sn,1.47,1.403,2.22,.06,.75,It),kr(0,3.194,1.063,4.14,6.02,.16,It,.07),kr(0,3.195,1.205,4.155,5.99,.306,Ds,.105),de(Ce,0,5.659,1.405,3.974,.838,.208,Br,.082),de(Ce,0,5.676,1.487,3.906,.779,.166,Ns,.079),de(Ce,0,3.57,1.418,3.94,3.32,.231,It,.113),de(Ce,0,3.58,1.525,3.839,3.198,.112,Os,.054);for(let i of[-1,1]){de(Ce,i*1.864,3.575,1.651,.109,3.163,.391,Ns,.049),de(Ce,i*1.94,3.573,1.592,.079,3.206,.445,Ds,.035);for(let e of[2.1,5.048])qf(Ce,i*1.862,e,1.85);de(Ce,i*1.793,3.61,1.604,.036,2.99,.035,Yc);for(let e=0;e<9;e++)de(Ce,i*2.089,.544+e*.083,.02,.024,.034,1.16,Br,.01);Fs(Ce,i*2.09,3.756,0,1.813,4.597,(e,t,n)=>{e.fillStyle=dn(e,n,"#e30013","#fc311a","#c40010"),e.fillRect(0,0,t,n),Pt(e,503,418,348,"#fff8e7"),Pt(e,503,418,287,"#f32b20"),it(e,"\u77E5",502,405,409,"white","SC"),e.translate(486,1533),e.rotate(-Et/2),e.transform(1,0,-.21,1,0,0),it(e,"\u77E5\u9053\u5546\u5E97",0,26,338,"#fff7dc","SC"),it(e,"\u6E05\u51C9\u4E00\u590F  \u2022  \u6D77\u5357",-20,336,127,"white","SC")},i*Et/2)}for(let i=0;i<2;i++){let e=4.554-1.558*i;Fs(Ce,0,e,1.59,3.65,1.169,(t,n,s)=>{t.fillStyle=dn(t,s,"#96cfdb","#f6fff8","#dcf8fb","#99cace"),t.fillRect(0,0,n,s);for(let r=0;r<24;r++)t.fillStyle="#93cddd34",t.fillRect(r*43,0,3,s);for(let r=0;r<3;r++){let o=183+317*r,a=t.createRadialGradient(o,160,40,o,160,154);a.addColorStop(0,"#2948666c"),a.addColorStop(1,"#31567a00"),t.fillStyle=a,t.fillRect(o-156,0,312,s)}}),de(Ce,0,e+.524,1.749,3.61,.068,.34,Ns,.022),de(Ce,0,e+.49,1.918,3.572,.03,.059,Yc,.014),de(Ce,0,e-.514,1.87,3.652,.105,.569,Os,.024),de(Ce,0,e-.705,1.858,3.664,.366,.605,It,.046),de(Ce,0,e-.696,2.15,3.646,.329,.075,Ns,.036),de(Ce,0,e-.872,2.15,3.649,.047,.045,pn,.02);for(let t of[-1,1])de(Ce,t*.579,e-.706,2.191,.012,.296,.014,pn)}for(let i=0;i<6;i++){let e=(i%3-1)*1.156,t=4.554-Math.floor(i/3)*1.558,n=St(mn,e,t,1.918),{b:s,shell:r}=Jf(n),o=ii(396,106,()=>{}),a=St(n,0,-.706,.271),l=kt(35551),c=i===5;de(a,0,0,0,1.015,.281,.133,It,.065),de(a,0,0,.038,.953,.248,.129,l,.064),de(a,0,0,.088,.741,.207,.063,Ns,.031),Wi(a,0,0,.122,.728,.192,o,0,0,!0);for(let m of[-1,1])hl(a,m*.423,0,.092,.032,.041,.019,Yc);let h=St(n,0,-.47,.007);de(h,0,-.027,-.034,.955,.057,.491,Jr,.033);for(let m of[-1,1])de(h,m*.35,.012,-.036,.052,.047,.495,Uf,.015);let u=St(n,0,0,-.318);de(u,0,-.24,-.033,.451,.31,.068,pn,.021),de(u,0,-.232,0,.39,.18,.035,It,.01);let p=ul(n,0,.268,-.246,1.34,1.44,14547711,.16),f=de(n,0,-.162,.426,1.123,1.455,.027,new qn({visible:!1}));f.userData.n=i,Zf.push(f);let g=St(mn,e,t+.4,2.269);de(g,0,.046,0,.659,.055,.035,bf,.017);let v=new Mr(.075,.087,4);Jt(g,v,bf,0,-.024,0).rotation.z=Et,Kr.push({x:e,y:t,b:s,shell:r,button:a,ledRing:l,shelf:n,mask:o,shine:p,plate:h,pusher:u,marker:g})}de(Ce,1.303,1.163,1.453,1.208,1.41,.238,Br,.064),de(Ce,1.303,1.175,1.554,1.139,1.367,.165,Os,.058),de(Ce,1.303,1.541,1.641,1.052,.536,.073,It,.03),Wi(mn,1.151,1.546,1.685,.682,.316,$c),ll(Ce,1.648,1.55,1.691,.138,.042,Os),de(Ce,1.648,1.55,1.718,.029,.203,.018,Vc,.009),de(Ce,1.074,1,1.67,.587,.445,.111,Vc,.041),de(Ce,1.074,1,1.725,.52,.398,.04,Xr,.02),de(Ce,1.074,1,1.753,.474,.356,.041,xl,.018),Fs(Ce,1.074,1,1.779,.424,.278,(i,e,t)=>{i.fillStyle="#082049",i.fillRect(0,0,e,t),it(i,"\u5237\u5361",500,t/2,422,"white","SC")}),ll(Ce,1.603,1.013,1.653,.176,.09,It),ll(Ce,1.603,1.013,1.703,.14,.062,Sf),de(Ce,1.603,1.012,1.763,.26,.072,.092,Sf,.036).rotation.z=.16,de(Ce,1.304,.632,1.664,.961,.172,.109,It,.034),de(Ce,1.304,.638,1.719,.763,.031,.024,Xr,.01);for(let i=0;i<12;i++)de(Ce,.769+.096*i,.33,1.365,.047,.15,.038,Br,.016);kr(-.579,1.04,1.442,2.619,1.329,.227,Br,.07),kr(-.579,1.04,1.551,2.517,1.251,.161,Ns,.06),kr(-.579,1.04,1.615,2.406,1.128,.149,It,.065),de(Ce,-.579,1.462,1.781,2.384,.079,.307,It,.027),de(Ce,-.579,1.432,1.926,2.29,.031,.031,Xr,.01),Fs(Ce,-.543,1.775,1.389,2.45,.224,(i,e,t)=>{i.fillStyle="#bd0017",i.fillRect(0,0,e,t),it(i,"\u25BC      \u53D6  \u8D27  \u53E3      \u25BC",500,t/2,66,"#fff8e3","SC")});for(let i of[-1,1])de(Ce,-.579+i*1.164,.785,1.894,.076,.424,.433,It,.035),de(Ce,-.579+i*1.17,.597,1.955,.096,.16,.446,pn,.036);eo(Ce)}nv();var to=.104,iv=Math.tan(to);_n.rotation.x=to;de(_n,0,-.053,0,2.246,.106,1.793,It,.044);de(_n,0,-.016,0,2.19,.028,1.786,4018784,.014);for(let i of[-1,1])de(_n,i*1.074,.094,.08,.087,.225,1.671,Os,.036),de(_n,i*1.075,.183,.08,.057,.051,1.664,It,.016);for(let i=0;i<15;i++)de(_n,-.916+.131*i,-.003,.03,.032,.016,1.633,7901345,.008);de(_n,0,.029,.876,2.266,.245,.095,It,.036);de(_n,0,.024,.919,2.089,.178,.044,pn,.021);de(_n,0,.089,.942,1.981,.025,.018,Xr,.008);for(let i of[-1,1])qf(_n,i*1.079,.049,.93);eo(_n);var sv=ul(mn,-.55,1.1,1.945,2.01,1.16,5832625,0),qc=Wi(mn,0,0,0,1.51,.87,Ff,0,-Et/2-to,!0);function rv(){for(let i of fh)i()}Fs(mn,0,5.676,1.574,3.823,.706,(i,e,t)=>{i.fillStyle=dn(i,t,"#fffef4","#fffde9","#edebe1"),i.fillRect(0,0,e,t),i.save(),i.beginPath(),i.rect(0,0,255,t),i.clip(),Pt(i,126,93,82,"#00a1bb"),Pt(i,160,78,27,"#ffe687"),i.fillStyle="#fff6d8",i.beginPath(),i.ellipse(123,142,79,21,0,0,Math.PI*2),i.fill(),i.strokeStyle="#073b61",i.lineWidth=10,i.beginPath(),i.moveTo(130,139),i.quadraticCurveTo(103,104,106,60),i.stroke();for(let[n,s]of[[43,79],[68,35],[114,21],[167,49],[145,103],[74,110]])i.beginPath(),i.moveTo(105,64),i.quadraticCurveTo((n+105)/2,Math.min(s,64)-25,n,s),i.quadraticCurveTo((n+105)/2,Math.min(s,64)+9,105,64),i.fillStyle="#073b61",i.fill();i.restore(),it(i,"\u77E5\u9053",365,79,121,"#c6041a","SC"),it(i,"\u5546\u5E97",616,79,121,"#102a55","SC"),it(i,"\u6D77 \u5357  \xB7  \u81EA \u52A8 \u552E \u8D27 \u673A",490,155,39,"#183559","SC"),i.fillStyle="#c6071c",i.beginPath(),i.roundRect(806,17,143,149,14),i.fill(),i.strokeStyle="#fffadb",i.lineWidth=4,i.strokeRect(814,25,127,133),it(i,"\u6D77\u5357",878,60,56,"#fffadb","SC"),it(i,"\u9650\u5B9A",878,120,56,"#fffadb","SC")});for(let i=0;i<2;i++){let e=4.554-1.558*i;for(let t=0;t<3;t++){let n=(t-1)*1.156;Fs(mn,n,e-.511,2.234,1.143,.099,(s,r,o)=>{let a=i&&t===2;s.fillStyle=a?"#db0215":"#0054bf",s.fillRect(0,0,r,o),it(s,a?"\u70ED    \u996E":"\u51B7    \u996E",500,o*.49,67,"#ffffff","SC")})}}var no=St(mn,sn,1.435,1.991),ov=new pi({color:5603997,transparent:!0,opacity:.42,depthWrite:!1,specular:12774910,shininess:60}),PS=de(no,0,-.405,0,2.19,.81,.047,ov,.019),eh=ii(768,288,()=>{});fh.push(()=>{let i=eh.image.getContext("2d");i.fillStyle="#b6eeff1c",i.beginPath(),i.moveTo(0,0),i.lineTo(374,0),i.lineTo(120,288),i.lineTo(0,288),i.fill(),i.fillStyle="#061e35bd",i.fillRect(0,202,768,85),it(i,"\u8BF7 \u53D6 \u8D70 \u60A8 \u7684 \u5546 \u54C1",384,244,38,"#deffff","SC");for(let e of[76,692])it(i,"\u25BC",e,244,31,"#85e8ff");eh.needsUpdate=!0});Wi(no,0,-.405,.026,2.18,.8,eh,0,0,!0).renderOrder=3;de(no,0,-.797,0,2.194,.043,.073,pn,.017);for(let i of[-1.077,1.077])ll(no,i,-.05,.037,.047,.02,Os);var Vi=Jf(mn),dh=new _s(10808831,0,2.25,1.5);mn.add(dh);dh.position.set(sn,1.35,1.56);var th=.89,nh=.55,Qf=1.48,_f=2.062,$f=.314,ed=i=>.578-(i-Qf)*iv,td=i=>ed(i)+$f/Math.cos(to);function nd(i){return th+Math.sqrt(2*(i.y-td(nh))/8.86)}function av(i,e){let t=nd(i),n=t-th,s=qr((e-th)/n),r=Math.max(0,e-t),o=qr(r/.91),a=r>.91?Math.exp(-9*(r-.91))*Math.sin(19*(r-.91)):0,l=nh+(_f-nh)*(.35*o+.65*o*o)-.059*a,c=Kc(i.x,sn,oh(s)),h=i.y-.5*8.86*(n*s)**2,u=0,p=0;if(e>=t){let v=r,m=.296;for(let d=0;d<3;d++){if(v<m){u=4.43*v*(m-v);break}v-=m,m*=.37}p=.114*Math.sin(26*r)*Math.exp(-7.9*r),h=td(l)+u+.447*Math.abs(Math.sin(p))}let f=Et/2+p,g=Et/2+(_f-l)/($f*Math.cos(to))+.43*(1-s);return{x:c,y:h,z:l,tilt:f,axial:g,impact:t,elapsed:r}}function lv(i,e,t,n,s,r){let o=Hr?Math.min(.72,1-(yt>=747?300:276)/yt):1-77/yt,a=.194+.087*pt(i*.63),l=gt(e,.26,1.48)*(1-n),c=gt(e,.37,1.45),h=gt(e,r.impact-.05,r.impact+.87),u=Kc(a,-.064+.181*h,l)-.052*t,p=Math.max(6.78/o,5.57*yt/zt),f=Hr?0:yt<=498?-.22:-Math.min(.183,203/zt),g=Hr?-.5+70/yt+o*.5:32/yt,v=1-l-t,m=s.x*t+sn*l,d=3.13*v+s.y*t+(.994-.096*h)*l,E=1.47*v+1.98*t+1.91*l,T=Kc(Math.max(2.67,3.04*yt/zt),Math.max(2.13,2.61*yt/zt),h),M=(p*v+Math.max(3.21,2.61*yt/zt)*t+T*l)/.728,R=.042+l*(.018+.088*h)+.045*t;Si.position.set(m+pt(u)*Ln(R)*M,d+pt(R)*M,E+Ln(u)*Ln(R)*M),Si.lookAt(m,d,E),Si.setViewOffset(zt,yt,-f*zt,-g*yt,zt,yt),ks.uniforms.sun.value=(Hr?.025:.086)+u*.07,ks.uniforms.level.value=.391-g*.41-.14*c*l}function pl(i,e=-1,t=0,n=0){let s=Kr[Ut],r=av(s,e),o=t*(1-gt(e,.26,1.48));ks.uniforms.night.value=ei,Cf.intensity=1.74-ei*.68,Gs.intensity=2.31-ei*1.38,Wx.intensity=1.12+ei*.72,qx(i),lv(i,e,o,n,s,r);let a=gt(e,1.16,1.67)*(1-gt(n,.51,1));no.rotation.x=-1.48*gt(e,r.impact+.195,r.impact+.765)*(1-gt(n,.44,1)),jf.position.set(sn,0,Qf-2.22),dh.intensity=.032+.45*a,e>=0&&Vi.code!==s.p.code&&(Kf(Vi.shell,s.p),Vi.code=s.p.code);let l=gt(n,0,.33),c=gt(n,.33,.91);Vi.b.visible=e>=0&&n<.94,Vi.b.position.set(r.x,r.y+.07*l+1.36*c,r.z+l*1.31+c*.32),Vi.b.rotation.set(0,r.axial,r.tilt*(1-c),"ZYX"),Vi.b.scale.setScalar(1-gt(n,.52,.94)),Xr.color.set(e<0?4581045:e<r.impact+.91?16757248:6881156),sv.material.opacity=.1*a,qc.visible=e>r.impact-.16&&n<.25,qc.position.set(r.x,ed(r.z)+.009,r.z),qc.material.opacity=.79*gt(e,r.impact-.36,r.impact)*(1-gt(n,0,.25)),Kr.forEach((h,u)=>{let p=u===Ut,f=p?o:0;h.button.position.z=.271-(p?.084*pt(Et*gt(e,0,.45)):0),h.marker.visible=p&&e<0&&f<.3,h.marker.position.y=h.y+.423+.026*pt(i*5),h.shine.material.opacity=.1+(p?.29+.07*pt(i*4):0);let g=h.b,v=pt(i*.9+u)*.079;g.visible=!0,p&&e>=0&&(h.shine.material.opacity=.16+.24*Math.pow(Math.sin(Math.min(e,1.35)*Math.PI/.45),2)),g.position.set(0,.003+f*(.093+.036*pt(i*3)),f*.657),g.rotation.set(f*.056*Ln(i*1.7),Et/2+v+f*($r+io),f*.13*pt(i*1.75),"ZYX"),g.scale.setScalar(1+f*.23)}),Qr().slot==="sounds"&&Ml(Qr(),i),Bs.render(Dn,Si)}var cv={snd_modem:{open:[[1180,.05,"square"],[1760,.05,"square"],[980,.09,"sawtooth"]],rare:[[880,.06,"square"],[1320,.06,"square"],[1760,.06,"square"],[2640,.14,"sawtooth"]],buy:[[2100,.04,"square"],[0,.03],[2100,.04,"square"]],win:[[660,.08,"sawtooth"],[990,.08,"sawtooth"],[1320,.16,"square"]],join:[[440,.05,"square"],[0,.05],[440,.05,"square"]],tick:[[1500,.03,"square"]]},snd_arcade:{open:[[523,.06,"square"],[659,.06,"square"],[784,.1,"square"]],rare:[[523,.05,"square"],[659,.05,"square"],[784,.05,"square"],[1047,.18,"square"]],buy:[[988,.05,"square"],[1319,.1,"square"]],win:[[784,.08,"square"],[784,.08,"square"],[1047,.2,"square"]],join:[[392,.05,"square"],[523,.08,"square"]],tick:[[1047,.03,"square"]]},snd_crystal:{open:[[1568,.12,"sine"],[2093,.2,"sine"]],rare:[[1319,.1,"sine"],[1760,.1,"sine"],[2349,.1,"sine"],[3136,.3,"sine"]],buy:[[2637,.14,"sine"]],win:[[1047,.12,"triangle"],[1568,.12,"triangle"],[2093,.28,"sine"]],join:[[1760,.08,"sine"],[2349,.12,"sine"]],tick:[[2637,.04,"sine"]]}},Yr=["wp_live_market","fr_jade","snd_arcade","wp_live_karst","fr_gold","walk"],ih=[Yr,["wp_live_city","fr_neon","snd_modem","wp_live_reef","fr_chrome","walk"],["wp_live_beach","fr_pixel","snd_crystal","wp_live_terraces","fr_aqua","walk"],["wp_live_rocket","fr_jade","snd_arcade","wp_live_forest","fr_gold","walk"]],_L=parent.shopLive&&parent.shopLive.active()?parent.shopLive.extend({Wr,ni,Qc,Jx,ih,cv}):0,id="zhidao-mart-demo-v1",ph=()=>new Date(Date.now()+(8-Wr.refresh_hour)*36e5).toISOString().slice(0,10);function mh(){return{date:ph(),index:0,stars:300,day:Yr,sold:{},bag:{},equipped:{},mute:!1}}var Me=mh(),Ut=0;if(!Vs)try{let i=JSON.parse(parent.shopStore.getItem(id));i&&ih[i.index]&&i.day.every(e=>ni[e])&&(Me=i)}catch{}function Xi(){if(!Vs)try{parent.shopStore.setItem(id,JSON.stringify(Me))}catch{}}function sd(){if(_L)return;Me.index=(Me.index+1)%ih.length,Me.day=ih[Me.index],Me.sold={},Me.date=ph(),Ut=0,Xi()}function rd(i){if(_L)return parent.shopLive.left(i.code)-(Me.sold[i.code]||0);return Wr.stock_min+(Me.day.indexOf(i.code)*2+Me.index+1)%(Wr.stock_max-Wr.stock_min+1)-(Me.sold[i.code]||0)}function gh(i){return i.slot&&Me.bag[i.code]?"\u041A\u0443\u043F\u043B\u0435\u043D\u043E":rd(i)<=0?"\u0420\u0430\u0441\u043F\u0440\u043E\u0434\u0430\u043D\u043E":i.price>Me.stars?"\u041D\u0435 \u0445\u0432\u0430\u0442\u0430\u0435\u0442 \u2605":""}function sh(i){if(gh(i))return!1;Me.stars-=i.price;for(let e of[Me.bag,Me.sold])e[i.code]=(e[i.code]||0)+1;return Xi(),!0}var Qn,Zr;function xh(){if(!Vs)try{Qn||(Qn=new(window.AudioContext||window.webkitAudioContext),Zr=Qn.createGain(),Zr.connect(Qn.destination)),Zr.gain.value=Me.mute?0:.32,Qn.state=="suspended"&&Qn.resume()}catch{}}function xt(i,e=Me.equipped.sounds||"snd_crystal",t=0){if(!Zr||Me.mute)return;let n=Qn.currentTime+t,s=Array.isArray(i)?i:cv[e][i];for(let[r,o,a,l]of s){if(r){let c=Qn.createOscillator(),h=Qn.createGain();c.type=a,c.frequency.setValueAtTime(r,n),l&&c.frequency.exponentialRampToValueAtTime(l,n+o),h.gain.setValueAtTime(1e-4,n),h.gain.linearRampToValueAtTime(a=="triangle"?.48:a=="sine"?.3:.13,n+.007),h.gain.exponentialRampToValueAtTime(1e-4,n+o+.04),c.connect(h),h.connect(Zr),c.start(n),c.stop(n+o+.045)}n+=o}}function hv(i){let e=nd(i);xt([[385,.09,"triangle",76],[172,.29,"triangle",476],[257,.45,"triangle",118],[103,.12,"triangle",41]]),xt([[220,.15,"triangle",49],[1098,.085,"sine",718]],void 0,e),xt([[198,.095,"triangle",64]],void 0,e+.299),xt([[188,.058,"triangle",72]],void 0,e+.406);for(let t=0;t<8;t++)xt([[138+t*6,.056,"triangle",84]],void 0,e+.91*Math.sqrt((t+1)/9));xt([[381,.069,"triangle",79],[201,.101,"triangle",59]],void 0,e+.91)}var od={\u6D77:"h\u01CEi \xB7 \u043C\u043E\u0440\u0435",\u7389:"y\xF9 \xB7 \u043D\u0435\u0444\u0440\u0438\u0442",\u97F3:"y\u012Bn \xB7 \u0437\u0432\u0443\u043A",\u91D1:"j\u012Bn \xB7 \u0437\u043E\u043B\u043E\u0442\u043E",\u6C34:"shu\u01D0 \xB7 \u0432\u043E\u0434\u0430",\u65F6:"sh\xED \xB7 \u0432\u0440\u0435\u043C\u044F",\u7F51:"w\u01CEng \xB7 \u0441\u0435\u0442\u044C",\u6708:"yu\xE8 \xB7 \u043B\u0443\u043D\u0430",\u7AF9:"zh\xFA \xB7 \u0431\u0430\u043C\u0431\u0443\u043A",\u591C:"y\xE8 \xB7 \u043D\u043E\u0447\u044C",\u94F6:"y\xEDn \xB7 \u0441\u0435\u0440\u0435\u0431\u0440\u043E",\u51B0:"b\u012Bng \xB7 \u043B\u0451\u0434",\u661F:"x\u012Bng \xB7 \u0437\u0432\u0435\u0437\u0434\u0430",\u5149:"gu\u0101ng \xB7 \u0441\u0432\u0435\u0442",\u7535:"di\xE0n \xB7 \u044D\u043B\u0435\u043A\u0442\u0440\u0438\u0447\u0435\u0441\u0442\u0432\u043E",\u6676:"j\u012Bng \xB7 \u043A\u0440\u0438\u0441\u0442\u0430\u043B\u043B"},zs="all",ti="",Yi=!1;function ad(i,e){let t=document.createElement("b");t.textContent=e.art[2],i.replaceChildren(t,(od[e.art[2]]||e.art[4]||""))}function bi(i,e="pop"){yi||Vs||(i.style.animation="none",i.offsetHeight,i.style.animation=e+" .28s ease-out")}function ld(i){Me.mute=!1,xh(),Mh(),Xi(),xt("open",i.code),xt("win",i.code,.45)}var cd=[["all","\u0412\u0441\u0451"],["wallpaper","\u041E\u0431\u043E\u0438"],["frame","\u0420\u0430\u043C\u043A\u0438"],["sounds","\u0417\u0432\u0443\u043A\u0438"],[null,"\u041A\u0443\u043F\u043E\u043D\u044B"]];for(let[i,e]of cd){let t=document.createElement("button");t.textContent=e,t.onclick=()=>{zs=i,xt("tick"),vh(),bi(te("list"))},te("filters").append(t)}function vh(){let i=Object.keys(Me.bag).reverse().map(n=>ni[n]),e=i.filter(n=>zs==="all"||n.slot===zs);Array.from(te("filters").children).forEach((n,s)=>n.setAttribute("aria-pressed",String(cd[s][0]===zs))),te("total").textContent="\u041A\u0423\u041F\u041B\u0415\u041D\u041E  "+te("count").textContent,e.some(n=>n.code===ti)||(ti=e[0]?.code||"");let t=te("list");if(t.replaceChildren(),!e.length){let n=document.createElement("div"),s=document.createElement("button");n.className="empty",n.textContent=i.length?"\u0412 \u044D\u0442\u043E\u0439 \u043A\u0430\u0442\u0435\u0433\u043E\u0440\u0438\u0438 \u043F\u043E\u043A\u0430 \u043F\u0443\u0441\u0442\u043E.":"\u0417\u0434\u0435\u0441\u044C \u043F\u043E\u044F\u0432\u044F\u0442\u0441\u044F \u0432\u0430\u0448\u0438 \u043F\u043E\u043A\u0443\u043F\u043A\u0438.",s.textContent="\u041A \u0432\u0438\u0442\u0440\u0438\u043D\u0435",s.onclick=Ws,n.append(s),t.append(n)}for(let n of e){let s=document.createElement("button"),r=document.createElement("canvas"),o=document.createElement("span");o.textContent=n.name_ru,s.dataset.code=n.code,s.append(r,o),yl(r,n,{});let a=r.getContext("2d");if(n.slot==="sounds"&&Ml(n,1,r),n.slot==="wallpaper"&&dl(a,n.code,512,300),n.slot==="frame"&&(dl(a,"basic",512,300),Yf(a,n.code,256,144,126)),!n.slot||Me.equipped[n.slot]===n.code){let l=document.createElement("em");l.textContent=n.slot?"\u2713":"\xD7"+Me.bag[n.code],l.setAttribute("aria-label",n.slot?"\u041F\u0440\u0438\u043C\u0435\u043D\u0435\u043D\u043E":l.textContent),s.append(l)}s.onclick=()=>{ti=n.code,xt("tick"),Tf(),bi(te("profile"))},t.append(s)}if(e.length)for(let n=e.length;n<6;n++){let s=document.createElement("div");s.className="socket",s.textContent="\u2727",s.setAttribute("aria-hidden","true"),t.append(s)}Tf()}function Tf(){let i=ni[ti],e=!!i&&Me.equipped[i.slot]===i.code;for(let t of te("list").querySelectorAll("[data-code]"))t.setAttribute("aria-pressed",String(t.dataset.code===ti));te("itemInfo").hidden=!i,te("test").hidden=i?.slot!=="sounds",te("equip").hidden=!i,te("mode").textContent=i?i.slot?e?"\u041F\u0420\u0418\u041C\u0415\u041D\u0415\u041D\u041E":i.slot==="sounds"?"\u041D\u0410\u0411\u041E\u0420 \u0417\u0412\u0423\u041A\u041E\u0412":"\u041F\u0420\u0418\u041C\u0415\u0420\u041A\u0410":_L?"\u041A\u0423\u041F\u041E\u041D":"\u0414\u0415\u041C\u041E-\u041A\u0423\u041F\u041E\u041D":"\u041C\u041E\u0419 \u041F\u0420\u041E\u0424\u0418\u041B\u042C",yl(te("profile"),i,Me.equipped),i&&(i.slot==="sounds"&&Ml(i,2,te("profile")),te("ownTitle").textContent=i.name_ru,te("ownType").textContent=i.type.toUpperCase()+(i.slot?"":" \xD7 "+Me.bag[i.code]),ad(te("ownWord"),i),te("equip").textContent=i.slot?e?"\u0421\u043D\u044F\u0442\u044C":"\u041F\u0440\u0438\u043C\u0435\u043D\u0438\u0442\u044C":"\u041E \u043A\u0443\u043F\u043E\u043D\u0435")}te("test").onclick=()=>ld(ni[ti]);te("equip").onclick=()=>{let i=ni[ti];if(!i.slot)return md(i);dd(i),vh(),bi(te("mode"),"tick")};function ml(i){Yi=i,te("store").hidden=i,te("locker").hidden=!i,te("bag").setAttribute("aria-pressed",String(i)),te("shop").setAttribute("aria-pressed",String(!i)),i?(vh(),bi(te("case")),te("locker").scrollTop=0):bi(te("details"))}function hd(){Yi||!["idle","got"].includes(et)||(et==="got"&&Xs(),zs="all",ti=Object.keys(Me.bag).at(-1)||"",ml(!0),xt("open"))}function Ws(){Yi&&(ml(!1),xt("tick"))}te("shop").onclick=Ws;te("menu").onclick=()=>te("options").showModal();var io=0,$n=null,jr=!1,ei=0,zt,yt,Hr,Ef="";function ud(){zt=innerWidth,yt=innerHeight,Hr=zt/yt<1.13,Bs.setPixelRatio(Math.min(1.9,devicePixelRatio,Math.sqrt(225e4/(zt*yt)))),Bs.setSize(zt,yt),Si.aspect=zt/yt,Si.updateProjectionMatrix(),ks.uniforms.ratio.value=Si.aspect}ud();addEventListener("resize",ud);var et="idle",rn=!1,ol=0,yh=0,Gr=-1,Vr=0,Jc=0,Qr=()=>ni[Me.day[Ut]],fd=()=>performance.now()/1e3;function Mh(){te("waves").setAttribute("d",Me.mute?"M17 9l5 6m-5 0 5-6":"M16 8q4 4 0 8M19 5q7 7 0 14"),te("sound").setAttribute("aria-pressed",String(!Me.mute))}function Tn(){let i=Qr(),e=gh(i),t=et==="idle",n=et==="got",s=et==="take",r=i.slot==="sounds",o=Me.equipped[i.slot]===i.code;te("stars").textContent=Me.stars,te("count").textContent=Object.values(Me.bag).reduce((a,l)=>a+l,0),Mh(),te("night").textContent=Me.night?"\u2600  \u0412\u0435\u0440\u043D\u0443\u0442\u044C \u0437\u0430\u043A\u0430\u0442":"\u263E  \u041D\u043E\u0447\u043D\u043E\u0439 \u0440\u0435\u0436\u0438\u043C",te("title").textContent=i.name_ru,te("label").textContent=t?"0"+(Ut+1)+"   /   "+i.type.toUpperCase():n?"\u0412 \u0418\u041D\u0412\u0415\u041D\u0422\u0410\u0420\u0415":s?"\u0412 \u041B\u041E\u0422\u041A\u0415":"\u041F\u041E\u041A\u0423\u041F\u041A\u0410",te("stock").textContent=t?e==="\u041A\u0443\u043F\u043B\u0435\u043D\u043E"?o?"\u041F\u0440\u0438\u043C\u0435\u043D\u0435\u043D\u043E":"\u041A\u0443\u043F\u043B\u0435\u043D\u043E":"\u041E\u0441\u0442\u0430\u043B\u043E\u0441\u044C "+rd(i)+" \u0448\u0442.":"\u2212"+i.price+" \u2605",te("prev").disabled=te("next").disabled=!t,te("bag").disabled=te("menu").disabled=!t&&!n,ad(te("word"),i),te("zoom").textContent=t?rn?"\u041A \u0432\u0438\u0442\u0440\u0438\u043D\u0435":"\u0420\u0430\u0441\u0441\u043C\u043E\u0442\u0440\u0435\u0442\u044C":"\u041A \u0432\u0438\u0442\u0440\u0438\u043D\u0435",te("zoom").disabled=!t&&!n,te("buy").disabled=t?!!e&&e!=="\u041A\u0443\u043F\u043B\u0435\u043D\u043E":!(s||n),te("buy").textContent=t&&e!=="\u041A\u0443\u043F\u043B\u0435\u043D\u043E"?e||"\u041A\u0443\u043F\u0438\u0442\u044C \u0437\u0430 "+i.price+" \u2605":s?"\u0417\u0430\u0431\u0440\u0430\u0442\u044C":t||n?i.slot?o?"\u0421\u043D\u044F\u0442\u044C":"\u041F\u0440\u0438\u043C\u0435\u043D\u0438\u0442\u044C":"\u0412 \u0438\u043D\u0432\u0435\u043D\u0442\u0430\u0440\u044C":"\u0412\u044B\u0434\u0430\u0447\u0430\u2026",te("sample").dataset.kind=i.slot||"coupon",yl(te("sample"),i,Me.equipped),r&&Ml(i,0),te("icon").textContent=r?"\u25B6\uFE0E \u041F\u043E\u0441\u043B\u0443\u0448\u0430\u0442\u044C":i.slot?"\u041F\u0440\u0438\u043C\u0435\u0440\u043A\u0430":"\u041A\u0443\u043F\u043E\u043D",te("icon").hidden=!r&&!i.slot,te("look").disabled=!t&&!n,tv()}function dd(i){!i.slot||!Me.bag[i.code]||(Me.equipped[i.slot]===i.code?delete Me.equipped[i.slot]:Me.equipped[i.slot]=i.code,xt("join"),Xi(),Tn())}function Hs(i){et==="idle"&&(bi(te("details")),Ut=(i+6)%6,rn=!1,xt("tick"),Tn())}function Xs(){rn=!1,et="idle",Gr=-1,Vr=0,Tn()}var _rv=0;function pd(){if(_L&&!_rv&&parent.shopLive.reveal&&Qr()){_rv=1;parent.shopLive.reveal({item:Qr(),yl,Ml,od,Me,xt,dd,Xi,done:()=>{_rv=2;pd();_rv=0}});return}et="return",yh=fd(),xt("join"),Tn()}function cl(){return!Vs&&!_L&&Me.date!==ph()&&et==="idle"?(sd(),Xs(),!0):!1}function uv(){if(et==="take")return pd();let i=Qr();if(et==="got"||et==="idle"&&i.slot&&Me.bag[i.code]){i.slot&&dd(i),Xs(),i.slot||hd();return}et!=="idle"||cl()||!sh(i)||(et="vend",yh=fd(),rn=!1,bi(te("count"),"tick"),bi(te("stars"),"tick"),xt("buy"),yi||hv(Kr[Ut]),xt("win",void 0,yi?.2:2.93),Tn())}function gl(){if(et==="got")return Xs();et==="idle"&&(rn=!rn,rn&&(io=0),xt("open"),Tn())}document.addEventListener("click",xh,!0);te("prev").onclick=()=>Hs(Ut-1);te("next").onclick=()=>Hs(Ut+1);te("zoom").onclick=gl;te("buy").onclick=uv;te("look").onclick=()=>{let i=Qr();md(i),i.slot==="sounds"&&ld(i)};function md(i){te("fitTitle").textContent=({frame:"Рамка для аватарки · ",wallpaper:"Обои · ",sounds:"Звуки · "}[i.slot]||"")+i.name_ru,te("fit").dataset.kind=i.slot||"coupon",yl(te("big"),i,Me.equipped),i.slot==="sounds"&&Ml(i,0,te("big")),te("big").onclick=i.slot==="sounds"?()=>ld(i):null;let e=i.art[2],t=document.createElement("b");t.textContent=e+"   "+(od[e]||i.art[4]||"");let n=document.createElement("strong");n.textContent={wallpaper:"Это фон рабочего стола: картинка за значками.",frame:"Это рамка вокруг вашей аватарки.",sounds:"Это звуки приложения. Нажмите на картинку, чтобы послушать ещё."}[i.slot]||"Это купон, а не вещь для экрана.";te("caption").replaceChildren(n,t,i.slot?i.note_ru.replace(/^(Обои|Звуки|Рамка):\s*./,m=>m.slice(-1).toUpperCase()):_L?"\u0413\u0430\u0441\u0438\u0442 \u0432\u043E\u0436\u0430\u0442\u044B\u0439. \u041D\u0435 \u0431\u043E\u043B\u044C\u0448\u0435 \u043E\u0434\u043D\u043E\u0433\u043E \u0432 \u0434\u0435\u043D\u044C.":"\u0414\u0435\u043C\u043E-\u043A\u0443\u043F\u043E\u043D. \u0412 \u043F\u043E\u0435\u0437\u0434\u043A\u0435 \u0435\u0433\u043E \u043F\u043E\u0433\u0430\u0448\u0430\u0435\u0442 \u0432\u043E\u0436\u0430\u0442\u044B\u0439."),te("fit").showModal(),i.slot==="wallpaper"&&parent.shopLive&&parent.shopLive.phone&&parent.shopLive.phone(te("big"),i.code),i.slot==="sounds"||xt("open")}te("closeFit").onclick=()=>te("fit").close();te("bag").onclick=hd;te("sound").onclick=()=>{Me.mute=!Me.mute,Xi(),xh(),Mh(),xt("tick")};te("back").onclick=()=>te("options").close();te("day").onclick=()=>{sd(),Xs(),te("options").close(),Ws(),xt("open")};te("night").onclick=()=>{Me.night=!Me.night,Xi(),Tn(),te("options").close(),Ws(),xt("open")};te("reset").onclick=()=>{if(confirm("\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u043F\u043E\u043A\u0443\u043F\u043A\u0438 \u0438 \u0432\u0435\u0440\u043D\u0443\u0442\u044C 300 \u0434\u0435\u043C\u043E-\u0437\u0432\u0451\u0437\u0434?")){let i=Me.mute,e=Me.night;Me=mh(),Me.mute=i,Me.night=e,Ut=0,Xi(),Xs(),te("options").close(),Ws()}};var wf=new Ir;te("view").onpointerdown=i=>{i.isPrimary&&($n=i.clientX,jr=!1,te("view").setPointerCapture(i.pointerId))};te("view").onpointermove=i=>{if($n===null||!i.isPrimary||et!=="idle")return;let e=i.clientX-$n;rn&&Math.abs(e)>2&&(io+=e*8/Math.min(zt,yt),$n=i.clientX,jr=!0)};te("view").onpointerup=i=>{i.isPrimary&&(!rn&&$n!=null&&Math.abs($n-i.clientX)>48&&et==="idle"&&(Hs(Ut+Math.sign($n-i.clientX)),jr=!0),$n=null)};te("view").onpointercancel=()=>{$n=null};te("view").onclick=i=>{if(jr){jr=!1;return}if(Yi)return;if(et==="take")return pd();if(rn||et==="got")return gl();if(et!=="idle")return;wf.setFromCamera({x:i.clientX/zt*2-1,y:1-i.clientY/yt*2},Si);let e=wf.intersectObjects(Zf,!1)[0]?.object.userData.n;e!=null&&(e===Ut?gl():Hs(e))};addEventListener("keydown",i=>{if(!(te("options").open||te("fit").open)){if(Yi){i.key==="Escape"&&Ws();return}i.key==="ArrowLeft"&&Hs(Ut-1),i.key==="ArrowRight"&&Hs(Ut+1),i.key==="Escape"&&(rn||et==="got")&&gl()}});function rh(i){if(Yi){Jc=i/1e3,requestAnimationFrame(rh);return}let e=i/1e3,t=e-Jc;Jc=e;let n=yi?3:e-yh;et==="vend"&&(Gr=n,Gr>=2.94&&(et="take",Tn())),et==="return"&&(Vr=gt(n,0,.86),Vr===1&&(et="got",Vr=0,Gr=-1,Tn())),ol=qr(ol+(rn?1:-1)*(yi?1:t*1.85)),ei=qr(ei+(Me.night?1:-1)*(yi?1:t*.85));let s=[zt,yt,io,ei,Ut,et,ol,Me.index,Me.stars].join(":");(!yi||s!==Ef)&&pl(yi?0:e,Gr,oh(ol),Vr),Ef=s,requestAnimationFrame(rh)}var Af="";function Rf(i){let e=i>=9,t=e?12:3.2,n=i-t,s=e?gt(i,9.3,9.97)-gt(i,11,11.9):gt(i,1.1,1.82)-gt(i,2.46,3.17),r=[e,s>.49,n>=0,n>=2.94,n>=4.25,n>=5.16,n>=5.66,i>=18.25,i>=19.79,i>=21.05].join("/");ei=gt(i,8.3,9.84),r!==Af&&(Af=r,Me=mh(),Ut=e?5:0,rn=s>.49,i>=3.2&&sh(ni[Yr[0]]),i>=8.86&&(Me.equipped.wallpaper=Yr[0]),i>=12&&sh(ni.walk),et=n<0||n>=5.66?"idle":n<2.94?"vend":n<4.25?"take":n<5.16?"return":"got",Tn(),i>=18.25&&i<21.05?(pl(18),zs="all",ti=i<19.79?"walk":Yr[0],ml(!0)):ml(!1)),io=i<3?pt(gt(i,1.82,2.55)*Et)*.39:0,Yi||pl(i,n>=0&&n<5.16?n:-1,s,gt(n,4.25,5.16))}window.ready=Promise.all([uh.decode(),document.fonts.load("24px SC","\u6D77\u91D1\u7389\u53D6\u8D27\u53E3"),document.fonts.load("700 24px OS","\u041C\u043E\u0440\u0435 123"),document.fonts.ready]).then(()=>{ei=Me.night?1:0,rv(),cl(),Tn(),Vs?(window.sample=Rf,Rf(0)):(pl(0),requestAnimationFrame(rh),setInterval(cl,15e3),addEventListener("focus",cl))});})();
