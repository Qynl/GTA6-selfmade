(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const a of s)if(a.type==="childList")for(const r of a.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&n(r)}).observe(document,{childList:!0,subtree:!0});function t(s){const a={};return s.integrity&&(a.integrity=s.integrity),s.referrerPolicy&&(a.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?a.credentials="include":s.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function n(s){if(s.ep)return;s.ep=!0;const a=t(s);fetch(s.href,a)}})();/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Ro="170",zh=0,al=1,Oh=2,Gc=1,Vc=2,zn=3,Vn=0,Vt=1,nn=2,ii=0,Mi=1,ei=2,rl=3,ol=4,kh=5,_i=100,Bh=101,Hh=102,Gh=103,Vh=104,Wh=200,qh=201,Xh=202,Yh=203,Ur=204,Nr=205,$h=206,jh=207,Kh=208,Zh=209,Jh=210,Qh=211,ed=212,td=213,nd=214,Fr=0,zr=1,Or=2,Qi=3,kr=4,Br=5,Hr=6,Gr=7,Wc=0,id=1,sd=2,si=0,ad=1,rd=2,od=3,qc=4,ld=5,cd=6,hd=7,Xc=300,es=301,ts=302,Vr=303,Wr=304,Ha=306,Ds=1e3,On=1001,qr=1002,xn=1003,dd=1004,Xs=1005,sn=1006,ja=1007,ni=1008,Wn=1009,Yc=1010,$c=1011,Is=1012,Co=1013,Si=1014,kn=1015,zs=1016,Po=1017,Lo=1018,ns=1020,jc=35902,Kc=1021,Zc=1022,_n=1023,Jc=1024,Qc=1025,Ki=1026,is=1027,eh=1028,Do=1029,th=1030,Io=1031,Uo=1033,Ca=33776,Pa=33777,La=33778,Da=33779,Xr=35840,Yr=35841,$r=35842,jr=35843,Kr=36196,Zr=37492,Jr=37496,Qr=37808,eo=37809,to=37810,no=37811,io=37812,so=37813,ao=37814,ro=37815,oo=37816,lo=37817,co=37818,ho=37819,uo=37820,fo=37821,Ia=36492,po=36494,mo=36495,nh=36283,go=36284,vo=36285,_o=36286,ud=3200,fd=3201,ih=0,pd=1,ti="",Lt="srgb",as="srgb-linear",Ga="linear",at="srgb",Ci=7680,ll=519,md=512,gd=513,vd=514,sh=515,_d=516,xd=517,Md=518,yd=519,xo=35044,Ys=35048,cl="300 es",Bn=2e3,Fa=2001;class rs{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;const n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;const s=this._listeners[e];if(s!==void 0){const a=s.indexOf(t);a!==-1&&s.splice(a,1)}}dispatchEvent(e){if(this._listeners===void 0)return;const n=this._listeners[e.type];if(n!==void 0){e.target=this;const s=n.slice(0);for(let a=0,r=s.length;a<r;a++)s[a].call(this,e);e.target=null}}}const zt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let hl=1234567;const Rs=Math.PI/180,Us=180/Math.PI;function Hn(){const i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(zt[i&255]+zt[i>>8&255]+zt[i>>16&255]+zt[i>>24&255]+"-"+zt[e&255]+zt[e>>8&255]+"-"+zt[e>>16&15|64]+zt[e>>24&255]+"-"+zt[t&63|128]+zt[t>>8&255]+"-"+zt[t>>16&255]+zt[t>>24&255]+zt[n&255]+zt[n>>8&255]+zt[n>>16&255]+zt[n>>24&255]).toLowerCase()}function Ht(i,e,t){return Math.max(e,Math.min(t,i))}function No(i,e){return(i%e+e)%e}function Sd(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function bd(i,e,t){return i!==e?(t-i)/(e-i):0}function Cs(i,e,t){return(1-t)*i+t*e}function Ed(i,e,t,n){return Cs(i,e,1-Math.exp(-t*n))}function wd(i,e=1){return e-Math.abs(No(i,e*2)-e)}function Td(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function Ad(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function Rd(i,e){return i+Math.floor(Math.random()*(e-i+1))}function Cd(i,e){return i+Math.random()*(e-i)}function Pd(i){return i*(.5-Math.random())}function Ld(i){i!==void 0&&(hl=i);let e=hl+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Dd(i){return i*Rs}function Id(i){return i*Us}function Ud(i){return(i&i-1)===0&&i!==0}function Nd(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Fd(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function zd(i,e,t,n,s){const a=Math.cos,r=Math.sin,o=a(t/2),l=r(t/2),c=a((e+n)/2),h=r((e+n)/2),u=a((e-n)/2),f=r((e-n)/2),m=a((n-e)/2),g=r((n-e)/2);switch(s){case"XYX":i.set(o*h,l*u,l*f,o*c);break;case"YZY":i.set(l*f,o*h,l*u,o*c);break;case"ZXZ":i.set(l*u,l*f,o*h,o*c);break;case"XZX":i.set(o*h,l*g,l*m,o*c);break;case"YXY":i.set(l*m,o*h,l*g,o*c);break;case"ZYZ":i.set(l*g,l*m,o*h,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function vn(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function st(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}const ht={DEG2RAD:Rs,RAD2DEG:Us,generateUUID:Hn,clamp:Ht,euclideanModulo:No,mapLinear:Sd,inverseLerp:bd,lerp:Cs,damp:Ed,pingpong:wd,smoothstep:Td,smootherstep:Ad,randInt:Rd,randFloat:Cd,randFloatSpread:Pd,seededRandom:Ld,degToRad:Dd,radToDeg:Id,isPowerOfTwo:Ud,ceilPowerOfTwo:Nd,floorPowerOfTwo:Fd,setQuaternionFromProperEuler:zd,normalize:st,denormalize:vn};class Fe{constructor(e=0,t=0){Fe.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Ht(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),s=Math.sin(t),a=this.x-e.x,r=this.y-e.y;return this.x=a*n-r*s+e.x,this.y=a*s+r*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Be{constructor(e,t,n,s,a,r,o,l,c){Be.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,a,r,o,l,c)}set(e,t,n,s,a,r,o,l,c){const h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=a,h[5]=l,h[6]=n,h[7]=r,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,a=this.elements,r=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],f=n[2],m=n[5],g=n[8],v=s[0],p=s[3],d=s[6],S=s[1],E=s[4],_=s[7],L=s[2],R=s[5],A=s[8];return a[0]=r*v+o*S+l*L,a[3]=r*p+o*E+l*R,a[6]=r*d+o*_+l*A,a[1]=c*v+h*S+u*L,a[4]=c*p+h*E+u*R,a[7]=c*d+h*_+u*A,a[2]=f*v+m*S+g*L,a[5]=f*p+m*E+g*R,a[8]=f*d+m*_+g*A,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],s=e[2],a=e[3],r=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*r*h-t*o*c-n*a*h+n*o*l+s*a*c-s*r*l}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],a=e[3],r=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=h*r-o*c,f=o*l-h*a,m=c*a-r*l,g=t*u+n*f+s*m;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/g;return e[0]=u*v,e[1]=(s*c-h*n)*v,e[2]=(o*n-s*r)*v,e[3]=f*v,e[4]=(h*t-s*l)*v,e[5]=(s*a-o*t)*v,e[6]=m*v,e[7]=(n*l-c*t)*v,e[8]=(r*t-n*a)*v,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,a,r,o){const l=Math.cos(a),c=Math.sin(a);return this.set(n*l,n*c,-n*(l*r+c*o)+r+e,-s*c,s*l,-s*(-c*r+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(Ka.makeScale(e,t)),this}rotate(e){return this.premultiply(Ka.makeRotation(-e)),this}translate(e,t){return this.premultiply(Ka.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const Ka=new Be;function ah(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function za(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Od(){const i=za("canvas");return i.style.display="block",i}const dl={};function Es(i){i in dl||(dl[i]=!0,console.warn(i))}function kd(i,e,t){return new Promise(function(n,s){function a(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(a,t);break;default:n()}}setTimeout(a,t)})}function Bd(i){const e=i.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function Hd(i){const e=i.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}const $e={enabled:!0,workingColorSpace:as,spaces:{},convert:function(i,e,t){return this.enabled===!1||e===t||!e||!t||(this.spaces[e].transfer===at&&(i.r=Gn(i.r),i.g=Gn(i.g),i.b=Gn(i.b)),this.spaces[e].primaries!==this.spaces[t].primaries&&(i.applyMatrix3(this.spaces[e].toXYZ),i.applyMatrix3(this.spaces[t].fromXYZ)),this.spaces[t].transfer===at&&(i.r=Zi(i.r),i.g=Zi(i.g),i.b=Zi(i.b))),i},fromWorkingColorSpace:function(i,e){return this.convert(i,this.workingColorSpace,e)},toWorkingColorSpace:function(i,e){return this.convert(i,e,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===ti?Ga:this.spaces[i].transfer},getLuminanceCoefficients:function(i,e=this.workingColorSpace){return i.fromArray(this.spaces[e].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,e,t){return i.copy(this.spaces[e].toXYZ).multiply(this.spaces[t].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}};function Gn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Zi(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}const ul=[.64,.33,.3,.6,.15,.06],fl=[.2126,.7152,.0722],pl=[.3127,.329],ml=new Be().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),gl=new Be().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);$e.define({[as]:{primaries:ul,whitePoint:pl,transfer:Ga,toXYZ:ml,fromXYZ:gl,luminanceCoefficients:fl,workingColorSpaceConfig:{unpackColorSpace:Lt},outputColorSpaceConfig:{drawingBufferColorSpace:Lt}},[Lt]:{primaries:ul,whitePoint:pl,transfer:at,toXYZ:ml,fromXYZ:gl,luminanceCoefficients:fl,outputColorSpaceConfig:{drawingBufferColorSpace:Lt}}});let Pi;class Gd{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{Pi===void 0&&(Pi=za("canvas")),Pi.width=e.width,Pi.height=e.height;const n=Pi.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=Pi}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=za("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const s=n.getImageData(0,0,e.width,e.height),a=s.data;for(let r=0;r<a.length;r++)a[r]=Gn(a[r]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Gn(t[n]/255)*255):t[n]=Gn(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let Vd=0;class rh{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Vd++}),this.uuid=Hn(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let a;if(Array.isArray(s)){a=[];for(let r=0,o=s.length;r<o;r++)s[r].isDataTexture?a.push(Za(s[r].image)):a.push(Za(s[r]))}else a=Za(s);n.url=a}return t||(e.images[this.uuid]=n),n}}function Za(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Gd.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Wd=0;class Wt extends rs{constructor(e=Wt.DEFAULT_IMAGE,t=Wt.DEFAULT_MAPPING,n=On,s=On,a=sn,r=ni,o=_n,l=Wn,c=Wt.DEFAULT_ANISOTROPY,h=ti){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Wd++}),this.uuid=Hn(),this.name="",this.source=new rh(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=a,this.minFilter=r,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Fe(0,0),this.repeat=new Fe(1,1),this.center=new Fe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Be,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Xc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ds:e.x=e.x-Math.floor(e.x);break;case On:e.x=e.x<0?0:1;break;case qr:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Ds:e.y=e.y-Math.floor(e.y);break;case On:e.y=e.y<0?0:1;break;case qr:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Wt.DEFAULT_IMAGE=null;Wt.DEFAULT_MAPPING=Xc;Wt.DEFAULT_ANISOTROPY=1;class rt{constructor(e=0,t=0,n=0,s=1){rt.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,a=this.w,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s+r[12]*a,this.y=r[1]*t+r[5]*n+r[9]*s+r[13]*a,this.z=r[2]*t+r[6]*n+r[10]*s+r[14]*a,this.w=r[3]*t+r[7]*n+r[11]*s+r[15]*a,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,a;const l=e.elements,c=l[0],h=l[4],u=l[8],f=l[1],m=l[5],g=l[9],v=l[2],p=l[6],d=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-v)<.01&&Math.abs(g-p)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+v)<.1&&Math.abs(g+p)<.1&&Math.abs(c+m+d-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const E=(c+1)/2,_=(m+1)/2,L=(d+1)/2,R=(h+f)/4,A=(u+v)/4,P=(g+p)/4;return E>_&&E>L?E<.01?(n=0,s=.707106781,a=.707106781):(n=Math.sqrt(E),s=R/n,a=A/n):_>L?_<.01?(n=.707106781,s=0,a=.707106781):(s=Math.sqrt(_),n=R/s,a=P/s):L<.01?(n=.707106781,s=.707106781,a=0):(a=Math.sqrt(L),n=A/a,s=P/a),this.set(n,s,a,t),this}let S=Math.sqrt((p-g)*(p-g)+(u-v)*(u-v)+(f-h)*(f-h));return Math.abs(S)<.001&&(S=1),this.x=(p-g)/S,this.y=(u-v)/S,this.z=(f-h)/S,this.w=Math.acos((c+m+d-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class qd extends rs{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new rt(0,0,e,t),this.scissorTest=!1,this.viewport=new rt(0,0,e,t);const s={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:sn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const a=new Wt(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);a.flipY=!1,a.generateMipmaps=n.generateMipmaps,a.internalFormat=n.internalFormat,this.textures=[];const r=n.count;for(let o=0;o<r;o++)this.textures[o]=a.clone(),this.textures[o].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,a=this.textures.length;s<a;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let n=0,s=e.textures.length;n<s;n++)this.textures[n]=e.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;const t=Object.assign({},e.texture.image);return this.texture.source=new rh(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class bi extends qd{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class oh extends Wt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=xn,this.minFilter=xn,this.wrapR=On,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class Xd extends Wt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=xn,this.minFilter=xn,this.wrapR=On,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Ei{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,a,r,o){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3];const f=a[r+0],m=a[r+1],g=a[r+2],v=a[r+3];if(o===0){e[t+0]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u;return}if(o===1){e[t+0]=f,e[t+1]=m,e[t+2]=g,e[t+3]=v;return}if(u!==v||l!==f||c!==m||h!==g){let p=1-o;const d=l*f+c*m+h*g+u*v,S=d>=0?1:-1,E=1-d*d;if(E>Number.EPSILON){const L=Math.sqrt(E),R=Math.atan2(L,d*S);p=Math.sin(p*R)/L,o=Math.sin(o*R)/L}const _=o*S;if(l=l*p+f*_,c=c*p+m*_,h=h*p+g*_,u=u*p+v*_,p===1-o){const L=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=L,c*=L,h*=L,u*=L}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,s,a,r){const o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=a[r],f=a[r+1],m=a[r+2],g=a[r+3];return e[t]=o*g+h*u+l*m-c*f,e[t+1]=l*g+h*f+c*u-o*m,e[t+2]=c*g+h*m+o*f-l*u,e[t+3]=h*g-o*u-l*f-c*m,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,s=e._y,a=e._z,r=e._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),u=o(a/2),f=l(n/2),m=l(s/2),g=l(a/2);switch(r){case"XYZ":this._x=f*h*u+c*m*g,this._y=c*m*u-f*h*g,this._z=c*h*g+f*m*u,this._w=c*h*u-f*m*g;break;case"YXZ":this._x=f*h*u+c*m*g,this._y=c*m*u-f*h*g,this._z=c*h*g-f*m*u,this._w=c*h*u+f*m*g;break;case"ZXY":this._x=f*h*u-c*m*g,this._y=c*m*u+f*h*g,this._z=c*h*g+f*m*u,this._w=c*h*u-f*m*g;break;case"ZYX":this._x=f*h*u-c*m*g,this._y=c*m*u+f*h*g,this._z=c*h*g-f*m*u,this._w=c*h*u+f*m*g;break;case"YZX":this._x=f*h*u+c*m*g,this._y=c*m*u+f*h*g,this._z=c*h*g-f*m*u,this._w=c*h*u-f*m*g;break;case"XZY":this._x=f*h*u-c*m*g,this._y=c*m*u-f*h*g,this._z=c*h*g+f*m*u,this._w=c*h*u+f*m*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+r)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],s=t[4],a=t[8],r=t[1],o=t[5],l=t[9],c=t[2],h=t[6],u=t[10],f=n+o+u;if(f>0){const m=.5/Math.sqrt(f+1);this._w=.25/m,this._x=(h-l)*m,this._y=(a-c)*m,this._z=(r-s)*m}else if(n>o&&n>u){const m=2*Math.sqrt(1+n-o-u);this._w=(h-l)/m,this._x=.25*m,this._y=(s+r)/m,this._z=(a+c)/m}else if(o>u){const m=2*Math.sqrt(1+o-n-u);this._w=(a-c)/m,this._x=(s+r)/m,this._y=.25*m,this._z=(l+h)/m}else{const m=2*Math.sqrt(1+u-n-o);this._w=(r-s)/m,this._x=(a+c)/m,this._y=(l+h)/m,this._z=.25*m}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Ht(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,s=e._y,a=e._z,r=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+r*o+s*c-a*l,this._y=s*h+r*l+a*o-n*c,this._z=a*h+r*c+n*l-s*o,this._w=r*h-n*o-s*l-a*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const n=this._x,s=this._y,a=this._z,r=this._w;let o=r*e._w+n*e._x+s*e._y+a*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=r,this._x=n,this._y=s,this._z=a,this;const l=1-o*o;if(l<=Number.EPSILON){const m=1-t;return this._w=m*r+t*this._w,this._x=m*n+t*this._x,this._y=m*s+t*this._y,this._z=m*a+t*this._z,this.normalize(),this}const c=Math.sqrt(l),h=Math.atan2(c,o),u=Math.sin((1-t)*h)/c,f=Math.sin(t*h)/c;return this._w=r*u+this._w*f,this._x=n*u+this._x*f,this._y=s*u+this._y*f,this._z=a*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),a=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),a*Math.sin(t),a*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class w{constructor(e=0,t=0,n=0){w.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(vl.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(vl.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,s=this.z,a=e.elements;return this.x=a[0]*t+a[3]*n+a[6]*s,this.y=a[1]*t+a[4]*n+a[7]*s,this.z=a[2]*t+a[5]*n+a[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,a=e.elements,r=1/(a[3]*t+a[7]*n+a[11]*s+a[15]);return this.x=(a[0]*t+a[4]*n+a[8]*s+a[12])*r,this.y=(a[1]*t+a[5]*n+a[9]*s+a[13])*r,this.z=(a[2]*t+a[6]*n+a[10]*s+a[14])*r,this}applyQuaternion(e){const t=this.x,n=this.y,s=this.z,a=e.x,r=e.y,o=e.z,l=e.w,c=2*(r*s-o*n),h=2*(o*t-a*s),u=2*(a*n-r*t);return this.x=t+l*c+r*u-o*h,this.y=n+l*h+o*c-a*u,this.z=s+l*u+a*h-r*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,s=this.z,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s,this.y=a[1]*t+a[5]*n+a[9]*s,this.z=a[2]*t+a[6]*n+a[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,s=e.y,a=e.z,r=t.x,o=t.y,l=t.z;return this.x=s*l-a*o,this.y=a*r-n*l,this.z=n*o-s*r,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Ja.copy(this).projectOnVector(e),this.sub(Ja)}reflect(e){return this.sub(Ja.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Ht(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Ja=new w,vl=new Ei;class Os{constructor(e=new w(1/0,1/0,1/0),t=new w(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(pn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(pn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=pn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const a=n.getAttribute("position");if(t===!0&&a!==void 0&&e.isInstancedMesh!==!0)for(let r=0,o=a.count;r<o;r++)e.isMesh===!0?e.getVertexPosition(r,pn):pn.fromBufferAttribute(a,r),pn.applyMatrix4(e.matrixWorld),this.expandByPoint(pn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),$s.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),$s.copy(n.boundingBox)),$s.applyMatrix4(e.matrixWorld),this.union($s)}const s=e.children;for(let a=0,r=s.length;a<r;a++)this.expandByObject(s[a],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,pn),pn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(us),js.subVectors(this.max,us),Li.subVectors(e.a,us),Di.subVectors(e.b,us),Ii.subVectors(e.c,us),Yn.subVectors(Di,Li),$n.subVectors(Ii,Di),li.subVectors(Li,Ii);let t=[0,-Yn.z,Yn.y,0,-$n.z,$n.y,0,-li.z,li.y,Yn.z,0,-Yn.x,$n.z,0,-$n.x,li.z,0,-li.x,-Yn.y,Yn.x,0,-$n.y,$n.x,0,-li.y,li.x,0];return!Qa(t,Li,Di,Ii,js)||(t=[1,0,0,0,1,0,0,0,1],!Qa(t,Li,Di,Ii,js))?!1:(Ks.crossVectors(Yn,$n),t=[Ks.x,Ks.y,Ks.z],Qa(t,Li,Di,Ii,js))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,pn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(pn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Dn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Dn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Dn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Dn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Dn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Dn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Dn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Dn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Dn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}}const Dn=[new w,new w,new w,new w,new w,new w,new w,new w],pn=new w,$s=new Os,Li=new w,Di=new w,Ii=new w,Yn=new w,$n=new w,li=new w,us=new w,js=new w,Ks=new w,ci=new w;function Qa(i,e,t,n,s){for(let a=0,r=i.length-3;a<=r;a+=3){ci.fromArray(i,a);const o=s.x*Math.abs(ci.x)+s.y*Math.abs(ci.y)+s.z*Math.abs(ci.z),l=e.dot(ci),c=t.dot(ci),h=n.dot(ci);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const Yd=new Os,fs=new w,er=new w;class ks{constructor(e=new w,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):Yd.setFromPoints(e).getCenter(n);let s=0;for(let a=0,r=e.length;a<r;a++)s=Math.max(s,n.distanceToSquared(e[a]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;fs.subVectors(e,this.center);const t=fs.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(fs,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(er.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(fs.copy(e.center).add(er)),this.expandByPoint(fs.copy(e.center).sub(er))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}}const In=new w,tr=new w,Zs=new w,jn=new w,nr=new w,Js=new w,ir=new w;class lh{constructor(e=new w,t=new w(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,In)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=In.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(In.copy(this.origin).addScaledVector(this.direction,t),In.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){tr.copy(e).add(t).multiplyScalar(.5),Zs.copy(t).sub(e).normalize(),jn.copy(this.origin).sub(tr);const a=e.distanceTo(t)*.5,r=-this.direction.dot(Zs),o=jn.dot(this.direction),l=-jn.dot(Zs),c=jn.lengthSq(),h=Math.abs(1-r*r);let u,f,m,g;if(h>0)if(u=r*l-o,f=r*o-l,g=a*h,u>=0)if(f>=-g)if(f<=g){const v=1/h;u*=v,f*=v,m=u*(u+r*f+2*o)+f*(r*u+f+2*l)+c}else f=a,u=Math.max(0,-(r*f+o)),m=-u*u+f*(f+2*l)+c;else f=-a,u=Math.max(0,-(r*f+o)),m=-u*u+f*(f+2*l)+c;else f<=-g?(u=Math.max(0,-(-r*a+o)),f=u>0?-a:Math.min(Math.max(-a,-l),a),m=-u*u+f*(f+2*l)+c):f<=g?(u=0,f=Math.min(Math.max(-a,-l),a),m=f*(f+2*l)+c):(u=Math.max(0,-(r*a+o)),f=u>0?a:Math.min(Math.max(-a,-l),a),m=-u*u+f*(f+2*l)+c);else f=r>0?-a:a,u=Math.max(0,-(r*f+o)),m=-u*u+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(tr).addScaledVector(Zs,f),m}intersectSphere(e,t){In.subVectors(e.center,this.origin);const n=In.dot(this.direction),s=In.dot(In)-n*n,a=e.radius*e.radius;if(s>a)return null;const r=Math.sqrt(a-s),o=n-r,l=n+r;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,a,r,o,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(n=(e.min.x-f.x)*c,s=(e.max.x-f.x)*c):(n=(e.max.x-f.x)*c,s=(e.min.x-f.x)*c),h>=0?(a=(e.min.y-f.y)*h,r=(e.max.y-f.y)*h):(a=(e.max.y-f.y)*h,r=(e.min.y-f.y)*h),n>r||a>s||((a>n||isNaN(n))&&(n=a),(r<s||isNaN(s))&&(s=r),u>=0?(o=(e.min.z-f.z)*u,l=(e.max.z-f.z)*u):(o=(e.max.z-f.z)*u,l=(e.min.z-f.z)*u),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,In)!==null}intersectTriangle(e,t,n,s,a){nr.subVectors(t,e),Js.subVectors(n,e),ir.crossVectors(nr,Js);let r=this.direction.dot(ir),o;if(r>0){if(s)return null;o=1}else if(r<0)o=-1,r=-r;else return null;jn.subVectors(this.origin,e);const l=o*this.direction.dot(Js.crossVectors(jn,Js));if(l<0)return null;const c=o*this.direction.dot(nr.cross(jn));if(c<0||l+c>r)return null;const h=-o*jn.dot(ir);return h<0?null:this.at(h/r,a)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class gt{constructor(e,t,n,s,a,r,o,l,c,h,u,f,m,g,v,p){gt.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,a,r,o,l,c,h,u,f,m,g,v,p)}set(e,t,n,s,a,r,o,l,c,h,u,f,m,g,v,p){const d=this.elements;return d[0]=e,d[4]=t,d[8]=n,d[12]=s,d[1]=a,d[5]=r,d[9]=o,d[13]=l,d[2]=c,d[6]=h,d[10]=u,d[14]=f,d[3]=m,d[7]=g,d[11]=v,d[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new gt().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,n=e.elements,s=1/Ui.setFromMatrixColumn(e,0).length(),a=1/Ui.setFromMatrixColumn(e,1).length(),r=1/Ui.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*a,t[5]=n[5]*a,t[6]=n[6]*a,t[7]=0,t[8]=n[8]*r,t[9]=n[9]*r,t[10]=n[10]*r,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,s=e.y,a=e.z,r=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(a),u=Math.sin(a);if(e.order==="XYZ"){const f=r*h,m=r*u,g=o*h,v=o*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=m+g*c,t[5]=f-v*c,t[9]=-o*l,t[2]=v-f*c,t[6]=g+m*c,t[10]=r*l}else if(e.order==="YXZ"){const f=l*h,m=l*u,g=c*h,v=c*u;t[0]=f+v*o,t[4]=g*o-m,t[8]=r*c,t[1]=r*u,t[5]=r*h,t[9]=-o,t[2]=m*o-g,t[6]=v+f*o,t[10]=r*l}else if(e.order==="ZXY"){const f=l*h,m=l*u,g=c*h,v=c*u;t[0]=f-v*o,t[4]=-r*u,t[8]=g+m*o,t[1]=m+g*o,t[5]=r*h,t[9]=v-f*o,t[2]=-r*c,t[6]=o,t[10]=r*l}else if(e.order==="ZYX"){const f=r*h,m=r*u,g=o*h,v=o*u;t[0]=l*h,t[4]=g*c-m,t[8]=f*c+v,t[1]=l*u,t[5]=v*c+f,t[9]=m*c-g,t[2]=-c,t[6]=o*l,t[10]=r*l}else if(e.order==="YZX"){const f=r*l,m=r*c,g=o*l,v=o*c;t[0]=l*h,t[4]=v-f*u,t[8]=g*u+m,t[1]=u,t[5]=r*h,t[9]=-o*h,t[2]=-c*h,t[6]=m*u+g,t[10]=f-v*u}else if(e.order==="XZY"){const f=r*l,m=r*c,g=o*l,v=o*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=f*u+v,t[5]=r*h,t[9]=m*u-g,t[2]=g*u-m,t[6]=o*h,t[10]=v*u+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose($d,e,jd)}lookAt(e,t,n){const s=this.elements;return Qt.subVectors(e,t),Qt.lengthSq()===0&&(Qt.z=1),Qt.normalize(),Kn.crossVectors(n,Qt),Kn.lengthSq()===0&&(Math.abs(n.z)===1?Qt.x+=1e-4:Qt.z+=1e-4,Qt.normalize(),Kn.crossVectors(n,Qt)),Kn.normalize(),Qs.crossVectors(Qt,Kn),s[0]=Kn.x,s[4]=Qs.x,s[8]=Qt.x,s[1]=Kn.y,s[5]=Qs.y,s[9]=Qt.y,s[2]=Kn.z,s[6]=Qs.z,s[10]=Qt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,a=this.elements,r=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],f=n[9],m=n[13],g=n[2],v=n[6],p=n[10],d=n[14],S=n[3],E=n[7],_=n[11],L=n[15],R=s[0],A=s[4],P=s[8],y=s[12],x=s[1],C=s[5],k=s[9],D=s[13],V=s[2],X=s[6],$=s[10],J=s[14],q=s[3],ae=s[7],ce=s[11],Me=s[15];return a[0]=r*R+o*x+l*V+c*q,a[4]=r*A+o*C+l*X+c*ae,a[8]=r*P+o*k+l*$+c*ce,a[12]=r*y+o*D+l*J+c*Me,a[1]=h*R+u*x+f*V+m*q,a[5]=h*A+u*C+f*X+m*ae,a[9]=h*P+u*k+f*$+m*ce,a[13]=h*y+u*D+f*J+m*Me,a[2]=g*R+v*x+p*V+d*q,a[6]=g*A+v*C+p*X+d*ae,a[10]=g*P+v*k+p*$+d*ce,a[14]=g*y+v*D+p*J+d*Me,a[3]=S*R+E*x+_*V+L*q,a[7]=S*A+E*C+_*X+L*ae,a[11]=S*P+E*k+_*$+L*ce,a[15]=S*y+E*D+_*J+L*Me,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],s=e[8],a=e[12],r=e[1],o=e[5],l=e[9],c=e[13],h=e[2],u=e[6],f=e[10],m=e[14],g=e[3],v=e[7],p=e[11],d=e[15];return g*(+a*l*u-s*c*u-a*o*f+n*c*f+s*o*m-n*l*m)+v*(+t*l*m-t*c*f+a*r*f-s*r*m+s*c*h-a*l*h)+p*(+t*c*u-t*o*m-a*r*u+n*r*m+a*o*h-n*c*h)+d*(-s*o*h-t*l*u+t*o*f+s*r*u-n*r*f+n*l*h)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],a=e[3],r=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=e[9],f=e[10],m=e[11],g=e[12],v=e[13],p=e[14],d=e[15],S=u*p*c-v*f*c+v*l*m-o*p*m-u*l*d+o*f*d,E=g*f*c-h*p*c-g*l*m+r*p*m+h*l*d-r*f*d,_=h*v*c-g*u*c+g*o*m-r*v*m-h*o*d+r*u*d,L=g*u*l-h*v*l-g*o*f+r*v*f+h*o*p-r*u*p,R=t*S+n*E+s*_+a*L;if(R===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const A=1/R;return e[0]=S*A,e[1]=(v*f*a-u*p*a-v*s*m+n*p*m+u*s*d-n*f*d)*A,e[2]=(o*p*a-v*l*a+v*s*c-n*p*c-o*s*d+n*l*d)*A,e[3]=(u*l*a-o*f*a-u*s*c+n*f*c+o*s*m-n*l*m)*A,e[4]=E*A,e[5]=(h*p*a-g*f*a+g*s*m-t*p*m-h*s*d+t*f*d)*A,e[6]=(g*l*a-r*p*a-g*s*c+t*p*c+r*s*d-t*l*d)*A,e[7]=(r*f*a-h*l*a+h*s*c-t*f*c-r*s*m+t*l*m)*A,e[8]=_*A,e[9]=(g*u*a-h*v*a-g*n*m+t*v*m+h*n*d-t*u*d)*A,e[10]=(r*v*a-g*o*a+g*n*c-t*v*c-r*n*d+t*o*d)*A,e[11]=(h*o*a-r*u*a-h*n*c+t*u*c+r*n*m-t*o*m)*A,e[12]=L*A,e[13]=(h*v*s-g*u*s+g*n*f-t*v*f-h*n*p+t*u*p)*A,e[14]=(g*o*s-r*v*s-g*n*l+t*v*l+r*n*p-t*o*p)*A,e[15]=(r*u*s-h*o*s+h*n*l-t*u*l-r*n*f+t*o*f)*A,this}scale(e){const t=this.elements,n=e.x,s=e.y,a=e.z;return t[0]*=n,t[4]*=s,t[8]*=a,t[1]*=n,t[5]*=s,t[9]*=a,t[2]*=n,t[6]*=s,t[10]*=a,t[3]*=n,t[7]*=s,t[11]*=a,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),s=Math.sin(t),a=1-n,r=e.x,o=e.y,l=e.z,c=a*r,h=a*o;return this.set(c*r+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*r,0,c*l-s*o,h*l+s*r,a*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,a,r){return this.set(1,n,a,0,e,1,r,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){const s=this.elements,a=t._x,r=t._y,o=t._z,l=t._w,c=a+a,h=r+r,u=o+o,f=a*c,m=a*h,g=a*u,v=r*h,p=r*u,d=o*u,S=l*c,E=l*h,_=l*u,L=n.x,R=n.y,A=n.z;return s[0]=(1-(v+d))*L,s[1]=(m+_)*L,s[2]=(g-E)*L,s[3]=0,s[4]=(m-_)*R,s[5]=(1-(f+d))*R,s[6]=(p+S)*R,s[7]=0,s[8]=(g+E)*A,s[9]=(p-S)*A,s[10]=(1-(f+v))*A,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){const s=this.elements;let a=Ui.set(s[0],s[1],s[2]).length();const r=Ui.set(s[4],s[5],s[6]).length(),o=Ui.set(s[8],s[9],s[10]).length();this.determinant()<0&&(a=-a),e.x=s[12],e.y=s[13],e.z=s[14],mn.copy(this);const c=1/a,h=1/r,u=1/o;return mn.elements[0]*=c,mn.elements[1]*=c,mn.elements[2]*=c,mn.elements[4]*=h,mn.elements[5]*=h,mn.elements[6]*=h,mn.elements[8]*=u,mn.elements[9]*=u,mn.elements[10]*=u,t.setFromRotationMatrix(mn),n.x=a,n.y=r,n.z=o,this}makePerspective(e,t,n,s,a,r,o=Bn){const l=this.elements,c=2*a/(t-e),h=2*a/(n-s),u=(t+e)/(t-e),f=(n+s)/(n-s);let m,g;if(o===Bn)m=-(r+a)/(r-a),g=-2*r*a/(r-a);else if(o===Fa)m=-r/(r-a),g=-r*a/(r-a);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=m,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,a,r,o=Bn){const l=this.elements,c=1/(t-e),h=1/(n-s),u=1/(r-a),f=(t+e)*c,m=(n+s)*h;let g,v;if(o===Bn)g=(r+a)*u,v=-2*u;else if(o===Fa)g=a*u,v=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-f,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-m,l[2]=0,l[6]=0,l[10]=v,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}}const Ui=new w,mn=new gt,$d=new w(0,0,0),jd=new w(1,1,1),Kn=new w,Qs=new w,Qt=new w,_l=new gt,xl=new Ei;class Dt{constructor(e=0,t=0,n=0,s=Dt.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const s=e.elements,a=s[0],r=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],f=s[6],m=s[10];switch(t){case"XYZ":this._y=Math.asin(Ht(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,m),this._z=Math.atan2(-r,a)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Ht(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,m),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,a),this._z=0);break;case"ZXY":this._x=Math.asin(Ht(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,m),this._z=Math.atan2(-r,c)):(this._y=0,this._z=Math.atan2(l,a));break;case"ZYX":this._y=Math.asin(-Ht(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,m),this._z=Math.atan2(l,a)):(this._x=0,this._z=Math.atan2(-r,c));break;case"YZX":this._z=Math.asin(Ht(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,a)):(this._x=0,this._y=Math.atan2(o,m));break;case"XZY":this._z=Math.asin(-Ht(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,a)):(this._x=Math.atan2(-h,m),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return _l.makeRotationFromQuaternion(e),this.setFromRotationMatrix(_l,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return xl.setFromEuler(this),this.setFromQuaternion(xl,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Dt.DEFAULT_ORDER="XYZ";class ch{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let Kd=0;const Ml=new w,Ni=new Ei,Un=new gt,ea=new w,ps=new w,Zd=new w,Jd=new Ei,yl=new w(1,0,0),Sl=new w(0,1,0),bl=new w(0,0,1),El={type:"added"},Qd={type:"removed"},Fi={type:"childadded",child:null},sr={type:"childremoved",child:null};class Tt extends rs{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Kd++}),this.uuid=Hn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Tt.DEFAULT_UP.clone();const e=new w,t=new Dt,n=new Ei,s=new w(1,1,1);function a(){n.setFromEuler(t,!1)}function r(){t.setFromQuaternion(n,void 0,!1)}t._onChange(a),n._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new gt},normalMatrix:{value:new Be}}),this.matrix=new gt,this.matrixWorld=new gt,this.matrixAutoUpdate=Tt.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Tt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ch,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Ni.setFromAxisAngle(e,t),this.quaternion.multiply(Ni),this}rotateOnWorldAxis(e,t){return Ni.setFromAxisAngle(e,t),this.quaternion.premultiply(Ni),this}rotateX(e){return this.rotateOnAxis(yl,e)}rotateY(e){return this.rotateOnAxis(Sl,e)}rotateZ(e){return this.rotateOnAxis(bl,e)}translateOnAxis(e,t){return Ml.copy(e).applyQuaternion(this.quaternion),this.position.add(Ml.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(yl,e)}translateY(e){return this.translateOnAxis(Sl,e)}translateZ(e){return this.translateOnAxis(bl,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Un.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?ea.copy(e):ea.set(e,t,n);const s=this.parent;this.updateWorldMatrix(!0,!1),ps.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Un.lookAt(ps,ea,this.up):Un.lookAt(ea,ps,this.up),this.quaternion.setFromRotationMatrix(Un),s&&(Un.extractRotation(s.matrixWorld),Ni.setFromRotationMatrix(Un),this.quaternion.premultiply(Ni.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(El),Fi.child=e,this.dispatchEvent(Fi),Fi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Qd),sr.child=e,this.dispatchEvent(sr),sr.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Un.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Un.multiply(e.parent.matrixWorld)),e.applyMatrix4(Un),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(El),Fi.child=e,this.dispatchEvent(Fi),Fi.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){const r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const s=this.children;for(let a=0,r=s.length;a<r;a++)s[a].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ps,e,Zd),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ps,Jd,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){const n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){const s=this.children;for(let a=0,r=s.length;a<r;a++)s[a].updateWorldMatrix(!1,!0)}}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function a(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=a(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];a(e.shapes,u)}else a(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(a(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(a(e.materials,this.material[l]));s.material=o}else s.material=a(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];s.animations.push(a(e.animations,l))}}if(t){const o=r(e.geometries),l=r(e.materials),c=r(e.textures),h=r(e.images),u=r(e.shapes),f=r(e.skeletons),m=r(e.animations),g=r(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),m.length>0&&(n.animations=m),g.length>0&&(n.nodes=g)}return n.object=s,n;function r(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const s=e.children[n];this.add(s.clone())}return this}}Tt.DEFAULT_UP=new w(0,1,0);Tt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Tt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const gn=new w,Nn=new w,ar=new w,Fn=new w,zi=new w,Oi=new w,wl=new w,rr=new w,or=new w,lr=new w,cr=new rt,hr=new rt,dr=new rt;class cn{constructor(e=new w,t=new w,n=new w){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),gn.subVectors(e,t),s.cross(gn);const a=s.lengthSq();return a>0?s.multiplyScalar(1/Math.sqrt(a)):s.set(0,0,0)}static getBarycoord(e,t,n,s,a){gn.subVectors(s,t),Nn.subVectors(n,t),ar.subVectors(e,t);const r=gn.dot(gn),o=gn.dot(Nn),l=gn.dot(ar),c=Nn.dot(Nn),h=Nn.dot(ar),u=r*c-o*o;if(u===0)return a.set(0,0,0),null;const f=1/u,m=(c*l-o*h)*f,g=(r*h-o*l)*f;return a.set(1-m-g,g,m)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Fn)===null?!1:Fn.x>=0&&Fn.y>=0&&Fn.x+Fn.y<=1}static getInterpolation(e,t,n,s,a,r,o,l){return this.getBarycoord(e,t,n,s,Fn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(a,Fn.x),l.addScaledVector(r,Fn.y),l.addScaledVector(o,Fn.z),l)}static getInterpolatedAttribute(e,t,n,s,a,r){return cr.setScalar(0),hr.setScalar(0),dr.setScalar(0),cr.fromBufferAttribute(e,t),hr.fromBufferAttribute(e,n),dr.fromBufferAttribute(e,s),r.setScalar(0),r.addScaledVector(cr,a.x),r.addScaledVector(hr,a.y),r.addScaledVector(dr,a.z),r}static isFrontFacing(e,t,n,s){return gn.subVectors(n,t),Nn.subVectors(e,t),gn.cross(Nn).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return gn.subVectors(this.c,this.b),Nn.subVectors(this.a,this.b),gn.cross(Nn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return cn.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return cn.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,a){return cn.getInterpolation(e,this.a,this.b,this.c,t,n,s,a)}containsPoint(e){return cn.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return cn.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,s=this.b,a=this.c;let r,o;zi.subVectors(s,n),Oi.subVectors(a,n),rr.subVectors(e,n);const l=zi.dot(rr),c=Oi.dot(rr);if(l<=0&&c<=0)return t.copy(n);or.subVectors(e,s);const h=zi.dot(or),u=Oi.dot(or);if(h>=0&&u<=h)return t.copy(s);const f=l*u-h*c;if(f<=0&&l>=0&&h<=0)return r=l/(l-h),t.copy(n).addScaledVector(zi,r);lr.subVectors(e,a);const m=zi.dot(lr),g=Oi.dot(lr);if(g>=0&&m<=g)return t.copy(a);const v=m*c-l*g;if(v<=0&&c>=0&&g<=0)return o=c/(c-g),t.copy(n).addScaledVector(Oi,o);const p=h*g-m*u;if(p<=0&&u-h>=0&&m-g>=0)return wl.subVectors(a,s),o=(u-h)/(u-h+(m-g)),t.copy(s).addScaledVector(wl,o);const d=1/(p+v+f);return r=v*d,o=f*d,t.copy(n).addScaledVector(zi,r).addScaledVector(Oi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const hh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Zn={h:0,s:0,l:0},ta={h:0,s:0,l:0};function ur(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}class Ne{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Lt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,$e.toWorkingColorSpace(this,t),this}setRGB(e,t,n,s=$e.workingColorSpace){return this.r=e,this.g=t,this.b=n,$e.toWorkingColorSpace(this,s),this}setHSL(e,t,n,s=$e.workingColorSpace){if(e=No(e,1),t=Ht(t,0,1),n=Ht(n,0,1),t===0)this.r=this.g=this.b=n;else{const a=n<=.5?n*(1+t):n+t-n*t,r=2*n-a;this.r=ur(r,a,e+1/3),this.g=ur(r,a,e),this.b=ur(r,a,e-1/3)}return $e.toWorkingColorSpace(this,s),this}setStyle(e,t=Lt){function n(a){a!==void 0&&parseFloat(a)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let a;const r=s[1],o=s[2];switch(r){case"rgb":case"rgba":if(a=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(a[4]),this.setRGB(Math.min(255,parseInt(a[1],10))/255,Math.min(255,parseInt(a[2],10))/255,Math.min(255,parseInt(a[3],10))/255,t);if(a=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(a[4]),this.setRGB(Math.min(100,parseInt(a[1],10))/100,Math.min(100,parseInt(a[2],10))/100,Math.min(100,parseInt(a[3],10))/100,t);break;case"hsl":case"hsla":if(a=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(a[4]),this.setHSL(parseFloat(a[1])/360,parseFloat(a[2])/100,parseFloat(a[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const a=s[1],r=a.length;if(r===3)return this.setRGB(parseInt(a.charAt(0),16)/15,parseInt(a.charAt(1),16)/15,parseInt(a.charAt(2),16)/15,t);if(r===6)return this.setHex(parseInt(a,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Lt){const n=hh[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Gn(e.r),this.g=Gn(e.g),this.b=Gn(e.b),this}copyLinearToSRGB(e){return this.r=Zi(e.r),this.g=Zi(e.g),this.b=Zi(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Lt){return $e.fromWorkingColorSpace(Ot.copy(this),e),Math.round(Ht(Ot.r*255,0,255))*65536+Math.round(Ht(Ot.g*255,0,255))*256+Math.round(Ht(Ot.b*255,0,255))}getHexString(e=Lt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=$e.workingColorSpace){$e.fromWorkingColorSpace(Ot.copy(this),t);const n=Ot.r,s=Ot.g,a=Ot.b,r=Math.max(n,s,a),o=Math.min(n,s,a);let l,c;const h=(o+r)/2;if(o===r)l=0,c=0;else{const u=r-o;switch(c=h<=.5?u/(r+o):u/(2-r-o),r){case n:l=(s-a)/u+(s<a?6:0);break;case s:l=(a-n)/u+2;break;case a:l=(n-s)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=$e.workingColorSpace){return $e.fromWorkingColorSpace(Ot.copy(this),t),e.r=Ot.r,e.g=Ot.g,e.b=Ot.b,e}getStyle(e=Lt){$e.fromWorkingColorSpace(Ot.copy(this),e);const t=Ot.r,n=Ot.g,s=Ot.b;return e!==Lt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Zn),this.setHSL(Zn.h+e,Zn.s+t,Zn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Zn),e.getHSL(ta);const n=Cs(Zn.h,ta.h,t),s=Cs(Zn.s,ta.s,t),a=Cs(Zn.l,ta.l,t);return this.setHSL(n,s,a),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,s=this.b,a=e.elements;return this.r=a[0]*t+a[3]*n+a[6]*s,this.g=a[1]*t+a[4]*n+a[7]*s,this.b=a[2]*t+a[5]*n+a[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Ot=new Ne;Ne.NAMES=hh;let eu=0;class wi extends rs{static get type(){return"Material"}get type(){return this.constructor.type}set type(e){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:eu++}),this.uuid=Hn(),this.name="",this.blending=Mi,this.side=Vn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Ur,this.blendDst=Nr,this.blendEquation=_i,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ne(0,0,0),this.blendAlpha=0,this.depthFunc=Qi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=ll,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ci,this.stencilZFail=Ci,this.stencilZPass=Ci,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Mi&&(n.blending=this.blending),this.side!==Vn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Ur&&(n.blendSrc=this.blendSrc),this.blendDst!==Nr&&(n.blendDst=this.blendDst),this.blendEquation!==_i&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Qi&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==ll&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ci&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ci&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ci&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(a){const r=[];for(const o in a){const l=a[o];delete l.metadata,r.push(l)}return r}if(t){const a=s(e.textures),r=s(e.images);a.length>0&&(n.textures=a),r.length>0&&(n.images=r)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const s=t.length;n=new Array(s);for(let a=0;a!==s;++a)n[a]=t[a].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class wn extends wi{static get type(){return"MeshBasicMaterial"}constructor(e){super(),this.isMeshBasicMaterial=!0,this.color=new Ne(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Dt,this.combine=Wc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const Et=new w,na=new Fe;class Gt{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=xo,this.updateRanges=[],this.gpuType=kn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,a=this.itemSize;s<a;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)na.fromBufferAttribute(this,t),na.applyMatrix3(e),this.setXY(t,na.x,na.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Et.fromBufferAttribute(this,t),Et.applyMatrix3(e),this.setXYZ(t,Et.x,Et.y,Et.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Et.fromBufferAttribute(this,t),Et.applyMatrix4(e),this.setXYZ(t,Et.x,Et.y,Et.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Et.fromBufferAttribute(this,t),Et.applyNormalMatrix(e),this.setXYZ(t,Et.x,Et.y,Et.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Et.fromBufferAttribute(this,t),Et.transformDirection(e),this.setXYZ(t,Et.x,Et.y,Et.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=vn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=st(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=vn(t,this.array)),t}setX(e,t){return this.normalized&&(t=st(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=vn(t,this.array)),t}setY(e,t){return this.normalized&&(t=st(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=vn(t,this.array)),t}setZ(e,t){return this.normalized&&(t=st(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=vn(t,this.array)),t}setW(e,t){return this.normalized&&(t=st(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=st(t,this.array),n=st(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=st(t,this.array),n=st(n,this.array),s=st(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,a){return e*=this.itemSize,this.normalized&&(t=st(t,this.array),n=st(n,this.array),s=st(s,this.array),a=st(a,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=a,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==xo&&(e.usage=this.usage),e}}class dh extends Gt{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class uh extends Gt{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class yt extends Gt{constructor(e,t,n){super(new Float32Array(e),t,n)}}let tu=0;const rn=new gt,fr=new Tt,ki=new w,en=new Os,ms=new Os,Pt=new w;class Yt extends rs{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:tu++}),this.uuid=Hn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(ah(e)?uh:dh)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const a=new Be().getNormalMatrix(e);n.applyNormalMatrix(a),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return rn.makeRotationFromQuaternion(e),this.applyMatrix4(rn),this}rotateX(e){return rn.makeRotationX(e),this.applyMatrix4(rn),this}rotateY(e){return rn.makeRotationY(e),this.applyMatrix4(rn),this}rotateZ(e){return rn.makeRotationZ(e),this.applyMatrix4(rn),this}translate(e,t,n){return rn.makeTranslation(e,t,n),this.applyMatrix4(rn),this}scale(e,t,n){return rn.makeScale(e,t,n),this.applyMatrix4(rn),this}lookAt(e){return fr.lookAt(e),fr.updateMatrix(),this.applyMatrix4(fr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ki).negate(),this.translate(ki.x,ki.y,ki.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let s=0,a=e.length;s<a;s++){const r=e[s];n.push(r.x,r.y,r.z||0)}this.setAttribute("position",new yt(n,3))}else{for(let n=0,s=t.count;n<s;n++){const a=e[n];t.setXYZ(n,a.x,a.y,a.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Os);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new w(-1/0,-1/0,-1/0),new w(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){const a=t[n];en.setFromBufferAttribute(a),this.morphTargetsRelative?(Pt.addVectors(this.boundingBox.min,en.min),this.boundingBox.expandByPoint(Pt),Pt.addVectors(this.boundingBox.max,en.max),this.boundingBox.expandByPoint(Pt)):(this.boundingBox.expandByPoint(en.min),this.boundingBox.expandByPoint(en.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ks);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new w,1/0);return}if(e){const n=this.boundingSphere.center;if(en.setFromBufferAttribute(e),t)for(let a=0,r=t.length;a<r;a++){const o=t[a];ms.setFromBufferAttribute(o),this.morphTargetsRelative?(Pt.addVectors(en.min,ms.min),en.expandByPoint(Pt),Pt.addVectors(en.max,ms.max),en.expandByPoint(Pt)):(en.expandByPoint(ms.min),en.expandByPoint(ms.max))}en.getCenter(n);let s=0;for(let a=0,r=e.count;a<r;a++)Pt.fromBufferAttribute(e,a),s=Math.max(s,n.distanceToSquared(Pt));if(t)for(let a=0,r=t.length;a<r;a++){const o=t[a],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Pt.fromBufferAttribute(o,c),l&&(ki.fromBufferAttribute(e,c),Pt.add(ki)),s=Math.max(s,n.distanceToSquared(Pt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,s=t.normal,a=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Gt(new Float32Array(4*n.count),4));const r=this.getAttribute("tangent"),o=[],l=[];for(let P=0;P<n.count;P++)o[P]=new w,l[P]=new w;const c=new w,h=new w,u=new w,f=new Fe,m=new Fe,g=new Fe,v=new w,p=new w;function d(P,y,x){c.fromBufferAttribute(n,P),h.fromBufferAttribute(n,y),u.fromBufferAttribute(n,x),f.fromBufferAttribute(a,P),m.fromBufferAttribute(a,y),g.fromBufferAttribute(a,x),h.sub(c),u.sub(c),m.sub(f),g.sub(f);const C=1/(m.x*g.y-g.x*m.y);isFinite(C)&&(v.copy(h).multiplyScalar(g.y).addScaledVector(u,-m.y).multiplyScalar(C),p.copy(u).multiplyScalar(m.x).addScaledVector(h,-g.x).multiplyScalar(C),o[P].add(v),o[y].add(v),o[x].add(v),l[P].add(p),l[y].add(p),l[x].add(p))}let S=this.groups;S.length===0&&(S=[{start:0,count:e.count}]);for(let P=0,y=S.length;P<y;++P){const x=S[P],C=x.start,k=x.count;for(let D=C,V=C+k;D<V;D+=3)d(e.getX(D+0),e.getX(D+1),e.getX(D+2))}const E=new w,_=new w,L=new w,R=new w;function A(P){L.fromBufferAttribute(s,P),R.copy(L);const y=o[P];E.copy(y),E.sub(L.multiplyScalar(L.dot(y))).normalize(),_.crossVectors(R,y);const C=_.dot(l[P])<0?-1:1;r.setXYZW(P,E.x,E.y,E.z,C)}for(let P=0,y=S.length;P<y;++P){const x=S[P],C=x.start,k=x.count;for(let D=C,V=C+k;D<V;D+=3)A(e.getX(D+0)),A(e.getX(D+1)),A(e.getX(D+2))}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Gt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,m=n.count;f<m;f++)n.setXYZ(f,0,0,0);const s=new w,a=new w,r=new w,o=new w,l=new w,c=new w,h=new w,u=new w;if(e)for(let f=0,m=e.count;f<m;f+=3){const g=e.getX(f+0),v=e.getX(f+1),p=e.getX(f+2);s.fromBufferAttribute(t,g),a.fromBufferAttribute(t,v),r.fromBufferAttribute(t,p),h.subVectors(r,a),u.subVectors(s,a),h.cross(u),o.fromBufferAttribute(n,g),l.fromBufferAttribute(n,v),c.fromBufferAttribute(n,p),o.add(h),l.add(h),c.add(h),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(v,l.x,l.y,l.z),n.setXYZ(p,c.x,c.y,c.z)}else for(let f=0,m=t.count;f<m;f+=3)s.fromBufferAttribute(t,f+0),a.fromBufferAttribute(t,f+1),r.fromBufferAttribute(t,f+2),h.subVectors(r,a),u.subVectors(s,a),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Pt.fromBufferAttribute(e,t),Pt.normalize(),e.setXYZ(t,Pt.x,Pt.y,Pt.z)}toNonIndexed(){function e(o,l){const c=o.array,h=o.itemSize,u=o.normalized,f=new c.constructor(l.length*h);let m=0,g=0;for(let v=0,p=l.length;v<p;v++){o.isInterleavedBufferAttribute?m=l[v]*o.data.stride+o.offset:m=l[v]*h;for(let d=0;d<h;d++)f[g++]=c[m++]}return new Gt(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new Yt,n=this.index.array,s=this.attributes;for(const o in s){const l=s[o],c=e(l,n);t.setAttribute(o,c)}const a=this.morphAttributes;for(const o in a){const l=[],c=a[o];for(let h=0,u=c.length;h<u;h++){const f=c[h],m=e(f,n);l.push(m)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;const r=this.groups;for(let o=0,l=r.length;o<l;o++){const c=r[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const l in n){const c=n[l];e.data.attributes[l]=c.toJSON(e.data)}const s={};let a=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){const m=c[u];h.push(m.toJSON(e.data))}h.length>0&&(s[l]=h,a=!0)}a&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const r=this.groups;r.length>0&&(e.data.groups=JSON.parse(JSON.stringify(r)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone(t));const s=e.attributes;for(const c in s){const h=s[c];this.setAttribute(c,h.clone(t))}const a=e.morphAttributes;for(const c in a){const h=[],u=a[c];for(let f=0,m=u.length;f<m;f++)h.push(u[f].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;const r=e.groups;for(let c=0,h=r.length;c<h;c++){const u=r[c];this.addGroup(u.start,u.count,u.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Tl=new gt,hi=new lh,ia=new ks,Al=new w,sa=new w,aa=new w,ra=new w,pr=new w,oa=new w,Rl=new w,la=new w;class xt extends Tt{constructor(e=new Yt,t=new wn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let a=0,r=s.length;a<r;a++){const o=s[a].name||String(a);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=a}}}}getVertexPosition(e,t){const n=this.geometry,s=n.attributes.position,a=n.morphAttributes.position,r=n.morphTargetsRelative;t.fromBufferAttribute(s,e);const o=this.morphTargetInfluences;if(a&&o){oa.set(0,0,0);for(let l=0,c=a.length;l<c;l++){const h=o[l],u=a[l];h!==0&&(pr.fromBufferAttribute(u,e),r?oa.addScaledVector(pr,h):oa.addScaledVector(pr.sub(t),h))}t.add(oa)}return t}raycast(e,t){const n=this.geometry,s=this.material,a=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ia.copy(n.boundingSphere),ia.applyMatrix4(a),hi.copy(e.ray).recast(e.near),!(ia.containsPoint(hi.origin)===!1&&(hi.intersectSphere(ia,Al)===null||hi.origin.distanceToSquared(Al)>(e.far-e.near)**2))&&(Tl.copy(a).invert(),hi.copy(e.ray).applyMatrix4(Tl),!(n.boundingBox!==null&&hi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,hi)))}_computeIntersections(e,t,n){let s;const a=this.geometry,r=this.material,o=a.index,l=a.attributes.position,c=a.attributes.uv,h=a.attributes.uv1,u=a.attributes.normal,f=a.groups,m=a.drawRange;if(o!==null)if(Array.isArray(r))for(let g=0,v=f.length;g<v;g++){const p=f[g],d=r[p.materialIndex],S=Math.max(p.start,m.start),E=Math.min(o.count,Math.min(p.start+p.count,m.start+m.count));for(let _=S,L=E;_<L;_+=3){const R=o.getX(_),A=o.getX(_+1),P=o.getX(_+2);s=ca(this,d,e,n,c,h,u,R,A,P),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{const g=Math.max(0,m.start),v=Math.min(o.count,m.start+m.count);for(let p=g,d=v;p<d;p+=3){const S=o.getX(p),E=o.getX(p+1),_=o.getX(p+2);s=ca(this,r,e,n,c,h,u,S,E,_),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(r))for(let g=0,v=f.length;g<v;g++){const p=f[g],d=r[p.materialIndex],S=Math.max(p.start,m.start),E=Math.min(l.count,Math.min(p.start+p.count,m.start+m.count));for(let _=S,L=E;_<L;_+=3){const R=_,A=_+1,P=_+2;s=ca(this,d,e,n,c,h,u,R,A,P),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{const g=Math.max(0,m.start),v=Math.min(l.count,m.start+m.count);for(let p=g,d=v;p<d;p+=3){const S=p,E=p+1,_=p+2;s=ca(this,r,e,n,c,h,u,S,E,_),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}}}function nu(i,e,t,n,s,a,r,o){let l;if(e.side===Vt?l=n.intersectTriangle(r,a,s,!0,o):l=n.intersectTriangle(s,a,r,e.side===Vn,o),l===null)return null;la.copy(o),la.applyMatrix4(i.matrixWorld);const c=t.ray.origin.distanceTo(la);return c<t.near||c>t.far?null:{distance:c,point:la.clone(),object:i}}function ca(i,e,t,n,s,a,r,o,l,c){i.getVertexPosition(o,sa),i.getVertexPosition(l,aa),i.getVertexPosition(c,ra);const h=nu(i,e,t,n,sa,aa,ra,Rl);if(h){const u=new w;cn.getBarycoord(Rl,sa,aa,ra,u),s&&(h.uv=cn.getInterpolatedAttribute(s,o,l,c,u,new Fe)),a&&(h.uv1=cn.getInterpolatedAttribute(a,o,l,c,u,new Fe)),r&&(h.normal=cn.getInterpolatedAttribute(r,o,l,c,u,new w),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const f={a:o,b:l,c,normal:new w,materialIndex:0};cn.getNormal(sa,aa,ra,f.normal),h.face=f,h.barycoord=u}return h}class Rn extends Yt{constructor(e=1,t=1,n=1,s=1,a=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:a,depthSegments:r};const o=this;s=Math.floor(s),a=Math.floor(a),r=Math.floor(r);const l=[],c=[],h=[],u=[];let f=0,m=0;g("z","y","x",-1,-1,n,t,e,r,a,0),g("z","y","x",1,-1,n,t,-e,r,a,1),g("x","z","y",1,1,e,n,t,s,r,2),g("x","z","y",1,-1,e,n,-t,s,r,3),g("x","y","z",1,-1,e,t,n,s,a,4),g("x","y","z",-1,-1,e,t,-n,s,a,5),this.setIndex(l),this.setAttribute("position",new yt(c,3)),this.setAttribute("normal",new yt(h,3)),this.setAttribute("uv",new yt(u,2));function g(v,p,d,S,E,_,L,R,A,P,y){const x=_/A,C=L/P,k=_/2,D=L/2,V=R/2,X=A+1,$=P+1;let J=0,q=0;const ae=new w;for(let ce=0;ce<$;ce++){const Me=ce*C-D;for(let Ie=0;Ie<X;Ie++){const me=Ie*x-k;ae[v]=me*S,ae[p]=Me*E,ae[d]=V,c.push(ae.x,ae.y,ae.z),ae[v]=0,ae[p]=0,ae[d]=R>0?1:-1,h.push(ae.x,ae.y,ae.z),u.push(Ie/A),u.push(1-ce/P),J+=1}}for(let ce=0;ce<P;ce++)for(let Me=0;Me<A;Me++){const Ie=f+Me+X*ce,me=f+Me+X*(ce+1),H=f+(Me+1)+X*(ce+1),ne=f+(Me+1)+X*ce;l.push(Ie,me,ne),l.push(me,H,ne),q+=6}o.addGroup(m,q,y),m+=q,f+=J}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Rn(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function ss(i){const e={};for(const t in i){e[t]={};for(const n in i[t]){const s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function Bt(i){const e={};for(let t=0;t<i.length;t++){const n=ss(i[t]);for(const s in n)e[s]=n[s]}return e}function iu(i){const e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function fh(i){const e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:$e.workingColorSpace}const su={clone:ss,merge:Bt};var au=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,ru=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Tn extends wi{static get type(){return"ShaderMaterial"}constructor(e){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=au,this.fragmentShader=ru,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ss(e.uniforms),this.uniformsGroups=iu(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const r=this.uniforms[s].value;r&&r.isTexture?t.uniforms[s]={type:"t",value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[s]={type:"c",value:r.getHex()}:r&&r.isVector2?t.uniforms[s]={type:"v2",value:r.toArray()}:r&&r.isVector3?t.uniforms[s]={type:"v3",value:r.toArray()}:r&&r.isVector4?t.uniforms[s]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?t.uniforms[s]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?t.uniforms[s]={type:"m4",value:r.toArray()}:t.uniforms[s]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}}class ph extends Tt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new gt,this.projectionMatrix=new gt,this.projectionMatrixInverse=new gt,this.coordinateSystem=Bn}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Jn=new w,Cl=new Fe,Pl=new Fe;class tn extends ph{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=Us*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Rs*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Us*2*Math.atan(Math.tan(Rs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Jn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Jn.x,Jn.y).multiplyScalar(-e/Jn.z),Jn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Jn.x,Jn.y).multiplyScalar(-e/Jn.z)}getViewSize(e,t){return this.getViewBounds(e,Cl,Pl),t.subVectors(Pl,Cl)}setViewOffset(e,t,n,s,a,r){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=a,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(Rs*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,a=-.5*s;const r=this.view;if(this.view!==null&&this.view.enabled){const l=r.fullWidth,c=r.fullHeight;a+=r.offsetX*s/l,t-=r.offsetY*n/c,s*=r.width/l,n*=r.height/c}const o=this.filmOffset;o!==0&&(a+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(a,a+s,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const Bi=-90,Hi=1;class ou extends Tt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new tn(Bi,Hi,e,t);s.layers=this.layers,this.add(s);const a=new tn(Bi,Hi,e,t);a.layers=this.layers,this.add(a);const r=new tn(Bi,Hi,e,t);r.layers=this.layers,this.add(r);const o=new tn(Bi,Hi,e,t);o.layers=this.layers,this.add(o);const l=new tn(Bi,Hi,e,t);l.layers=this.layers,this.add(l);const c=new tn(Bi,Hi,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,s,a,r,o,l]=t;for(const c of t)this.remove(c);if(e===Bn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),a.up.set(0,0,-1),a.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Fa)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),a.up.set(0,0,1),a.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[a,r,o,l,c,h]=this.children,u=e.getRenderTarget(),f=e.getActiveCubeFace(),m=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;const v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,a),e.setRenderTarget(n,1,s),e.render(t,r),e.setRenderTarget(n,2,s),e.render(t,o),e.setRenderTarget(n,3,s),e.render(t,l),e.setRenderTarget(n,4,s),e.render(t,c),n.texture.generateMipmaps=v,e.setRenderTarget(n,5,s),e.render(t,h),e.setRenderTarget(u,f,m),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class mh extends Wt{constructor(e,t,n,s,a,r,o,l,c,h){e=e!==void 0?e:[],t=t!==void 0?t:es,super(e,t,n,s,a,r,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class lu extends bi{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new mh(s,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:sn}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Rn(5,5,5),a=new Tn({name:"CubemapFromEquirect",uniforms:ss(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Vt,blending:ii});a.uniforms.tEquirect.value=t;const r=new xt(s,a),o=t.minFilter;return t.minFilter===ni&&(t.minFilter=sn),new ou(1,10,this).update(e,r),t.minFilter=o,r.geometry.dispose(),r.material.dispose(),this}clear(e,t,n,s){const a=e.getRenderTarget();for(let r=0;r<6;r++)e.setRenderTarget(this,r),e.clear(t,n,s);e.setRenderTarget(a)}}const mr=new w,cu=new w,hu=new Be;class mi{constructor(e=new w(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const s=mr.subVectors(n,t).cross(cu.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const n=e.delta(mr),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const a=-(e.start.dot(this.normal)+this.constant)/s;return a<0||a>1?null:t.copy(e.start).addScaledVector(n,a)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||hu.getNormalMatrix(e),s=this.coplanarPoint(mr).applyMatrix4(e),a=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(a),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const di=new ks,ha=new w;class Fo{constructor(e=new mi,t=new mi,n=new mi,s=new mi,a=new mi,r=new mi){this.planes=[e,t,n,s,a,r]}set(e,t,n,s,a,r){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(a),o[5].copy(r),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Bn){const n=this.planes,s=e.elements,a=s[0],r=s[1],o=s[2],l=s[3],c=s[4],h=s[5],u=s[6],f=s[7],m=s[8],g=s[9],v=s[10],p=s[11],d=s[12],S=s[13],E=s[14],_=s[15];if(n[0].setComponents(l-a,f-c,p-m,_-d).normalize(),n[1].setComponents(l+a,f+c,p+m,_+d).normalize(),n[2].setComponents(l+r,f+h,p+g,_+S).normalize(),n[3].setComponents(l-r,f-h,p-g,_-S).normalize(),n[4].setComponents(l-o,f-u,p-v,_-E).normalize(),t===Bn)n[5].setComponents(l+o,f+u,p+v,_+E).normalize();else if(t===Fa)n[5].setComponents(o,u,v,E).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),di.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),di.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(di)}intersectsSprite(e){return di.center.set(0,0,0),di.radius=.7071067811865476,di.applyMatrix4(e.matrixWorld),this.intersectsSphere(di)}intersectsSphere(e){const t=this.planes,n=e.center,s=-e.radius;for(let a=0;a<6;a++)if(t[a].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const s=t[n];if(ha.x=s.normal.x>0?e.max.x:e.min.x,ha.y=s.normal.y>0?e.max.y:e.min.y,ha.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(ha)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function gh(){let i=null,e=!1,t=null,n=null;function s(a,r){t(a,r),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(a){t=a},setContext:function(a){i=a}}}function du(i){const e=new WeakMap;function t(o,l){const c=o.array,h=o.usage,u=c.byteLength,f=i.createBuffer();i.bindBuffer(l,f),i.bufferData(l,c,h),o.onUploadCallback();let m;if(c instanceof Float32Array)m=i.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?m=i.HALF_FLOAT:m=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)m=i.SHORT;else if(c instanceof Uint32Array)m=i.UNSIGNED_INT;else if(c instanceof Int32Array)m=i.INT;else if(c instanceof Int8Array)m=i.BYTE;else if(c instanceof Uint8Array)m=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)m=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:m,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,l,c){const h=l.array,u=l.updateRanges;if(i.bindBuffer(c,o),u.length===0)i.bufferSubData(c,0,h);else{u.sort((m,g)=>m.start-g.start);let f=0;for(let m=1;m<u.length;m++){const g=u[f],v=u[m];v.start<=g.start+g.count+1?g.count=Math.max(g.count,v.start+v.count-g.start):(++f,u[f]=v)}u.length=f+1;for(let m=0,g=u.length;m<g;m++){const v=u[m];i.bufferSubData(c,v.start*h.BYTES_PER_ELEMENT,h,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function a(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=e.get(o);l&&(i.deleteBuffer(l.buffer),e.delete(o))}function r(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:s,remove:a,update:r}}class ai extends Yt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};const a=e/2,r=t/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,u=e/o,f=t/l,m=[],g=[],v=[],p=[];for(let d=0;d<h;d++){const S=d*f-r;for(let E=0;E<c;E++){const _=E*u-a;g.push(_,-S,0),v.push(0,0,1),p.push(E/o),p.push(1-d/l)}}for(let d=0;d<l;d++)for(let S=0;S<o;S++){const E=S+c*d,_=S+c*(d+1),L=S+1+c*(d+1),R=S+1+c*d;m.push(E,_,R),m.push(_,L,R)}this.setIndex(m),this.setAttribute("position",new yt(g,3)),this.setAttribute("normal",new yt(v,3)),this.setAttribute("uv",new yt(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ai(e.width,e.height,e.widthSegments,e.heightSegments)}}var uu=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,fu=`#ifdef USE_ALPHAHASH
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
#endif`,pu=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,mu=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,gu=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,vu=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,_u=`#ifdef USE_AOMAP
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
#endif`,xu=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Mu=`#ifdef USE_BATCHING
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
#endif`,yu=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Su=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,bu=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Eu=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,wu=`#ifdef USE_IRIDESCENCE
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
#endif`,Tu=`#ifdef USE_BUMPMAP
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
#endif`,Au=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Ru=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Cu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Pu=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Lu=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Du=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Iu=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Uu=`#if defined( USE_COLOR_ALPHA )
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
#endif`,Nu=`#define PI 3.141592653589793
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
} // validated`,Fu=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,zu=`vec3 transformedNormal = objectNormal;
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
#endif`,Ou=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,ku=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Bu=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Hu=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Gu="gl_FragColor = linearToOutputTexel( gl_FragColor );",Vu=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Wu=`#ifdef USE_ENVMAP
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
#endif`,qu=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Xu=`#ifdef USE_ENVMAP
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
#endif`,Yu=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,$u=`#ifdef USE_ENVMAP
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
#endif`,ju=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Ku=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Zu=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Ju=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Qu=`#ifdef USE_GRADIENTMAP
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
}`,ef=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,tf=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,nf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,sf=`uniform bool receiveShadow;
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
#endif`,af=`#ifdef USE_ENVMAP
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
#endif`,rf=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,of=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lf=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,cf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,hf=`PhysicalMaterial material;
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
#endif`,df=`struct PhysicalMaterial {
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
}`,uf=`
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
#endif`,ff=`#if defined( RE_IndirectDiffuse )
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
#endif`,pf=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,mf=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,gf=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,vf=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,_f=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,xf=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Mf=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,yf=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Sf=`#if defined( USE_POINTS_UV )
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
#endif`,bf=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Ef=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,wf=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Tf=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Af=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Rf=`#ifdef USE_MORPHTARGETS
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
#endif`,Cf=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Pf=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Lf=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Df=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,If=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Uf=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Nf=`#ifdef USE_NORMALMAP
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
#endif`,Ff=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,zf=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Of=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,kf=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Bf=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Hf=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Gf=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Vf=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Wf=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,qf=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Xf=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Yf=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,$f=`#if NUM_SPOT_LIGHT_COORDS > 0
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
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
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
#endif`,jf=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Kf=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Zf=`float getShadowMask() {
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
}`,Jf=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Qf=`#ifdef USE_SKINNING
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
#endif`,ep=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,tp=`#ifdef USE_SKINNING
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
#endif`,np=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,ip=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,sp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,ap=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,rp=`#ifdef USE_TRANSMISSION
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
#endif`,op=`#ifdef USE_TRANSMISSION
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
#endif`,lp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,cp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,hp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,dp=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const up=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,fp=`uniform sampler2D t2D;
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
}`,pp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,mp=`#ifdef ENVMAP_TYPE_CUBE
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
}`,gp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,vp=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,_p=`#include <common>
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
}`,xp=`#if DEPTH_PACKING == 3200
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
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Mp=`#define DISTANCE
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
}`,yp=`#define DISTANCE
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
}`,Sp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,bp=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ep=`uniform float scale;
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
}`,wp=`uniform vec3 diffuse;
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
}`,Tp=`#include <common>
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
}`,Ap=`uniform vec3 diffuse;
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
}`,Rp=`#define LAMBERT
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
}`,Cp=`#define LAMBERT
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
}`,Pp=`#define MATCAP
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
}`,Lp=`#define MATCAP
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
}`,Dp=`#define NORMAL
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
}`,Ip=`#define NORMAL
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
}`,Up=`#define PHONG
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
}`,Np=`#define PHONG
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
}`,Fp=`#define STANDARD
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
}`,zp=`#define STANDARD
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
}`,Op=`#define TOON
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
}`,kp=`#define TOON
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
}`,Bp=`uniform float size;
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
}`,Hp=`uniform vec3 diffuse;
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
}`,Gp=`#include <common>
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
}`,Vp=`uniform vec3 color;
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
}`,Wp=`uniform float rotation;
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
}`,qp=`uniform vec3 diffuse;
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
}`,Ge={alphahash_fragment:uu,alphahash_pars_fragment:fu,alphamap_fragment:pu,alphamap_pars_fragment:mu,alphatest_fragment:gu,alphatest_pars_fragment:vu,aomap_fragment:_u,aomap_pars_fragment:xu,batching_pars_vertex:Mu,batching_vertex:yu,begin_vertex:Su,beginnormal_vertex:bu,bsdfs:Eu,iridescence_fragment:wu,bumpmap_pars_fragment:Tu,clipping_planes_fragment:Au,clipping_planes_pars_fragment:Ru,clipping_planes_pars_vertex:Cu,clipping_planes_vertex:Pu,color_fragment:Lu,color_pars_fragment:Du,color_pars_vertex:Iu,color_vertex:Uu,common:Nu,cube_uv_reflection_fragment:Fu,defaultnormal_vertex:zu,displacementmap_pars_vertex:Ou,displacementmap_vertex:ku,emissivemap_fragment:Bu,emissivemap_pars_fragment:Hu,colorspace_fragment:Gu,colorspace_pars_fragment:Vu,envmap_fragment:Wu,envmap_common_pars_fragment:qu,envmap_pars_fragment:Xu,envmap_pars_vertex:Yu,envmap_physical_pars_fragment:af,envmap_vertex:$u,fog_vertex:ju,fog_pars_vertex:Ku,fog_fragment:Zu,fog_pars_fragment:Ju,gradientmap_pars_fragment:Qu,lightmap_pars_fragment:ef,lights_lambert_fragment:tf,lights_lambert_pars_fragment:nf,lights_pars_begin:sf,lights_toon_fragment:rf,lights_toon_pars_fragment:of,lights_phong_fragment:lf,lights_phong_pars_fragment:cf,lights_physical_fragment:hf,lights_physical_pars_fragment:df,lights_fragment_begin:uf,lights_fragment_maps:ff,lights_fragment_end:pf,logdepthbuf_fragment:mf,logdepthbuf_pars_fragment:gf,logdepthbuf_pars_vertex:vf,logdepthbuf_vertex:_f,map_fragment:xf,map_pars_fragment:Mf,map_particle_fragment:yf,map_particle_pars_fragment:Sf,metalnessmap_fragment:bf,metalnessmap_pars_fragment:Ef,morphinstance_vertex:wf,morphcolor_vertex:Tf,morphnormal_vertex:Af,morphtarget_pars_vertex:Rf,morphtarget_vertex:Cf,normal_fragment_begin:Pf,normal_fragment_maps:Lf,normal_pars_fragment:Df,normal_pars_vertex:If,normal_vertex:Uf,normalmap_pars_fragment:Nf,clearcoat_normal_fragment_begin:Ff,clearcoat_normal_fragment_maps:zf,clearcoat_pars_fragment:Of,iridescence_pars_fragment:kf,opaque_fragment:Bf,packing:Hf,premultiplied_alpha_fragment:Gf,project_vertex:Vf,dithering_fragment:Wf,dithering_pars_fragment:qf,roughnessmap_fragment:Xf,roughnessmap_pars_fragment:Yf,shadowmap_pars_fragment:$f,shadowmap_pars_vertex:jf,shadowmap_vertex:Kf,shadowmask_pars_fragment:Zf,skinbase_vertex:Jf,skinning_pars_vertex:Qf,skinning_vertex:ep,skinnormal_vertex:tp,specularmap_fragment:np,specularmap_pars_fragment:ip,tonemapping_fragment:sp,tonemapping_pars_fragment:ap,transmission_fragment:rp,transmission_pars_fragment:op,uv_pars_fragment:lp,uv_pars_vertex:cp,uv_vertex:hp,worldpos_vertex:dp,background_vert:up,background_frag:fp,backgroundCube_vert:pp,backgroundCube_frag:mp,cube_vert:gp,cube_frag:vp,depth_vert:_p,depth_frag:xp,distanceRGBA_vert:Mp,distanceRGBA_frag:yp,equirect_vert:Sp,equirect_frag:bp,linedashed_vert:Ep,linedashed_frag:wp,meshbasic_vert:Tp,meshbasic_frag:Ap,meshlambert_vert:Rp,meshlambert_frag:Cp,meshmatcap_vert:Pp,meshmatcap_frag:Lp,meshnormal_vert:Dp,meshnormal_frag:Ip,meshphong_vert:Up,meshphong_frag:Np,meshphysical_vert:Fp,meshphysical_frag:zp,meshtoon_vert:Op,meshtoon_frag:kp,points_vert:Bp,points_frag:Hp,shadow_vert:Gp,shadow_frag:Vp,sprite_vert:Wp,sprite_frag:qp},le={common:{diffuse:{value:new Ne(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Be},alphaMap:{value:null},alphaMapTransform:{value:new Be},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Be}},envmap:{envMap:{value:null},envMapRotation:{value:new Be},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Be}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Be}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Be},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Be},normalScale:{value:new Fe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Be},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Be}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Be}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Be}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ne(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ne(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Be},alphaTest:{value:0},uvTransform:{value:new Be}},sprite:{diffuse:{value:new Ne(16777215)},opacity:{value:1},center:{value:new Fe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Be},alphaMap:{value:null},alphaMapTransform:{value:new Be},alphaTest:{value:0}}},En={basic:{uniforms:Bt([le.common,le.specularmap,le.envmap,le.aomap,le.lightmap,le.fog]),vertexShader:Ge.meshbasic_vert,fragmentShader:Ge.meshbasic_frag},lambert:{uniforms:Bt([le.common,le.specularmap,le.envmap,le.aomap,le.lightmap,le.emissivemap,le.bumpmap,le.normalmap,le.displacementmap,le.fog,le.lights,{emissive:{value:new Ne(0)}}]),vertexShader:Ge.meshlambert_vert,fragmentShader:Ge.meshlambert_frag},phong:{uniforms:Bt([le.common,le.specularmap,le.envmap,le.aomap,le.lightmap,le.emissivemap,le.bumpmap,le.normalmap,le.displacementmap,le.fog,le.lights,{emissive:{value:new Ne(0)},specular:{value:new Ne(1118481)},shininess:{value:30}}]),vertexShader:Ge.meshphong_vert,fragmentShader:Ge.meshphong_frag},standard:{uniforms:Bt([le.common,le.envmap,le.aomap,le.lightmap,le.emissivemap,le.bumpmap,le.normalmap,le.displacementmap,le.roughnessmap,le.metalnessmap,le.fog,le.lights,{emissive:{value:new Ne(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ge.meshphysical_vert,fragmentShader:Ge.meshphysical_frag},toon:{uniforms:Bt([le.common,le.aomap,le.lightmap,le.emissivemap,le.bumpmap,le.normalmap,le.displacementmap,le.gradientmap,le.fog,le.lights,{emissive:{value:new Ne(0)}}]),vertexShader:Ge.meshtoon_vert,fragmentShader:Ge.meshtoon_frag},matcap:{uniforms:Bt([le.common,le.bumpmap,le.normalmap,le.displacementmap,le.fog,{matcap:{value:null}}]),vertexShader:Ge.meshmatcap_vert,fragmentShader:Ge.meshmatcap_frag},points:{uniforms:Bt([le.points,le.fog]),vertexShader:Ge.points_vert,fragmentShader:Ge.points_frag},dashed:{uniforms:Bt([le.common,le.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ge.linedashed_vert,fragmentShader:Ge.linedashed_frag},depth:{uniforms:Bt([le.common,le.displacementmap]),vertexShader:Ge.depth_vert,fragmentShader:Ge.depth_frag},normal:{uniforms:Bt([le.common,le.bumpmap,le.normalmap,le.displacementmap,{opacity:{value:1}}]),vertexShader:Ge.meshnormal_vert,fragmentShader:Ge.meshnormal_frag},sprite:{uniforms:Bt([le.sprite,le.fog]),vertexShader:Ge.sprite_vert,fragmentShader:Ge.sprite_frag},background:{uniforms:{uvTransform:{value:new Be},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ge.background_vert,fragmentShader:Ge.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Be}},vertexShader:Ge.backgroundCube_vert,fragmentShader:Ge.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ge.cube_vert,fragmentShader:Ge.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ge.equirect_vert,fragmentShader:Ge.equirect_frag},distanceRGBA:{uniforms:Bt([le.common,le.displacementmap,{referencePosition:{value:new w},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ge.distanceRGBA_vert,fragmentShader:Ge.distanceRGBA_frag},shadow:{uniforms:Bt([le.lights,le.fog,{color:{value:new Ne(0)},opacity:{value:1}}]),vertexShader:Ge.shadow_vert,fragmentShader:Ge.shadow_frag}};En.physical={uniforms:Bt([En.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Be},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Be},clearcoatNormalScale:{value:new Fe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Be},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Be},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Be},sheen:{value:0},sheenColor:{value:new Ne(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Be},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Be},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Be},transmissionSamplerSize:{value:new Fe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Be},attenuationDistance:{value:0},attenuationColor:{value:new Ne(0)},specularColor:{value:new Ne(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Be},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Be},anisotropyVector:{value:new Fe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Be}}]),vertexShader:Ge.meshphysical_vert,fragmentShader:Ge.meshphysical_frag};const da={r:0,b:0,g:0},ui=new Dt,Xp=new gt;function Yp(i,e,t,n,s,a,r){const o=new Ne(0);let l=a===!0?0:1,c,h,u=null,f=0,m=null;function g(S){let E=S.isScene===!0?S.background:null;return E&&E.isTexture&&(E=(S.backgroundBlurriness>0?t:e).get(E)),E}function v(S){let E=!1;const _=g(S);_===null?d(o,l):_&&_.isColor&&(d(_,1),E=!0);const L=i.xr.getEnvironmentBlendMode();L==="additive"?n.buffers.color.setClear(0,0,0,1,r):L==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,r),(i.autoClear||E)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function p(S,E){const _=g(E);_&&(_.isCubeTexture||_.mapping===Ha)?(h===void 0&&(h=new xt(new Rn(1,1,1),new Tn({name:"BackgroundCubeMaterial",uniforms:ss(En.backgroundCube.uniforms),vertexShader:En.backgroundCube.vertexShader,fragmentShader:En.backgroundCube.fragmentShader,side:Vt,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(L,R,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),ui.copy(E.backgroundRotation),ui.x*=-1,ui.y*=-1,ui.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(ui.y*=-1,ui.z*=-1),h.material.uniforms.envMap.value=_,h.material.uniforms.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=E.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Xp.makeRotationFromEuler(ui)),h.material.toneMapped=$e.getTransfer(_.colorSpace)!==at,(u!==_||f!==_.version||m!==i.toneMapping)&&(h.material.needsUpdate=!0,u=_,f=_.version,m=i.toneMapping),h.layers.enableAll(),S.unshift(h,h.geometry,h.material,0,0,null)):_&&_.isTexture&&(c===void 0&&(c=new xt(new ai(2,2),new Tn({name:"BackgroundMaterial",uniforms:ss(En.background.uniforms),vertexShader:En.background.vertexShader,fragmentShader:En.background.fragmentShader,side:Vn,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=_,c.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,c.material.toneMapped=$e.getTransfer(_.colorSpace)!==at,_.matrixAutoUpdate===!0&&_.updateMatrix(),c.material.uniforms.uvTransform.value.copy(_.matrix),(u!==_||f!==_.version||m!==i.toneMapping)&&(c.material.needsUpdate=!0,u=_,f=_.version,m=i.toneMapping),c.layers.enableAll(),S.unshift(c,c.geometry,c.material,0,0,null))}function d(S,E){S.getRGB(da,fh(i)),n.buffers.color.setClear(da.r,da.g,da.b,E,r)}return{getClearColor:function(){return o},setClearColor:function(S,E=1){o.set(S),l=E,d(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(S){l=S,d(o,l)},render:v,addToRenderList:p}}function $p(i,e){const t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null);let a=s,r=!1;function o(x,C,k,D,V){let X=!1;const $=u(D,k,C);a!==$&&(a=$,c(a.object)),X=m(x,D,k,V),X&&g(x,D,k,V),V!==null&&e.update(V,i.ELEMENT_ARRAY_BUFFER),(X||r)&&(r=!1,_(x,C,k,D),V!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(V).buffer))}function l(){return i.createVertexArray()}function c(x){return i.bindVertexArray(x)}function h(x){return i.deleteVertexArray(x)}function u(x,C,k){const D=k.wireframe===!0;let V=n[x.id];V===void 0&&(V={},n[x.id]=V);let X=V[C.id];X===void 0&&(X={},V[C.id]=X);let $=X[D];return $===void 0&&($=f(l()),X[D]=$),$}function f(x){const C=[],k=[],D=[];for(let V=0;V<t;V++)C[V]=0,k[V]=0,D[V]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:C,enabledAttributes:k,attributeDivisors:D,object:x,attributes:{},index:null}}function m(x,C,k,D){const V=a.attributes,X=C.attributes;let $=0;const J=k.getAttributes();for(const q in J)if(J[q].location>=0){const ce=V[q];let Me=X[q];if(Me===void 0&&(q==="instanceMatrix"&&x.instanceMatrix&&(Me=x.instanceMatrix),q==="instanceColor"&&x.instanceColor&&(Me=x.instanceColor)),ce===void 0||ce.attribute!==Me||Me&&ce.data!==Me.data)return!0;$++}return a.attributesNum!==$||a.index!==D}function g(x,C,k,D){const V={},X=C.attributes;let $=0;const J=k.getAttributes();for(const q in J)if(J[q].location>=0){let ce=X[q];ce===void 0&&(q==="instanceMatrix"&&x.instanceMatrix&&(ce=x.instanceMatrix),q==="instanceColor"&&x.instanceColor&&(ce=x.instanceColor));const Me={};Me.attribute=ce,ce&&ce.data&&(Me.data=ce.data),V[q]=Me,$++}a.attributes=V,a.attributesNum=$,a.index=D}function v(){const x=a.newAttributes;for(let C=0,k=x.length;C<k;C++)x[C]=0}function p(x){d(x,0)}function d(x,C){const k=a.newAttributes,D=a.enabledAttributes,V=a.attributeDivisors;k[x]=1,D[x]===0&&(i.enableVertexAttribArray(x),D[x]=1),V[x]!==C&&(i.vertexAttribDivisor(x,C),V[x]=C)}function S(){const x=a.newAttributes,C=a.enabledAttributes;for(let k=0,D=C.length;k<D;k++)C[k]!==x[k]&&(i.disableVertexAttribArray(k),C[k]=0)}function E(x,C,k,D,V,X,$){$===!0?i.vertexAttribIPointer(x,C,k,V,X):i.vertexAttribPointer(x,C,k,D,V,X)}function _(x,C,k,D){v();const V=D.attributes,X=k.getAttributes(),$=C.defaultAttributeValues;for(const J in X){const q=X[J];if(q.location>=0){let ae=V[J];if(ae===void 0&&(J==="instanceMatrix"&&x.instanceMatrix&&(ae=x.instanceMatrix),J==="instanceColor"&&x.instanceColor&&(ae=x.instanceColor)),ae!==void 0){const ce=ae.normalized,Me=ae.itemSize,Ie=e.get(ae);if(Ie===void 0)continue;const me=Ie.buffer,H=Ie.type,ne=Ie.bytesPerElement,oe=H===i.INT||H===i.UNSIGNED_INT||ae.gpuType===Co;if(ae.isInterleavedBufferAttribute){const se=ae.data,ve=se.stride,Le=ae.offset;if(se.isInstancedInterleavedBuffer){for(let Ve=0;Ve<q.locationSize;Ve++)d(q.location+Ve,se.meshPerAttribute);x.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=se.meshPerAttribute*se.count)}else for(let Ve=0;Ve<q.locationSize;Ve++)p(q.location+Ve);i.bindBuffer(i.ARRAY_BUFFER,me);for(let Ve=0;Ve<q.locationSize;Ve++)E(q.location+Ve,Me/q.locationSize,H,ce,ve*ne,(Le+Me/q.locationSize*Ve)*ne,oe)}else{if(ae.isInstancedBufferAttribute){for(let se=0;se<q.locationSize;se++)d(q.location+se,ae.meshPerAttribute);x.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=ae.meshPerAttribute*ae.count)}else for(let se=0;se<q.locationSize;se++)p(q.location+se);i.bindBuffer(i.ARRAY_BUFFER,me);for(let se=0;se<q.locationSize;se++)E(q.location+se,Me/q.locationSize,H,ce,Me*ne,Me/q.locationSize*se*ne,oe)}}else if($!==void 0){const ce=$[J];if(ce!==void 0)switch(ce.length){case 2:i.vertexAttrib2fv(q.location,ce);break;case 3:i.vertexAttrib3fv(q.location,ce);break;case 4:i.vertexAttrib4fv(q.location,ce);break;default:i.vertexAttrib1fv(q.location,ce)}}}}S()}function L(){P();for(const x in n){const C=n[x];for(const k in C){const D=C[k];for(const V in D)h(D[V].object),delete D[V];delete C[k]}delete n[x]}}function R(x){if(n[x.id]===void 0)return;const C=n[x.id];for(const k in C){const D=C[k];for(const V in D)h(D[V].object),delete D[V];delete C[k]}delete n[x.id]}function A(x){for(const C in n){const k=n[C];if(k[x.id]===void 0)continue;const D=k[x.id];for(const V in D)h(D[V].object),delete D[V];delete k[x.id]}}function P(){y(),r=!0,a!==s&&(a=s,c(a.object))}function y(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:P,resetDefaultState:y,dispose:L,releaseStatesOfGeometry:R,releaseStatesOfProgram:A,initAttributes:v,enableAttribute:p,disableUnusedAttributes:S}}function jp(i,e,t){let n;function s(c){n=c}function a(c,h){i.drawArrays(n,c,h),t.update(h,n,1)}function r(c,h,u){u!==0&&(i.drawArraysInstanced(n,c,h,u),t.update(h,n,u))}function o(c,h,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let m=0;for(let g=0;g<u;g++)m+=h[g];t.update(m,n,1)}function l(c,h,u,f){if(u===0)return;const m=e.get("WEBGL_multi_draw");if(m===null)for(let g=0;g<c.length;g++)r(c[g],h[g],f[g]);else{m.multiDrawArraysInstancedWEBGL(n,c,0,h,0,f,0,u);let g=0;for(let v=0;v<u;v++)g+=h[v]*f[v];t.update(g,n,1)}}this.setMode=s,this.render=a,this.renderInstances=r,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function Kp(i,e,t,n){let s;function a(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const A=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function r(A){return!(A!==_n&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(A){const P=A===zs&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(A!==Wn&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==kn&&!P)}function l(A){if(A==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const u=t.logarithmicDepthBuffer===!0,f=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),m=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_TEXTURE_SIZE),p=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),d=i.getParameter(i.MAX_VERTEX_ATTRIBS),S=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),E=i.getParameter(i.MAX_VARYING_VECTORS),_=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),L=g>0,R=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:l,textureFormatReadable:r,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reverseDepthBuffer:f,maxTextures:m,maxVertexTextures:g,maxTextureSize:v,maxCubemapSize:p,maxAttributes:d,maxVertexUniforms:S,maxVaryings:E,maxFragmentUniforms:_,vertexTextures:L,maxSamples:R}}function Zp(i){const e=this;let t=null,n=0,s=!1,a=!1;const r=new mi,o=new Be,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){const m=u.length!==0||f||n!==0||s;return s=f,n=u.length,m},this.beginShadows=function(){a=!0,h(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(u,f){t=h(u,f,0)},this.setState=function(u,f,m){const g=u.clippingPlanes,v=u.clipIntersection,p=u.clipShadows,d=i.get(u);if(!s||g===null||g.length===0||a&&!p)a?h(null):c();else{const S=a?0:n,E=S*4;let _=d.clippingState||null;l.value=_,_=h(g,f,E,m);for(let L=0;L!==E;++L)_[L]=t[L];d.clippingState=_,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=S}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,f,m,g){const v=u!==null?u.length:0;let p=null;if(v!==0){if(p=l.value,g!==!0||p===null){const d=m+v*4,S=f.matrixWorldInverse;o.getNormalMatrix(S),(p===null||p.length<d)&&(p=new Float32Array(d));for(let E=0,_=m;E!==v;++E,_+=4)r.copy(u[E]).applyMatrix4(S,o),r.normal.toArray(p,_),p[_+3]=r.constant}l.value=p,l.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,p}}function Jp(i){let e=new WeakMap;function t(r,o){return o===Vr?r.mapping=es:o===Wr&&(r.mapping=ts),r}function n(r){if(r&&r.isTexture){const o=r.mapping;if(o===Vr||o===Wr)if(e.has(r)){const l=e.get(r).texture;return t(l,r.mapping)}else{const l=r.image;if(l&&l.height>0){const c=new lu(l.height);return c.fromEquirectangularTexture(i,r),e.set(r,c),r.addEventListener("dispose",s),t(c.texture,r.mapping)}else return null}}return r}function s(r){const o=r.target;o.removeEventListener("dispose",s);const l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function a(){e=new WeakMap}return{get:n,dispose:a}}class vh extends ph{constructor(e=-1,t=1,n=1,s=-1,a=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=a,this.far=r,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,a,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=a,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let a=n-e,r=n+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;a+=c*this.view.offsetX,r=a+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(a,r,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}const ji=4,Ll=[.125,.215,.35,.446,.526,.582],xi=20,gr=new vh,Dl=new Ne;let vr=null,_r=0,xr=0,Mr=!1;const gi=(1+Math.sqrt(5))/2,Gi=1/gi,Il=[new w(-gi,Gi,0),new w(gi,Gi,0),new w(-Gi,0,gi),new w(Gi,0,gi),new w(0,gi,-Gi),new w(0,gi,Gi),new w(-1,1,-1),new w(1,1,-1),new w(-1,1,1),new w(1,1,1)];class Ul{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100){vr=this._renderer.getRenderTarget(),_r=this._renderer.getActiveCubeFace(),xr=this._renderer.getActiveMipmapLevel(),Mr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const a=this._allocateTargets();return a.depthBuffer=!0,this._sceneToCubeUV(e,n,s,a),t>0&&this._blur(a,0,0,t),this._applyPMREM(a),this._cleanup(a),a}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=zl(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Fl(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(vr,_r,xr),this._renderer.xr.enabled=Mr,e.scissorTest=!1,ua(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===es||e.mapping===ts?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),vr=this._renderer.getRenderTarget(),_r=this._renderer.getActiveCubeFace(),xr=this._renderer.getActiveMipmapLevel(),Mr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:sn,minFilter:sn,generateMipmaps:!1,type:zs,format:_n,colorSpace:as,depthBuffer:!1},s=Nl(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Nl(e,t,n);const{_lodMax:a}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Qp(a)),this._blurMaterial=e0(a,e,t)}return s}_compileMaterial(e){const t=new xt(this._lodPlanes[0],e);this._renderer.compile(t,gr)}_sceneToCubeUV(e,t,n,s){const o=new tn(90,1,t,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,f=h.toneMapping;h.getClearColor(Dl),h.toneMapping=si,h.autoClear=!1;const m=new wn({name:"PMREM.Background",side:Vt,depthWrite:!1,depthTest:!1}),g=new xt(new Rn,m);let v=!1;const p=e.background;p?p.isColor&&(m.color.copy(p),e.background=null,v=!0):(m.color.copy(Dl),v=!0);for(let d=0;d<6;d++){const S=d%3;S===0?(o.up.set(0,l[d],0),o.lookAt(c[d],0,0)):S===1?(o.up.set(0,0,l[d]),o.lookAt(0,c[d],0)):(o.up.set(0,l[d],0),o.lookAt(0,0,c[d]));const E=this._cubeSize;ua(s,S*E,d>2?E:0,E,E),h.setRenderTarget(s),v&&h.render(g,o),h.render(e,o)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=f,h.autoClear=u,e.background=p}_textureToCubeUV(e,t){const n=this._renderer,s=e.mapping===es||e.mapping===ts;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=zl()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Fl());const a=s?this._cubemapMaterial:this._equirectMaterial,r=new xt(this._lodPlanes[0],a),o=a.uniforms;o.envMap.value=e;const l=this._cubeSize;ua(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(r,gr)}_applyPMREM(e){const t=this._renderer,n=t.autoClear;t.autoClear=!1;const s=this._lodPlanes.length;for(let a=1;a<s;a++){const r=Math.sqrt(this._sigmas[a]*this._sigmas[a]-this._sigmas[a-1]*this._sigmas[a-1]),o=Il[(s-a-1)%Il.length];this._blur(e,a-1,a,r,o)}t.autoClear=n}_blur(e,t,n,s,a){const r=this._pingPongRenderTarget;this._halfBlur(e,r,t,n,s,"latitudinal",a),this._halfBlur(r,e,n,n,s,"longitudinal",a)}_halfBlur(e,t,n,s,a,r,o){const l=this._renderer,c=this._blurMaterial;r!=="latitudinal"&&r!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,u=new xt(this._lodPlanes[s],c),f=c.uniforms,m=this._sizeLods[n]-1,g=isFinite(a)?Math.PI/(2*m):2*Math.PI/(2*xi-1),v=a/g,p=isFinite(a)?1+Math.floor(h*v):xi;p>xi&&console.warn(`sigmaRadians, ${a}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${xi}`);const d=[];let S=0;for(let A=0;A<xi;++A){const P=A/v,y=Math.exp(-P*P/2);d.push(y),A===0?S+=y:A<p&&(S+=2*y)}for(let A=0;A<d.length;A++)d[A]=d[A]/S;f.envMap.value=e.texture,f.samples.value=p,f.weights.value=d,f.latitudinal.value=r==="latitudinal",o&&(f.poleAxis.value=o);const{_lodMax:E}=this;f.dTheta.value=g,f.mipInt.value=E-n;const _=this._sizeLods[s],L=3*_*(s>E-ji?s-E+ji:0),R=4*(this._cubeSize-_);ua(t,L,R,3*_,2*_),l.setRenderTarget(t),l.render(u,gr)}}function Qp(i){const e=[],t=[],n=[];let s=i;const a=i-ji+1+Ll.length;for(let r=0;r<a;r++){const o=Math.pow(2,s);t.push(o);let l=1/o;r>i-ji?l=Ll[r-i+ji-1]:r===0&&(l=0),n.push(l);const c=1/(o-2),h=-c,u=1+c,f=[h,h,u,h,u,u,h,h,u,u,h,u],m=6,g=6,v=3,p=2,d=1,S=new Float32Array(v*g*m),E=new Float32Array(p*g*m),_=new Float32Array(d*g*m);for(let R=0;R<m;R++){const A=R%3*2/3-1,P=R>2?0:-1,y=[A,P,0,A+2/3,P,0,A+2/3,P+1,0,A,P,0,A+2/3,P+1,0,A,P+1,0];S.set(y,v*g*R),E.set(f,p*g*R);const x=[R,R,R,R,R,R];_.set(x,d*g*R)}const L=new Yt;L.setAttribute("position",new Gt(S,v)),L.setAttribute("uv",new Gt(E,p)),L.setAttribute("faceIndex",new Gt(_,d)),e.push(L),s>ji&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function Nl(i,e,t){const n=new bi(i,e,t);return n.texture.mapping=Ha,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function ua(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function e0(i,e,t){const n=new Float32Array(xi),s=new w(0,1,0);return new Tn({name:"SphericalGaussianBlur",defines:{n:xi,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:zo(),fragmentShader:`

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
		`,blending:ii,depthTest:!1,depthWrite:!1})}function Fl(){return new Tn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:zo(),fragmentShader:`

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
		`,blending:ii,depthTest:!1,depthWrite:!1})}function zl(){return new Tn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:zo(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ii,depthTest:!1,depthWrite:!1})}function zo(){return`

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
	`}function t0(i){let e=new WeakMap,t=null;function n(o){if(o&&o.isTexture){const l=o.mapping,c=l===Vr||l===Wr,h=l===es||l===ts;if(c||h){let u=e.get(o);const f=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==f)return t===null&&(t=new Ul(i)),u=c?t.fromEquirectangular(o,u):t.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),u.texture;if(u!==void 0)return u.texture;{const m=o.image;return c&&m&&m.height>0||h&&m&&s(m)?(t===null&&(t=new Ul(i)),u=c?t.fromEquirectangular(o):t.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),o.addEventListener("dispose",a),u.texture):null}}}return o}function s(o){let l=0;const c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function a(o){const l=o.target;l.removeEventListener("dispose",a);const c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function r(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:r}}function n0(i){const e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const s=t(n);return s===null&&Es("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function i0(i,e,t,n){const s={},a=new WeakMap;function r(u){const f=u.target;f.index!==null&&e.remove(f.index);for(const g in f.attributes)e.remove(f.attributes[g]);for(const g in f.morphAttributes){const v=f.morphAttributes[g];for(let p=0,d=v.length;p<d;p++)e.remove(v[p])}f.removeEventListener("dispose",r),delete s[f.id];const m=a.get(f);m&&(e.remove(m),a.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,t.memory.geometries--}function o(u,f){return s[f.id]===!0||(f.addEventListener("dispose",r),s[f.id]=!0,t.memory.geometries++),f}function l(u){const f=u.attributes;for(const g in f)e.update(f[g],i.ARRAY_BUFFER);const m=u.morphAttributes;for(const g in m){const v=m[g];for(let p=0,d=v.length;p<d;p++)e.update(v[p],i.ARRAY_BUFFER)}}function c(u){const f=[],m=u.index,g=u.attributes.position;let v=0;if(m!==null){const S=m.array;v=m.version;for(let E=0,_=S.length;E<_;E+=3){const L=S[E+0],R=S[E+1],A=S[E+2];f.push(L,R,R,A,A,L)}}else if(g!==void 0){const S=g.array;v=g.version;for(let E=0,_=S.length/3-1;E<_;E+=3){const L=E+0,R=E+1,A=E+2;f.push(L,R,R,A,A,L)}}else return;const p=new(ah(f)?uh:dh)(f,1);p.version=v;const d=a.get(u);d&&e.remove(d),a.set(u,p)}function h(u){const f=a.get(u);if(f){const m=u.index;m!==null&&f.version<m.version&&c(u)}else c(u);return a.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function s0(i,e,t){let n;function s(f){n=f}let a,r;function o(f){a=f.type,r=f.bytesPerElement}function l(f,m){i.drawElements(n,m,a,f*r),t.update(m,n,1)}function c(f,m,g){g!==0&&(i.drawElementsInstanced(n,m,a,f*r,g),t.update(m,n,g))}function h(f,m,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,m,0,a,f,0,g);let p=0;for(let d=0;d<g;d++)p+=m[d];t.update(p,n,1)}function u(f,m,g,v){if(g===0)return;const p=e.get("WEBGL_multi_draw");if(p===null)for(let d=0;d<f.length;d++)c(f[d]/r,m[d],v[d]);else{p.multiDrawElementsInstancedWEBGL(n,m,0,a,f,0,v,0,g);let d=0;for(let S=0;S<g;S++)d+=m[S]*v[S];t.update(d,n,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function a0(i){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(a,r,o){switch(t.calls++,r){case i.TRIANGLES:t.triangles+=o*(a/3);break;case i.LINES:t.lines+=o*(a/2);break;case i.LINE_STRIP:t.lines+=o*(a-1);break;case i.LINE_LOOP:t.lines+=o*a;break;case i.POINTS:t.points+=o*a;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",r);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function r0(i,e,t){const n=new WeakMap,s=new rt;function a(r,o,l){const c=r.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0;let f=n.get(o);if(f===void 0||f.count!==u){let x=function(){P.dispose(),n.delete(o),o.removeEventListener("dispose",x)};var m=x;f!==void 0&&f.texture.dispose();const g=o.morphAttributes.position!==void 0,v=o.morphAttributes.normal!==void 0,p=o.morphAttributes.color!==void 0,d=o.morphAttributes.position||[],S=o.morphAttributes.normal||[],E=o.morphAttributes.color||[];let _=0;g===!0&&(_=1),v===!0&&(_=2),p===!0&&(_=3);let L=o.attributes.position.count*_,R=1;L>e.maxTextureSize&&(R=Math.ceil(L/e.maxTextureSize),L=e.maxTextureSize);const A=new Float32Array(L*R*4*u),P=new oh(A,L,R,u);P.type=kn,P.needsUpdate=!0;const y=_*4;for(let C=0;C<u;C++){const k=d[C],D=S[C],V=E[C],X=L*R*4*C;for(let $=0;$<k.count;$++){const J=$*y;g===!0&&(s.fromBufferAttribute(k,$),A[X+J+0]=s.x,A[X+J+1]=s.y,A[X+J+2]=s.z,A[X+J+3]=0),v===!0&&(s.fromBufferAttribute(D,$),A[X+J+4]=s.x,A[X+J+5]=s.y,A[X+J+6]=s.z,A[X+J+7]=0),p===!0&&(s.fromBufferAttribute(V,$),A[X+J+8]=s.x,A[X+J+9]=s.y,A[X+J+10]=s.z,A[X+J+11]=V.itemSize===4?s.w:1)}}f={count:u,texture:P,size:new Fe(L,R)},n.set(o,f),o.addEventListener("dispose",x)}if(r.isInstancedMesh===!0&&r.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",r.morphTexture,t);else{let g=0;for(let p=0;p<c.length;p++)g+=c[p];const v=o.morphTargetsRelative?1:1-g;l.getUniforms().setValue(i,"morphTargetBaseInfluence",v),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",f.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:a}}function o0(i,e,t,n){let s=new WeakMap;function a(l){const c=n.render.frame,h=l.geometry,u=e.get(l,h);if(s.get(u)!==c&&(e.update(u),s.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){const f=l.skeleton;s.get(f)!==c&&(f.update(),s.set(f,c))}return u}function r(){s=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:a,dispose:r}}class _h extends Wt{constructor(e,t,n,s,a,r,o,l,c,h=Ki){if(h!==Ki&&h!==is)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===Ki&&(n=Si),n===void 0&&h===is&&(n=ns),super(null,s,a,r,o,l,h,n,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=o!==void 0?o:xn,this.minFilter=l!==void 0?l:xn,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}const xh=new Wt,Ol=new _h(1,1),Mh=new oh,yh=new Xd,Sh=new mh,kl=[],Bl=[],Hl=new Float32Array(16),Gl=new Float32Array(9),Vl=new Float32Array(4);function os(i,e,t){const n=i[0];if(n<=0||n>0)return i;const s=e*t;let a=kl[s];if(a===void 0&&(a=new Float32Array(s),kl[s]=a),e!==0){n.toArray(a,0);for(let r=1,o=0;r!==e;++r)o+=t,i[r].toArray(a,o)}return a}function At(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Rt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Va(i,e){let t=Bl[e];t===void 0&&(t=new Int32Array(e),Bl[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function l0(i,e){const t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function c0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(At(t,e))return;i.uniform2fv(this.addr,e),Rt(t,e)}}function h0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(At(t,e))return;i.uniform3fv(this.addr,e),Rt(t,e)}}function d0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(At(t,e))return;i.uniform4fv(this.addr,e),Rt(t,e)}}function u0(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(At(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Rt(t,e)}else{if(At(t,n))return;Vl.set(n),i.uniformMatrix2fv(this.addr,!1,Vl),Rt(t,n)}}function f0(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(At(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Rt(t,e)}else{if(At(t,n))return;Gl.set(n),i.uniformMatrix3fv(this.addr,!1,Gl),Rt(t,n)}}function p0(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(At(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Rt(t,e)}else{if(At(t,n))return;Hl.set(n),i.uniformMatrix4fv(this.addr,!1,Hl),Rt(t,n)}}function m0(i,e){const t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function g0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(At(t,e))return;i.uniform2iv(this.addr,e),Rt(t,e)}}function v0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(At(t,e))return;i.uniform3iv(this.addr,e),Rt(t,e)}}function _0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(At(t,e))return;i.uniform4iv(this.addr,e),Rt(t,e)}}function x0(i,e){const t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function M0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(At(t,e))return;i.uniform2uiv(this.addr,e),Rt(t,e)}}function y0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(At(t,e))return;i.uniform3uiv(this.addr,e),Rt(t,e)}}function S0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(At(t,e))return;i.uniform4uiv(this.addr,e),Rt(t,e)}}function b0(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let a;this.type===i.SAMPLER_2D_SHADOW?(Ol.compareFunction=sh,a=Ol):a=xh,t.setTexture2D(e||a,s)}function E0(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||yh,s)}function w0(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||Sh,s)}function T0(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Mh,s)}function A0(i){switch(i){case 5126:return l0;case 35664:return c0;case 35665:return h0;case 35666:return d0;case 35674:return u0;case 35675:return f0;case 35676:return p0;case 5124:case 35670:return m0;case 35667:case 35671:return g0;case 35668:case 35672:return v0;case 35669:case 35673:return _0;case 5125:return x0;case 36294:return M0;case 36295:return y0;case 36296:return S0;case 35678:case 36198:case 36298:case 36306:case 35682:return b0;case 35679:case 36299:case 36307:return E0;case 35680:case 36300:case 36308:case 36293:return w0;case 36289:case 36303:case 36311:case 36292:return T0}}function R0(i,e){i.uniform1fv(this.addr,e)}function C0(i,e){const t=os(e,this.size,2);i.uniform2fv(this.addr,t)}function P0(i,e){const t=os(e,this.size,3);i.uniform3fv(this.addr,t)}function L0(i,e){const t=os(e,this.size,4);i.uniform4fv(this.addr,t)}function D0(i,e){const t=os(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function I0(i,e){const t=os(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function U0(i,e){const t=os(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function N0(i,e){i.uniform1iv(this.addr,e)}function F0(i,e){i.uniform2iv(this.addr,e)}function z0(i,e){i.uniform3iv(this.addr,e)}function O0(i,e){i.uniform4iv(this.addr,e)}function k0(i,e){i.uniform1uiv(this.addr,e)}function B0(i,e){i.uniform2uiv(this.addr,e)}function H0(i,e){i.uniform3uiv(this.addr,e)}function G0(i,e){i.uniform4uiv(this.addr,e)}function V0(i,e,t){const n=this.cache,s=e.length,a=Va(t,s);At(n,a)||(i.uniform1iv(this.addr,a),Rt(n,a));for(let r=0;r!==s;++r)t.setTexture2D(e[r]||xh,a[r])}function W0(i,e,t){const n=this.cache,s=e.length,a=Va(t,s);At(n,a)||(i.uniform1iv(this.addr,a),Rt(n,a));for(let r=0;r!==s;++r)t.setTexture3D(e[r]||yh,a[r])}function q0(i,e,t){const n=this.cache,s=e.length,a=Va(t,s);At(n,a)||(i.uniform1iv(this.addr,a),Rt(n,a));for(let r=0;r!==s;++r)t.setTextureCube(e[r]||Sh,a[r])}function X0(i,e,t){const n=this.cache,s=e.length,a=Va(t,s);At(n,a)||(i.uniform1iv(this.addr,a),Rt(n,a));for(let r=0;r!==s;++r)t.setTexture2DArray(e[r]||Mh,a[r])}function Y0(i){switch(i){case 5126:return R0;case 35664:return C0;case 35665:return P0;case 35666:return L0;case 35674:return D0;case 35675:return I0;case 35676:return U0;case 5124:case 35670:return N0;case 35667:case 35671:return F0;case 35668:case 35672:return z0;case 35669:case 35673:return O0;case 5125:return k0;case 36294:return B0;case 36295:return H0;case 36296:return G0;case 35678:case 36198:case 36298:case 36306:case 35682:return V0;case 35679:case 36299:case 36307:return W0;case 35680:case 36300:case 36308:case 36293:return q0;case 36289:case 36303:case 36311:case 36292:return X0}}class $0{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=A0(t.type)}}class j0{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Y0(t.type)}}class K0{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const s=this.seq;for(let a=0,r=s.length;a!==r;++a){const o=s[a];o.setValue(e,t[o.id],n)}}}const yr=/(\w+)(\])?(\[|\.)?/g;function Wl(i,e){i.seq.push(e),i.map[e.id]=e}function Z0(i,e,t){const n=i.name,s=n.length;for(yr.lastIndex=0;;){const a=yr.exec(n),r=yr.lastIndex;let o=a[1];const l=a[2]==="]",c=a[3];if(l&&(o=o|0),c===void 0||c==="["&&r+2===s){Wl(t,c===void 0?new $0(o,i,e):new j0(o,i,e));break}else{let u=t.map[o];u===void 0&&(u=new K0(o),Wl(t,u)),t=u}}}class Ua{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const a=e.getActiveUniform(t,s),r=e.getUniformLocation(t,a.name);Z0(a,r,this)}}setValue(e,t,n,s){const a=this.map[t];a!==void 0&&a.setValue(e,n,s)}setOptional(e,t,n){const s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let a=0,r=t.length;a!==r;++a){const o=t[a],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){const n=[];for(let s=0,a=e.length;s!==a;++s){const r=e[s];r.id in t&&n.push(r)}return n}}function ql(i,e,t){const n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}const J0=37297;let Q0=0;function em(i,e){const t=i.split(`
`),n=[],s=Math.max(e-6,0),a=Math.min(e+6,t.length);for(let r=s;r<a;r++){const o=r+1;n.push(`${o===e?">":" "} ${o}: ${t[r]}`)}return n.join(`
`)}const Xl=new Be;function tm(i){$e._getMatrix(Xl,$e.workingColorSpace,i);const e=`mat3( ${Xl.elements.map(t=>t.toFixed(4))} )`;switch($e.getTransfer(i)){case Ga:return[e,"LinearTransferOETF"];case at:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Yl(i,e,t){const n=i.getShaderParameter(e,i.COMPILE_STATUS),s=i.getShaderInfoLog(e).trim();if(n&&s==="")return"";const a=/ERROR: 0:(\d+)/.exec(s);if(a){const r=parseInt(a[1]);return t.toUpperCase()+`

`+s+`

`+em(i.getShaderSource(e),r)}else return s}function nm(i,e){const t=tm(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function im(i,e){let t;switch(e){case ad:t="Linear";break;case rd:t="Reinhard";break;case od:t="Cineon";break;case qc:t="ACESFilmic";break;case cd:t="AgX";break;case hd:t="Neutral";break;case ld:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const fa=new w;function sm(){$e.getLuminanceCoefficients(fa);const i=fa.x.toFixed(4),e=fa.y.toFixed(4),t=fa.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function am(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ws).join(`
`)}function rm(i){const e=[];for(const t in i){const n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function om(i,e){const t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const a=i.getActiveAttrib(e,s),r=a.name;let o=1;a.type===i.FLOAT_MAT2&&(o=2),a.type===i.FLOAT_MAT3&&(o=3),a.type===i.FLOAT_MAT4&&(o=4),t[r]={type:a.type,location:i.getAttribLocation(e,r),locationSize:o}}return t}function ws(i){return i!==""}function $l(i,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function jl(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const lm=/^[ \t]*#include +<([\w\d./]+)>/gm;function Mo(i){return i.replace(lm,hm)}const cm=new Map;function hm(i,e){let t=Ge[e];if(t===void 0){const n=cm.get(e);if(n!==void 0)t=Ge[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return Mo(t)}const dm=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Kl(i){return i.replace(dm,um)}function um(i,e,t,n){let s="";for(let a=parseInt(e);a<parseInt(t);a++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+a+" ]").replace(/UNROLLED_LOOP_INDEX/g,a);return s}function Zl(i){let e=`precision ${i.precision} float;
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
#define LOW_PRECISION`),e}function fm(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Gc?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===Vc?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===zn&&(e="SHADOWMAP_TYPE_VSM"),e}function pm(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case es:case ts:e="ENVMAP_TYPE_CUBE";break;case Ha:e="ENVMAP_TYPE_CUBE_UV";break}return e}function mm(i){let e="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case ts:e="ENVMAP_MODE_REFRACTION";break}return e}function gm(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Wc:e="ENVMAP_BLENDING_MULTIPLY";break;case id:e="ENVMAP_BLENDING_MIX";break;case sd:e="ENVMAP_BLENDING_ADD";break}return e}function vm(i){const e=i.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function _m(i,e,t,n){const s=i.getContext(),a=t.defines;let r=t.vertexShader,o=t.fragmentShader;const l=fm(t),c=pm(t),h=mm(t),u=gm(t),f=vm(t),m=am(t),g=rm(a),v=s.createProgram();let p,d,S=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(ws).join(`
`),p.length>0&&(p+=`
`),d=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(ws).join(`
`),d.length>0&&(d+=`
`)):(p=[Zl(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ws).join(`
`),d=[Zl(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==si?"#define TONE_MAPPING":"",t.toneMapping!==si?Ge.tonemapping_pars_fragment:"",t.toneMapping!==si?im("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Ge.colorspace_pars_fragment,nm("linearToOutputTexel",t.outputColorSpace),sm(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ws).join(`
`)),r=Mo(r),r=$l(r,t),r=jl(r,t),o=Mo(o),o=$l(o,t),o=jl(o,t),r=Kl(r),o=Kl(o),t.isRawShaderMaterial!==!0&&(S=`#version 300 es
`,p=[m,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,d=["#define varying in",t.glslVersion===cl?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===cl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+d);const E=S+p+r,_=S+d+o,L=ql(s,s.VERTEX_SHADER,E),R=ql(s,s.FRAGMENT_SHADER,_);s.attachShader(v,L),s.attachShader(v,R),t.index0AttributeName!==void 0?s.bindAttribLocation(v,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(v,0,"position"),s.linkProgram(v);function A(C){if(i.debug.checkShaderErrors){const k=s.getProgramInfoLog(v).trim(),D=s.getShaderInfoLog(L).trim(),V=s.getShaderInfoLog(R).trim();let X=!0,$=!0;if(s.getProgramParameter(v,s.LINK_STATUS)===!1)if(X=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,v,L,R);else{const J=Yl(s,L,"vertex"),q=Yl(s,R,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(v,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+k+`
`+J+`
`+q)}else k!==""?console.warn("THREE.WebGLProgram: Program Info Log:",k):(D===""||V==="")&&($=!1);$&&(C.diagnostics={runnable:X,programLog:k,vertexShader:{log:D,prefix:p},fragmentShader:{log:V,prefix:d}})}s.deleteShader(L),s.deleteShader(R),P=new Ua(s,v),y=om(s,v)}let P;this.getUniforms=function(){return P===void 0&&A(this),P};let y;this.getAttributes=function(){return y===void 0&&A(this),y};let x=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return x===!1&&(x=s.getProgramParameter(v,J0)),x},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(v),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Q0++,this.cacheKey=e,this.usedTimes=1,this.program=v,this.vertexShader=L,this.fragmentShader=R,this}let xm=0;class Mm{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),a=this._getShaderStage(n),r=this._getShaderCacheForMaterial(e);return r.has(s)===!1&&(r.add(s),s.usedTimes++),r.has(a)===!1&&(r.add(a),a.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new ym(e),t.set(e,n)),n}}class ym{constructor(e){this.id=xm++,this.code=e,this.usedTimes=0}}function Sm(i,e,t,n,s,a,r){const o=new ch,l=new Mm,c=new Set,h=[],u=s.logarithmicDepthBuffer,f=s.vertexTextures;let m=s.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(y){return c.add(y),y===0?"uv":`uv${y}`}function p(y,x,C,k,D){const V=k.fog,X=D.geometry,$=y.isMeshStandardMaterial?k.environment:null,J=(y.isMeshStandardMaterial?t:e).get(y.envMap||$),q=J&&J.mapping===Ha?J.image.height:null,ae=g[y.type];y.precision!==null&&(m=s.getMaxPrecision(y.precision),m!==y.precision&&console.warn("THREE.WebGLProgram.getParameters:",y.precision,"not supported, using",m,"instead."));const ce=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,Me=ce!==void 0?ce.length:0;let Ie=0;X.morphAttributes.position!==void 0&&(Ie=1),X.morphAttributes.normal!==void 0&&(Ie=2),X.morphAttributes.color!==void 0&&(Ie=3);let me,H,ne,oe;if(ae){const it=En[ae];me=it.vertexShader,H=it.fragmentShader}else me=y.vertexShader,H=y.fragmentShader,l.update(y),ne=l.getVertexShaderID(y),oe=l.getFragmentShaderID(y);const se=i.getRenderTarget(),ve=i.state.buffers.depth.getReversed(),Le=D.isInstancedMesh===!0,Ve=D.isBatchedMesh===!0,ut=!!y.map,We=!!y.matcap,_t=!!J,F=!!y.aoMap,Nt=!!y.lightMap,qe=!!y.bumpMap,Xe=!!y.normalMap,Re=!!y.displacementMap,ot=!!y.emissiveMap,Ce=!!y.metalnessMap,T=!!y.roughnessMap,M=y.anisotropy>0,B=y.clearcoat>0,Z=y.dispersion>0,ee=y.iridescence>0,j=y.sheen>0,ye=y.transmission>0,he=M&&!!y.anisotropyMap,ge=B&&!!y.clearcoatMap,Ae=B&&!!y.clearcoatNormalMap,te=B&&!!y.clearcoatRoughnessMap,_e=ee&&!!y.iridescenceMap,Pe=ee&&!!y.iridescenceThicknessMap,De=j&&!!y.sheenColorMap,xe=j&&!!y.sheenRoughnessMap,Ye=!!y.specularMap,He=!!y.specularColorMap,lt=!!y.specularIntensityMap,I=ye&&!!y.transmissionMap,de=ye&&!!y.thicknessMap,Y=!!y.gradientMap,Q=!!y.alphaMap,pe=y.alphaTest>0,ue=!!y.alphaHash,Oe=!!y.extensions;let Mt=si;y.toneMapped&&(se===null||se.isXRRenderTarget===!0)&&(Mt=i.toneMapping);const Ft={shaderID:ae,shaderType:y.type,shaderName:y.name,vertexShader:me,fragmentShader:H,defines:y.defines,customVertexShaderID:ne,customFragmentShaderID:oe,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:m,batching:Ve,batchingColor:Ve&&D._colorsTexture!==null,instancing:Le,instancingColor:Le&&D.instanceColor!==null,instancingMorph:Le&&D.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:se===null?i.outputColorSpace:se.isXRRenderTarget===!0?se.texture.colorSpace:as,alphaToCoverage:!!y.alphaToCoverage,map:ut,matcap:We,envMap:_t,envMapMode:_t&&J.mapping,envMapCubeUVHeight:q,aoMap:F,lightMap:Nt,bumpMap:qe,normalMap:Xe,displacementMap:f&&Re,emissiveMap:ot,normalMapObjectSpace:Xe&&y.normalMapType===pd,normalMapTangentSpace:Xe&&y.normalMapType===ih,metalnessMap:Ce,roughnessMap:T,anisotropy:M,anisotropyMap:he,clearcoat:B,clearcoatMap:ge,clearcoatNormalMap:Ae,clearcoatRoughnessMap:te,dispersion:Z,iridescence:ee,iridescenceMap:_e,iridescenceThicknessMap:Pe,sheen:j,sheenColorMap:De,sheenRoughnessMap:xe,specularMap:Ye,specularColorMap:He,specularIntensityMap:lt,transmission:ye,transmissionMap:I,thicknessMap:de,gradientMap:Y,opaque:y.transparent===!1&&y.blending===Mi&&y.alphaToCoverage===!1,alphaMap:Q,alphaTest:pe,alphaHash:ue,combine:y.combine,mapUv:ut&&v(y.map.channel),aoMapUv:F&&v(y.aoMap.channel),lightMapUv:Nt&&v(y.lightMap.channel),bumpMapUv:qe&&v(y.bumpMap.channel),normalMapUv:Xe&&v(y.normalMap.channel),displacementMapUv:Re&&v(y.displacementMap.channel),emissiveMapUv:ot&&v(y.emissiveMap.channel),metalnessMapUv:Ce&&v(y.metalnessMap.channel),roughnessMapUv:T&&v(y.roughnessMap.channel),anisotropyMapUv:he&&v(y.anisotropyMap.channel),clearcoatMapUv:ge&&v(y.clearcoatMap.channel),clearcoatNormalMapUv:Ae&&v(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:te&&v(y.clearcoatRoughnessMap.channel),iridescenceMapUv:_e&&v(y.iridescenceMap.channel),iridescenceThicknessMapUv:Pe&&v(y.iridescenceThicknessMap.channel),sheenColorMapUv:De&&v(y.sheenColorMap.channel),sheenRoughnessMapUv:xe&&v(y.sheenRoughnessMap.channel),specularMapUv:Ye&&v(y.specularMap.channel),specularColorMapUv:He&&v(y.specularColorMap.channel),specularIntensityMapUv:lt&&v(y.specularIntensityMap.channel),transmissionMapUv:I&&v(y.transmissionMap.channel),thicknessMapUv:de&&v(y.thicknessMap.channel),alphaMapUv:Q&&v(y.alphaMap.channel),vertexTangents:!!X.attributes.tangent&&(Xe||M),vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,pointsUvs:D.isPoints===!0&&!!X.attributes.uv&&(ut||Q),fog:!!V,useFog:y.fog===!0,fogExp2:!!V&&V.isFogExp2,flatShading:y.flatShading===!0,sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:ve,skinning:D.isSkinnedMesh===!0,morphTargets:X.morphAttributes.position!==void 0,morphNormals:X.morphAttributes.normal!==void 0,morphColors:X.morphAttributes.color!==void 0,morphTargetsCount:Me,morphTextureStride:Ie,numDirLights:x.directional.length,numPointLights:x.point.length,numSpotLights:x.spot.length,numSpotLightMaps:x.spotLightMap.length,numRectAreaLights:x.rectArea.length,numHemiLights:x.hemi.length,numDirLightShadows:x.directionalShadowMap.length,numPointLightShadows:x.pointShadowMap.length,numSpotLightShadows:x.spotShadowMap.length,numSpotLightShadowsWithMaps:x.numSpotLightShadowsWithMaps,numLightProbes:x.numLightProbes,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:y.dithering,shadowMapEnabled:i.shadowMap.enabled&&C.length>0,shadowMapType:i.shadowMap.type,toneMapping:Mt,decodeVideoTexture:ut&&y.map.isVideoTexture===!0&&$e.getTransfer(y.map.colorSpace)===at,decodeVideoTextureEmissive:ot&&y.emissiveMap.isVideoTexture===!0&&$e.getTransfer(y.emissiveMap.colorSpace)===at,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===nn,flipSided:y.side===Vt,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionClipCullDistance:Oe&&y.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Oe&&y.extensions.multiDraw===!0||Ve)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()};return Ft.vertexUv1s=c.has(1),Ft.vertexUv2s=c.has(2),Ft.vertexUv3s=c.has(3),c.clear(),Ft}function d(y){const x=[];if(y.shaderID?x.push(y.shaderID):(x.push(y.customVertexShaderID),x.push(y.customFragmentShaderID)),y.defines!==void 0)for(const C in y.defines)x.push(C),x.push(y.defines[C]);return y.isRawShaderMaterial===!1&&(S(x,y),E(x,y),x.push(i.outputColorSpace)),x.push(y.customProgramCacheKey),x.join()}function S(y,x){y.push(x.precision),y.push(x.outputColorSpace),y.push(x.envMapMode),y.push(x.envMapCubeUVHeight),y.push(x.mapUv),y.push(x.alphaMapUv),y.push(x.lightMapUv),y.push(x.aoMapUv),y.push(x.bumpMapUv),y.push(x.normalMapUv),y.push(x.displacementMapUv),y.push(x.emissiveMapUv),y.push(x.metalnessMapUv),y.push(x.roughnessMapUv),y.push(x.anisotropyMapUv),y.push(x.clearcoatMapUv),y.push(x.clearcoatNormalMapUv),y.push(x.clearcoatRoughnessMapUv),y.push(x.iridescenceMapUv),y.push(x.iridescenceThicknessMapUv),y.push(x.sheenColorMapUv),y.push(x.sheenRoughnessMapUv),y.push(x.specularMapUv),y.push(x.specularColorMapUv),y.push(x.specularIntensityMapUv),y.push(x.transmissionMapUv),y.push(x.thicknessMapUv),y.push(x.combine),y.push(x.fogExp2),y.push(x.sizeAttenuation),y.push(x.morphTargetsCount),y.push(x.morphAttributeCount),y.push(x.numDirLights),y.push(x.numPointLights),y.push(x.numSpotLights),y.push(x.numSpotLightMaps),y.push(x.numHemiLights),y.push(x.numRectAreaLights),y.push(x.numDirLightShadows),y.push(x.numPointLightShadows),y.push(x.numSpotLightShadows),y.push(x.numSpotLightShadowsWithMaps),y.push(x.numLightProbes),y.push(x.shadowMapType),y.push(x.toneMapping),y.push(x.numClippingPlanes),y.push(x.numClipIntersection),y.push(x.depthPacking)}function E(y,x){o.disableAll(),x.supportsVertexTextures&&o.enable(0),x.instancing&&o.enable(1),x.instancingColor&&o.enable(2),x.instancingMorph&&o.enable(3),x.matcap&&o.enable(4),x.envMap&&o.enable(5),x.normalMapObjectSpace&&o.enable(6),x.normalMapTangentSpace&&o.enable(7),x.clearcoat&&o.enable(8),x.iridescence&&o.enable(9),x.alphaTest&&o.enable(10),x.vertexColors&&o.enable(11),x.vertexAlphas&&o.enable(12),x.vertexUv1s&&o.enable(13),x.vertexUv2s&&o.enable(14),x.vertexUv3s&&o.enable(15),x.vertexTangents&&o.enable(16),x.anisotropy&&o.enable(17),x.alphaHash&&o.enable(18),x.batching&&o.enable(19),x.dispersion&&o.enable(20),x.batchingColor&&o.enable(21),y.push(o.mask),o.disableAll(),x.fog&&o.enable(0),x.useFog&&o.enable(1),x.flatShading&&o.enable(2),x.logarithmicDepthBuffer&&o.enable(3),x.reverseDepthBuffer&&o.enable(4),x.skinning&&o.enable(5),x.morphTargets&&o.enable(6),x.morphNormals&&o.enable(7),x.morphColors&&o.enable(8),x.premultipliedAlpha&&o.enable(9),x.shadowMapEnabled&&o.enable(10),x.doubleSided&&o.enable(11),x.flipSided&&o.enable(12),x.useDepthPacking&&o.enable(13),x.dithering&&o.enable(14),x.transmission&&o.enable(15),x.sheen&&o.enable(16),x.opaque&&o.enable(17),x.pointsUvs&&o.enable(18),x.decodeVideoTexture&&o.enable(19),x.decodeVideoTextureEmissive&&o.enable(20),x.alphaToCoverage&&o.enable(21),y.push(o.mask)}function _(y){const x=g[y.type];let C;if(x){const k=En[x];C=su.clone(k.uniforms)}else C=y.uniforms;return C}function L(y,x){let C;for(let k=0,D=h.length;k<D;k++){const V=h[k];if(V.cacheKey===x){C=V,++C.usedTimes;break}}return C===void 0&&(C=new _m(i,x,y,a),h.push(C)),C}function R(y){if(--y.usedTimes===0){const x=h.indexOf(y);h[x]=h[h.length-1],h.pop(),y.destroy()}}function A(y){l.remove(y)}function P(){l.dispose()}return{getParameters:p,getProgramCacheKey:d,getUniforms:_,acquireProgram:L,releaseProgram:R,releaseShaderCache:A,programs:h,dispose:P}}function bm(){let i=new WeakMap;function e(r){return i.has(r)}function t(r){let o=i.get(r);return o===void 0&&(o={},i.set(r,o)),o}function n(r){i.delete(r)}function s(r,o,l){i.get(r)[o]=l}function a(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:a}}function Em(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function Jl(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Ql(){const i=[];let e=0;const t=[],n=[],s=[];function a(){e=0,t.length=0,n.length=0,s.length=0}function r(u,f,m,g,v,p){let d=i[e];return d===void 0?(d={id:u.id,object:u,geometry:f,material:m,groupOrder:g,renderOrder:u.renderOrder,z:v,group:p},i[e]=d):(d.id=u.id,d.object=u,d.geometry=f,d.material=m,d.groupOrder=g,d.renderOrder=u.renderOrder,d.z=v,d.group=p),e++,d}function o(u,f,m,g,v,p){const d=r(u,f,m,g,v,p);m.transmission>0?n.push(d):m.transparent===!0?s.push(d):t.push(d)}function l(u,f,m,g,v,p){const d=r(u,f,m,g,v,p);m.transmission>0?n.unshift(d):m.transparent===!0?s.unshift(d):t.unshift(d)}function c(u,f){t.length>1&&t.sort(u||Em),n.length>1&&n.sort(f||Jl),s.length>1&&s.sort(f||Jl)}function h(){for(let u=e,f=i.length;u<f;u++){const m=i[u];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:t,transmissive:n,transparent:s,init:a,push:o,unshift:l,finish:h,sort:c}}function wm(){let i=new WeakMap;function e(n,s){const a=i.get(n);let r;return a===void 0?(r=new Ql,i.set(n,[r])):s>=a.length?(r=new Ql,a.push(r)):r=a[s],r}function t(){i=new WeakMap}return{get:e,dispose:t}}function Tm(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new w,color:new Ne};break;case"SpotLight":t={position:new w,direction:new w,color:new Ne,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new w,color:new Ne,distance:0,decay:0};break;case"HemisphereLight":t={direction:new w,skyColor:new Ne,groundColor:new Ne};break;case"RectAreaLight":t={color:new Ne,position:new w,halfWidth:new w,halfHeight:new w};break}return i[e.id]=t,t}}}function Am(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Fe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Fe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Fe,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}let Rm=0;function Cm(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Pm(i){const e=new Tm,t=Am(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new w);const s=new w,a=new gt,r=new gt;function o(c){let h=0,u=0,f=0;for(let y=0;y<9;y++)n.probe[y].set(0,0,0);let m=0,g=0,v=0,p=0,d=0,S=0,E=0,_=0,L=0,R=0,A=0;c.sort(Cm);for(let y=0,x=c.length;y<x;y++){const C=c[y],k=C.color,D=C.intensity,V=C.distance,X=C.shadow&&C.shadow.map?C.shadow.map.texture:null;if(C.isAmbientLight)h+=k.r*D,u+=k.g*D,f+=k.b*D;else if(C.isLightProbe){for(let $=0;$<9;$++)n.probe[$].addScaledVector(C.sh.coefficients[$],D);A++}else if(C.isDirectionalLight){const $=e.get(C);if($.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){const J=C.shadow,q=t.get(C);q.shadowIntensity=J.intensity,q.shadowBias=J.bias,q.shadowNormalBias=J.normalBias,q.shadowRadius=J.radius,q.shadowMapSize=J.mapSize,n.directionalShadow[m]=q,n.directionalShadowMap[m]=X,n.directionalShadowMatrix[m]=C.shadow.matrix,S++}n.directional[m]=$,m++}else if(C.isSpotLight){const $=e.get(C);$.position.setFromMatrixPosition(C.matrixWorld),$.color.copy(k).multiplyScalar(D),$.distance=V,$.coneCos=Math.cos(C.angle),$.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),$.decay=C.decay,n.spot[v]=$;const J=C.shadow;if(C.map&&(n.spotLightMap[L]=C.map,L++,J.updateMatrices(C),C.castShadow&&R++),n.spotLightMatrix[v]=J.matrix,C.castShadow){const q=t.get(C);q.shadowIntensity=J.intensity,q.shadowBias=J.bias,q.shadowNormalBias=J.normalBias,q.shadowRadius=J.radius,q.shadowMapSize=J.mapSize,n.spotShadow[v]=q,n.spotShadowMap[v]=X,_++}v++}else if(C.isRectAreaLight){const $=e.get(C);$.color.copy(k).multiplyScalar(D),$.halfWidth.set(C.width*.5,0,0),$.halfHeight.set(0,C.height*.5,0),n.rectArea[p]=$,p++}else if(C.isPointLight){const $=e.get(C);if($.color.copy(C.color).multiplyScalar(C.intensity),$.distance=C.distance,$.decay=C.decay,C.castShadow){const J=C.shadow,q=t.get(C);q.shadowIntensity=J.intensity,q.shadowBias=J.bias,q.shadowNormalBias=J.normalBias,q.shadowRadius=J.radius,q.shadowMapSize=J.mapSize,q.shadowCameraNear=J.camera.near,q.shadowCameraFar=J.camera.far,n.pointShadow[g]=q,n.pointShadowMap[g]=X,n.pointShadowMatrix[g]=C.shadow.matrix,E++}n.point[g]=$,g++}else if(C.isHemisphereLight){const $=e.get(C);$.skyColor.copy(C.color).multiplyScalar(D),$.groundColor.copy(C.groundColor).multiplyScalar(D),n.hemi[d]=$,d++}}p>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=le.LTC_FLOAT_1,n.rectAreaLTC2=le.LTC_FLOAT_2):(n.rectAreaLTC1=le.LTC_HALF_1,n.rectAreaLTC2=le.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=f;const P=n.hash;(P.directionalLength!==m||P.pointLength!==g||P.spotLength!==v||P.rectAreaLength!==p||P.hemiLength!==d||P.numDirectionalShadows!==S||P.numPointShadows!==E||P.numSpotShadows!==_||P.numSpotMaps!==L||P.numLightProbes!==A)&&(n.directional.length=m,n.spot.length=v,n.rectArea.length=p,n.point.length=g,n.hemi.length=d,n.directionalShadow.length=S,n.directionalShadowMap.length=S,n.pointShadow.length=E,n.pointShadowMap.length=E,n.spotShadow.length=_,n.spotShadowMap.length=_,n.directionalShadowMatrix.length=S,n.pointShadowMatrix.length=E,n.spotLightMatrix.length=_+L-R,n.spotLightMap.length=L,n.numSpotLightShadowsWithMaps=R,n.numLightProbes=A,P.directionalLength=m,P.pointLength=g,P.spotLength=v,P.rectAreaLength=p,P.hemiLength=d,P.numDirectionalShadows=S,P.numPointShadows=E,P.numSpotShadows=_,P.numSpotMaps=L,P.numLightProbes=A,n.version=Rm++)}function l(c,h){let u=0,f=0,m=0,g=0,v=0;const p=h.matrixWorldInverse;for(let d=0,S=c.length;d<S;d++){const E=c[d];if(E.isDirectionalLight){const _=n.directional[u];_.direction.setFromMatrixPosition(E.matrixWorld),s.setFromMatrixPosition(E.target.matrixWorld),_.direction.sub(s),_.direction.transformDirection(p),u++}else if(E.isSpotLight){const _=n.spot[m];_.position.setFromMatrixPosition(E.matrixWorld),_.position.applyMatrix4(p),_.direction.setFromMatrixPosition(E.matrixWorld),s.setFromMatrixPosition(E.target.matrixWorld),_.direction.sub(s),_.direction.transformDirection(p),m++}else if(E.isRectAreaLight){const _=n.rectArea[g];_.position.setFromMatrixPosition(E.matrixWorld),_.position.applyMatrix4(p),r.identity(),a.copy(E.matrixWorld),a.premultiply(p),r.extractRotation(a),_.halfWidth.set(E.width*.5,0,0),_.halfHeight.set(0,E.height*.5,0),_.halfWidth.applyMatrix4(r),_.halfHeight.applyMatrix4(r),g++}else if(E.isPointLight){const _=n.point[f];_.position.setFromMatrixPosition(E.matrixWorld),_.position.applyMatrix4(p),f++}else if(E.isHemisphereLight){const _=n.hemi[v];_.direction.setFromMatrixPosition(E.matrixWorld),_.direction.transformDirection(p),v++}}}return{setup:o,setupView:l,state:n}}function ec(i){const e=new Pm(i),t=[],n=[];function s(h){c.camera=h,t.length=0,n.length=0}function a(h){t.push(h)}function r(h){n.push(h)}function o(){e.setup(t)}function l(h){e.setupView(t,h)}const c={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:a,pushShadow:r}}function Lm(i){let e=new WeakMap;function t(s,a=0){const r=e.get(s);let o;return r===void 0?(o=new ec(i),e.set(s,[o])):a>=r.length?(o=new ec(i),r.push(o)):o=r[a],o}function n(){e=new WeakMap}return{get:t,dispose:n}}class Dm extends wi{static get type(){return"MeshDepthMaterial"}constructor(e){super(),this.isMeshDepthMaterial=!0,this.depthPacking=ud,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Im extends wi{static get type(){return"MeshDistanceMaterial"}constructor(e){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}const Um=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Nm=`uniform sampler2D shadow_pass;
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
}`;function Fm(i,e,t){let n=new Fo;const s=new Fe,a=new Fe,r=new rt,o=new Dm({depthPacking:fd}),l=new Im,c={},h=t.maxTextureSize,u={[Vn]:Vt,[Vt]:Vn,[nn]:nn},f=new Tn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Fe},radius:{value:4}},vertexShader:Um,fragmentShader:Nm}),m=f.clone();m.defines.HORIZONTAL_PASS=1;const g=new Yt;g.setAttribute("position",new Gt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new xt(g,f),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Gc;let d=this.type;this.render=function(R,A,P){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||R.length===0)return;const y=i.getRenderTarget(),x=i.getActiveCubeFace(),C=i.getActiveMipmapLevel(),k=i.state;k.setBlending(ii),k.buffers.color.setClear(1,1,1,1),k.buffers.depth.setTest(!0),k.setScissorTest(!1);const D=d!==zn&&this.type===zn,V=d===zn&&this.type!==zn;for(let X=0,$=R.length;X<$;X++){const J=R[X],q=J.shadow;if(q===void 0){console.warn("THREE.WebGLShadowMap:",J,"has no shadow.");continue}if(q.autoUpdate===!1&&q.needsUpdate===!1)continue;s.copy(q.mapSize);const ae=q.getFrameExtents();if(s.multiply(ae),a.copy(q.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(a.x=Math.floor(h/ae.x),s.x=a.x*ae.x,q.mapSize.x=a.x),s.y>h&&(a.y=Math.floor(h/ae.y),s.y=a.y*ae.y,q.mapSize.y=a.y)),q.map===null||D===!0||V===!0){const Me=this.type!==zn?{minFilter:xn,magFilter:xn}:{};q.map!==null&&q.map.dispose(),q.map=new bi(s.x,s.y,Me),q.map.texture.name=J.name+".shadowMap",q.camera.updateProjectionMatrix()}i.setRenderTarget(q.map),i.clear();const ce=q.getViewportCount();for(let Me=0;Me<ce;Me++){const Ie=q.getViewport(Me);r.set(a.x*Ie.x,a.y*Ie.y,a.x*Ie.z,a.y*Ie.w),k.viewport(r),q.updateMatrices(J,Me),n=q.getFrustum(),_(A,P,q.camera,J,this.type)}q.isPointLightShadow!==!0&&this.type===zn&&S(q,P),q.needsUpdate=!1}d=this.type,p.needsUpdate=!1,i.setRenderTarget(y,x,C)};function S(R,A){const P=e.update(v);f.defines.VSM_SAMPLES!==R.blurSamples&&(f.defines.VSM_SAMPLES=R.blurSamples,m.defines.VSM_SAMPLES=R.blurSamples,f.needsUpdate=!0,m.needsUpdate=!0),R.mapPass===null&&(R.mapPass=new bi(s.x,s.y)),f.uniforms.shadow_pass.value=R.map.texture,f.uniforms.resolution.value=R.mapSize,f.uniforms.radius.value=R.radius,i.setRenderTarget(R.mapPass),i.clear(),i.renderBufferDirect(A,null,P,f,v,null),m.uniforms.shadow_pass.value=R.mapPass.texture,m.uniforms.resolution.value=R.mapSize,m.uniforms.radius.value=R.radius,i.setRenderTarget(R.map),i.clear(),i.renderBufferDirect(A,null,P,m,v,null)}function E(R,A,P,y){let x=null;const C=P.isPointLight===!0?R.customDistanceMaterial:R.customDepthMaterial;if(C!==void 0)x=C;else if(x=P.isPointLight===!0?l:o,i.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0){const k=x.uuid,D=A.uuid;let V=c[k];V===void 0&&(V={},c[k]=V);let X=V[D];X===void 0&&(X=x.clone(),V[D]=X,A.addEventListener("dispose",L)),x=X}if(x.visible=A.visible,x.wireframe=A.wireframe,y===zn?x.side=A.shadowSide!==null?A.shadowSide:A.side:x.side=A.shadowSide!==null?A.shadowSide:u[A.side],x.alphaMap=A.alphaMap,x.alphaTest=A.alphaTest,x.map=A.map,x.clipShadows=A.clipShadows,x.clippingPlanes=A.clippingPlanes,x.clipIntersection=A.clipIntersection,x.displacementMap=A.displacementMap,x.displacementScale=A.displacementScale,x.displacementBias=A.displacementBias,x.wireframeLinewidth=A.wireframeLinewidth,x.linewidth=A.linewidth,P.isPointLight===!0&&x.isMeshDistanceMaterial===!0){const k=i.properties.get(x);k.light=P}return x}function _(R,A,P,y,x){if(R.visible===!1)return;if(R.layers.test(A.layers)&&(R.isMesh||R.isLine||R.isPoints)&&(R.castShadow||R.receiveShadow&&x===zn)&&(!R.frustumCulled||n.intersectsObject(R))){R.modelViewMatrix.multiplyMatrices(P.matrixWorldInverse,R.matrixWorld);const D=e.update(R),V=R.material;if(Array.isArray(V)){const X=D.groups;for(let $=0,J=X.length;$<J;$++){const q=X[$],ae=V[q.materialIndex];if(ae&&ae.visible){const ce=E(R,ae,y,x);R.onBeforeShadow(i,R,A,P,D,ce,q),i.renderBufferDirect(P,null,D,ce,R,q),R.onAfterShadow(i,R,A,P,D,ce,q)}}}else if(V.visible){const X=E(R,V,y,x);R.onBeforeShadow(i,R,A,P,D,X,null),i.renderBufferDirect(P,null,D,X,R,null),R.onAfterShadow(i,R,A,P,D,X,null)}}const k=R.children;for(let D=0,V=k.length;D<V;D++)_(k[D],A,P,y,x)}function L(R){R.target.removeEventListener("dispose",L);for(const P in c){const y=c[P],x=R.target.uuid;x in y&&(y[x].dispose(),delete y[x])}}}const zm={[Fr]:zr,[Or]:Hr,[kr]:Gr,[Qi]:Br,[zr]:Fr,[Hr]:Or,[Gr]:kr,[Br]:Qi};function Om(i,e){function t(){let I=!1;const de=new rt;let Y=null;const Q=new rt(0,0,0,0);return{setMask:function(pe){Y!==pe&&!I&&(i.colorMask(pe,pe,pe,pe),Y=pe)},setLocked:function(pe){I=pe},setClear:function(pe,ue,Oe,Mt,Ft){Ft===!0&&(pe*=Mt,ue*=Mt,Oe*=Mt),de.set(pe,ue,Oe,Mt),Q.equals(de)===!1&&(i.clearColor(pe,ue,Oe,Mt),Q.copy(de))},reset:function(){I=!1,Y=null,Q.set(-1,0,0,0)}}}function n(){let I=!1,de=!1,Y=null,Q=null,pe=null;return{setReversed:function(ue){if(de!==ue){const Oe=e.get("EXT_clip_control");de?Oe.clipControlEXT(Oe.LOWER_LEFT_EXT,Oe.ZERO_TO_ONE_EXT):Oe.clipControlEXT(Oe.LOWER_LEFT_EXT,Oe.NEGATIVE_ONE_TO_ONE_EXT);const Mt=pe;pe=null,this.setClear(Mt)}de=ue},getReversed:function(){return de},setTest:function(ue){ue?se(i.DEPTH_TEST):ve(i.DEPTH_TEST)},setMask:function(ue){Y!==ue&&!I&&(i.depthMask(ue),Y=ue)},setFunc:function(ue){if(de&&(ue=zm[ue]),Q!==ue){switch(ue){case Fr:i.depthFunc(i.NEVER);break;case zr:i.depthFunc(i.ALWAYS);break;case Or:i.depthFunc(i.LESS);break;case Qi:i.depthFunc(i.LEQUAL);break;case kr:i.depthFunc(i.EQUAL);break;case Br:i.depthFunc(i.GEQUAL);break;case Hr:i.depthFunc(i.GREATER);break;case Gr:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}Q=ue}},setLocked:function(ue){I=ue},setClear:function(ue){pe!==ue&&(de&&(ue=1-ue),i.clearDepth(ue),pe=ue)},reset:function(){I=!1,Y=null,Q=null,pe=null,de=!1}}}function s(){let I=!1,de=null,Y=null,Q=null,pe=null,ue=null,Oe=null,Mt=null,Ft=null;return{setTest:function(it){I||(it?se(i.STENCIL_TEST):ve(i.STENCIL_TEST))},setMask:function(it){de!==it&&!I&&(i.stencilMask(it),de=it)},setFunc:function(it,un,Pn){(Y!==it||Q!==un||pe!==Pn)&&(i.stencilFunc(it,un,Pn),Y=it,Q=un,pe=Pn)},setOp:function(it,un,Pn){(ue!==it||Oe!==un||Mt!==Pn)&&(i.stencilOp(it,un,Pn),ue=it,Oe=un,Mt=Pn)},setLocked:function(it){I=it},setClear:function(it){Ft!==it&&(i.clearStencil(it),Ft=it)},reset:function(){I=!1,de=null,Y=null,Q=null,pe=null,ue=null,Oe=null,Mt=null,Ft=null}}}const a=new t,r=new n,o=new s,l=new WeakMap,c=new WeakMap;let h={},u={},f=new WeakMap,m=[],g=null,v=!1,p=null,d=null,S=null,E=null,_=null,L=null,R=null,A=new Ne(0,0,0),P=0,y=!1,x=null,C=null,k=null,D=null,V=null;const X=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let $=!1,J=0;const q=i.getParameter(i.VERSION);q.indexOf("WebGL")!==-1?(J=parseFloat(/^WebGL (\d)/.exec(q)[1]),$=J>=1):q.indexOf("OpenGL ES")!==-1&&(J=parseFloat(/^OpenGL ES (\d)/.exec(q)[1]),$=J>=2);let ae=null,ce={};const Me=i.getParameter(i.SCISSOR_BOX),Ie=i.getParameter(i.VIEWPORT),me=new rt().fromArray(Me),H=new rt().fromArray(Ie);function ne(I,de,Y,Q){const pe=new Uint8Array(4),ue=i.createTexture();i.bindTexture(I,ue),i.texParameteri(I,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(I,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Oe=0;Oe<Y;Oe++)I===i.TEXTURE_3D||I===i.TEXTURE_2D_ARRAY?i.texImage3D(de,0,i.RGBA,1,1,Q,0,i.RGBA,i.UNSIGNED_BYTE,pe):i.texImage2D(de+Oe,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,pe);return ue}const oe={};oe[i.TEXTURE_2D]=ne(i.TEXTURE_2D,i.TEXTURE_2D,1),oe[i.TEXTURE_CUBE_MAP]=ne(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),oe[i.TEXTURE_2D_ARRAY]=ne(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),oe[i.TEXTURE_3D]=ne(i.TEXTURE_3D,i.TEXTURE_3D,1,1),a.setClear(0,0,0,1),r.setClear(1),o.setClear(0),se(i.DEPTH_TEST),r.setFunc(Qi),qe(!1),Xe(al),se(i.CULL_FACE),F(ii);function se(I){h[I]!==!0&&(i.enable(I),h[I]=!0)}function ve(I){h[I]!==!1&&(i.disable(I),h[I]=!1)}function Le(I,de){return u[I]!==de?(i.bindFramebuffer(I,de),u[I]=de,I===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=de),I===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=de),!0):!1}function Ve(I,de){let Y=m,Q=!1;if(I){Y=f.get(de),Y===void 0&&(Y=[],f.set(de,Y));const pe=I.textures;if(Y.length!==pe.length||Y[0]!==i.COLOR_ATTACHMENT0){for(let ue=0,Oe=pe.length;ue<Oe;ue++)Y[ue]=i.COLOR_ATTACHMENT0+ue;Y.length=pe.length,Q=!0}}else Y[0]!==i.BACK&&(Y[0]=i.BACK,Q=!0);Q&&i.drawBuffers(Y)}function ut(I){return g!==I?(i.useProgram(I),g=I,!0):!1}const We={[_i]:i.FUNC_ADD,[Bh]:i.FUNC_SUBTRACT,[Hh]:i.FUNC_REVERSE_SUBTRACT};We[Gh]=i.MIN,We[Vh]=i.MAX;const _t={[Wh]:i.ZERO,[qh]:i.ONE,[Xh]:i.SRC_COLOR,[Ur]:i.SRC_ALPHA,[Jh]:i.SRC_ALPHA_SATURATE,[Kh]:i.DST_COLOR,[$h]:i.DST_ALPHA,[Yh]:i.ONE_MINUS_SRC_COLOR,[Nr]:i.ONE_MINUS_SRC_ALPHA,[Zh]:i.ONE_MINUS_DST_COLOR,[jh]:i.ONE_MINUS_DST_ALPHA,[Qh]:i.CONSTANT_COLOR,[ed]:i.ONE_MINUS_CONSTANT_COLOR,[td]:i.CONSTANT_ALPHA,[nd]:i.ONE_MINUS_CONSTANT_ALPHA};function F(I,de,Y,Q,pe,ue,Oe,Mt,Ft,it){if(I===ii){v===!0&&(ve(i.BLEND),v=!1);return}if(v===!1&&(se(i.BLEND),v=!0),I!==kh){if(I!==p||it!==y){if((d!==_i||_!==_i)&&(i.blendEquation(i.FUNC_ADD),d=_i,_=_i),it)switch(I){case Mi:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ei:i.blendFunc(i.ONE,i.ONE);break;case rl:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case ol:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",I);break}else switch(I){case Mi:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ei:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case rl:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case ol:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",I);break}S=null,E=null,L=null,R=null,A.set(0,0,0),P=0,p=I,y=it}return}pe=pe||de,ue=ue||Y,Oe=Oe||Q,(de!==d||pe!==_)&&(i.blendEquationSeparate(We[de],We[pe]),d=de,_=pe),(Y!==S||Q!==E||ue!==L||Oe!==R)&&(i.blendFuncSeparate(_t[Y],_t[Q],_t[ue],_t[Oe]),S=Y,E=Q,L=ue,R=Oe),(Mt.equals(A)===!1||Ft!==P)&&(i.blendColor(Mt.r,Mt.g,Mt.b,Ft),A.copy(Mt),P=Ft),p=I,y=!1}function Nt(I,de){I.side===nn?ve(i.CULL_FACE):se(i.CULL_FACE);let Y=I.side===Vt;de&&(Y=!Y),qe(Y),I.blending===Mi&&I.transparent===!1?F(ii):F(I.blending,I.blendEquation,I.blendSrc,I.blendDst,I.blendEquationAlpha,I.blendSrcAlpha,I.blendDstAlpha,I.blendColor,I.blendAlpha,I.premultipliedAlpha),r.setFunc(I.depthFunc),r.setTest(I.depthTest),r.setMask(I.depthWrite),a.setMask(I.colorWrite);const Q=I.stencilWrite;o.setTest(Q),Q&&(o.setMask(I.stencilWriteMask),o.setFunc(I.stencilFunc,I.stencilRef,I.stencilFuncMask),o.setOp(I.stencilFail,I.stencilZFail,I.stencilZPass)),ot(I.polygonOffset,I.polygonOffsetFactor,I.polygonOffsetUnits),I.alphaToCoverage===!0?se(i.SAMPLE_ALPHA_TO_COVERAGE):ve(i.SAMPLE_ALPHA_TO_COVERAGE)}function qe(I){x!==I&&(I?i.frontFace(i.CW):i.frontFace(i.CCW),x=I)}function Xe(I){I!==zh?(se(i.CULL_FACE),I!==C&&(I===al?i.cullFace(i.BACK):I===Oh?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):ve(i.CULL_FACE),C=I}function Re(I){I!==k&&($&&i.lineWidth(I),k=I)}function ot(I,de,Y){I?(se(i.POLYGON_OFFSET_FILL),(D!==de||V!==Y)&&(i.polygonOffset(de,Y),D=de,V=Y)):ve(i.POLYGON_OFFSET_FILL)}function Ce(I){I?se(i.SCISSOR_TEST):ve(i.SCISSOR_TEST)}function T(I){I===void 0&&(I=i.TEXTURE0+X-1),ae!==I&&(i.activeTexture(I),ae=I)}function M(I,de,Y){Y===void 0&&(ae===null?Y=i.TEXTURE0+X-1:Y=ae);let Q=ce[Y];Q===void 0&&(Q={type:void 0,texture:void 0},ce[Y]=Q),(Q.type!==I||Q.texture!==de)&&(ae!==Y&&(i.activeTexture(Y),ae=Y),i.bindTexture(I,de||oe[I]),Q.type=I,Q.texture=de)}function B(){const I=ce[ae];I!==void 0&&I.type!==void 0&&(i.bindTexture(I.type,null),I.type=void 0,I.texture=void 0)}function Z(){try{i.compressedTexImage2D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function ee(){try{i.compressedTexImage3D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function j(){try{i.texSubImage2D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function ye(){try{i.texSubImage3D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function he(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function ge(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Ae(){try{i.texStorage2D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function te(){try{i.texStorage3D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function _e(){try{i.texImage2D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Pe(){try{i.texImage3D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function De(I){me.equals(I)===!1&&(i.scissor(I.x,I.y,I.z,I.w),me.copy(I))}function xe(I){H.equals(I)===!1&&(i.viewport(I.x,I.y,I.z,I.w),H.copy(I))}function Ye(I,de){let Y=c.get(de);Y===void 0&&(Y=new WeakMap,c.set(de,Y));let Q=Y.get(I);Q===void 0&&(Q=i.getUniformBlockIndex(de,I.name),Y.set(I,Q))}function He(I,de){const Q=c.get(de).get(I);l.get(de)!==Q&&(i.uniformBlockBinding(de,Q,I.__bindingPointIndex),l.set(de,Q))}function lt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),r.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},ae=null,ce={},u={},f=new WeakMap,m=[],g=null,v=!1,p=null,d=null,S=null,E=null,_=null,L=null,R=null,A=new Ne(0,0,0),P=0,y=!1,x=null,C=null,k=null,D=null,V=null,me.set(0,0,i.canvas.width,i.canvas.height),H.set(0,0,i.canvas.width,i.canvas.height),a.reset(),r.reset(),o.reset()}return{buffers:{color:a,depth:r,stencil:o},enable:se,disable:ve,bindFramebuffer:Le,drawBuffers:Ve,useProgram:ut,setBlending:F,setMaterial:Nt,setFlipSided:qe,setCullFace:Xe,setLineWidth:Re,setPolygonOffset:ot,setScissorTest:Ce,activeTexture:T,bindTexture:M,unbindTexture:B,compressedTexImage2D:Z,compressedTexImage3D:ee,texImage2D:_e,texImage3D:Pe,updateUBOMapping:Ye,uniformBlockBinding:He,texStorage2D:Ae,texStorage3D:te,texSubImage2D:j,texSubImage3D:ye,compressedTexSubImage2D:he,compressedTexSubImage3D:ge,scissor:De,viewport:xe,reset:lt}}function tc(i,e,t,n){const s=km(n);switch(t){case Kc:return i*e;case Jc:return i*e;case Qc:return i*e*2;case eh:return i*e/s.components*s.byteLength;case Do:return i*e/s.components*s.byteLength;case th:return i*e*2/s.components*s.byteLength;case Io:return i*e*2/s.components*s.byteLength;case Zc:return i*e*3/s.components*s.byteLength;case _n:return i*e*4/s.components*s.byteLength;case Uo:return i*e*4/s.components*s.byteLength;case Ca:case Pa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case La:case Da:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Yr:case jr:return Math.max(i,16)*Math.max(e,8)/4;case Xr:case $r:return Math.max(i,8)*Math.max(e,8)/2;case Kr:case Zr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Jr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Qr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case eo:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case to:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case no:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case io:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case so:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case ao:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case ro:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case oo:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case lo:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case co:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case ho:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case uo:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case fo:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Ia:case po:case mo:return Math.ceil(i/4)*Math.ceil(e/4)*16;case nh:case go:return Math.ceil(i/4)*Math.ceil(e/4)*8;case vo:case _o:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function km(i){switch(i){case Wn:case Yc:return{byteLength:1,components:1};case Is:case $c:case zs:return{byteLength:2,components:1};case Po:case Lo:return{byteLength:2,components:4};case Si:case Co:case kn:return{byteLength:4,components:1};case jc:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function Bm(i,e,t,n,s,a,r){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Fe,h=new WeakMap;let u;const f=new WeakMap;let m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(T,M){return m?new OffscreenCanvas(T,M):za("canvas")}function v(T,M,B){let Z=1;const ee=Ce(T);if((ee.width>B||ee.height>B)&&(Z=B/Math.max(ee.width,ee.height)),Z<1)if(typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&T instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&T instanceof ImageBitmap||typeof VideoFrame<"u"&&T instanceof VideoFrame){const j=Math.floor(Z*ee.width),ye=Math.floor(Z*ee.height);u===void 0&&(u=g(j,ye));const he=M?g(j,ye):u;return he.width=j,he.height=ye,he.getContext("2d").drawImage(T,0,0,j,ye),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+ee.width+"x"+ee.height+") to ("+j+"x"+ye+")."),he}else return"data"in T&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+ee.width+"x"+ee.height+")."),T;return T}function p(T){return T.generateMipmaps}function d(T){i.generateMipmap(T)}function S(T){return T.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:T.isWebGL3DRenderTarget?i.TEXTURE_3D:T.isWebGLArrayRenderTarget||T.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function E(T,M,B,Z,ee=!1){if(T!==null){if(i[T]!==void 0)return i[T];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+T+"'")}let j=M;if(M===i.RED&&(B===i.FLOAT&&(j=i.R32F),B===i.HALF_FLOAT&&(j=i.R16F),B===i.UNSIGNED_BYTE&&(j=i.R8)),M===i.RED_INTEGER&&(B===i.UNSIGNED_BYTE&&(j=i.R8UI),B===i.UNSIGNED_SHORT&&(j=i.R16UI),B===i.UNSIGNED_INT&&(j=i.R32UI),B===i.BYTE&&(j=i.R8I),B===i.SHORT&&(j=i.R16I),B===i.INT&&(j=i.R32I)),M===i.RG&&(B===i.FLOAT&&(j=i.RG32F),B===i.HALF_FLOAT&&(j=i.RG16F),B===i.UNSIGNED_BYTE&&(j=i.RG8)),M===i.RG_INTEGER&&(B===i.UNSIGNED_BYTE&&(j=i.RG8UI),B===i.UNSIGNED_SHORT&&(j=i.RG16UI),B===i.UNSIGNED_INT&&(j=i.RG32UI),B===i.BYTE&&(j=i.RG8I),B===i.SHORT&&(j=i.RG16I),B===i.INT&&(j=i.RG32I)),M===i.RGB_INTEGER&&(B===i.UNSIGNED_BYTE&&(j=i.RGB8UI),B===i.UNSIGNED_SHORT&&(j=i.RGB16UI),B===i.UNSIGNED_INT&&(j=i.RGB32UI),B===i.BYTE&&(j=i.RGB8I),B===i.SHORT&&(j=i.RGB16I),B===i.INT&&(j=i.RGB32I)),M===i.RGBA_INTEGER&&(B===i.UNSIGNED_BYTE&&(j=i.RGBA8UI),B===i.UNSIGNED_SHORT&&(j=i.RGBA16UI),B===i.UNSIGNED_INT&&(j=i.RGBA32UI),B===i.BYTE&&(j=i.RGBA8I),B===i.SHORT&&(j=i.RGBA16I),B===i.INT&&(j=i.RGBA32I)),M===i.RGB&&B===i.UNSIGNED_INT_5_9_9_9_REV&&(j=i.RGB9_E5),M===i.RGBA){const ye=ee?Ga:$e.getTransfer(Z);B===i.FLOAT&&(j=i.RGBA32F),B===i.HALF_FLOAT&&(j=i.RGBA16F),B===i.UNSIGNED_BYTE&&(j=ye===at?i.SRGB8_ALPHA8:i.RGBA8),B===i.UNSIGNED_SHORT_4_4_4_4&&(j=i.RGBA4),B===i.UNSIGNED_SHORT_5_5_5_1&&(j=i.RGB5_A1)}return(j===i.R16F||j===i.R32F||j===i.RG16F||j===i.RG32F||j===i.RGBA16F||j===i.RGBA32F)&&e.get("EXT_color_buffer_float"),j}function _(T,M){let B;return T?M===null||M===Si||M===ns?B=i.DEPTH24_STENCIL8:M===kn?B=i.DEPTH32F_STENCIL8:M===Is&&(B=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):M===null||M===Si||M===ns?B=i.DEPTH_COMPONENT24:M===kn?B=i.DEPTH_COMPONENT32F:M===Is&&(B=i.DEPTH_COMPONENT16),B}function L(T,M){return p(T)===!0||T.isFramebufferTexture&&T.minFilter!==xn&&T.minFilter!==sn?Math.log2(Math.max(M.width,M.height))+1:T.mipmaps!==void 0&&T.mipmaps.length>0?T.mipmaps.length:T.isCompressedTexture&&Array.isArray(T.image)?M.mipmaps.length:1}function R(T){const M=T.target;M.removeEventListener("dispose",R),P(M),M.isVideoTexture&&h.delete(M)}function A(T){const M=T.target;M.removeEventListener("dispose",A),x(M)}function P(T){const M=n.get(T);if(M.__webglInit===void 0)return;const B=T.source,Z=f.get(B);if(Z){const ee=Z[M.__cacheKey];ee.usedTimes--,ee.usedTimes===0&&y(T),Object.keys(Z).length===0&&f.delete(B)}n.remove(T)}function y(T){const M=n.get(T);i.deleteTexture(M.__webglTexture);const B=T.source,Z=f.get(B);delete Z[M.__cacheKey],r.memory.textures--}function x(T){const M=n.get(T);if(T.depthTexture&&(T.depthTexture.dispose(),n.remove(T.depthTexture)),T.isWebGLCubeRenderTarget)for(let Z=0;Z<6;Z++){if(Array.isArray(M.__webglFramebuffer[Z]))for(let ee=0;ee<M.__webglFramebuffer[Z].length;ee++)i.deleteFramebuffer(M.__webglFramebuffer[Z][ee]);else i.deleteFramebuffer(M.__webglFramebuffer[Z]);M.__webglDepthbuffer&&i.deleteRenderbuffer(M.__webglDepthbuffer[Z])}else{if(Array.isArray(M.__webglFramebuffer))for(let Z=0;Z<M.__webglFramebuffer.length;Z++)i.deleteFramebuffer(M.__webglFramebuffer[Z]);else i.deleteFramebuffer(M.__webglFramebuffer);if(M.__webglDepthbuffer&&i.deleteRenderbuffer(M.__webglDepthbuffer),M.__webglMultisampledFramebuffer&&i.deleteFramebuffer(M.__webglMultisampledFramebuffer),M.__webglColorRenderbuffer)for(let Z=0;Z<M.__webglColorRenderbuffer.length;Z++)M.__webglColorRenderbuffer[Z]&&i.deleteRenderbuffer(M.__webglColorRenderbuffer[Z]);M.__webglDepthRenderbuffer&&i.deleteRenderbuffer(M.__webglDepthRenderbuffer)}const B=T.textures;for(let Z=0,ee=B.length;Z<ee;Z++){const j=n.get(B[Z]);j.__webglTexture&&(i.deleteTexture(j.__webglTexture),r.memory.textures--),n.remove(B[Z])}n.remove(T)}let C=0;function k(){C=0}function D(){const T=C;return T>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+T+" texture units while this GPU supports only "+s.maxTextures),C+=1,T}function V(T){const M=[];return M.push(T.wrapS),M.push(T.wrapT),M.push(T.wrapR||0),M.push(T.magFilter),M.push(T.minFilter),M.push(T.anisotropy),M.push(T.internalFormat),M.push(T.format),M.push(T.type),M.push(T.generateMipmaps),M.push(T.premultiplyAlpha),M.push(T.flipY),M.push(T.unpackAlignment),M.push(T.colorSpace),M.join()}function X(T,M){const B=n.get(T);if(T.isVideoTexture&&Re(T),T.isRenderTargetTexture===!1&&T.version>0&&B.__version!==T.version){const Z=T.image;if(Z===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Z.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{H(B,T,M);return}}t.bindTexture(i.TEXTURE_2D,B.__webglTexture,i.TEXTURE0+M)}function $(T,M){const B=n.get(T);if(T.version>0&&B.__version!==T.version){H(B,T,M);return}t.bindTexture(i.TEXTURE_2D_ARRAY,B.__webglTexture,i.TEXTURE0+M)}function J(T,M){const B=n.get(T);if(T.version>0&&B.__version!==T.version){H(B,T,M);return}t.bindTexture(i.TEXTURE_3D,B.__webglTexture,i.TEXTURE0+M)}function q(T,M){const B=n.get(T);if(T.version>0&&B.__version!==T.version){ne(B,T,M);return}t.bindTexture(i.TEXTURE_CUBE_MAP,B.__webglTexture,i.TEXTURE0+M)}const ae={[Ds]:i.REPEAT,[On]:i.CLAMP_TO_EDGE,[qr]:i.MIRRORED_REPEAT},ce={[xn]:i.NEAREST,[dd]:i.NEAREST_MIPMAP_NEAREST,[Xs]:i.NEAREST_MIPMAP_LINEAR,[sn]:i.LINEAR,[ja]:i.LINEAR_MIPMAP_NEAREST,[ni]:i.LINEAR_MIPMAP_LINEAR},Me={[md]:i.NEVER,[yd]:i.ALWAYS,[gd]:i.LESS,[sh]:i.LEQUAL,[vd]:i.EQUAL,[Md]:i.GEQUAL,[_d]:i.GREATER,[xd]:i.NOTEQUAL};function Ie(T,M){if(M.type===kn&&e.has("OES_texture_float_linear")===!1&&(M.magFilter===sn||M.magFilter===ja||M.magFilter===Xs||M.magFilter===ni||M.minFilter===sn||M.minFilter===ja||M.minFilter===Xs||M.minFilter===ni)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(T,i.TEXTURE_WRAP_S,ae[M.wrapS]),i.texParameteri(T,i.TEXTURE_WRAP_T,ae[M.wrapT]),(T===i.TEXTURE_3D||T===i.TEXTURE_2D_ARRAY)&&i.texParameteri(T,i.TEXTURE_WRAP_R,ae[M.wrapR]),i.texParameteri(T,i.TEXTURE_MAG_FILTER,ce[M.magFilter]),i.texParameteri(T,i.TEXTURE_MIN_FILTER,ce[M.minFilter]),M.compareFunction&&(i.texParameteri(T,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(T,i.TEXTURE_COMPARE_FUNC,Me[M.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(M.magFilter===xn||M.minFilter!==Xs&&M.minFilter!==ni||M.type===kn&&e.has("OES_texture_float_linear")===!1)return;if(M.anisotropy>1||n.get(M).__currentAnisotropy){const B=e.get("EXT_texture_filter_anisotropic");i.texParameterf(T,B.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(M.anisotropy,s.getMaxAnisotropy())),n.get(M).__currentAnisotropy=M.anisotropy}}}function me(T,M){let B=!1;T.__webglInit===void 0&&(T.__webglInit=!0,M.addEventListener("dispose",R));const Z=M.source;let ee=f.get(Z);ee===void 0&&(ee={},f.set(Z,ee));const j=V(M);if(j!==T.__cacheKey){ee[j]===void 0&&(ee[j]={texture:i.createTexture(),usedTimes:0},r.memory.textures++,B=!0),ee[j].usedTimes++;const ye=ee[T.__cacheKey];ye!==void 0&&(ee[T.__cacheKey].usedTimes--,ye.usedTimes===0&&y(M)),T.__cacheKey=j,T.__webglTexture=ee[j].texture}return B}function H(T,M,B){let Z=i.TEXTURE_2D;(M.isDataArrayTexture||M.isCompressedArrayTexture)&&(Z=i.TEXTURE_2D_ARRAY),M.isData3DTexture&&(Z=i.TEXTURE_3D);const ee=me(T,M),j=M.source;t.bindTexture(Z,T.__webglTexture,i.TEXTURE0+B);const ye=n.get(j);if(j.version!==ye.__version||ee===!0){t.activeTexture(i.TEXTURE0+B);const he=$e.getPrimaries($e.workingColorSpace),ge=M.colorSpace===ti?null:$e.getPrimaries(M.colorSpace),Ae=M.colorSpace===ti||he===ge?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ae);let te=v(M.image,!1,s.maxTextureSize);te=ot(M,te);const _e=a.convert(M.format,M.colorSpace),Pe=a.convert(M.type);let De=E(M.internalFormat,_e,Pe,M.colorSpace,M.isVideoTexture);Ie(Z,M);let xe;const Ye=M.mipmaps,He=M.isVideoTexture!==!0,lt=ye.__version===void 0||ee===!0,I=j.dataReady,de=L(M,te);if(M.isDepthTexture)De=_(M.format===is,M.type),lt&&(He?t.texStorage2D(i.TEXTURE_2D,1,De,te.width,te.height):t.texImage2D(i.TEXTURE_2D,0,De,te.width,te.height,0,_e,Pe,null));else if(M.isDataTexture)if(Ye.length>0){He&&lt&&t.texStorage2D(i.TEXTURE_2D,de,De,Ye[0].width,Ye[0].height);for(let Y=0,Q=Ye.length;Y<Q;Y++)xe=Ye[Y],He?I&&t.texSubImage2D(i.TEXTURE_2D,Y,0,0,xe.width,xe.height,_e,Pe,xe.data):t.texImage2D(i.TEXTURE_2D,Y,De,xe.width,xe.height,0,_e,Pe,xe.data);M.generateMipmaps=!1}else He?(lt&&t.texStorage2D(i.TEXTURE_2D,de,De,te.width,te.height),I&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,te.width,te.height,_e,Pe,te.data)):t.texImage2D(i.TEXTURE_2D,0,De,te.width,te.height,0,_e,Pe,te.data);else if(M.isCompressedTexture)if(M.isCompressedArrayTexture){He&&lt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,de,De,Ye[0].width,Ye[0].height,te.depth);for(let Y=0,Q=Ye.length;Y<Q;Y++)if(xe=Ye[Y],M.format!==_n)if(_e!==null)if(He){if(I)if(M.layerUpdates.size>0){const pe=tc(xe.width,xe.height,M.format,M.type);for(const ue of M.layerUpdates){const Oe=xe.data.subarray(ue*pe/xe.data.BYTES_PER_ELEMENT,(ue+1)*pe/xe.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Y,0,0,ue,xe.width,xe.height,1,_e,Oe)}M.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Y,0,0,0,xe.width,xe.height,te.depth,_e,xe.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,Y,De,xe.width,xe.height,te.depth,0,xe.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else He?I&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,Y,0,0,0,xe.width,xe.height,te.depth,_e,Pe,xe.data):t.texImage3D(i.TEXTURE_2D_ARRAY,Y,De,xe.width,xe.height,te.depth,0,_e,Pe,xe.data)}else{He&&lt&&t.texStorage2D(i.TEXTURE_2D,de,De,Ye[0].width,Ye[0].height);for(let Y=0,Q=Ye.length;Y<Q;Y++)xe=Ye[Y],M.format!==_n?_e!==null?He?I&&t.compressedTexSubImage2D(i.TEXTURE_2D,Y,0,0,xe.width,xe.height,_e,xe.data):t.compressedTexImage2D(i.TEXTURE_2D,Y,De,xe.width,xe.height,0,xe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):He?I&&t.texSubImage2D(i.TEXTURE_2D,Y,0,0,xe.width,xe.height,_e,Pe,xe.data):t.texImage2D(i.TEXTURE_2D,Y,De,xe.width,xe.height,0,_e,Pe,xe.data)}else if(M.isDataArrayTexture)if(He){if(lt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,de,De,te.width,te.height,te.depth),I)if(M.layerUpdates.size>0){const Y=tc(te.width,te.height,M.format,M.type);for(const Q of M.layerUpdates){const pe=te.data.subarray(Q*Y/te.data.BYTES_PER_ELEMENT,(Q+1)*Y/te.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Q,te.width,te.height,1,_e,Pe,pe)}M.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,te.width,te.height,te.depth,_e,Pe,te.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,De,te.width,te.height,te.depth,0,_e,Pe,te.data);else if(M.isData3DTexture)He?(lt&&t.texStorage3D(i.TEXTURE_3D,de,De,te.width,te.height,te.depth),I&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,te.width,te.height,te.depth,_e,Pe,te.data)):t.texImage3D(i.TEXTURE_3D,0,De,te.width,te.height,te.depth,0,_e,Pe,te.data);else if(M.isFramebufferTexture){if(lt)if(He)t.texStorage2D(i.TEXTURE_2D,de,De,te.width,te.height);else{let Y=te.width,Q=te.height;for(let pe=0;pe<de;pe++)t.texImage2D(i.TEXTURE_2D,pe,De,Y,Q,0,_e,Pe,null),Y>>=1,Q>>=1}}else if(Ye.length>0){if(He&&lt){const Y=Ce(Ye[0]);t.texStorage2D(i.TEXTURE_2D,de,De,Y.width,Y.height)}for(let Y=0,Q=Ye.length;Y<Q;Y++)xe=Ye[Y],He?I&&t.texSubImage2D(i.TEXTURE_2D,Y,0,0,_e,Pe,xe):t.texImage2D(i.TEXTURE_2D,Y,De,_e,Pe,xe);M.generateMipmaps=!1}else if(He){if(lt){const Y=Ce(te);t.texStorage2D(i.TEXTURE_2D,de,De,Y.width,Y.height)}I&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,_e,Pe,te)}else t.texImage2D(i.TEXTURE_2D,0,De,_e,Pe,te);p(M)&&d(Z),ye.__version=j.version,M.onUpdate&&M.onUpdate(M)}T.__version=M.version}function ne(T,M,B){if(M.image.length!==6)return;const Z=me(T,M),ee=M.source;t.bindTexture(i.TEXTURE_CUBE_MAP,T.__webglTexture,i.TEXTURE0+B);const j=n.get(ee);if(ee.version!==j.__version||Z===!0){t.activeTexture(i.TEXTURE0+B);const ye=$e.getPrimaries($e.workingColorSpace),he=M.colorSpace===ti?null:$e.getPrimaries(M.colorSpace),ge=M.colorSpace===ti||ye===he?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ge);const Ae=M.isCompressedTexture||M.image[0].isCompressedTexture,te=M.image[0]&&M.image[0].isDataTexture,_e=[];for(let Q=0;Q<6;Q++)!Ae&&!te?_e[Q]=v(M.image[Q],!0,s.maxCubemapSize):_e[Q]=te?M.image[Q].image:M.image[Q],_e[Q]=ot(M,_e[Q]);const Pe=_e[0],De=a.convert(M.format,M.colorSpace),xe=a.convert(M.type),Ye=E(M.internalFormat,De,xe,M.colorSpace),He=M.isVideoTexture!==!0,lt=j.__version===void 0||Z===!0,I=ee.dataReady;let de=L(M,Pe);Ie(i.TEXTURE_CUBE_MAP,M);let Y;if(Ae){He&&lt&&t.texStorage2D(i.TEXTURE_CUBE_MAP,de,Ye,Pe.width,Pe.height);for(let Q=0;Q<6;Q++){Y=_e[Q].mipmaps;for(let pe=0;pe<Y.length;pe++){const ue=Y[pe];M.format!==_n?De!==null?He?I&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,pe,0,0,ue.width,ue.height,De,ue.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,pe,Ye,ue.width,ue.height,0,ue.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):He?I&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,pe,0,0,ue.width,ue.height,De,xe,ue.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,pe,Ye,ue.width,ue.height,0,De,xe,ue.data)}}}else{if(Y=M.mipmaps,He&&lt){Y.length>0&&de++;const Q=Ce(_e[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,de,Ye,Q.width,Q.height)}for(let Q=0;Q<6;Q++)if(te){He?I&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,0,0,_e[Q].width,_e[Q].height,De,xe,_e[Q].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,Ye,_e[Q].width,_e[Q].height,0,De,xe,_e[Q].data);for(let pe=0;pe<Y.length;pe++){const Oe=Y[pe].image[Q].image;He?I&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,pe+1,0,0,Oe.width,Oe.height,De,xe,Oe.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,pe+1,Ye,Oe.width,Oe.height,0,De,xe,Oe.data)}}else{He?I&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,0,0,De,xe,_e[Q]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,Ye,De,xe,_e[Q]);for(let pe=0;pe<Y.length;pe++){const ue=Y[pe];He?I&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,pe+1,0,0,De,xe,ue.image[Q]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,pe+1,Ye,De,xe,ue.image[Q])}}}p(M)&&d(i.TEXTURE_CUBE_MAP),j.__version=ee.version,M.onUpdate&&M.onUpdate(M)}T.__version=M.version}function oe(T,M,B,Z,ee,j){const ye=a.convert(B.format,B.colorSpace),he=a.convert(B.type),ge=E(B.internalFormat,ye,he,B.colorSpace),Ae=n.get(M),te=n.get(B);if(te.__renderTarget=M,!Ae.__hasExternalTextures){const _e=Math.max(1,M.width>>j),Pe=Math.max(1,M.height>>j);ee===i.TEXTURE_3D||ee===i.TEXTURE_2D_ARRAY?t.texImage3D(ee,j,ge,_e,Pe,M.depth,0,ye,he,null):t.texImage2D(ee,j,ge,_e,Pe,0,ye,he,null)}t.bindFramebuffer(i.FRAMEBUFFER,T),Xe(M)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Z,ee,te.__webglTexture,0,qe(M)):(ee===i.TEXTURE_2D||ee>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ee<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,Z,ee,te.__webglTexture,j),t.bindFramebuffer(i.FRAMEBUFFER,null)}function se(T,M,B){if(i.bindRenderbuffer(i.RENDERBUFFER,T),M.depthBuffer){const Z=M.depthTexture,ee=Z&&Z.isDepthTexture?Z.type:null,j=_(M.stencilBuffer,ee),ye=M.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,he=qe(M);Xe(M)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,he,j,M.width,M.height):B?i.renderbufferStorageMultisample(i.RENDERBUFFER,he,j,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,j,M.width,M.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,ye,i.RENDERBUFFER,T)}else{const Z=M.textures;for(let ee=0;ee<Z.length;ee++){const j=Z[ee],ye=a.convert(j.format,j.colorSpace),he=a.convert(j.type),ge=E(j.internalFormat,ye,he,j.colorSpace),Ae=qe(M);B&&Xe(M)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ae,ge,M.width,M.height):Xe(M)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ae,ge,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,ge,M.width,M.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function ve(T,M){if(M&&M.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,T),!(M.depthTexture&&M.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const Z=n.get(M.depthTexture);Z.__renderTarget=M,(!Z.__webglTexture||M.depthTexture.image.width!==M.width||M.depthTexture.image.height!==M.height)&&(M.depthTexture.image.width=M.width,M.depthTexture.image.height=M.height,M.depthTexture.needsUpdate=!0),X(M.depthTexture,0);const ee=Z.__webglTexture,j=qe(M);if(M.depthTexture.format===Ki)Xe(M)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ee,0,j):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ee,0);else if(M.depthTexture.format===is)Xe(M)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ee,0,j):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ee,0);else throw new Error("Unknown depthTexture format")}function Le(T){const M=n.get(T),B=T.isWebGLCubeRenderTarget===!0;if(M.__boundDepthTexture!==T.depthTexture){const Z=T.depthTexture;if(M.__depthDisposeCallback&&M.__depthDisposeCallback(),Z){const ee=()=>{delete M.__boundDepthTexture,delete M.__depthDisposeCallback,Z.removeEventListener("dispose",ee)};Z.addEventListener("dispose",ee),M.__depthDisposeCallback=ee}M.__boundDepthTexture=Z}if(T.depthTexture&&!M.__autoAllocateDepthBuffer){if(B)throw new Error("target.depthTexture not supported in Cube render targets");ve(M.__webglFramebuffer,T)}else if(B){M.__webglDepthbuffer=[];for(let Z=0;Z<6;Z++)if(t.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer[Z]),M.__webglDepthbuffer[Z]===void 0)M.__webglDepthbuffer[Z]=i.createRenderbuffer(),se(M.__webglDepthbuffer[Z],T,!1);else{const ee=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,j=M.__webglDepthbuffer[Z];i.bindRenderbuffer(i.RENDERBUFFER,j),i.framebufferRenderbuffer(i.FRAMEBUFFER,ee,i.RENDERBUFFER,j)}}else if(t.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer),M.__webglDepthbuffer===void 0)M.__webglDepthbuffer=i.createRenderbuffer(),se(M.__webglDepthbuffer,T,!1);else{const Z=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ee=M.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ee),i.framebufferRenderbuffer(i.FRAMEBUFFER,Z,i.RENDERBUFFER,ee)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Ve(T,M,B){const Z=n.get(T);M!==void 0&&oe(Z.__webglFramebuffer,T,T.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),B!==void 0&&Le(T)}function ut(T){const M=T.texture,B=n.get(T),Z=n.get(M);T.addEventListener("dispose",A);const ee=T.textures,j=T.isWebGLCubeRenderTarget===!0,ye=ee.length>1;if(ye||(Z.__webglTexture===void 0&&(Z.__webglTexture=i.createTexture()),Z.__version=M.version,r.memory.textures++),j){B.__webglFramebuffer=[];for(let he=0;he<6;he++)if(M.mipmaps&&M.mipmaps.length>0){B.__webglFramebuffer[he]=[];for(let ge=0;ge<M.mipmaps.length;ge++)B.__webglFramebuffer[he][ge]=i.createFramebuffer()}else B.__webglFramebuffer[he]=i.createFramebuffer()}else{if(M.mipmaps&&M.mipmaps.length>0){B.__webglFramebuffer=[];for(let he=0;he<M.mipmaps.length;he++)B.__webglFramebuffer[he]=i.createFramebuffer()}else B.__webglFramebuffer=i.createFramebuffer();if(ye)for(let he=0,ge=ee.length;he<ge;he++){const Ae=n.get(ee[he]);Ae.__webglTexture===void 0&&(Ae.__webglTexture=i.createTexture(),r.memory.textures++)}if(T.samples>0&&Xe(T)===!1){B.__webglMultisampledFramebuffer=i.createFramebuffer(),B.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,B.__webglMultisampledFramebuffer);for(let he=0;he<ee.length;he++){const ge=ee[he];B.__webglColorRenderbuffer[he]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,B.__webglColorRenderbuffer[he]);const Ae=a.convert(ge.format,ge.colorSpace),te=a.convert(ge.type),_e=E(ge.internalFormat,Ae,te,ge.colorSpace,T.isXRRenderTarget===!0),Pe=qe(T);i.renderbufferStorageMultisample(i.RENDERBUFFER,Pe,_e,T.width,T.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+he,i.RENDERBUFFER,B.__webglColorRenderbuffer[he])}i.bindRenderbuffer(i.RENDERBUFFER,null),T.depthBuffer&&(B.__webglDepthRenderbuffer=i.createRenderbuffer(),se(B.__webglDepthRenderbuffer,T,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(j){t.bindTexture(i.TEXTURE_CUBE_MAP,Z.__webglTexture),Ie(i.TEXTURE_CUBE_MAP,M);for(let he=0;he<6;he++)if(M.mipmaps&&M.mipmaps.length>0)for(let ge=0;ge<M.mipmaps.length;ge++)oe(B.__webglFramebuffer[he][ge],T,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+he,ge);else oe(B.__webglFramebuffer[he],T,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+he,0);p(M)&&d(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(ye){for(let he=0,ge=ee.length;he<ge;he++){const Ae=ee[he],te=n.get(Ae);t.bindTexture(i.TEXTURE_2D,te.__webglTexture),Ie(i.TEXTURE_2D,Ae),oe(B.__webglFramebuffer,T,Ae,i.COLOR_ATTACHMENT0+he,i.TEXTURE_2D,0),p(Ae)&&d(i.TEXTURE_2D)}t.unbindTexture()}else{let he=i.TEXTURE_2D;if((T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(he=T.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(he,Z.__webglTexture),Ie(he,M),M.mipmaps&&M.mipmaps.length>0)for(let ge=0;ge<M.mipmaps.length;ge++)oe(B.__webglFramebuffer[ge],T,M,i.COLOR_ATTACHMENT0,he,ge);else oe(B.__webglFramebuffer,T,M,i.COLOR_ATTACHMENT0,he,0);p(M)&&d(he),t.unbindTexture()}T.depthBuffer&&Le(T)}function We(T){const M=T.textures;for(let B=0,Z=M.length;B<Z;B++){const ee=M[B];if(p(ee)){const j=S(T),ye=n.get(ee).__webglTexture;t.bindTexture(j,ye),d(j),t.unbindTexture()}}}const _t=[],F=[];function Nt(T){if(T.samples>0){if(Xe(T)===!1){const M=T.textures,B=T.width,Z=T.height;let ee=i.COLOR_BUFFER_BIT;const j=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ye=n.get(T),he=M.length>1;if(he)for(let ge=0;ge<M.length;ge++)t.bindFramebuffer(i.FRAMEBUFFER,ye.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ge,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,ye.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ge,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,ye.__webglMultisampledFramebuffer),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ye.__webglFramebuffer);for(let ge=0;ge<M.length;ge++){if(T.resolveDepthBuffer&&(T.depthBuffer&&(ee|=i.DEPTH_BUFFER_BIT),T.stencilBuffer&&T.resolveStencilBuffer&&(ee|=i.STENCIL_BUFFER_BIT)),he){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,ye.__webglColorRenderbuffer[ge]);const Ae=n.get(M[ge]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Ae,0)}i.blitFramebuffer(0,0,B,Z,0,0,B,Z,ee,i.NEAREST),l===!0&&(_t.length=0,F.length=0,_t.push(i.COLOR_ATTACHMENT0+ge),T.depthBuffer&&T.resolveDepthBuffer===!1&&(_t.push(j),F.push(j),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,F)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,_t))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),he)for(let ge=0;ge<M.length;ge++){t.bindFramebuffer(i.FRAMEBUFFER,ye.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ge,i.RENDERBUFFER,ye.__webglColorRenderbuffer[ge]);const Ae=n.get(M[ge]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,ye.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ge,i.TEXTURE_2D,Ae,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ye.__webglMultisampledFramebuffer)}else if(T.depthBuffer&&T.resolveDepthBuffer===!1&&l){const M=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[M])}}}function qe(T){return Math.min(s.maxSamples,T.samples)}function Xe(T){const M=n.get(T);return T.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&M.__useRenderToTexture!==!1}function Re(T){const M=r.render.frame;h.get(T)!==M&&(h.set(T,M),T.update())}function ot(T,M){const B=T.colorSpace,Z=T.format,ee=T.type;return T.isCompressedTexture===!0||T.isVideoTexture===!0||B!==as&&B!==ti&&($e.getTransfer(B)===at?(Z!==_n||ee!==Wn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",B)),M}function Ce(T){return typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement?(c.width=T.naturalWidth||T.width,c.height=T.naturalHeight||T.height):typeof VideoFrame<"u"&&T instanceof VideoFrame?(c.width=T.displayWidth,c.height=T.displayHeight):(c.width=T.width,c.height=T.height),c}this.allocateTextureUnit=D,this.resetTextureUnits=k,this.setTexture2D=X,this.setTexture2DArray=$,this.setTexture3D=J,this.setTextureCube=q,this.rebindTextures=Ve,this.setupRenderTarget=ut,this.updateRenderTargetMipmap=We,this.updateMultisampleRenderTarget=Nt,this.setupDepthRenderbuffer=Le,this.setupFrameBufferTexture=oe,this.useMultisampledRTT=Xe}function Hm(i,e){function t(n,s=ti){let a;const r=$e.getTransfer(s);if(n===Wn)return i.UNSIGNED_BYTE;if(n===Po)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Lo)return i.UNSIGNED_SHORT_5_5_5_1;if(n===jc)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Yc)return i.BYTE;if(n===$c)return i.SHORT;if(n===Is)return i.UNSIGNED_SHORT;if(n===Co)return i.INT;if(n===Si)return i.UNSIGNED_INT;if(n===kn)return i.FLOAT;if(n===zs)return i.HALF_FLOAT;if(n===Kc)return i.ALPHA;if(n===Zc)return i.RGB;if(n===_n)return i.RGBA;if(n===Jc)return i.LUMINANCE;if(n===Qc)return i.LUMINANCE_ALPHA;if(n===Ki)return i.DEPTH_COMPONENT;if(n===is)return i.DEPTH_STENCIL;if(n===eh)return i.RED;if(n===Do)return i.RED_INTEGER;if(n===th)return i.RG;if(n===Io)return i.RG_INTEGER;if(n===Uo)return i.RGBA_INTEGER;if(n===Ca||n===Pa||n===La||n===Da)if(r===at)if(a=e.get("WEBGL_compressed_texture_s3tc_srgb"),a!==null){if(n===Ca)return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Pa)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===La)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Da)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(a=e.get("WEBGL_compressed_texture_s3tc"),a!==null){if(n===Ca)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Pa)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===La)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Da)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Xr||n===Yr||n===$r||n===jr)if(a=e.get("WEBGL_compressed_texture_pvrtc"),a!==null){if(n===Xr)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Yr)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===$r)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===jr)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Kr||n===Zr||n===Jr)if(a=e.get("WEBGL_compressed_texture_etc"),a!==null){if(n===Kr||n===Zr)return r===at?a.COMPRESSED_SRGB8_ETC2:a.COMPRESSED_RGB8_ETC2;if(n===Jr)return r===at?a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:a.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Qr||n===eo||n===to||n===no||n===io||n===so||n===ao||n===ro||n===oo||n===lo||n===co||n===ho||n===uo||n===fo)if(a=e.get("WEBGL_compressed_texture_astc"),a!==null){if(n===Qr)return r===at?a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:a.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===eo)return r===at?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:a.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===to)return r===at?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:a.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===no)return r===at?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:a.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===io)return r===at?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:a.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===so)return r===at?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:a.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===ao)return r===at?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:a.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===ro)return r===at?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:a.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===oo)return r===at?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:a.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===lo)return r===at?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:a.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===co)return r===at?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:a.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ho)return r===at?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:a.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===uo)return r===at?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:a.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===fo)return r===at?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:a.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Ia||n===po||n===mo)if(a=e.get("EXT_texture_compression_bptc"),a!==null){if(n===Ia)return r===at?a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:a.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===po)return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===mo)return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===nh||n===go||n===vo||n===_o)if(a=e.get("EXT_texture_compression_rgtc"),a!==null){if(n===Ia)return a.COMPRESSED_RED_RGTC1_EXT;if(n===go)return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===vo)return a.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===_o)return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===ns?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}class Gm extends tn{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}}class Ke extends Tt{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Vm={type:"move"};class Sr{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ke,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ke,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new w,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new w),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ke,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new w,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new w),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,a=null,r=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){r=!0;for(const v of e.hand.values()){const p=t.getJointPose(v,n),d=this._getHandJoint(c,v);p!==null&&(d.matrix.fromArray(p.transform.matrix),d.matrix.decompose(d.position,d.rotation,d.scale),d.matrixWorldNeedsUpdate=!0,d.jointRadius=p.radius),d.visible=p!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),m=.02,g=.005;c.inputState.pinching&&f>m+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&f<=m-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(a=t.getPose(e.gripSpace,n),a!==null&&(l.matrix.fromArray(a.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,a.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(a.linearVelocity)):l.hasLinearVelocity=!1,a.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(a.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&a!==null&&(s=a),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Vm)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=a!==null),c!==null&&(c.visible=r!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new Ke;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}const Wm=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,qm=`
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

}`;class Xm{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){const s=new Wt,a=e.properties.get(s);a.__webglTexture=t.texture,(t.depthNear!=n.depthNear||t.depthFar!=n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=s}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new Tn({vertexShader:Wm,fragmentShader:qm,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new xt(new ai(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Ym extends rs{constructor(e,t){super();const n=this;let s=null,a=1,r=null,o="local-floor",l=1,c=null,h=null,u=null,f=null,m=null,g=null;const v=new Xm,p=t.getContextAttributes();let d=null,S=null;const E=[],_=[],L=new Fe;let R=null;const A=new tn;A.viewport=new rt;const P=new tn;P.viewport=new rt;const y=[A,P],x=new Gm;let C=null,k=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(H){let ne=E[H];return ne===void 0&&(ne=new Sr,E[H]=ne),ne.getTargetRaySpace()},this.getControllerGrip=function(H){let ne=E[H];return ne===void 0&&(ne=new Sr,E[H]=ne),ne.getGripSpace()},this.getHand=function(H){let ne=E[H];return ne===void 0&&(ne=new Sr,E[H]=ne),ne.getHandSpace()};function D(H){const ne=_.indexOf(H.inputSource);if(ne===-1)return;const oe=E[ne];oe!==void 0&&(oe.update(H.inputSource,H.frame,c||r),oe.dispatchEvent({type:H.type,data:H.inputSource}))}function V(){s.removeEventListener("select",D),s.removeEventListener("selectstart",D),s.removeEventListener("selectend",D),s.removeEventListener("squeeze",D),s.removeEventListener("squeezestart",D),s.removeEventListener("squeezeend",D),s.removeEventListener("end",V),s.removeEventListener("inputsourceschange",X);for(let H=0;H<E.length;H++){const ne=_[H];ne!==null&&(_[H]=null,E[H].disconnect(ne))}C=null,k=null,v.reset(),e.setRenderTarget(d),m=null,f=null,u=null,s=null,S=null,me.stop(),n.isPresenting=!1,e.setPixelRatio(R),e.setSize(L.width,L.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(H){a=H,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(H){o=H,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||r},this.setReferenceSpace=function(H){c=H},this.getBaseLayer=function(){return f!==null?f:m},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(H){if(s=H,s!==null){if(d=e.getRenderTarget(),s.addEventListener("select",D),s.addEventListener("selectstart",D),s.addEventListener("selectend",D),s.addEventListener("squeeze",D),s.addEventListener("squeezestart",D),s.addEventListener("squeezeend",D),s.addEventListener("end",V),s.addEventListener("inputsourceschange",X),p.xrCompatible!==!0&&await t.makeXRCompatible(),R=e.getPixelRatio(),e.getSize(L),s.renderState.layers===void 0){const ne={antialias:p.antialias,alpha:!0,depth:p.depth,stencil:p.stencil,framebufferScaleFactor:a};m=new XRWebGLLayer(s,t,ne),s.updateRenderState({baseLayer:m}),e.setPixelRatio(1),e.setSize(m.framebufferWidth,m.framebufferHeight,!1),S=new bi(m.framebufferWidth,m.framebufferHeight,{format:_n,type:Wn,colorSpace:e.outputColorSpace,stencilBuffer:p.stencil})}else{let ne=null,oe=null,se=null;p.depth&&(se=p.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ne=p.stencil?is:Ki,oe=p.stencil?ns:Si);const ve={colorFormat:t.RGBA8,depthFormat:se,scaleFactor:a};u=new XRWebGLBinding(s,t),f=u.createProjectionLayer(ve),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),S=new bi(f.textureWidth,f.textureHeight,{format:_n,type:Wn,depthTexture:new _h(f.textureWidth,f.textureHeight,oe,void 0,void 0,void 0,void 0,void 0,void 0,ne),stencilBuffer:p.stencil,colorSpace:e.outputColorSpace,samples:p.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(l),c=null,r=await s.requestReferenceSpace(o),me.setContext(s),me.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function X(H){for(let ne=0;ne<H.removed.length;ne++){const oe=H.removed[ne],se=_.indexOf(oe);se>=0&&(_[se]=null,E[se].disconnect(oe))}for(let ne=0;ne<H.added.length;ne++){const oe=H.added[ne];let se=_.indexOf(oe);if(se===-1){for(let Le=0;Le<E.length;Le++)if(Le>=_.length){_.push(oe),se=Le;break}else if(_[Le]===null){_[Le]=oe,se=Le;break}if(se===-1)break}const ve=E[se];ve&&ve.connect(oe)}}const $=new w,J=new w;function q(H,ne,oe){$.setFromMatrixPosition(ne.matrixWorld),J.setFromMatrixPosition(oe.matrixWorld);const se=$.distanceTo(J),ve=ne.projectionMatrix.elements,Le=oe.projectionMatrix.elements,Ve=ve[14]/(ve[10]-1),ut=ve[14]/(ve[10]+1),We=(ve[9]+1)/ve[5],_t=(ve[9]-1)/ve[5],F=(ve[8]-1)/ve[0],Nt=(Le[8]+1)/Le[0],qe=Ve*F,Xe=Ve*Nt,Re=se/(-F+Nt),ot=Re*-F;if(ne.matrixWorld.decompose(H.position,H.quaternion,H.scale),H.translateX(ot),H.translateZ(Re),H.matrixWorld.compose(H.position,H.quaternion,H.scale),H.matrixWorldInverse.copy(H.matrixWorld).invert(),ve[10]===-1)H.projectionMatrix.copy(ne.projectionMatrix),H.projectionMatrixInverse.copy(ne.projectionMatrixInverse);else{const Ce=Ve+Re,T=ut+Re,M=qe-ot,B=Xe+(se-ot),Z=We*ut/T*Ce,ee=_t*ut/T*Ce;H.projectionMatrix.makePerspective(M,B,Z,ee,Ce,T),H.projectionMatrixInverse.copy(H.projectionMatrix).invert()}}function ae(H,ne){ne===null?H.matrixWorld.copy(H.matrix):H.matrixWorld.multiplyMatrices(ne.matrixWorld,H.matrix),H.matrixWorldInverse.copy(H.matrixWorld).invert()}this.updateCamera=function(H){if(s===null)return;let ne=H.near,oe=H.far;v.texture!==null&&(v.depthNear>0&&(ne=v.depthNear),v.depthFar>0&&(oe=v.depthFar)),x.near=P.near=A.near=ne,x.far=P.far=A.far=oe,(C!==x.near||k!==x.far)&&(s.updateRenderState({depthNear:x.near,depthFar:x.far}),C=x.near,k=x.far),A.layers.mask=H.layers.mask|2,P.layers.mask=H.layers.mask|4,x.layers.mask=A.layers.mask|P.layers.mask;const se=H.parent,ve=x.cameras;ae(x,se);for(let Le=0;Le<ve.length;Le++)ae(ve[Le],se);ve.length===2?q(x,A,P):x.projectionMatrix.copy(A.projectionMatrix),ce(H,x,se)};function ce(H,ne,oe){oe===null?H.matrix.copy(ne.matrixWorld):(H.matrix.copy(oe.matrixWorld),H.matrix.invert(),H.matrix.multiply(ne.matrixWorld)),H.matrix.decompose(H.position,H.quaternion,H.scale),H.updateMatrixWorld(!0),H.projectionMatrix.copy(ne.projectionMatrix),H.projectionMatrixInverse.copy(ne.projectionMatrixInverse),H.isPerspectiveCamera&&(H.fov=Us*2*Math.atan(1/H.projectionMatrix.elements[5]),H.zoom=1)}this.getCamera=function(){return x},this.getFoveation=function(){if(!(f===null&&m===null))return l},this.setFoveation=function(H){l=H,f!==null&&(f.fixedFoveation=H),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=H)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(x)};let Me=null;function Ie(H,ne){if(h=ne.getViewerPose(c||r),g=ne,h!==null){const oe=h.views;m!==null&&(e.setRenderTargetFramebuffer(S,m.framebuffer),e.setRenderTarget(S));let se=!1;oe.length!==x.cameras.length&&(x.cameras.length=0,se=!0);for(let Le=0;Le<oe.length;Le++){const Ve=oe[Le];let ut=null;if(m!==null)ut=m.getViewport(Ve);else{const _t=u.getViewSubImage(f,Ve);ut=_t.viewport,Le===0&&(e.setRenderTargetTextures(S,_t.colorTexture,f.ignoreDepthValues?void 0:_t.depthStencilTexture),e.setRenderTarget(S))}let We=y[Le];We===void 0&&(We=new tn,We.layers.enable(Le),We.viewport=new rt,y[Le]=We),We.matrix.fromArray(Ve.transform.matrix),We.matrix.decompose(We.position,We.quaternion,We.scale),We.projectionMatrix.fromArray(Ve.projectionMatrix),We.projectionMatrixInverse.copy(We.projectionMatrix).invert(),We.viewport.set(ut.x,ut.y,ut.width,ut.height),Le===0&&(x.matrix.copy(We.matrix),x.matrix.decompose(x.position,x.quaternion,x.scale)),se===!0&&x.cameras.push(We)}const ve=s.enabledFeatures;if(ve&&ve.includes("depth-sensing")){const Le=u.getDepthInformation(oe[0]);Le&&Le.isValid&&Le.texture&&v.init(e,Le,s.renderState)}}for(let oe=0;oe<E.length;oe++){const se=_[oe],ve=E[oe];se!==null&&ve!==void 0&&ve.update(se,ne,c||r)}Me&&Me(H,ne),ne.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ne}),g=null}const me=new gh;me.setAnimationLoop(Ie),this.setAnimationLoop=function(H){Me=H},this.dispose=function(){}}}const fi=new Dt,$m=new gt;function jm(i,e){function t(p,d){p.matrixAutoUpdate===!0&&p.updateMatrix(),d.value.copy(p.matrix)}function n(p,d){d.color.getRGB(p.fogColor.value,fh(i)),d.isFog?(p.fogNear.value=d.near,p.fogFar.value=d.far):d.isFogExp2&&(p.fogDensity.value=d.density)}function s(p,d,S,E,_){d.isMeshBasicMaterial||d.isMeshLambertMaterial?a(p,d):d.isMeshToonMaterial?(a(p,d),u(p,d)):d.isMeshPhongMaterial?(a(p,d),h(p,d)):d.isMeshStandardMaterial?(a(p,d),f(p,d),d.isMeshPhysicalMaterial&&m(p,d,_)):d.isMeshMatcapMaterial?(a(p,d),g(p,d)):d.isMeshDepthMaterial?a(p,d):d.isMeshDistanceMaterial?(a(p,d),v(p,d)):d.isMeshNormalMaterial?a(p,d):d.isLineBasicMaterial?(r(p,d),d.isLineDashedMaterial&&o(p,d)):d.isPointsMaterial?l(p,d,S,E):d.isSpriteMaterial?c(p,d):d.isShadowMaterial?(p.color.value.copy(d.color),p.opacity.value=d.opacity):d.isShaderMaterial&&(d.uniformsNeedUpdate=!1)}function a(p,d){p.opacity.value=d.opacity,d.color&&p.diffuse.value.copy(d.color),d.emissive&&p.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity),d.map&&(p.map.value=d.map,t(d.map,p.mapTransform)),d.alphaMap&&(p.alphaMap.value=d.alphaMap,t(d.alphaMap,p.alphaMapTransform)),d.bumpMap&&(p.bumpMap.value=d.bumpMap,t(d.bumpMap,p.bumpMapTransform),p.bumpScale.value=d.bumpScale,d.side===Vt&&(p.bumpScale.value*=-1)),d.normalMap&&(p.normalMap.value=d.normalMap,t(d.normalMap,p.normalMapTransform),p.normalScale.value.copy(d.normalScale),d.side===Vt&&p.normalScale.value.negate()),d.displacementMap&&(p.displacementMap.value=d.displacementMap,t(d.displacementMap,p.displacementMapTransform),p.displacementScale.value=d.displacementScale,p.displacementBias.value=d.displacementBias),d.emissiveMap&&(p.emissiveMap.value=d.emissiveMap,t(d.emissiveMap,p.emissiveMapTransform)),d.specularMap&&(p.specularMap.value=d.specularMap,t(d.specularMap,p.specularMapTransform)),d.alphaTest>0&&(p.alphaTest.value=d.alphaTest);const S=e.get(d),E=S.envMap,_=S.envMapRotation;E&&(p.envMap.value=E,fi.copy(_),fi.x*=-1,fi.y*=-1,fi.z*=-1,E.isCubeTexture&&E.isRenderTargetTexture===!1&&(fi.y*=-1,fi.z*=-1),p.envMapRotation.value.setFromMatrix4($m.makeRotationFromEuler(fi)),p.flipEnvMap.value=E.isCubeTexture&&E.isRenderTargetTexture===!1?-1:1,p.reflectivity.value=d.reflectivity,p.ior.value=d.ior,p.refractionRatio.value=d.refractionRatio),d.lightMap&&(p.lightMap.value=d.lightMap,p.lightMapIntensity.value=d.lightMapIntensity,t(d.lightMap,p.lightMapTransform)),d.aoMap&&(p.aoMap.value=d.aoMap,p.aoMapIntensity.value=d.aoMapIntensity,t(d.aoMap,p.aoMapTransform))}function r(p,d){p.diffuse.value.copy(d.color),p.opacity.value=d.opacity,d.map&&(p.map.value=d.map,t(d.map,p.mapTransform))}function o(p,d){p.dashSize.value=d.dashSize,p.totalSize.value=d.dashSize+d.gapSize,p.scale.value=d.scale}function l(p,d,S,E){p.diffuse.value.copy(d.color),p.opacity.value=d.opacity,p.size.value=d.size*S,p.scale.value=E*.5,d.map&&(p.map.value=d.map,t(d.map,p.uvTransform)),d.alphaMap&&(p.alphaMap.value=d.alphaMap,t(d.alphaMap,p.alphaMapTransform)),d.alphaTest>0&&(p.alphaTest.value=d.alphaTest)}function c(p,d){p.diffuse.value.copy(d.color),p.opacity.value=d.opacity,p.rotation.value=d.rotation,d.map&&(p.map.value=d.map,t(d.map,p.mapTransform)),d.alphaMap&&(p.alphaMap.value=d.alphaMap,t(d.alphaMap,p.alphaMapTransform)),d.alphaTest>0&&(p.alphaTest.value=d.alphaTest)}function h(p,d){p.specular.value.copy(d.specular),p.shininess.value=Math.max(d.shininess,1e-4)}function u(p,d){d.gradientMap&&(p.gradientMap.value=d.gradientMap)}function f(p,d){p.metalness.value=d.metalness,d.metalnessMap&&(p.metalnessMap.value=d.metalnessMap,t(d.metalnessMap,p.metalnessMapTransform)),p.roughness.value=d.roughness,d.roughnessMap&&(p.roughnessMap.value=d.roughnessMap,t(d.roughnessMap,p.roughnessMapTransform)),d.envMap&&(p.envMapIntensity.value=d.envMapIntensity)}function m(p,d,S){p.ior.value=d.ior,d.sheen>0&&(p.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen),p.sheenRoughness.value=d.sheenRoughness,d.sheenColorMap&&(p.sheenColorMap.value=d.sheenColorMap,t(d.sheenColorMap,p.sheenColorMapTransform)),d.sheenRoughnessMap&&(p.sheenRoughnessMap.value=d.sheenRoughnessMap,t(d.sheenRoughnessMap,p.sheenRoughnessMapTransform))),d.clearcoat>0&&(p.clearcoat.value=d.clearcoat,p.clearcoatRoughness.value=d.clearcoatRoughness,d.clearcoatMap&&(p.clearcoatMap.value=d.clearcoatMap,t(d.clearcoatMap,p.clearcoatMapTransform)),d.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=d.clearcoatRoughnessMap,t(d.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),d.clearcoatNormalMap&&(p.clearcoatNormalMap.value=d.clearcoatNormalMap,t(d.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(d.clearcoatNormalScale),d.side===Vt&&p.clearcoatNormalScale.value.negate())),d.dispersion>0&&(p.dispersion.value=d.dispersion),d.iridescence>0&&(p.iridescence.value=d.iridescence,p.iridescenceIOR.value=d.iridescenceIOR,p.iridescenceThicknessMinimum.value=d.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=d.iridescenceThicknessRange[1],d.iridescenceMap&&(p.iridescenceMap.value=d.iridescenceMap,t(d.iridescenceMap,p.iridescenceMapTransform)),d.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=d.iridescenceThicknessMap,t(d.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),d.transmission>0&&(p.transmission.value=d.transmission,p.transmissionSamplerMap.value=S.texture,p.transmissionSamplerSize.value.set(S.width,S.height),d.transmissionMap&&(p.transmissionMap.value=d.transmissionMap,t(d.transmissionMap,p.transmissionMapTransform)),p.thickness.value=d.thickness,d.thicknessMap&&(p.thicknessMap.value=d.thicknessMap,t(d.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=d.attenuationDistance,p.attenuationColor.value.copy(d.attenuationColor)),d.anisotropy>0&&(p.anisotropyVector.value.set(d.anisotropy*Math.cos(d.anisotropyRotation),d.anisotropy*Math.sin(d.anisotropyRotation)),d.anisotropyMap&&(p.anisotropyMap.value=d.anisotropyMap,t(d.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=d.specularIntensity,p.specularColor.value.copy(d.specularColor),d.specularColorMap&&(p.specularColorMap.value=d.specularColorMap,t(d.specularColorMap,p.specularColorMapTransform)),d.specularIntensityMap&&(p.specularIntensityMap.value=d.specularIntensityMap,t(d.specularIntensityMap,p.specularIntensityMapTransform))}function g(p,d){d.matcap&&(p.matcap.value=d.matcap)}function v(p,d){const S=e.get(d).light;p.referencePosition.value.setFromMatrixPosition(S.matrixWorld),p.nearDistance.value=S.shadow.camera.near,p.farDistance.value=S.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Km(i,e,t,n){let s={},a={},r=[];const o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(S,E){const _=E.program;n.uniformBlockBinding(S,_)}function c(S,E){let _=s[S.id];_===void 0&&(g(S),_=h(S),s[S.id]=_,S.addEventListener("dispose",p));const L=E.program;n.updateUBOMapping(S,L);const R=e.render.frame;a[S.id]!==R&&(f(S),a[S.id]=R)}function h(S){const E=u();S.__bindingPointIndex=E;const _=i.createBuffer(),L=S.__size,R=S.usage;return i.bindBuffer(i.UNIFORM_BUFFER,_),i.bufferData(i.UNIFORM_BUFFER,L,R),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,E,_),_}function u(){for(let S=0;S<o;S++)if(r.indexOf(S)===-1)return r.push(S),S;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(S){const E=s[S.id],_=S.uniforms,L=S.__cache;i.bindBuffer(i.UNIFORM_BUFFER,E);for(let R=0,A=_.length;R<A;R++){const P=Array.isArray(_[R])?_[R]:[_[R]];for(let y=0,x=P.length;y<x;y++){const C=P[y];if(m(C,R,y,L)===!0){const k=C.__offset,D=Array.isArray(C.value)?C.value:[C.value];let V=0;for(let X=0;X<D.length;X++){const $=D[X],J=v($);typeof $=="number"||typeof $=="boolean"?(C.__data[0]=$,i.bufferSubData(i.UNIFORM_BUFFER,k+V,C.__data)):$.isMatrix3?(C.__data[0]=$.elements[0],C.__data[1]=$.elements[1],C.__data[2]=$.elements[2],C.__data[3]=0,C.__data[4]=$.elements[3],C.__data[5]=$.elements[4],C.__data[6]=$.elements[5],C.__data[7]=0,C.__data[8]=$.elements[6],C.__data[9]=$.elements[7],C.__data[10]=$.elements[8],C.__data[11]=0):($.toArray(C.__data,V),V+=J.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,k,C.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function m(S,E,_,L){const R=S.value,A=E+"_"+_;if(L[A]===void 0)return typeof R=="number"||typeof R=="boolean"?L[A]=R:L[A]=R.clone(),!0;{const P=L[A];if(typeof R=="number"||typeof R=="boolean"){if(P!==R)return L[A]=R,!0}else if(P.equals(R)===!1)return P.copy(R),!0}return!1}function g(S){const E=S.uniforms;let _=0;const L=16;for(let A=0,P=E.length;A<P;A++){const y=Array.isArray(E[A])?E[A]:[E[A]];for(let x=0,C=y.length;x<C;x++){const k=y[x],D=Array.isArray(k.value)?k.value:[k.value];for(let V=0,X=D.length;V<X;V++){const $=D[V],J=v($),q=_%L,ae=q%J.boundary,ce=q+ae;_+=ae,ce!==0&&L-ce<J.storage&&(_+=L-ce),k.__data=new Float32Array(J.storage/Float32Array.BYTES_PER_ELEMENT),k.__offset=_,_+=J.storage}}}const R=_%L;return R>0&&(_+=L-R),S.__size=_,S.__cache={},this}function v(S){const E={boundary:0,storage:0};return typeof S=="number"||typeof S=="boolean"?(E.boundary=4,E.storage=4):S.isVector2?(E.boundary=8,E.storage=8):S.isVector3||S.isColor?(E.boundary=16,E.storage=12):S.isVector4?(E.boundary=16,E.storage=16):S.isMatrix3?(E.boundary=48,E.storage=48):S.isMatrix4?(E.boundary=64,E.storage=64):S.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",S),E}function p(S){const E=S.target;E.removeEventListener("dispose",p);const _=r.indexOf(E.__bindingPointIndex);r.splice(_,1),i.deleteBuffer(s[E.id]),delete s[E.id],delete a[E.id]}function d(){for(const S in s)i.deleteBuffer(s[S]);r=[],s={},a={}}return{bind:l,update:c,dispose:d}}class Zm{constructor(e={}){const{canvas:t=Od(),context:n=null,depth:s=!0,stencil:a=!1,alpha:r=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:f=!1}=e;this.isWebGLRenderer=!0;let m;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=n.getContextAttributes().alpha}else m=r;const g=new Uint32Array(4),v=new Int32Array(4);let p=null,d=null;const S=[],E=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Lt,this.toneMapping=si,this.toneMappingExposure=1;const _=this;let L=!1,R=0,A=0,P=null,y=-1,x=null;const C=new rt,k=new rt;let D=null;const V=new Ne(0);let X=0,$=t.width,J=t.height,q=1,ae=null,ce=null;const Me=new rt(0,0,$,J),Ie=new rt(0,0,$,J);let me=!1;const H=new Fo;let ne=!1,oe=!1;const se=new gt,ve=new gt,Le=new w,Ve=new rt,ut={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let We=!1;function _t(){return P===null?q:1}let F=n;function Nt(b,U){return t.getContext(b,U)}try{const b={alpha:!0,depth:s,stencil:a,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Ro}`),t.addEventListener("webglcontextlost",Q,!1),t.addEventListener("webglcontextrestored",pe,!1),t.addEventListener("webglcontextcreationerror",ue,!1),F===null){const U="webgl2";if(F=Nt(U,b),F===null)throw Nt(U)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(b){throw console.error("THREE.WebGLRenderer: "+b.message),b}let qe,Xe,Re,ot,Ce,T,M,B,Z,ee,j,ye,he,ge,Ae,te,_e,Pe,De,xe,Ye,He,lt,I;function de(){qe=new n0(F),qe.init(),He=new Hm(F,qe),Xe=new Kp(F,qe,e,He),Re=new Om(F,qe),Xe.reverseDepthBuffer&&f&&Re.buffers.depth.setReversed(!0),ot=new a0(F),Ce=new bm,T=new Bm(F,qe,Re,Ce,Xe,He,ot),M=new Jp(_),B=new t0(_),Z=new du(F),lt=new $p(F,Z),ee=new i0(F,Z,ot,lt),j=new o0(F,ee,Z,ot),De=new r0(F,Xe,T),te=new Zp(Ce),ye=new Sm(_,M,B,qe,Xe,lt,te),he=new jm(_,Ce),ge=new wm,Ae=new Lm(qe),Pe=new Yp(_,M,B,Re,j,m,l),_e=new Fm(_,j,Xe),I=new Km(F,ot,Xe,Re),xe=new jp(F,qe,ot),Ye=new s0(F,qe,ot),ot.programs=ye.programs,_.capabilities=Xe,_.extensions=qe,_.properties=Ce,_.renderLists=ge,_.shadowMap=_e,_.state=Re,_.info=ot}de();const Y=new Ym(_,F);this.xr=Y,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){const b=qe.get("WEBGL_lose_context");b&&b.loseContext()},this.forceContextRestore=function(){const b=qe.get("WEBGL_lose_context");b&&b.restoreContext()},this.getPixelRatio=function(){return q},this.setPixelRatio=function(b){b!==void 0&&(q=b,this.setSize($,J,!1))},this.getSize=function(b){return b.set($,J)},this.setSize=function(b,U,G=!0){if(Y.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}$=b,J=U,t.width=Math.floor(b*q),t.height=Math.floor(U*q),G===!0&&(t.style.width=b+"px",t.style.height=U+"px"),this.setViewport(0,0,b,U)},this.getDrawingBufferSize=function(b){return b.set($*q,J*q).floor()},this.setDrawingBufferSize=function(b,U,G){$=b,J=U,q=G,t.width=Math.floor(b*G),t.height=Math.floor(U*G),this.setViewport(0,0,b,U)},this.getCurrentViewport=function(b){return b.copy(C)},this.getViewport=function(b){return b.copy(Me)},this.setViewport=function(b,U,G,W){b.isVector4?Me.set(b.x,b.y,b.z,b.w):Me.set(b,U,G,W),Re.viewport(C.copy(Me).multiplyScalar(q).round())},this.getScissor=function(b){return b.copy(Ie)},this.setScissor=function(b,U,G,W){b.isVector4?Ie.set(b.x,b.y,b.z,b.w):Ie.set(b,U,G,W),Re.scissor(k.copy(Ie).multiplyScalar(q).round())},this.getScissorTest=function(){return me},this.setScissorTest=function(b){Re.setScissorTest(me=b)},this.setOpaqueSort=function(b){ae=b},this.setTransparentSort=function(b){ce=b},this.getClearColor=function(b){return b.copy(Pe.getClearColor())},this.setClearColor=function(){Pe.setClearColor.apply(Pe,arguments)},this.getClearAlpha=function(){return Pe.getClearAlpha()},this.setClearAlpha=function(){Pe.setClearAlpha.apply(Pe,arguments)},this.clear=function(b=!0,U=!0,G=!0){let W=0;if(b){let N=!1;if(P!==null){const ie=P.texture.format;N=ie===Uo||ie===Io||ie===Do}if(N){const ie=P.texture.type,fe=ie===Wn||ie===Si||ie===Is||ie===ns||ie===Po||ie===Lo,Se=Pe.getClearColor(),be=Pe.getClearAlpha(),Ue=Se.r,ke=Se.g,Ee=Se.b;fe?(g[0]=Ue,g[1]=ke,g[2]=Ee,g[3]=be,F.clearBufferuiv(F.COLOR,0,g)):(v[0]=Ue,v[1]=ke,v[2]=Ee,v[3]=be,F.clearBufferiv(F.COLOR,0,v))}else W|=F.COLOR_BUFFER_BIT}U&&(W|=F.DEPTH_BUFFER_BIT),G&&(W|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),F.clear(W)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",Q,!1),t.removeEventListener("webglcontextrestored",pe,!1),t.removeEventListener("webglcontextcreationerror",ue,!1),ge.dispose(),Ae.dispose(),Ce.dispose(),M.dispose(),B.dispose(),j.dispose(),lt.dispose(),I.dispose(),ye.dispose(),Y.dispose(),Y.removeEventListener("sessionstart",Zo),Y.removeEventListener("sessionend",Jo),oi.stop()};function Q(b){b.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),L=!0}function pe(){console.log("THREE.WebGLRenderer: Context Restored."),L=!1;const b=ot.autoReset,U=_e.enabled,G=_e.autoUpdate,W=_e.needsUpdate,N=_e.type;de(),ot.autoReset=b,_e.enabled=U,_e.autoUpdate=G,_e.needsUpdate=W,_e.type=N}function ue(b){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",b.statusMessage)}function Oe(b){const U=b.target;U.removeEventListener("dispose",Oe),Mt(U)}function Mt(b){Ft(b),Ce.remove(b)}function Ft(b){const U=Ce.get(b).programs;U!==void 0&&(U.forEach(function(G){ye.releaseProgram(G)}),b.isShaderMaterial&&ye.releaseShaderCache(b))}this.renderBufferDirect=function(b,U,G,W,N,ie){U===null&&(U=ut);const fe=N.isMesh&&N.matrixWorld.determinant()<0,Se=Uh(b,U,G,W,N);Re.setMaterial(W,fe);let be=G.index,Ue=1;if(W.wireframe===!0){if(be=ee.getWireframeAttribute(G),be===void 0)return;Ue=2}const ke=G.drawRange,Ee=G.attributes.position;let je=ke.start*Ue,ct=(ke.start+ke.count)*Ue;ie!==null&&(je=Math.max(je,ie.start*Ue),ct=Math.min(ct,(ie.start+ie.count)*Ue)),be!==null?(je=Math.max(je,0),ct=Math.min(ct,be.count)):Ee!=null&&(je=Math.max(je,0),ct=Math.min(ct,Ee.count));const ft=ct-je;if(ft<0||ft===1/0)return;lt.setup(N,W,Se,G,be);let $t,Qe=xe;if(be!==null&&($t=Z.get(be),Qe=Ye,Qe.setIndex($t)),N.isMesh)W.wireframe===!0?(Re.setLineWidth(W.wireframeLinewidth*_t()),Qe.setMode(F.LINES)):Qe.setMode(F.TRIANGLES);else if(N.isLine){let we=W.linewidth;we===void 0&&(we=1),Re.setLineWidth(we*_t()),N.isLineSegments?Qe.setMode(F.LINES):N.isLineLoop?Qe.setMode(F.LINE_LOOP):Qe.setMode(F.LINE_STRIP)}else N.isPoints?Qe.setMode(F.POINTS):N.isSprite&&Qe.setMode(F.TRIANGLES);if(N.isBatchedMesh)if(N._multiDrawInstances!==null)Qe.renderMultiDrawInstances(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount,N._multiDrawInstances);else if(qe.get("WEBGL_multi_draw"))Qe.renderMultiDraw(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount);else{const we=N._multiDrawStarts,Ln=N._multiDrawCounts,et=N._multiDrawCount,fn=be?Z.get(be).bytesPerElement:1,Ri=Ce.get(W).currentProgram.getUniforms();for(let Jt=0;Jt<et;Jt++)Ri.setValue(F,"_gl_DrawID",Jt),Qe.render(we[Jt]/fn,Ln[Jt])}else if(N.isInstancedMesh)Qe.renderInstances(je,ft,N.count);else if(G.isInstancedBufferGeometry){const we=G._maxInstanceCount!==void 0?G._maxInstanceCount:1/0,Ln=Math.min(G.instanceCount,we);Qe.renderInstances(je,ft,Ln)}else Qe.render(je,ft)};function it(b,U,G){b.transparent===!0&&b.side===nn&&b.forceSinglePass===!1?(b.side=Vt,b.needsUpdate=!0,qs(b,U,G),b.side=Vn,b.needsUpdate=!0,qs(b,U,G),b.side=nn):qs(b,U,G)}this.compile=function(b,U,G=null){G===null&&(G=b),d=Ae.get(G),d.init(U),E.push(d),G.traverseVisible(function(N){N.isLight&&N.layers.test(U.layers)&&(d.pushLight(N),N.castShadow&&d.pushShadow(N))}),b!==G&&b.traverseVisible(function(N){N.isLight&&N.layers.test(U.layers)&&(d.pushLight(N),N.castShadow&&d.pushShadow(N))}),d.setupLights();const W=new Set;return b.traverse(function(N){if(!(N.isMesh||N.isPoints||N.isLine||N.isSprite))return;const ie=N.material;if(ie)if(Array.isArray(ie))for(let fe=0;fe<ie.length;fe++){const Se=ie[fe];it(Se,G,N),W.add(Se)}else it(ie,G,N),W.add(ie)}),E.pop(),d=null,W},this.compileAsync=function(b,U,G=null){const W=this.compile(b,U,G);return new Promise(N=>{function ie(){if(W.forEach(function(fe){Ce.get(fe).currentProgram.isReady()&&W.delete(fe)}),W.size===0){N(b);return}setTimeout(ie,10)}qe.get("KHR_parallel_shader_compile")!==null?ie():setTimeout(ie,10)})};let un=null;function Pn(b){un&&un(b)}function Zo(){oi.stop()}function Jo(){oi.start()}const oi=new gh;oi.setAnimationLoop(Pn),typeof self<"u"&&oi.setContext(self),this.setAnimationLoop=function(b){un=b,Y.setAnimationLoop(b),b===null?oi.stop():oi.start()},Y.addEventListener("sessionstart",Zo),Y.addEventListener("sessionend",Jo),this.render=function(b,U){if(U!==void 0&&U.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(L===!0)return;if(b.matrixWorldAutoUpdate===!0&&b.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),Y.enabled===!0&&Y.isPresenting===!0&&(Y.cameraAutoUpdate===!0&&Y.updateCamera(U),U=Y.getCamera()),b.isScene===!0&&b.onBeforeRender(_,b,U,P),d=Ae.get(b,E.length),d.init(U),E.push(d),ve.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),H.setFromProjectionMatrix(ve),oe=this.localClippingEnabled,ne=te.init(this.clippingPlanes,oe),p=ge.get(b,S.length),p.init(),S.push(p),Y.enabled===!0&&Y.isPresenting===!0){const ie=_.xr.getDepthSensingMesh();ie!==null&&$a(ie,U,-1/0,_.sortObjects)}$a(b,U,0,_.sortObjects),p.finish(),_.sortObjects===!0&&p.sort(ae,ce),We=Y.enabled===!1||Y.isPresenting===!1||Y.hasDepthSensing()===!1,We&&Pe.addToRenderList(p,b),this.info.render.frame++,ne===!0&&te.beginShadows();const G=d.state.shadowsArray;_e.render(G,b,U),ne===!0&&te.endShadows(),this.info.autoReset===!0&&this.info.reset();const W=p.opaque,N=p.transmissive;if(d.setupLights(),U.isArrayCamera){const ie=U.cameras;if(N.length>0)for(let fe=0,Se=ie.length;fe<Se;fe++){const be=ie[fe];el(W,N,b,be)}We&&Pe.render(b);for(let fe=0,Se=ie.length;fe<Se;fe++){const be=ie[fe];Qo(p,b,be,be.viewport)}}else N.length>0&&el(W,N,b,U),We&&Pe.render(b),Qo(p,b,U);P!==null&&(T.updateMultisampleRenderTarget(P),T.updateRenderTargetMipmap(P)),b.isScene===!0&&b.onAfterRender(_,b,U),lt.resetDefaultState(),y=-1,x=null,E.pop(),E.length>0?(d=E[E.length-1],ne===!0&&te.setGlobalState(_.clippingPlanes,d.state.camera)):d=null,S.pop(),S.length>0?p=S[S.length-1]:p=null};function $a(b,U,G,W){if(b.visible===!1)return;if(b.layers.test(U.layers)){if(b.isGroup)G=b.renderOrder;else if(b.isLOD)b.autoUpdate===!0&&b.update(U);else if(b.isLight)d.pushLight(b),b.castShadow&&d.pushShadow(b);else if(b.isSprite){if(!b.frustumCulled||H.intersectsSprite(b)){W&&Ve.setFromMatrixPosition(b.matrixWorld).applyMatrix4(ve);const fe=j.update(b),Se=b.material;Se.visible&&p.push(b,fe,Se,G,Ve.z,null)}}else if((b.isMesh||b.isLine||b.isPoints)&&(!b.frustumCulled||H.intersectsObject(b))){const fe=j.update(b),Se=b.material;if(W&&(b.boundingSphere!==void 0?(b.boundingSphere===null&&b.computeBoundingSphere(),Ve.copy(b.boundingSphere.center)):(fe.boundingSphere===null&&fe.computeBoundingSphere(),Ve.copy(fe.boundingSphere.center)),Ve.applyMatrix4(b.matrixWorld).applyMatrix4(ve)),Array.isArray(Se)){const be=fe.groups;for(let Ue=0,ke=be.length;Ue<ke;Ue++){const Ee=be[Ue],je=Se[Ee.materialIndex];je&&je.visible&&p.push(b,fe,je,G,Ve.z,Ee)}}else Se.visible&&p.push(b,fe,Se,G,Ve.z,null)}}const ie=b.children;for(let fe=0,Se=ie.length;fe<Se;fe++)$a(ie[fe],U,G,W)}function Qo(b,U,G,W){const N=b.opaque,ie=b.transmissive,fe=b.transparent;d.setupLightsView(G),ne===!0&&te.setGlobalState(_.clippingPlanes,G),W&&Re.viewport(C.copy(W)),N.length>0&&Ws(N,U,G),ie.length>0&&Ws(ie,U,G),fe.length>0&&Ws(fe,U,G),Re.buffers.depth.setTest(!0),Re.buffers.depth.setMask(!0),Re.buffers.color.setMask(!0),Re.setPolygonOffset(!1)}function el(b,U,G,W){if((G.isScene===!0?G.overrideMaterial:null)!==null)return;d.state.transmissionRenderTarget[W.id]===void 0&&(d.state.transmissionRenderTarget[W.id]=new bi(1,1,{generateMipmaps:!0,type:qe.has("EXT_color_buffer_half_float")||qe.has("EXT_color_buffer_float")?zs:Wn,minFilter:ni,samples:4,stencilBuffer:a,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:$e.workingColorSpace}));const ie=d.state.transmissionRenderTarget[W.id],fe=W.viewport||C;ie.setSize(fe.z,fe.w);const Se=_.getRenderTarget();_.setRenderTarget(ie),_.getClearColor(V),X=_.getClearAlpha(),X<1&&_.setClearColor(16777215,.5),_.clear(),We&&Pe.render(G);const be=_.toneMapping;_.toneMapping=si;const Ue=W.viewport;if(W.viewport!==void 0&&(W.viewport=void 0),d.setupLightsView(W),ne===!0&&te.setGlobalState(_.clippingPlanes,W),Ws(b,G,W),T.updateMultisampleRenderTarget(ie),T.updateRenderTargetMipmap(ie),qe.has("WEBGL_multisampled_render_to_texture")===!1){let ke=!1;for(let Ee=0,je=U.length;Ee<je;Ee++){const ct=U[Ee],ft=ct.object,$t=ct.geometry,Qe=ct.material,we=ct.group;if(Qe.side===nn&&ft.layers.test(W.layers)){const Ln=Qe.side;Qe.side=Vt,Qe.needsUpdate=!0,tl(ft,G,W,$t,Qe,we),Qe.side=Ln,Qe.needsUpdate=!0,ke=!0}}ke===!0&&(T.updateMultisampleRenderTarget(ie),T.updateRenderTargetMipmap(ie))}_.setRenderTarget(Se),_.setClearColor(V,X),Ue!==void 0&&(W.viewport=Ue),_.toneMapping=be}function Ws(b,U,G){const W=U.isScene===!0?U.overrideMaterial:null;for(let N=0,ie=b.length;N<ie;N++){const fe=b[N],Se=fe.object,be=fe.geometry,Ue=W===null?fe.material:W,ke=fe.group;Se.layers.test(G.layers)&&tl(Se,U,G,be,Ue,ke)}}function tl(b,U,G,W,N,ie){b.onBeforeRender(_,U,G,W,N,ie),b.modelViewMatrix.multiplyMatrices(G.matrixWorldInverse,b.matrixWorld),b.normalMatrix.getNormalMatrix(b.modelViewMatrix),N.onBeforeRender(_,U,G,W,b,ie),N.transparent===!0&&N.side===nn&&N.forceSinglePass===!1?(N.side=Vt,N.needsUpdate=!0,_.renderBufferDirect(G,U,W,N,b,ie),N.side=Vn,N.needsUpdate=!0,_.renderBufferDirect(G,U,W,N,b,ie),N.side=nn):_.renderBufferDirect(G,U,W,N,b,ie),b.onAfterRender(_,U,G,W,N,ie)}function qs(b,U,G){U.isScene!==!0&&(U=ut);const W=Ce.get(b),N=d.state.lights,ie=d.state.shadowsArray,fe=N.state.version,Se=ye.getParameters(b,N.state,ie,U,G),be=ye.getProgramCacheKey(Se);let Ue=W.programs;W.environment=b.isMeshStandardMaterial?U.environment:null,W.fog=U.fog,W.envMap=(b.isMeshStandardMaterial?B:M).get(b.envMap||W.environment),W.envMapRotation=W.environment!==null&&b.envMap===null?U.environmentRotation:b.envMapRotation,Ue===void 0&&(b.addEventListener("dispose",Oe),Ue=new Map,W.programs=Ue);let ke=Ue.get(be);if(ke!==void 0){if(W.currentProgram===ke&&W.lightsStateVersion===fe)return il(b,Se),ke}else Se.uniforms=ye.getUniforms(b),b.onBeforeCompile(Se,_),ke=ye.acquireProgram(Se,be),Ue.set(be,ke),W.uniforms=Se.uniforms;const Ee=W.uniforms;return(!b.isShaderMaterial&&!b.isRawShaderMaterial||b.clipping===!0)&&(Ee.clippingPlanes=te.uniform),il(b,Se),W.needsLights=Fh(b),W.lightsStateVersion=fe,W.needsLights&&(Ee.ambientLightColor.value=N.state.ambient,Ee.lightProbe.value=N.state.probe,Ee.directionalLights.value=N.state.directional,Ee.directionalLightShadows.value=N.state.directionalShadow,Ee.spotLights.value=N.state.spot,Ee.spotLightShadows.value=N.state.spotShadow,Ee.rectAreaLights.value=N.state.rectArea,Ee.ltc_1.value=N.state.rectAreaLTC1,Ee.ltc_2.value=N.state.rectAreaLTC2,Ee.pointLights.value=N.state.point,Ee.pointLightShadows.value=N.state.pointShadow,Ee.hemisphereLights.value=N.state.hemi,Ee.directionalShadowMap.value=N.state.directionalShadowMap,Ee.directionalShadowMatrix.value=N.state.directionalShadowMatrix,Ee.spotShadowMap.value=N.state.spotShadowMap,Ee.spotLightMatrix.value=N.state.spotLightMatrix,Ee.spotLightMap.value=N.state.spotLightMap,Ee.pointShadowMap.value=N.state.pointShadowMap,Ee.pointShadowMatrix.value=N.state.pointShadowMatrix),W.currentProgram=ke,W.uniformsList=null,ke}function nl(b){if(b.uniformsList===null){const U=b.currentProgram.getUniforms();b.uniformsList=Ua.seqWithValue(U.seq,b.uniforms)}return b.uniformsList}function il(b,U){const G=Ce.get(b);G.outputColorSpace=U.outputColorSpace,G.batching=U.batching,G.batchingColor=U.batchingColor,G.instancing=U.instancing,G.instancingColor=U.instancingColor,G.instancingMorph=U.instancingMorph,G.skinning=U.skinning,G.morphTargets=U.morphTargets,G.morphNormals=U.morphNormals,G.morphColors=U.morphColors,G.morphTargetsCount=U.morphTargetsCount,G.numClippingPlanes=U.numClippingPlanes,G.numIntersection=U.numClipIntersection,G.vertexAlphas=U.vertexAlphas,G.vertexTangents=U.vertexTangents,G.toneMapping=U.toneMapping}function Uh(b,U,G,W,N){U.isScene!==!0&&(U=ut),T.resetTextureUnits();const ie=U.fog,fe=W.isMeshStandardMaterial?U.environment:null,Se=P===null?_.outputColorSpace:P.isXRRenderTarget===!0?P.texture.colorSpace:as,be=(W.isMeshStandardMaterial?B:M).get(W.envMap||fe),Ue=W.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,ke=!!G.attributes.tangent&&(!!W.normalMap||W.anisotropy>0),Ee=!!G.morphAttributes.position,je=!!G.morphAttributes.normal,ct=!!G.morphAttributes.color;let ft=si;W.toneMapped&&(P===null||P.isXRRenderTarget===!0)&&(ft=_.toneMapping);const $t=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,Qe=$t!==void 0?$t.length:0,we=Ce.get(W),Ln=d.state.lights;if(ne===!0&&(oe===!0||b!==x)){const an=b===x&&W.id===y;te.setState(W,b,an)}let et=!1;W.version===we.__version?(we.needsLights&&we.lightsStateVersion!==Ln.state.version||we.outputColorSpace!==Se||N.isBatchedMesh&&we.batching===!1||!N.isBatchedMesh&&we.batching===!0||N.isBatchedMesh&&we.batchingColor===!0&&N.colorTexture===null||N.isBatchedMesh&&we.batchingColor===!1&&N.colorTexture!==null||N.isInstancedMesh&&we.instancing===!1||!N.isInstancedMesh&&we.instancing===!0||N.isSkinnedMesh&&we.skinning===!1||!N.isSkinnedMesh&&we.skinning===!0||N.isInstancedMesh&&we.instancingColor===!0&&N.instanceColor===null||N.isInstancedMesh&&we.instancingColor===!1&&N.instanceColor!==null||N.isInstancedMesh&&we.instancingMorph===!0&&N.morphTexture===null||N.isInstancedMesh&&we.instancingMorph===!1&&N.morphTexture!==null||we.envMap!==be||W.fog===!0&&we.fog!==ie||we.numClippingPlanes!==void 0&&(we.numClippingPlanes!==te.numPlanes||we.numIntersection!==te.numIntersection)||we.vertexAlphas!==Ue||we.vertexTangents!==ke||we.morphTargets!==Ee||we.morphNormals!==je||we.morphColors!==ct||we.toneMapping!==ft||we.morphTargetsCount!==Qe)&&(et=!0):(et=!0,we.__version=W.version);let fn=we.currentProgram;et===!0&&(fn=qs(W,U,N));let Ri=!1,Jt=!1,hs=!1;const pt=fn.getUniforms(),Sn=we.uniforms;if(Re.useProgram(fn.program)&&(Ri=!0,Jt=!0,hs=!0),W.id!==y&&(y=W.id,Jt=!0),Ri||x!==b){Re.buffers.depth.getReversed()?(se.copy(b.projectionMatrix),Bd(se),Hd(se),pt.setValue(F,"projectionMatrix",se)):pt.setValue(F,"projectionMatrix",b.projectionMatrix),pt.setValue(F,"viewMatrix",b.matrixWorldInverse);const qn=pt.map.cameraPosition;qn!==void 0&&qn.setValue(F,Le.setFromMatrixPosition(b.matrixWorld)),Xe.logarithmicDepthBuffer&&pt.setValue(F,"logDepthBufFC",2/(Math.log(b.far+1)/Math.LN2)),(W.isMeshPhongMaterial||W.isMeshToonMaterial||W.isMeshLambertMaterial||W.isMeshBasicMaterial||W.isMeshStandardMaterial||W.isShaderMaterial)&&pt.setValue(F,"isOrthographic",b.isOrthographicCamera===!0),x!==b&&(x=b,Jt=!0,hs=!0)}if(N.isSkinnedMesh){pt.setOptional(F,N,"bindMatrix"),pt.setOptional(F,N,"bindMatrixInverse");const an=N.skeleton;an&&(an.boneTexture===null&&an.computeBoneTexture(),pt.setValue(F,"boneTexture",an.boneTexture,T))}N.isBatchedMesh&&(pt.setOptional(F,N,"batchingTexture"),pt.setValue(F,"batchingTexture",N._matricesTexture,T),pt.setOptional(F,N,"batchingIdTexture"),pt.setValue(F,"batchingIdTexture",N._indirectTexture,T),pt.setOptional(F,N,"batchingColorTexture"),N._colorsTexture!==null&&pt.setValue(F,"batchingColorTexture",N._colorsTexture,T));const ds=G.morphAttributes;if((ds.position!==void 0||ds.normal!==void 0||ds.color!==void 0)&&De.update(N,G,fn),(Jt||we.receiveShadow!==N.receiveShadow)&&(we.receiveShadow=N.receiveShadow,pt.setValue(F,"receiveShadow",N.receiveShadow)),W.isMeshGouraudMaterial&&W.envMap!==null&&(Sn.envMap.value=be,Sn.flipEnvMap.value=be.isCubeTexture&&be.isRenderTargetTexture===!1?-1:1),W.isMeshStandardMaterial&&W.envMap===null&&U.environment!==null&&(Sn.envMapIntensity.value=U.environmentIntensity),Jt&&(pt.setValue(F,"toneMappingExposure",_.toneMappingExposure),we.needsLights&&Nh(Sn,hs),ie&&W.fog===!0&&he.refreshFogUniforms(Sn,ie),he.refreshMaterialUniforms(Sn,W,q,J,d.state.transmissionRenderTarget[b.id]),Ua.upload(F,nl(we),Sn,T)),W.isShaderMaterial&&W.uniformsNeedUpdate===!0&&(Ua.upload(F,nl(we),Sn,T),W.uniformsNeedUpdate=!1),W.isSpriteMaterial&&pt.setValue(F,"center",N.center),pt.setValue(F,"modelViewMatrix",N.modelViewMatrix),pt.setValue(F,"normalMatrix",N.normalMatrix),pt.setValue(F,"modelMatrix",N.matrixWorld),W.isShaderMaterial||W.isRawShaderMaterial){const an=W.uniformsGroups;for(let qn=0,Xn=an.length;qn<Xn;qn++){const sl=an[qn];I.update(sl,fn),I.bind(sl,fn)}}return fn}function Nh(b,U){b.ambientLightColor.needsUpdate=U,b.lightProbe.needsUpdate=U,b.directionalLights.needsUpdate=U,b.directionalLightShadows.needsUpdate=U,b.pointLights.needsUpdate=U,b.pointLightShadows.needsUpdate=U,b.spotLights.needsUpdate=U,b.spotLightShadows.needsUpdate=U,b.rectAreaLights.needsUpdate=U,b.hemisphereLights.needsUpdate=U}function Fh(b){return b.isMeshLambertMaterial||b.isMeshToonMaterial||b.isMeshPhongMaterial||b.isMeshStandardMaterial||b.isShadowMaterial||b.isShaderMaterial&&b.lights===!0}this.getActiveCubeFace=function(){return R},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return P},this.setRenderTargetTextures=function(b,U,G){Ce.get(b.texture).__webglTexture=U,Ce.get(b.depthTexture).__webglTexture=G;const W=Ce.get(b);W.__hasExternalTextures=!0,W.__autoAllocateDepthBuffer=G===void 0,W.__autoAllocateDepthBuffer||qe.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),W.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(b,U){const G=Ce.get(b);G.__webglFramebuffer=U,G.__useDefaultFramebuffer=U===void 0},this.setRenderTarget=function(b,U=0,G=0){P=b,R=U,A=G;let W=!0,N=null,ie=!1,fe=!1;if(b){const be=Ce.get(b);if(be.__useDefaultFramebuffer!==void 0)Re.bindFramebuffer(F.FRAMEBUFFER,null),W=!1;else if(be.__webglFramebuffer===void 0)T.setupRenderTarget(b);else if(be.__hasExternalTextures)T.rebindTextures(b,Ce.get(b.texture).__webglTexture,Ce.get(b.depthTexture).__webglTexture);else if(b.depthBuffer){const Ee=b.depthTexture;if(be.__boundDepthTexture!==Ee){if(Ee!==null&&Ce.has(Ee)&&(b.width!==Ee.image.width||b.height!==Ee.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");T.setupDepthRenderbuffer(b)}}const Ue=b.texture;(Ue.isData3DTexture||Ue.isDataArrayTexture||Ue.isCompressedArrayTexture)&&(fe=!0);const ke=Ce.get(b).__webglFramebuffer;b.isWebGLCubeRenderTarget?(Array.isArray(ke[U])?N=ke[U][G]:N=ke[U],ie=!0):b.samples>0&&T.useMultisampledRTT(b)===!1?N=Ce.get(b).__webglMultisampledFramebuffer:Array.isArray(ke)?N=ke[G]:N=ke,C.copy(b.viewport),k.copy(b.scissor),D=b.scissorTest}else C.copy(Me).multiplyScalar(q).floor(),k.copy(Ie).multiplyScalar(q).floor(),D=me;if(Re.bindFramebuffer(F.FRAMEBUFFER,N)&&W&&Re.drawBuffers(b,N),Re.viewport(C),Re.scissor(k),Re.setScissorTest(D),ie){const be=Ce.get(b.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+U,be.__webglTexture,G)}else if(fe){const be=Ce.get(b.texture),Ue=U||0;F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,be.__webglTexture,G||0,Ue)}y=-1},this.readRenderTargetPixels=function(b,U,G,W,N,ie,fe){if(!(b&&b.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Se=Ce.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&fe!==void 0&&(Se=Se[fe]),Se){Re.bindFramebuffer(F.FRAMEBUFFER,Se);try{const be=b.texture,Ue=be.format,ke=be.type;if(!Xe.textureFormatReadable(Ue)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Xe.textureTypeReadable(ke)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=b.width-W&&G>=0&&G<=b.height-N&&F.readPixels(U,G,W,N,He.convert(Ue),He.convert(ke),ie)}finally{const be=P!==null?Ce.get(P).__webglFramebuffer:null;Re.bindFramebuffer(F.FRAMEBUFFER,be)}}},this.readRenderTargetPixelsAsync=async function(b,U,G,W,N,ie,fe){if(!(b&&b.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Se=Ce.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&fe!==void 0&&(Se=Se[fe]),Se){const be=b.texture,Ue=be.format,ke=be.type;if(!Xe.textureFormatReadable(Ue))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Xe.textureTypeReadable(ke))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(U>=0&&U<=b.width-W&&G>=0&&G<=b.height-N){Re.bindFramebuffer(F.FRAMEBUFFER,Se);const Ee=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,Ee),F.bufferData(F.PIXEL_PACK_BUFFER,ie.byteLength,F.STREAM_READ),F.readPixels(U,G,W,N,He.convert(Ue),He.convert(ke),0);const je=P!==null?Ce.get(P).__webglFramebuffer:null;Re.bindFramebuffer(F.FRAMEBUFFER,je);const ct=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await kd(F,ct,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,Ee),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,ie),F.deleteBuffer(Ee),F.deleteSync(ct),ie}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(b,U=null,G=0){b.isTexture!==!0&&(Es("WebGLRenderer: copyFramebufferToTexture function signature has changed."),U=arguments[0]||null,b=arguments[1]);const W=Math.pow(2,-G),N=Math.floor(b.image.width*W),ie=Math.floor(b.image.height*W),fe=U!==null?U.x:0,Se=U!==null?U.y:0;T.setTexture2D(b,0),F.copyTexSubImage2D(F.TEXTURE_2D,G,0,0,fe,Se,N,ie),Re.unbindTexture()},this.copyTextureToTexture=function(b,U,G=null,W=null,N=0){b.isTexture!==!0&&(Es("WebGLRenderer: copyTextureToTexture function signature has changed."),W=arguments[0]||null,b=arguments[1],U=arguments[2],N=arguments[3]||0,G=null);let ie,fe,Se,be,Ue,ke,Ee,je,ct;const ft=b.isCompressedTexture?b.mipmaps[N]:b.image;G!==null?(ie=G.max.x-G.min.x,fe=G.max.y-G.min.y,Se=G.isBox3?G.max.z-G.min.z:1,be=G.min.x,Ue=G.min.y,ke=G.isBox3?G.min.z:0):(ie=ft.width,fe=ft.height,Se=ft.depth||1,be=0,Ue=0,ke=0),W!==null?(Ee=W.x,je=W.y,ct=W.z):(Ee=0,je=0,ct=0);const $t=He.convert(U.format),Qe=He.convert(U.type);let we;U.isData3DTexture?(T.setTexture3D(U,0),we=F.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(T.setTexture2DArray(U,0),we=F.TEXTURE_2D_ARRAY):(T.setTexture2D(U,0),we=F.TEXTURE_2D),F.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,U.flipY),F.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),F.pixelStorei(F.UNPACK_ALIGNMENT,U.unpackAlignment);const Ln=F.getParameter(F.UNPACK_ROW_LENGTH),et=F.getParameter(F.UNPACK_IMAGE_HEIGHT),fn=F.getParameter(F.UNPACK_SKIP_PIXELS),Ri=F.getParameter(F.UNPACK_SKIP_ROWS),Jt=F.getParameter(F.UNPACK_SKIP_IMAGES);F.pixelStorei(F.UNPACK_ROW_LENGTH,ft.width),F.pixelStorei(F.UNPACK_IMAGE_HEIGHT,ft.height),F.pixelStorei(F.UNPACK_SKIP_PIXELS,be),F.pixelStorei(F.UNPACK_SKIP_ROWS,Ue),F.pixelStorei(F.UNPACK_SKIP_IMAGES,ke);const hs=b.isDataArrayTexture||b.isData3DTexture,pt=U.isDataArrayTexture||U.isData3DTexture;if(b.isRenderTargetTexture||b.isDepthTexture){const Sn=Ce.get(b),ds=Ce.get(U),an=Ce.get(Sn.__renderTarget),qn=Ce.get(ds.__renderTarget);Re.bindFramebuffer(F.READ_FRAMEBUFFER,an.__webglFramebuffer),Re.bindFramebuffer(F.DRAW_FRAMEBUFFER,qn.__webglFramebuffer);for(let Xn=0;Xn<Se;Xn++)hs&&F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Ce.get(b).__webglTexture,N,ke+Xn),b.isDepthTexture?(pt&&F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Ce.get(U).__webglTexture,N,ct+Xn),F.blitFramebuffer(be,Ue,ie,fe,Ee,je,ie,fe,F.DEPTH_BUFFER_BIT,F.NEAREST)):pt?F.copyTexSubImage3D(we,N,Ee,je,ct+Xn,be,Ue,ie,fe):F.copyTexSubImage2D(we,N,Ee,je,ct+Xn,be,Ue,ie,fe);Re.bindFramebuffer(F.READ_FRAMEBUFFER,null),Re.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else pt?b.isDataTexture||b.isData3DTexture?F.texSubImage3D(we,N,Ee,je,ct,ie,fe,Se,$t,Qe,ft.data):U.isCompressedArrayTexture?F.compressedTexSubImage3D(we,N,Ee,je,ct,ie,fe,Se,$t,ft.data):F.texSubImage3D(we,N,Ee,je,ct,ie,fe,Se,$t,Qe,ft):b.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,N,Ee,je,ie,fe,$t,Qe,ft.data):b.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,N,Ee,je,ft.width,ft.height,$t,ft.data):F.texSubImage2D(F.TEXTURE_2D,N,Ee,je,ie,fe,$t,Qe,ft);F.pixelStorei(F.UNPACK_ROW_LENGTH,Ln),F.pixelStorei(F.UNPACK_IMAGE_HEIGHT,et),F.pixelStorei(F.UNPACK_SKIP_PIXELS,fn),F.pixelStorei(F.UNPACK_SKIP_ROWS,Ri),F.pixelStorei(F.UNPACK_SKIP_IMAGES,Jt),N===0&&U.generateMipmaps&&F.generateMipmap(we),Re.unbindTexture()},this.copyTextureToTexture3D=function(b,U,G=null,W=null,N=0){return b.isTexture!==!0&&(Es("WebGLRenderer: copyTextureToTexture3D function signature has changed."),G=arguments[0]||null,W=arguments[1]||null,b=arguments[2],U=arguments[3],N=arguments[4]||0),Es('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(b,U,G,W,N)},this.initRenderTarget=function(b){Ce.get(b).__webglFramebuffer===void 0&&T.setupRenderTarget(b)},this.initTexture=function(b){b.isCubeTexture?T.setTextureCube(b,0):b.isData3DTexture?T.setTexture3D(b,0):b.isDataArrayTexture||b.isCompressedArrayTexture?T.setTexture2DArray(b,0):T.setTexture2D(b,0),Re.unbindTexture()},this.resetState=function(){R=0,A=0,P=null,Re.reset(),lt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Bn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorspace=$e._getDrawingBufferColorSpace(e),t.unpackColorSpace=$e._getUnpackColorSpace()}}class Oo{constructor(e,t=1,n=1e3){this.isFog=!0,this.name="",this.color=new Ne(e),this.near=t,this.far=n}clone(){return new Oo(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class Jm extends Tt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Dt,this.environmentIntensity=1,this.environmentRotation=new Dt,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}class Qm{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=xo,this.updateRanges=[],this.version=0,this.uuid=Hn()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,a=this.stride;s<a;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Hn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Hn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const kt=new w;class Oa{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)kt.fromBufferAttribute(this,t),kt.applyMatrix4(e),this.setXYZ(t,kt.x,kt.y,kt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)kt.fromBufferAttribute(this,t),kt.applyNormalMatrix(e),this.setXYZ(t,kt.x,kt.y,kt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)kt.fromBufferAttribute(this,t),kt.transformDirection(e),this.setXYZ(t,kt.x,kt.y,kt.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=vn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=st(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=st(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=st(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=st(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=st(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=vn(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=vn(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=vn(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=vn(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=st(t,this.array),n=st(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=st(t,this.array),n=st(n,this.array),s=st(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,a){return e=e*this.data.stride+this.offset,this.normalized&&(t=st(t,this.array),n=st(n,this.array),s=st(s,this.array),a=st(a,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=a,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let a=0;a<this.itemSize;a++)t.push(this.data.array[s+a])}return new Gt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new Oa(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let a=0;a<this.itemSize;a++)t.push(this.data.array[s+a])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class ka extends wi{static get type(){return"SpriteMaterial"}constructor(e){super(),this.isSpriteMaterial=!0,this.color=new Ne(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}let Vi;const gs=new w,Wi=new w,qi=new w,Xi=new Fe,vs=new Fe,bh=new gt,pa=new w,_s=new w,ma=new w,nc=new Fe,br=new Fe,ic=new Fe;class yo extends Tt{constructor(e=new ka){if(super(),this.isSprite=!0,this.type="Sprite",Vi===void 0){Vi=new Yt;const t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Qm(t,5);Vi.setIndex([0,1,2,0,2,3]),Vi.setAttribute("position",new Oa(n,3,0,!1)),Vi.setAttribute("uv",new Oa(n,2,3,!1))}this.geometry=Vi,this.material=e,this.center=new Fe(.5,.5)}raycast(e,t){e.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Wi.setFromMatrixScale(this.matrixWorld),bh.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),qi.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Wi.multiplyScalar(-qi.z);const n=this.material.rotation;let s,a;n!==0&&(a=Math.cos(n),s=Math.sin(n));const r=this.center;ga(pa.set(-.5,-.5,0),qi,r,Wi,s,a),ga(_s.set(.5,-.5,0),qi,r,Wi,s,a),ga(ma.set(.5,.5,0),qi,r,Wi,s,a),nc.set(0,0),br.set(1,0),ic.set(1,1);let o=e.ray.intersectTriangle(pa,_s,ma,!1,gs);if(o===null&&(ga(_s.set(-.5,.5,0),qi,r,Wi,s,a),br.set(0,1),o=e.ray.intersectTriangle(pa,ma,_s,!1,gs),o===null))return;const l=e.ray.origin.distanceTo(gs);l<e.near||l>e.far||t.push({distance:l,point:gs.clone(),uv:cn.getInterpolation(gs,pa,_s,ma,nc,br,ic,new Fe),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}}function ga(i,e,t,n,s,a){Xi.subVectors(i,t).addScalar(.5).multiply(n),s!==void 0?(vs.x=a*Xi.x-s*Xi.y,vs.y=s*Xi.x+a*Xi.y):vs.copy(Xi),i.copy(e),i.x+=vs.x,i.y+=vs.y,i.applyMatrix4(bh)}class eg extends wi{static get type(){return"PointsMaterial"}constructor(e){super(),this.isPointsMaterial=!0,this.color=new Ne(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}const sc=new gt,So=new lh,va=new ks,_a=new w;class tg extends Tt{constructor(e=new Yt,t=new eg){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){const n=this.geometry,s=this.matrixWorld,a=e.params.Points.threshold,r=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),va.copy(n.boundingSphere),va.applyMatrix4(s),va.radius+=a,e.ray.intersectsSphere(va)===!1)return;sc.copy(s).invert(),So.copy(e.ray).applyMatrix4(sc);const o=a/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,u=n.attributes.position;if(c!==null){const f=Math.max(0,r.start),m=Math.min(c.count,r.start+r.count);for(let g=f,v=m;g<v;g++){const p=c.getX(g);_a.fromBufferAttribute(u,p),ac(_a,p,l,s,e,t,this)}}else{const f=Math.max(0,r.start),m=Math.min(u.count,r.start+r.count);for(let g=f,v=m;g<v;g++)_a.fromBufferAttribute(u,g),ac(_a,g,l,s,e,t,this)}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let a=0,r=s.length;a<r;a++){const o=s[a].name||String(a);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=a}}}}}function ac(i,e,t,n,s,a,r){const o=So.distanceSqToPoint(i);if(o<t){const l=new w;So.closestPointToPoint(i,l),l.applyMatrix4(n);const c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;a.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:r})}}class Bs extends Wt{constructor(e,t,n,s,a,r,o,l,c){super(e,t,n,s,a,r,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Hs extends Yt{constructor(e=1,t=1,n=1,s=32,a=1,r=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:a,openEnded:r,thetaStart:o,thetaLength:l};const c=this;s=Math.floor(s),a=Math.floor(a);const h=[],u=[],f=[],m=[];let g=0;const v=[],p=n/2;let d=0;S(),r===!1&&(e>0&&E(!0),t>0&&E(!1)),this.setIndex(h),this.setAttribute("position",new yt(u,3)),this.setAttribute("normal",new yt(f,3)),this.setAttribute("uv",new yt(m,2));function S(){const _=new w,L=new w;let R=0;const A=(t-e)/n;for(let P=0;P<=a;P++){const y=[],x=P/a,C=x*(t-e)+e;for(let k=0;k<=s;k++){const D=k/s,V=D*l+o,X=Math.sin(V),$=Math.cos(V);L.x=C*X,L.y=-x*n+p,L.z=C*$,u.push(L.x,L.y,L.z),_.set(X,A,$).normalize(),f.push(_.x,_.y,_.z),m.push(D,1-x),y.push(g++)}v.push(y)}for(let P=0;P<s;P++)for(let y=0;y<a;y++){const x=v[y][P],C=v[y+1][P],k=v[y+1][P+1],D=v[y][P+1];(e>0||y!==0)&&(h.push(x,C,D),R+=3),(t>0||y!==a-1)&&(h.push(C,k,D),R+=3)}c.addGroup(d,R,0),d+=R}function E(_){const L=g,R=new Fe,A=new w;let P=0;const y=_===!0?e:t,x=_===!0?1:-1;for(let k=1;k<=s;k++)u.push(0,p*x,0),f.push(0,x,0),m.push(.5,.5),g++;const C=g;for(let k=0;k<=s;k++){const V=k/s*l+o,X=Math.cos(V),$=Math.sin(V);A.x=y*$,A.y=p*x,A.z=y*X,u.push(A.x,A.y,A.z),f.push(0,x,0),R.x=X*.5+.5,R.y=$*.5*x+.5,m.push(R.x,R.y),g++}for(let k=0;k<s;k++){const D=L+k,V=C+k;_===!0?h.push(V,V+1,D):h.push(V+1,V,D),P+=3}c.addGroup(d,P,_===!0?1:2),d+=P}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Hs(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class ko extends Hs{constructor(e=1,t=1,n=32,s=1,a=!1,r=0,o=Math.PI*2){super(0,e,t,n,s,a,r,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:a,thetaStart:r,thetaLength:o}}static fromJSON(e){return new ko(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Wa extends Yt{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};const a=[],r=[];o(s),c(n),h(),this.setAttribute("position",new yt(a,3)),this.setAttribute("normal",new yt(a.slice(),3)),this.setAttribute("uv",new yt(r,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(S){const E=new w,_=new w,L=new w;for(let R=0;R<t.length;R+=3)m(t[R+0],E),m(t[R+1],_),m(t[R+2],L),l(E,_,L,S)}function l(S,E,_,L){const R=L+1,A=[];for(let P=0;P<=R;P++){A[P]=[];const y=S.clone().lerp(_,P/R),x=E.clone().lerp(_,P/R),C=R-P;for(let k=0;k<=C;k++)k===0&&P===R?A[P][k]=y:A[P][k]=y.clone().lerp(x,k/C)}for(let P=0;P<R;P++)for(let y=0;y<2*(R-P)-1;y++){const x=Math.floor(y/2);y%2===0?(f(A[P][x+1]),f(A[P+1][x]),f(A[P][x])):(f(A[P][x+1]),f(A[P+1][x+1]),f(A[P+1][x]))}}function c(S){const E=new w;for(let _=0;_<a.length;_+=3)E.x=a[_+0],E.y=a[_+1],E.z=a[_+2],E.normalize().multiplyScalar(S),a[_+0]=E.x,a[_+1]=E.y,a[_+2]=E.z}function h(){const S=new w;for(let E=0;E<a.length;E+=3){S.x=a[E+0],S.y=a[E+1],S.z=a[E+2];const _=p(S)/2/Math.PI+.5,L=d(S)/Math.PI+.5;r.push(_,1-L)}g(),u()}function u(){for(let S=0;S<r.length;S+=6){const E=r[S+0],_=r[S+2],L=r[S+4],R=Math.max(E,_,L),A=Math.min(E,_,L);R>.9&&A<.1&&(E<.2&&(r[S+0]+=1),_<.2&&(r[S+2]+=1),L<.2&&(r[S+4]+=1))}}function f(S){a.push(S.x,S.y,S.z)}function m(S,E){const _=S*3;E.x=e[_+0],E.y=e[_+1],E.z=e[_+2]}function g(){const S=new w,E=new w,_=new w,L=new w,R=new Fe,A=new Fe,P=new Fe;for(let y=0,x=0;y<a.length;y+=9,x+=6){S.set(a[y+0],a[y+1],a[y+2]),E.set(a[y+3],a[y+4],a[y+5]),_.set(a[y+6],a[y+7],a[y+8]),R.set(r[x+0],r[x+1]),A.set(r[x+2],r[x+3]),P.set(r[x+4],r[x+5]),L.copy(S).add(E).add(_).divideScalar(3);const C=p(L);v(R,x+0,S,C),v(A,x+2,E,C),v(P,x+4,_,C)}}function v(S,E,_,L){L<0&&S.x===1&&(r[E]=S.x-1),_.x===0&&_.z===0&&(r[E]=L/2/Math.PI+.5)}function p(S){return Math.atan2(S.z,-S.x)}function d(S){return Math.atan2(-S.y,Math.sqrt(S.x*S.x+S.z*S.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Wa(e.vertices,e.indices,e.radius,e.details)}}class Bo extends Wa{constructor(e=1,t=0){const n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],a=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,a,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new Bo(e.radius,e.detail)}}class Ho extends Wa{constructor(e=1,t=0){const n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new Ho(e.radius,e.detail)}}class Go extends Yt{constructor(e=.5,t=1,n=32,s=1,a=0,r=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:s,thetaStart:a,thetaLength:r},n=Math.max(3,n),s=Math.max(1,s);const o=[],l=[],c=[],h=[];let u=e;const f=(t-e)/s,m=new w,g=new Fe;for(let v=0;v<=s;v++){for(let p=0;p<=n;p++){const d=a+p/n*r;m.x=u*Math.cos(d),m.y=u*Math.sin(d),l.push(m.x,m.y,m.z),c.push(0,0,1),g.x=(m.x/t+1)/2,g.y=(m.y/t+1)/2,h.push(g.x,g.y)}u+=f}for(let v=0;v<s;v++){const p=v*(n+1);for(let d=0;d<n;d++){const S=d+p,E=S,_=S+n+1,L=S+n+2,R=S+1;o.push(E,_,R),o.push(_,L,R)}}this.setIndex(o),this.setAttribute("position",new yt(l,3)),this.setAttribute("normal",new yt(c,3)),this.setAttribute("uv",new yt(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Go(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}}class ls extends Yt{constructor(e=1,t=32,n=16,s=0,a=Math.PI*2,r=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:a,thetaStart:r,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));const l=Math.min(r+o,Math.PI);let c=0;const h=[],u=new w,f=new w,m=[],g=[],v=[],p=[];for(let d=0;d<=n;d++){const S=[],E=d/n;let _=0;d===0&&r===0?_=.5/t:d===n&&l===Math.PI&&(_=-.5/t);for(let L=0;L<=t;L++){const R=L/t;u.x=-e*Math.cos(s+R*a)*Math.sin(r+E*o),u.y=e*Math.cos(r+E*o),u.z=e*Math.sin(s+R*a)*Math.sin(r+E*o),g.push(u.x,u.y,u.z),f.copy(u).normalize(),v.push(f.x,f.y,f.z),p.push(R+_,1-E),S.push(c++)}h.push(S)}for(let d=0;d<n;d++)for(let S=0;S<t;S++){const E=h[d][S+1],_=h[d][S],L=h[d+1][S],R=h[d+1][S+1];(d!==0||r>0)&&m.push(E,_,R),(d!==n-1||l<Math.PI)&&m.push(_,L,R)}this.setIndex(m),this.setAttribute("position",new yt(g,3)),this.setAttribute("normal",new yt(v,3)),this.setAttribute("uv",new yt(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ls(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class Vo extends Yt{constructor(e=1,t=.4,n=12,s=48,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:a},n=Math.floor(n),s=Math.floor(s);const r=[],o=[],l=[],c=[],h=new w,u=new w,f=new w;for(let m=0;m<=n;m++)for(let g=0;g<=s;g++){const v=g/s*a,p=m/n*Math.PI*2;u.x=(e+t*Math.cos(p))*Math.cos(v),u.y=(e+t*Math.cos(p))*Math.sin(v),u.z=t*Math.sin(p),o.push(u.x,u.y,u.z),h.x=e*Math.cos(v),h.y=e*Math.sin(v),f.subVectors(u,h).normalize(),l.push(f.x,f.y,f.z),c.push(g/s),c.push(m/n)}for(let m=1;m<=n;m++)for(let g=1;g<=s;g++){const v=(s+1)*m+g-1,p=(s+1)*(m-1)+g-1,d=(s+1)*(m-1)+g,S=(s+1)*m+g;r.push(v,p,S),r.push(p,d,S)}this.setIndex(r),this.setAttribute("position",new yt(o,3)),this.setAttribute("normal",new yt(l,3)),this.setAttribute("uv",new yt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Vo(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}}class dt extends wi{static get type(){return"MeshStandardMaterial"}constructor(e){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new Ne(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ne(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ih,this.normalScale=new Fe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Dt,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Wo extends Tt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ne(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}}class ng extends Wo{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Tt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ne(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}}const Er=new gt,rc=new w,oc=new w;class Eh{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Fe(512,512),this.map=null,this.mapPass=null,this.matrix=new gt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Fo,this._frameExtents=new Fe(1,1),this._viewportCount=1,this._viewports=[new rt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,n=this.matrix;rc.setFromMatrixPosition(e.matrixWorld),t.position.copy(rc),oc.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(oc),t.updateMatrixWorld(),Er.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Er),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Er)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const lc=new gt,xs=new w,wr=new w;class ig extends Eh{constructor(){super(new tn(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new Fe(4,2),this._viewportCount=6,this._viewports=[new rt(2,1,1,1),new rt(0,1,1,1),new rt(3,1,1,1),new rt(1,1,1,1),new rt(3,0,1,1),new rt(1,0,1,1)],this._cubeDirections=[new w(1,0,0),new w(-1,0,0),new w(0,0,1),new w(0,0,-1),new w(0,1,0),new w(0,-1,0)],this._cubeUps=[new w(0,1,0),new w(0,1,0),new w(0,1,0),new w(0,1,0),new w(0,0,1),new w(0,0,-1)]}updateMatrices(e,t=0){const n=this.camera,s=this.matrix,a=e.distance||n.far;a!==n.far&&(n.far=a,n.updateProjectionMatrix()),xs.setFromMatrixPosition(e.matrixWorld),n.position.copy(xs),wr.copy(n.position),wr.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(wr),n.updateMatrixWorld(),s.makeTranslation(-xs.x,-xs.y,-xs.z),lc.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(lc)}}class Ba extends Wo{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new ig}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}}class sg extends Eh{constructor(){super(new vh(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class cc extends Wo{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Tt.DEFAULT_UP),this.updateMatrix(),this.target=new Tt,this.shadow=new sg}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Ro}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Ro);const re={playerRadius:.36,standHeight:1.82,crouchHeight:1.18,eyeStand:1.62,eyeCrouch:.98,eyeSlide:.82,slideHeight:1.02,stepHeight:.42,maxSlopeDeg:54,gravity:26.5,jumpVelocity:8.9,rampJumpBoost:2.9,doubleJumpVelocity:7.6,coyoteTime:.1,jumpBuffer:.14,airControl:.62,airAccel:26,airWishCap:2.1,airDrag:.06,walkSpeed:6.1,sprintSpeed:8.35,groundAccel:88,groundFriction:11.2,strafeSpeedScale:.92,backwardSpeedScale:.86,slideBoost:1.44,slideMaxSpeed:13.4,slideFriction:3.2,slideDuration:1,slideMinEntry:5.4,slideJumpCap:13.6,slideSteer:1.35,rampSlideAccel:15.5,bhopPreserve:1,bhopMinSpeed:6.2,sensBase:82e-5,pitchLimit:Math.PI/2-.02,bobFrequency:9.4,bobAmount:.028,maxHealth:100,meleeRange:3.1,grenadeThrowSpeed:16,grenadeFuse:2.6,grenadeRadius:6.2,grenadeDamage:95,fixedStep:1/128,maxFrameDelta:.1},wh="rivals-web-save-v1",ln=(i,e,t)=>i<e?e:i>t?t:i,Th=(i,e,t)=>i+(e-i)*t,yi=(i,e,t,n)=>e+(i-e)*Math.exp(-t*n);function hc(i){return Math.round(i).toLocaleString("en-US")}class ag{constructor(e){this.target=e,window.addEventListener("keydown",this.handleKeyDown,{passive:!1}),window.addEventListener("keyup",this.handleKeyUp),window.addEventListener("blur",this.handleBlur),document.addEventListener("pointerlockchange",this.handlePointerLock),document.addEventListener("mousemove",this.handleMouseMove),document.addEventListener("mousedown",this.handleMouseDown),document.addEventListener("mouseup",this.handleMouseUp),document.addEventListener("contextmenu",this.handleContextMenu),document.addEventListener("wheel",this.handleWheel,{passive:!1})}down=new Set;pressed=new Set;mouseButtons=new Set;mousePressed=new Set;mouseReleased=new Set;wheelDelta=0;dx=0;dy=0;locked=!1;lockGraceUntil=0;enabled=!0;onLockChange=null;resetButtons(){this.mouseButtons.clear(),this.mousePressed.clear(),this.mouseReleased.clear(),this.dx=0,this.dy=0}requestLock(){document.pointerLockElement!==this.target&&this.target.requestPointerLock()}exitLock(){document.pointerLockElement===this.target&&document.exitPointerLock()}get isLocked(){return this.locked}handleKeyDown=e=>{(e.code==="Tab"||e.code==="Space")&&e.preventDefault(),!(e.code==="F3"||e.ctrlKey&&e.code==="KeyR")&&(this.down.has(e.code)||this.pressed.add(e.code),this.down.add(e.code))};handleKeyUp=e=>{this.down.delete(e.code)};handleBlur=()=>{this.down.clear(),this.pressed.clear(),this.mouseButtons.clear(),this.mousePressed.clear(),this.mouseReleased.clear()};handlePointerLock=()=>{this.locked=document.pointerLockElement===this.target,this.locked&&(this.lockGraceUntil=performance.now()+140),this.locked||(this.down.clear(),this.pressed.clear(),this.mouseButtons.clear(),this.mousePressed.clear(),this.mouseReleased.clear()),this.onLockChange?.(this.locked)};handleMouseMove=e=>{!this.locked||!this.enabled||performance.now()<this.lockGraceUntil||Math.abs(e.movementX)>320||Math.abs(e.movementY)>320||(this.dx+=e.movementX,this.dy+=e.movementY)};handleMouseDown=e=>{this.locked&&((e.button===0||e.button===2)&&e.preventDefault(),this.mouseButtons.has(e.button)||this.mousePressed.add(e.button),this.mouseButtons.add(e.button))};handleMouseUp=e=>{this.mouseButtons.has(e.button)&&this.mouseReleased.add(e.button),this.mouseButtons.delete(e.button)};handleContextMenu=e=>{e.preventDefault()};handleWheel=e=>{!this.locked||!this.enabled||(e.preventDefault(),this.wheelDelta+=Math.sign(e.deltaY))};has(e){return this.down.has(e)}hit(e){return this.pressed.has(e)}snapshot(){const e=this.enabled,t=e?(this.has("KeyW")?1:0)-(this.has("KeyS")?1:0):0,n=e?(this.has("KeyD")?1:0)-(this.has("KeyA")?1:0):0;let s=null;for(let a=0;a<4;a++)this.hit(`Digit${a+1}`)&&(s=a);return{forward:t,right:n,jump:e&&this.has("Space"),jumpPressed:e&&(this.hit("Space")||this.hit("KeyE")),crouch:e&&(this.has("KeyC")||this.has("ControlLeft")),crouchPressed:e&&(this.hit("KeyC")||this.hit("ControlLeft")),sprint:e&&this.has("ShiftLeft"),fire:e&&this.mouseButtons.has(0),firePressed:e&&this.mousePressed.has(0),fireReleased:e&&this.mouseReleased.has(0),aim:e&&this.mouseButtons.has(2),reloadPressed:e&&this.hit("KeyR"),quickMeleePressed:e&&this.hit("KeyF"),quickUtilityPressed:e&&this.hit("KeyG"),slotPressed:s,wheel:e?this.wheelDelta:0,mouseDX:e?this.dx:0,mouseDY:e?this.dy:0,interactPressed:e&&this.hit("KeyE"),emotePressed:e&&this.hit("KeyB")}}endFrame(){this.pressed.clear(),this.mousePressed.clear(),this.mouseReleased.clear(),this.wheelDelta=0,this.dx=0,this.dy=0}dispose(){window.removeEventListener("keydown",this.handleKeyDown),window.removeEventListener("keyup",this.handleKeyUp),window.removeEventListener("blur",this.handleBlur),document.removeEventListener("pointerlockchange",this.handlePointerLock),document.removeEventListener("mousemove",this.handleMouseMove),document.removeEventListener("mousedown",this.handleMouseDown),document.removeEventListener("mouseup",this.handleMouseUp),document.removeEventListener("contextmenu",this.handleContextMenu),document.removeEventListener("wheel",this.handleWheel)}}const rg={sensitivity:1,fov:100,adsSensitivity:.85,invertY:!1,showFps:!0,cameraShake:!0,viewmodelSway:!0,crosshairColor:"#ffffff",crosshairGap:5,crosshairThickness:2,crosshairDot:!0,crosshairOutline:!0,dynamicCrosshair:!0,autoSprint:!0,easySlide:!0,masterVolume:.85,sfxVolume:1,musicVolume:.55,showDamageNumbers:!0,damageFlash:!0,showBlood:!0,botsEnabled:!0,botCount:2,botDifficulty:1,loadout:{primary:"assault",secondary:"handgun",melee:"fists",utility:"grenade"},quality:"high",showScoreboardHints:!0},xa={settings:rg,mastery:{},elims:0,playtime:0,bestStreak:0,bestTTK:0,matches:0,kills:0,deaths:0,name:"Player"};function Ts(i){return typeof i=="object"&&i!==null&&!Array.isArray(i)}function Ah(i,e){if(!Ts(i)||!Ts(e))return e===void 0?i:e;const t={...i};for(const n of Object.keys(e)){const s=i[n],a=e[n];t[n]=Ts(s)&&Ts(a)?Ah(s,a):a}return t}function og(){try{const i=localStorage.getItem(wh);if(!i)return structuredClone(xa);const e=JSON.parse(i);if(!Ts(e))return structuredClone(xa);const t=Ah(xa,e);return t.elims=Number.isFinite(t.elims)?t.elims:0,t.playtime=Number.isFinite(t.playtime)?t.playtime:0,t.bestTTK=Number.isFinite(t.bestTTK)?t.bestTTK:0,t.settings.fov=Math.min(120,Math.max(70,t.settings.fov)),t.settings.sensitivity=Math.min(4,Math.max(.1,t.settings.sensitivity)),t}catch{return structuredClone(xa)}}function qa(i){try{localStorage.setItem(wh,JSON.stringify(i))}catch{}}let Ma=0;function Gs(i){Ma&&window.clearTimeout(Ma),Ma=window.setTimeout(()=>{Ma=0,qa(i())},400)}const dc=new Map;function hn(i,e=i){const t=document.createElement("canvas");return t.width=i,t.height=e,t}function dn(i,e=!0){const t=new Bs(i);return t.colorSpace=Lt,t.anisotropy=8,t.generateMipmaps=!0,t.minFilter=ni,t.magFilter=sn,e&&(t.wrapS=Ds,t.wrapT=Ds),t.needsUpdate=!0,t}function Cn(i,e,t,n){const s=i.getImageData(0,0,e,t),a=s.data;for(let r=0;r<a.length;r+=4){const o=(Math.random()-.5)*n;a[r]=Math.max(0,Math.min(255,a[r]+o)),a[r+1]=Math.max(0,Math.min(255,a[r+1]+o)),a[r+2]=Math.max(0,Math.min(255,a[r+2]+o))}i.putImageData(s,0,0)}function lg(i,e,t,n,s=.62){const r=hn(256),o=r.getContext("2d");o.fillStyle=i,o.fillRect(0,0,256,256),Cn(o,256,256,9);const l=26,c=o.createLinearGradient(0,0,0,256);c.addColorStop(0,"rgba(0,0,0,0.055)"),c.addColorStop(l/256,"rgba(0,0,0,0)"),c.addColorStop(1-l/256,"rgba(0,0,0,0)"),c.addColorStop(1,"rgba(0,0,0,0.05)"),o.fillStyle=c,o.fillRect(0,0,256,256),o.strokeStyle=t,o.globalAlpha=.55,o.lineWidth=2,o.beginPath(),o.moveTo(3,253),o.lineTo(3,3),o.lineTo(253,3),o.stroke(),o.strokeStyle="rgba(0,0,0,0.10)",o.beginPath(),o.moveTo(253,3),o.lineTo(253,253),o.lineTo(3,253),o.stroke(),o.globalAlpha=1,o.strokeStyle=e,o.lineWidth=5,o.strokeRect(2.5,2.5,251,251),o.strokeStyle=t,o.globalAlpha=.4,o.lineWidth=2,o.strokeRect(7.5,7.5,241,241),o.globalAlpha=1,o.strokeStyle=n,o.globalAlpha=s,o.lineWidth=4;const h=16,u=(f,m)=>{o.beginPath(),o.moveTo(f-h,m),o.lineTo(f+h,m),o.moveTo(f,m-h),o.lineTo(f,m+h),o.stroke()};u(0,0),u(256,0),u(0,256),u(256,256),o.globalAlpha=1,o.globalAlpha=.08,o.fillStyle="#6d6d78";for(let f=0;f<12;f++){const m=1+Math.random()*3;o.beginPath(),o.arc(Math.random()*256,Math.random()*256,m,0,Math.PI*2),o.fill()}return o.globalAlpha=1,r}function ya(i,e,t,n,s){return dn(lg(i,e,t,n,s))}function cg(){const e=hn(256),t=e.getContext("2d"),n=t.createLinearGradient(0,0,256,256);n.addColorStop(0,"#9aa0ab"),n.addColorStop(.5,"#b7bcc6"),n.addColorStop(1,"#8d939e"),t.fillStyle=n,t.fillRect(0,0,256,256),Cn(t,256,256,16);for(let s=0;s<220;s++){t.strokeStyle=`rgba(${Math.random()<.5?"255,255,255":"70,78,90"},${.02+Math.random()*.05})`,t.lineWidth=.6+Math.random();const a=Math.random()*256;t.beginPath(),t.moveTo(0,a),t.lineTo(256,a+(Math.random()-.5)*2),t.stroke()}return t.strokeStyle="rgba(40,46,56,0.35)",t.lineWidth=2,t.strokeRect(1,1,254,254),dn(e)}function hg(){const e=hn(256),t=e.getContext("2d"),n=t.createLinearGradient(0,0,0,256);n.addColorStop(0,"#f3d995"),n.addColorStop(.32,"#e8c471"),n.addColorStop(.6,"#d9ad4f"),n.addColorStop(1,"#eccb80"),t.fillStyle=n,t.fillRect(0,0,256,256),Cn(t,256,256,10);for(let s=0;s<22;s++)t.fillStyle=`rgba(255,255,255,${.02+Math.random()*.05})`,t.fillRect(0,Math.random()*256,256,1+Math.random()*3);return t.globalAlpha=.22,t.fillStyle="#fff6d8",t.beginPath(),t.ellipse(256*.3,256*.18,256*.32,256*.06,-.35,0,Math.PI*2),t.fill(),t.globalAlpha=1,dn(e)}function dg(){const e=hn(256),t=e.getContext("2d");t.fillStyle="#ffc21a",t.fillRect(0,0,256,256),t.save(),t.translate(256/2,256/2),t.rotate(-Math.PI/4),t.fillStyle="#23262d";for(let n=-256;n<256;n+=64)t.fillRect(n,-256,32,256*2);return t.restore(),t.strokeStyle="rgba(20,22,28,0.55)",t.lineWidth=8,t.strokeRect(0,0,256,256),Cn(t,256,256,12),dn(e)}function ug(){const e=hn(128),t=e.getContext("2d"),n=t.createLinearGradient(0,0,0,128);return n.addColorStop(0,"#ffd257"),n.addColorStop(.48,"#ffc21a"),n.addColorStop(1,"#e6a300"),t.fillStyle=n,t.fillRect(0,0,128,128),Cn(t,128,128,8),dn(e)}function fg(){const e=hn(256),t=e.getContext("2d");t.fillStyle="#d9463a",t.fillRect(0,0,256,256),Cn(t,256,256,12),t.strokeStyle="rgba(90,18,14,0.4)",t.lineWidth=4,t.strokeRect(2,2,252,252),t.fillStyle="rgba(255,255,255,0.10)";for(let n=0;n<6;n++)t.fillRect(0,n*44,256,4);return dn(e)}function pg(){const e=hn(256),t=e.getContext("2d");return t.fillStyle="#b6b7c0",t.fillRect(0,0,256,256),Cn(t,256,256,10),t.fillStyle="rgba(90,92,104,0.28)",t.fillRect(0,256*.42,256,256*.16),t.fillStyle="rgba(255,255,255,0.4)",t.fillRect(0,256*.4,256,2),t.strokeStyle="rgba(70,72,84,0.3)",t.lineWidth=2,t.strokeRect(1,1,254,254),dn(e)}function mg(){const e=hn(256),t=e.getContext("2d");t.fillStyle="#d8d8de",t.fillRect(0,0,256,256),Cn(t,256,256,22);for(let n=0;n<60;n++)t.fillStyle=`rgba(80,82,92,${Math.random()*.05})`,t.beginPath(),t.arc(Math.random()*256,Math.random()*256,2+Math.random()*12,0,Math.PI*2),t.fill();return dn(e)}function gg(){const e=hn(256),t=e.getContext("2d");return t.fillStyle="rgba(200,232,255,0.55)",t.fillRect(0,0,256,256),t.globalAlpha=.5,t.fillStyle="#ffffff",t.beginPath(),t.moveTo(0,256*.72),t.lineTo(256*.55,0),t.lineTo(256*.78,0),t.lineTo(0,256*.95),t.closePath(),t.fill(),t.globalAlpha=1,t.strokeStyle="rgba(120,170,210,0.7)",t.lineWidth=4,t.strokeRect(2,2,252,252),dn(e)}function vg(){const e=hn(256),t=e.getContext("2d"),n=t.createLinearGradient(0,0,256,256);return n.addColorStop(0,"#454b57"),n.addColorStop(.5,"#5b6270"),n.addColorStop(1,"#3b404a"),t.fillStyle=n,t.fillRect(0,0,256,256),Cn(t,256,256,14),t.strokeStyle="rgba(20,24,30,0.6)",t.lineWidth=3,t.strokeRect(1.5,1.5,253,253),dn(e)}function _g(){const e=hn(256),t=e.getContext("2d");t.fillStyle="#b98a55",t.fillRect(0,0,256,256),Cn(t,256,256,18);for(let n=0;n<34;n++){t.strokeStyle=`rgba(96,60,30,${.05+Math.random()*.12})`,t.lineWidth=1+Math.random()*2;const s=Math.random()*256;t.beginPath();for(let a=0;a<=256;a+=8)t.lineTo(a,s+Math.sin(a/256*Math.PI*2+n)*4);t.stroke()}return dn(e)}function xg(){const e=hn(512),t=e.getContext("2d");t.clearRect(0,0,512,512);const n=(r,o,l,c)=>{const h=t.createRadialGradient(r,o,0,r,o,l);h.addColorStop(0,`rgba(255,255,255,${c})`),h.addColorStop(.55,`rgba(252,253,255,${c*.86})`),h.addColorStop(.82,`rgba(238,244,252,${c*.4})`),h.addColorStop(1,"rgba(228,238,250,0)"),t.fillStyle=h,t.beginPath(),t.arc(r,o,l,0,Math.PI*2),t.fill()};n(512*.5,512*.56,512*.3,.95),n(512*.31,512*.6,512*.22,.9),n(512*.7,512*.6,512*.21,.9),n(512*.43,512*.4,512*.2,.95),n(512*.6,512*.42,512*.17,.92),n(512*.24,512*.46,512*.14,.8),n(512*.79,512*.47,512*.13,.8),n(512*.5,512*.33,512*.14,.9),n(512*.36,512*.29,512*.1,.85),t.globalCompositeOperation="source-atop";const s=t.createLinearGradient(0,512*.5,0,512*.86);s.addColorStop(0,"rgba(255,255,255,0)"),s.addColorStop(1,"rgba(150,176,206,0.42)"),t.fillStyle=s,t.fillRect(0,512*.32,512,512*.62),t.globalCompositeOperation="source-over";const a=dn(e,!1);return a.wrapS=On,a.wrapT=On,a}function Rh(i){const e=dc.get(i);if(e)return e;let t;switch(i){case"tile":t=ya("#e9e9ee","#b0b1bd","#ffffff","#a4a5b2");break;case"tileDark":t=ya("#b3b4be","#8f909c","#e2e2e8","#7e8090",.6);break;case"trim":t=pg();break;case"metal":t=cg();break;case"glass":t=gg();break;case"gold":case"goldmetal":t=hg();break;case"accent":t=ug();break;case"pad":t=dg();break;case"red":t=fg();break;case"concrete":t=mg();break;case"darkmetal":t=vg();break;case"wood":t=_g();break;case"cloud":t=xg();break;case"sky":t=ya("#9ed0f2","#8ec2e8","#cfeaff","#7fb6e0");break;default:t=ya("#e9e9ee","#b0b1bd","#ffffff","#a4a5b2")}return dc.set(i,t),t}function Mg(i,e={}){const t=Rh(i),n=new dt({map:t,color:16777215,roughness:e.roughness??.82,metalness:e.metalness??.03,transparent:e.transparent??!1,opacity:e.transparent?.4:1,side:Vn});return i==="gold"&&(n.metalness=.72,n.roughness=.3),i==="glass"&&(n.transparent=!0,n.opacity=.38,n.roughness=.06,n.metalness=.05,n.depthWrite=!1),i==="pad"&&(n.emissive=new Ne(16757760),n.emissiveIntensity=.18),i==="accent"&&(n.emissive=new Ne(16755456),n.emissiveIntensity=.12),i==="red"&&(n.emissive=new Ne(9051414),n.emissiveIntensity=.14),n}function yg(){return new Tn({side:Vt,depthWrite:!1,fog:!1,toneMapped:!1,uniforms:{zenith:{value:new Ne("#4c8fd4")},mid:{value:new Ne("#84bfeb")},horizon:{value:new Ne("#e9f4fc")},sunDir:{value:new w(.52,.68,.32).normalize()}},vertexShader:`
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform vec3 zenith;
      uniform vec3 mid;
      uniform vec3 horizon;
      uniform vec3 sunDir;
      varying vec3 vDir;
      void main() {
        float h = clamp(vDir.y, -1.0, 1.0);
        vec3 col = mix(horizon, mid, smoothstep(-0.02, 0.28, h));
        col = mix(col, zenith, smoothstep(0.18, 0.95, h));
        float sun = pow(max(dot(normalize(vDir), normalize(sunDir)), 0.0), 320.0);
        float glow = pow(max(dot(normalize(vDir), normalize(sunDir)), 0.0), 18.0);
        col += vec3(1.0, 0.95, 0.85) * sun * 0.55;
        col += vec3(1.0, 0.94, 0.82) * glow * 0.055;
        gl_FragColor = vec4(col, 1.0);
      }
    `})}const uc=1.6,fc=new Map;function Sg(i){const e=fc.get(i);if(e)return e;const t=Mg(i);return fc.set(i,t),t}function bg(i,e){const t=i.attributes.uv,n=[[e[2],e[1]],[e[2],e[1]],[e[0],e[2]],[e[0],e[2]],[e[0],e[1]],[e[0],e[1]]];let s=0;for(const[a,r]of n)for(let o=0;o<4;o++)t.setXY(s,t.getX(s)*(a/uc),t.getY(s)*(r/uc)),s++;t.needsUpdate=!0}function ze(i,e){i.boxes.push(e),e.collide!==!1&&i.solids.push(e);const t=new Rn(e.size[0],e.size[1],e.size[2]);bg(t,e.size);const n=new xt(t,Sg(e.mat??"tile"));return n.position.set(e.pos[0],e.pos[1],e.pos[2]),e.rot&&n.rotation.set(e.rot[0],e.rot[1],e.rot[2]),n.castShadow=e.collide!==!1,n.receiveShadow=!0,n.matrixAutoUpdate=!1,n.updateMatrix(),i.scene.add(n),e}function pi(i,e,t,n,s,a,r,o="tile"){return ze(i,{pos:[e,a-r/2,t],size:[n,r,s],mat:o})}function Yi(i,e,t,n,s,a,r,o=0,l=.4,c="tile",h="neg"){const u=Math.atan2(r,a),f=Math.hypot(a,r),m=Math.cos(u),g=Math.sin(u);if(e==="z"){const S=h==="neg"?1:-1,E=o+r/2-l/2*m,_=n-S*(l/2)*g;return ze(i,{pos:[t,E,_],size:[s,l,f],rot:[h==="neg"?u:-u,0,0],mat:c})}const v=h==="neg"?1:-1,p=o+r/2-l/2*m,d=t-v*(l/2)*g;return ze(i,{pos:[d,p,n],size:[f,l,s],rot:[0,0,h==="neg"?-u:u],mat:c})}function Eg(i){const e=new xt(new ls(600,32,20),yg());e.frustumCulled=!1,i.add(e);const t=Rh("cloud"),n=new wn({map:t,transparent:!0,depthWrite:!1,fog:!1,toneMapped:!1,opacity:.96}),s=[[-150,92,210,320,170],[190,78,160,280,150],[240,110,-120,300,160],[-200,84,-170,260,140],[10,150,330,420,200],[-90,130,-330,300,160],[330,125,40,240,130],[-330,118,40,250,140]];for(const[r,o,l,c,h]of s){const u=new xt(new ai(c,h),n);u.position.set(r,o,l),u.lookAt(0,o*.18,0),u.renderOrder=-1,i.add(u)}const a=n.clone();a.opacity=.5;for(let r=0;r<5;r++){const o=new xt(new ai(220,110),a),l=r/5*Math.PI*2+.6;o.position.set(Math.cos(l)*380,200+r*12,Math.sin(l)*380),o.lookAt(0,60,0),o.renderOrder=-2,i.add(o)}}function wg(i){const e=new ng(12574975,15263982,1.05);e.position.set(0,40,0),i.add(e);const t=new cc(16773853,2);t.position.set(38,62,26),t.target.position.set(0,0,0),t.castShadow=!0,t.shadow.mapSize.set(2048,2048),t.shadow.camera.near=1,t.shadow.camera.far=180,t.shadow.camera.left=-48,t.shadow.camera.right=48,t.shadow.camera.top=48,t.shadow.camera.bottom=-48,t.shadow.bias=-8e-4,t.shadow.normalBias=.035,t.shadow.radius=2.2,i.add(t),i.add(t.target);const n=new cc(14281983,.55);n.position.set(-30,24,-34),i.add(n),i.fog=new Oo(14150906,160,620)}function Tg(i){const e={scene:i,boxes:[],dummySpots:[],botSpawns:[],solids:[]};wg(i),Eg(i);const t=32,n=11;pi(e,0,0,64,64,0,1),ze(e,{pos:[0,n/2,-t-.5],size:[66,n,1],mat:"tile"}),ze(e,{pos:[0,n/2,t+.5],size:[66,n,1],mat:"tile"}),ze(e,{pos:[-t-.5,n/2,0],size:[1,n,66],mat:"tile"}),ze(e,{pos:[t+.5,n/2,0],size:[1,n,66],mat:"tile"});for(const[r,o,l,c,h,u]of[[0,4.2,-t+.02,64,.18,.06],[0,4.2,t-.02,64,.18,.06],[-t+.02,4.2,0,.06,.18,64],[t-.02,4.2,0,.06,.18,64]])ze(e,{pos:[r,o,l],size:[c,h,u],mat:"trim",collide:!1});pi(e,0,0,12,12,2,.9,"tile"),ze(e,{pos:[0,.55,0],size:[10,1.1,10],mat:"tileDark"}),Yi(e,"z",0,9.7,6.4,7,2,0,.4,"tile","neg"),Yi(e,"z",0,-9.7,6.4,7,2,0,.4,"tile","pos"),ze(e,{pos:[0,2.03,5.9],size:[11.4,.06,.16],mat:"accent",collide:!1}),ze(e,{pos:[0,2.03,-5.9],size:[11.4,.06,.16],mat:"accent",collide:!1}),ze(e,{pos:[-3.4,2.75,0],size:[1.6,1.5,4.2],mat:"tileDark"}),ze(e,{pos:[3.4,2.6,1.2],size:[1.6,1.2,2.4],mat:"tileDark"}),ze(e,{pos:[0,2.55,-3.6],size:[4.2,1.1,1.4],mat:"tileDark"}),Yi(e,"z",23,11.2,7,6.4,2.4,0,.4),pi(e,23,7.4,7,2.4,2.4,2.4),Yi(e,"z",23,3.8,7,6.4,2.4,2.4,.4),pi(e,23,0,7,2.2,4.8,4.8),Yi(e,"z",23,-3.9,7,6.4,2.4,4.8,.4),pi(e,23,-7.5,7,2.4,7.2,7.2),pi(e,23,-15,6,13,7.2,.5,"tileDark"),ze(e,{pos:[19.9,7.75,-15],size:[.3,1.1,13],mat:"trim"}),ze(e,{pos:[26.1,7.75,-15],size:[.3,1.1,13],mat:"trim"}),ze(e,{pos:[20.3,3.6,-20],size:[.4,7.2,.4],mat:"trim"}),ze(e,{pos:[25.7,3.6,-20],size:[.4,7.2,.4],mat:"trim"}),ze(e,{pos:[23,.06,-15],size:[6,.12,10],mat:"pad",collide:!1}),ze(e,{pos:[-24.5,.6,0],size:[.6,1.2,26],mat:"tileDark"}),ze(e,{pos:[-17.5,.6,0],size:[.6,1.2,26],mat:"tileDark"});for(let r=-3;r<=3;r++)ze(e,{pos:[-21,.03,r*3.4],size:[5.6,.04,.16],mat:r===0?"accent":"trim",collide:!1});ze(e,{pos:[-21,.03,0],size:[.12,.04,24],mat:"accent",collide:!1}),pi(e,-27,16,6,6,3.4,.5,"tileDark"),Yi(e,"x",-23.8,16,5.6,5,3.4,0,.4,"tile","neg"),ze(e,{pos:[-27,3.72,13.15],size:[6,.66,.3],mat:"trim"});const s=[[-8,13,2,2,"tileDark"],[-6.2,10.6,1.6,1.3,"tileDark"],[8,14,2.4,2.4,"tileDark"],[10.6,15.4,1.4,1,"tileDark"],[-12,-13,2,2,"tileDark"],[-9.6,-15,1.8,3.2,"tileDark"],[12,-14,2.2,1.6,"tileDark"],[6,-16,1.2,4.2,"trim"],[-15,4,1.2,5,"trim"],[15,5,1.2,5,"trim"],[16,-2,2.6,1.2,"tileDark"],[-4,18,3.4,.9,"tileDark"],[4,20,1.4,2.2,"tileDark"]];for(const[r,o,l,c,h]of s)ze(e,{pos:[r,c/2,o],size:[l,c,l],mat:h});ze(e,{pos:[-13,1.6,16],size:[6,3.2,.8],mat:"tile"}),ze(e,{pos:[-15.6,1.6,13.6],size:[.8,3.2,5.6],mat:"tile"}),ze(e,{pos:[13,1.4,8],size:[.9,2.8,8],mat:"tileDark"}),ze(e,{pos:[13,4.4,8],size:[.9,1.2,8],mat:"tileDark"}),ze(e,{pos:[13,3.1,8.9],size:[.9,1.4,2.2],mat:"tileDark"}),ze(e,{pos:[13,3.1,7.1],size:[.9,1.4,2.2],mat:"tileDark"}),ze(e,{pos:[-28,.04,28.5],size:[4,.08,4],mat:"pad",collide:!1}),ze(e,{pos:[-25.6,1,28.5],size:[.2,2,.2],mat:"accent",collide:!1});for(const[r,o,l,c]of[[-2,27.2,52,.12],[-2,29.8,52,.12]])ze(e,{pos:[r,.03,o],size:[l,.06,c],mat:"trim",collide:!1});const a=[-20,-12,-2,8,18];for(let r=0;r<a.length;r++){const o=a[r];ze(e,{pos:[o,.5,28.5],size:[2.2,1,2.2],mat:r===4?"tileDark":"tile"}),ze(e,{pos:[o,.04,28.5],size:[3,.08,3],mat:"pad",collide:!1}),ze(e,{pos:[o,1,27.3],size:[.5,.5,.08],mat:r===4?"red":"accent",collide:!1}),e.dummySpots.push([o,1,28.5])}ze(e,{pos:[22.5,2.6,28.5],size:[1,5.2,6],mat:"tileDark"});for(const[r,o,l,c]of[[0,18.1,8,.1],[0,25.9,8,.1],[-4,22,.1,7.8],[4,22,.1,7.8]])ze(e,{pos:[r,.035,o],size:[l,.07,c],mat:"accent",collide:!1});ze(e,{pos:[0,.5,26.6],size:[10,1,.6],mat:"tileDark"}),ze(e,{pos:[0,.03,25],size:[9,.06,.12],mat:"accent",collide:!1});for(const[r,o]of[[-30.5,-30.5],[30.5,-30.5],[-30.5,30.5],[30.5,30.5]])ze(e,{pos:[r,.06,o],size:[1.4,.12,1.4],mat:"red",collide:!1});return e.botSpawns.push([10,0,20],[-10,0,20],[18,0,4],[-20,0,4],[8,0,-18],[-8,0,-18]),{name:"Training Range",spawn:[0,0,22],boxes:e.boxes,dummySpots:e.dummySpots,botSpawns:e.botSpawns}}new w(0,1,0);class Ag{colliders=[];constructor(e){for(const t of e){if(t.collide===!1)continue;const n=new Ei;t.rot&&n.setFromEuler(new Dt(t.rot[0],t.rot[1],t.rot[2],"XYZ"));const s=new w(t.size[0]/2,t.size[1]/2,t.size[2]/2),a=new w(t.pos[0],t.pos[1],t.pos[2]),r=new w(1/0,1/0,1/0),o=new w(-1/0,-1/0,-1/0),l=new w;for(let c=0;c<8;c++)l.set(c&1?s.x:-s.x,c&2?s.y:-s.y,c&4?s.z:-s.z).applyQuaternion(n).add(a),r.min(l),o.max(l);this.colliders.push({center:a,half:s,quat:n,invQuat:n.clone().invert(),min:r,max:o,radius:Math.max(s.x,s.y,s.z)})}}raycast(e,t,n,s){let a=null;for(const r of this.colliders){if(!Pg(e,t,n,r.min,r.max))continue;const o=Ms.copy(e).sub(r.center).applyQuaternion(r.invQuat),l=pc.copy(t).applyQuaternion(r.invQuat);let c=0,h=n,u=-1,f=0;for(let p=0;p<3;p++){const d=p===0?o.x:p===1?o.y:o.z,S=p===0?l.x:p===1?l.y:l.z,E=p===0?r.half.x:p===1?r.half.y:r.half.z;if(Math.abs(S)<1e-9){if(d<-E||d>E){u=-1,c=1/0;break}continue}let _=(-E-d)/S,L=(E-d)/S,R=-1;if(_>L){const A=_;_=L,L=A,R=1}if(_>c&&(c=_,u=p,f=R*(S>0?1:-1),f=-Math.sign(S)),L<h&&(h=L),c>h){c=1/0;break}}if(u<0||c===1/0||c>n||a&&c>=a.dist)continue;const m=mc.set(0,0,0);u===0?m.x=f:u===1?m.y=f:m.z=f,m.applyQuaternion(r.quat).normalize();const g=new w().copy(t).multiplyScalar(c).add(e),v=s??{dist:0,point:new w,normal:new w,collider:r};v.dist=c,v.point.copy(g),v.normal.copy(m),v.collider=r,a=v}return a}overlaps(e,t,n){const s=e.y,a=s+t;for(const r of this.colliders){if(e.x+n<r.min.x||e.x-n>r.max.x||a<r.min.y||s>r.max.y||e.z+n<r.min.z||e.z-n>r.max.z)continue;const o=_c(t,n);for(let l=0;l<o;l++)if(xc(e,t,n,l,o,Ms),Cg(Ms,n,r))return!0}return!1}resolveCapsule(e,t,n,s=4){const a=new w,r=[];let o=null;const l=_c(t,n),c=e.y,h=c+t;for(let u=0;u<s;u++){let f=!1;for(const m of this.colliders)if(!(e.x+n<m.min.x||e.x-n>m.max.x||h<m.min.y||c>m.max.y||e.z+n<m.min.z||e.z-n>m.max.z))for(let g=0;g<l;g++){xc(e,t,n,g,l,Ms);const v=pc.copy(Ms).sub(m.center).applyQuaternion(m.invQuat),p=Ji(v.x,-m.half.x,m.half.x),d=Ji(v.y,-m.half.y,m.half.y),S=Ji(v.z,-m.half.z,m.half.z),E=v.x-p,_=v.y-d,L=v.z-S,R=E*E+_*_+L*L;if(R>n*n)continue;let A=0,P=0,y=0,x=0;if(R>1e-10){const D=Math.sqrt(R);A=E/D,P=_/D,y=L/D,x=n-D}else{const D=m.half.x-Math.abs(v.x),V=m.half.y-Math.abs(v.y),X=m.half.z-Math.abs(v.z);D<V&&D<X?(A=v.x>=0?1:-1,x=D+n):V<X?(P=v.y>=0?1:-1,x=V+n):(y=v.z>=0?1:-1,x=X+n)}const C=mc.set(A,P,y).applyQuaternion(m.quat).multiplyScalar(x);e.add(C),a.add(C);const k=Ch.copy(C).normalize();k.lengthSq()>.5&&(r.push(k.clone()),(!o||k.y>o.y)&&(o=k.clone())),f=!0}if(!f)break}return{push:a,normals:r,strongest:o}}groundHit(e,t,n){return gc.set(e.x,e.y+.08,e.z),vc.set(0,-1,0),this.raycast(gc,vc,n+.08,Rg)}}const Ms=new w,pc=new w,mc=new w,Ch=new w,gc=new w,vc=new w,Rg={dist:0,point:new w,normal:new w,collider:null},Ji=(i,e,t)=>i<e?e:i>t?t:i;function _c(i,e){const t=Math.max(.001,i-e*2);return Math.max(2,Math.ceil(t/(e*.9))+1)}function xc(i,e,t,n,s,a){const r=i.y+t,o=i.y+e-t,l=s<=1?0:n/(s-1);return a.set(i.x,r+(o-r)*l,i.z)}function Cg(i,e,t){const n=Ch.copy(i).sub(t.center).applyQuaternion(t.invQuat),s=Ji(n.x,-t.half.x,t.half.x),a=Ji(n.y,-t.half.y,t.half.y),r=Ji(n.z,-t.half.z,t.half.z),o=n.x-s,l=n.y-a,c=n.z-r;return o*o+l*l+c*c<e*e}function Pg(i,e,t,n,s){let a=0,r=t;for(let o=0;o<3;o++){const l=o===0?i.x:o===1?i.y:i.z,c=o===0?e.x:o===1?e.y:e.z,h=o===0?n.x:o===1?n.y:n.z,u=o===0?s.x:o===1?s.y:s.z;if(Math.abs(c)<1e-9){if(l<h||l>u)return!1;continue}let f=(h-l)/c,m=(u-l)/c;if(f>m){const g=f;f=m,m=g}if(f>a&&(a=f),m<r&&(r=m),a>r)return!1}return!0}class Lg{constructor(e,t){this.world=e,this.spawn.copy(t),this.pos.copy(t),this.eyeCurrent=re.eyeStand}pos=new w;vel=new w;spawn=new w;yaw=0;pitch=0;recoilPitch=0;recoilYaw=0;onGround=!1;wasOnGround=!1;groundNormal=new w(0,1,0);sliding=!1;crouching=!1;sprinting=!1;doubleJumpUsed=!1;health=re.maxHealth;alive=!0;speed=0;stepDistance=0;jumpBuffer=0;coyote=0;slideT=0;slideDir=new w(0,0,-1);landDip=0;landDipVel=0;fallVy=0;bobPhase=0;eyeCurrent=0;lastJumpPress=0;airTime=0;slideCooldown=0;sinceJump=10;events={};get capsuleHeight(){return this.sliding?re.slideHeight:this.crouching?re.crouchHeight:re.standHeight}get eyeHeight(){return this.sliding?re.eyeSlide:this.crouching?re.eyeCrouch:re.eyeStand}eyePosition(e){let t=0,n=0;if(this.onGround&&!this.sliding){const a=this.bobPhase,r=Math.min(this.speed/re.sprintSpeed,1.2)*re.bobAmount;t=Math.abs(Math.sin(a))*r,n=Math.cos(a)*r*.6}const s=Dg.set(Math.cos(this.yaw),0,-Math.sin(this.yaw));return e.copy(this.pos).addScaledVector(s,n).add(Mc.set(0,this.eyeCurrent+t+this.landDip,0))}aimDirection(e){const t=ln(this.pitch+this.recoilPitch,-re.pitchLimit,re.pitchLimit),n=this.yaw+this.recoilYaw,s=Math.cos(t);return e.set(-Math.sin(n)*s,Math.sin(t),-Math.cos(n)*s).normalize()}applyLook(e,t,n,s,a){const r=n*s;this.yaw-=e*r;const o=t*r*(a?-1:1);this.pitch=ln(this.pitch-o,-re.pitchLimit,re.pitchLimit),this.yaw>Math.PI&&(this.yaw-=Math.PI*2),this.yaw<-Math.PI&&(this.yaw+=Math.PI*2)}addRecoil(e,t){this.recoilPitch+=e*Math.PI/180,this.recoilYaw+=(Math.random()*2-1)*t*Math.PI/180,this.recoilPitch=ln(this.recoilPitch,-.4,.9),this.recoilYaw=ln(this.recoilYaw,-.4,.4)}update(e,t,n){if(!this.alive)return;this.slideCooldown=Math.max(0,this.slideCooldown-e),this.sinceJump+=e,this.wasOnGround=this.onGround;const s=Math.sin(this.yaw),a=Math.cos(this.yaw);let r=-s*t.forward+a*t.right,o=-a*t.forward-s*t.right;const l=Math.hypot(r,o);l>1e-4&&(r/=l,o/=l);const c=l>1e-4;let h=1;t.forward<0?h=re.backwardSpeedScale:t.forward===0&&t.right!==0&&(h=re.strafeSpeedScale);const u=(t.sprint||n.autoSprint)&&!this.crouching&&!this.sliding&&t.forward>=0;this.sprinting=u&&c;const f=(this.sprinting?re.sprintSpeed:re.walkSpeed)*n.moveMult*h;if(this.speed=Math.hypot(this.vel.x,this.vel.z),t.crouchPressed&&this.onGround&&!this.sliding&&this.slideCooldown<=0&&(this.speed>=re.slideMinEntry*n.moveMult||n.easySlide&&this.speed>3?this.beginSlide():n.easySlide||(this.crouching=!0)),t.crouch&&!this.sliding&&(this.crouching=!0),!t.crouch&&this.crouching&&(this.crouching=!1),this.sliding){this.slideT-=e;const D=t.crouch||this.slideT>0;(!this.onGround||this.slideT<=0||this.speed<re.slideMinEntry*.72||!D)&&this.endSlide()}if(t.jumpPressed?(this.jumpBuffer=re.jumpBuffer,this.lastJumpPress=0):this.jumpBuffer=Math.max(0,this.jumpBuffer-e),this.coyote=this.onGround?re.coyoteTime:Math.max(0,this.coyote-e),t.jump&&this.onGround&&this.sinceJump>.16&&this.speed>re.bhopMinSpeed&&!this.sliding&&this.jumpBuffer<=0&&(this.jumpBuffer=1),this.jumpBuffer>0)if(this.sliding){this.endSlide();const D=Math.min(this.speed,re.slideJumpCap);D>.01&&(this.vel.x=this.vel.x/this.speed*D,this.vel.z=this.vel.z/this.speed*D),this.vel.y=re.jumpVelocity*1.02,this.jumpBuffer=0,this.onGround=!1,this.sinceJump=0,this.events.onJump?.()}else if(this.coyote>0){const D=this.groundNormal.y<.97?re.rampJumpBoost:0;this.vel.y=re.jumpVelocity+D,this.jumpBuffer=0,this.coyote=0,this.onGround=!1,this.sinceJump=0,this.events.onJump?.()}else n.doubleJump&&!this.doubleJumpUsed&&(this.vel.y=Math.max(this.vel.y,0)+re.doubleJumpVelocity,this.doubleJumpUsed=!0,this.jumpBuffer=0,this.events.onDoubleJump?.());if(this.onGround&&!this.sliding){const D=Math.max(this.speed,2.4)*re.groundFriction*e,V=Math.max(0,this.speed-D);if(this.speed>.001){const X=V/this.speed;this.vel.x*=X,this.vel.z*=X}this.speed=V,c&&this.accelerate(r,o,f,re.groundAccel,e)}else if(this.sliding){const D=re.slideFriction*e,V=Math.max(0,this.speed-D);if(this.speed>.001){const X=V/this.speed;this.vel.x*=X,this.vel.z*=X}if(this.speed=V,c&&this.accelerate(r,o,Math.max(this.speed,f*.7),re.groundAccel*re.slideSteer,e),this.groundNormal.y<.995){const X=this.groundNormal.x,$=this.groundNormal.z,J=Math.hypot(X,$)||1,q=-X/J,ae=-$/J,ce=re.rampSlideAccel*e*(1-this.groundNormal.y);this.vel.x+=q*ce,this.vel.z+=ae*ce,this.speed=Math.hypot(this.vel.x,this.vel.z)}}else{if(c){const V=Math.min(re.airWishCap,re.sprintSpeed*n.moveMult),X=this.vel.x*r+this.vel.z*o,$=V-X;if($>0){const J=Math.min(re.airAccel*re.airControl*e,$);this.vel.x+=r*J,this.vel.z+=o*J}}const D=1-re.airDrag*e;this.vel.x*=D,this.vel.z*=D}this.onGround?this.vel.y<0&&(this.vel.y=-2):(this.vel.y-=re.gravity*e,this.vel.y<-58&&(this.vel.y=-58),this.airTime+=e);const g=re.playerRadius,v=this.capsuleHeight,p=this.vel.y*e;if(this.pos.y+=p,p>0){const D=this.world.resolveCapsule(this.pos,v,g,2);let V=0;for(const X of D.normals)X.y<-.4&&(V+=D.push.y);V<0&&(this.vel.y=Math.min(this.vel.y,0))}const d=this.pos.x,S=this.pos.z;this.pos.x+=this.vel.x*e,this.pos.z+=this.vel.z*e,this.world.resolveCapsule(this.pos,v,g,3),this.vel.y=Math.min(this.vel.y,30);const E=this.pos.x-d,_=this.pos.z-S,L=this.vel.x*e,R=this.vel.z*e,A=Math.hypot(L,R),P=Math.hypot(E,_);if(this.onGround&&A>.001&&P<A-.0015){const D=Ig.copy(this.pos);if(D.y+=re.stepHeight,!this.world.overlaps(D,v,g)&&(D.x=d+L,D.z=S+R,!this.world.overlaps(D,v,g))){const V=this.world.groundHit(D,g,re.stepHeight+.12);V&&V.normal.y>.5&&(D.y=V.point.y+.002,this.pos.copy(D))}}const y=this.world.groundHit(this.pos,g,.34),x=y?y.normal.y>Math.cos(re.maxSlopeDeg*Math.PI/180):!1;if(y&&x&&this.vel.y<=.5){this.pos.y=y.point.y+.002,this.onGround=!0,this.groundNormal.copy(y.normal),this.vel.y<0&&(this.wasOnGround||(this.fallVy=-this.vel.y),this.vel.y=0),this.coyote=re.coyoteTime;const D=this.vel.x*y.normal.x+this.vel.z*y.normal.z;D<0&&y.normal.y<.999&&(this.vel.x-=y.normal.x*D,this.vel.z-=y.normal.z*D)}else this.onGround=!1;if(this.onGround&&!this.wasOnGround){const D=ln(this.fallVy/16,0,1);if(this.fallVy=0,this.doubleJumpUsed=!1,this.airTime=0,this.landDipVel-=1.6+D*2.6,D>.12&&this.events.onLand?.(D),this.speed>re.sprintSpeed*.95){const V=re.bhopPreserve;this.vel.x*=V,this.vel.z*=V}if(t.jump&&this.speed>re.bhopMinSpeed&&this.sinceJump>.16){const V=this.groundNormal.y<.97?re.rampJumpBoost:0;this.vel.y=re.jumpVelocity+V,this.onGround=!1,this.sinceJump=0,this.jumpBuffer=0,this.events.onJump?.()}else t.crouch&&!this.sliding&&this.slideCooldown<=0&&this.speed>re.sprintSpeed*.6&&this.beginSlide()}this.speed=Math.hypot(this.vel.x,this.vel.z),this.onGround&&(this.bobPhase+=e*re.bobFrequency*ln(this.speed/re.sprintSpeed,.35,1.6),this.stepDistance+=this.speed*e,this.stepDistance>(this.sprinting?2.1:1.55)&&(this.stepDistance=0,this.events.onFootstep?.(this.speed))),this.sliding&&(this.slideCooldown=.08);const C=this.eyeHeight;this.eyeCurrent=yi(this.eyeCurrent,C,16,e),this.landDipVel+=(-this.landDip*240-this.landDipVel*22)*e,this.landDip+=this.landDipVel*e,this.landDip=ln(this.landDip,-.16,.05);const k=9.5;this.recoilPitch=yi(this.recoilPitch,0,k,e),this.recoilYaw=yi(this.recoilYaw,0,k*.9,e),this.pos.y<-18&&this.respawn()}accelerate(e,t,n,s,a){const r=this.vel.x*e+this.vel.z*t,o=n-r;if(o<=0)return;const l=Math.min(s*a,o);this.vel.x+=e*l,this.vel.z+=t*l}beginSlide(){this.sliding=!0,this.crouching=!0,this.slideT=re.slideDuration;const e=this.speed;if(e>.01){this.slideDir.set(this.vel.x/e,0,this.vel.z/e);const t=Math.min(e*re.slideBoost,re.slideMaxSpeed);this.vel.x=this.slideDir.x*t,this.vel.z=this.slideDir.z*t}this.speed=Math.hypot(this.vel.x,this.vel.z),this.events.onSlide?.(),this.eyeCurrent=Math.min(this.eyeCurrent,re.eyeSlide+.15)}endSlide(){this.sliding&&(this.sliding=!1,this.crouching=!1,this.slideT=0,this.events.onSlideEnd?.())}takeDamage(e){this.alive&&(this.health=Math.max(0,this.health-e),this.health<=0&&(this.alive=!1))}heal(e){this.health=Math.min(re.maxHealth,this.health+e),this.health>0&&(this.alive=!0)}respawn(e){this.pos.copy(e??this.spawn),this.vel.set(0,0,0),this.health=re.maxHealth,this.alive=!0,this.onGround=!1,this.sliding=!1,this.crouching=!1,this.doubleJumpUsed=!1,this.landDip=0,this.landDipVel=0,this.eyeCurrent=re.eyeStand,this.pitch=0,this.recoilPitch=0,this.recoilYaw=0,this.fallVy=0,this.doubleJumpUsed=!1,this.sinceJump=10,this.jumpBuffer=0;const t=this.world.groundHit(this.pos,re.playerRadius,2.5);t&&(this.pos.y=t.point.y+.002,this.onGround=!0,this.coyote=re.coyoteTime)}addImpulse(e){this.vel.add(e),this.onGround=!1,this.vel.y=Math.max(this.vel.y,2.4)}setPosition(e,t,n){this.pos.set(e,t,n),this.vel.set(0,0,0)}eye(e){return e.copy(this.pos).add(Mc.set(0,this.eyeCurrent,0))}}const Dg=new w,Mc=new w,Ig=new w,z={gold:new dt({color:14264110,metalness:.52,roughness:.3,emissive:1774084,emissiveIntensity:1,flatShading:!0}),goldLight:new dt({color:15977058,metalness:.5,roughness:.22,emissive:2234116,emissiveIntensity:1,flatShading:!0}),goldDark:new dt({color:10252312,metalness:.58,roughness:.4,emissive:1182722,emissiveIntensity:1,flatShading:!0}),gunmetal:new dt({color:2829619,metalness:.6,roughness:.4,flatShading:!0}),gunmetalLight:new dt({color:4408910,metalness:.6,roughness:.45,flatShading:!0}),ceramic:new dt({color:15921386,metalness:.05,roughness:.58,flatShading:!0}),ceramicShade:new dt({color:14078922,metalness:.05,roughness:.66,flatShading:!0}),black:new dt({color:921362,metalness:.6,roughness:.62,flatShading:!0}),purple:new dt({color:7153881,metalness:.42,roughness:.34,flatShading:!0}),purpleDark:new dt({color:3477614,metalness:.5,roughness:.5,flatShading:!0}),violetGlow:new dt({color:9133302,emissive:5972406,emissiveIntensity:1.35,metalness:.25,roughness:.2,flatShading:!0}),steel:new dt({color:13225170,metalness:.98,roughness:.16,flatShading:!0}),olive:new dt({color:5004596,metalness:.32,roughness:.62,flatShading:!0}),wood:new dt({color:7031339,metalness:.15,roughness:.7,flatShading:!0}),brass:new dt({color:13214247,metalness:.95,roughness:.3,flatShading:!0}),cyan:new dt({color:2282478,emissive:947344,emissiveIntensity:1.1,metalness:.4,roughness:.3,flatShading:!0}),red:new dt({color:14753096,emissive:8917815,emissiveIntensity:1.2,metalness:.4,roughness:.35,flatShading:!0}),glass:new dt({color:10148095,emissive:3108766,emissiveIntensity:1.6,metalness:.2,roughness:.08,transparent:!0,opacity:.85}),lens:new wn({color:11068671})},yc=new Map;function cs(i,e){let t=yc.get(i);return t||(t=e(),yc.set(i,t)),t}function K(i,e,t){return cs(`b${i}_${e}_${t}`,()=>new Rn(i,e,t))}function tt(i,e,t,n=12){return cs(`c${i}_${e}_${t}_${n}`,()=>new Hs(i,e,t,n))}function An(i,e,t=4,n=8,s=Math.PI*2){return cs(`t${i}_${e}_${t}_${n}_${s.toFixed(3)}`,()=>new Vo(i,e,t,n,s))}function Na(i,e,t=4){return cs(`k${i}_${e}_${t}`,()=>new ko(i,e,t))}function qo(i,e=10,t=8){return cs(`s${i}_${e}_${t}`,()=>new ls(i,e,t))}function Ug(i){return cs(`o${i}`,()=>new Ho(i,0))}function O(i,e,t=[0,0,0],n=[0,0,0],s){const a=new xt(i,e);return a.position.set(t[0],t[1],t[2]),a.rotation.set(n[0],n[1],n[2]),a.frustumCulled=!1,a.castShadow=!1,a.receiveShadow=!1,a.matrixAutoUpdate=!0,s&&s.add(a),a}function Ut(i,e,t,n,s=.34){const a=new Ke;return a.position.set(t[0],t[1],t[2]),a.rotation.set(n[0],n[1],n[2]),O(K(.082,.088,s),z.ceramic,[0,-.04,s*.5+.045],[0,0,0],a),O(K(.086,.03,.035),z.ceramicShade,[0,-.005,.055],[0,0,0],a),O(K(.076,.085,.1),z.ceramic,[0,.01,-.02],[0,0,0],a),O(K(.03,.05,.05),z.ceramic,[e*.052,.015,-.045],[0,0,e*.3],a),i.add(a),a}function Ng(){const e=document.createElement("canvas");e.width=e.height=64;const t=e.getContext("2d"),n=t.createRadialGradient(64/2,64/2,1,64/2,64/2,64/2);n.addColorStop(0,"rgba(255,255,255,1)"),n.addColorStop(.22,"rgba(255,235,170,0.98)"),n.addColorStop(.5,"rgba(255,170,60,0.55)"),n.addColorStop(1,"rgba(255,120,20,0)"),t.fillStyle=n,t.fillRect(0,0,64,64),t.globalCompositeOperation="lighter",t.strokeStyle="rgba(255,240,190,0.9)";for(let a=0;a<4;a++){t.beginPath(),t.lineWidth=a%2===0?3:1.5;const r=a*Math.PI/2+Math.PI/4;t.moveTo(64/2-Math.cos(r)*64*.48,64/2-Math.sin(r)*64*.48),t.lineTo(64/2+Math.cos(r)*64*.48,64/2+Math.sin(r)*64*.48),t.stroke()}const s=new Bs(e);return s.colorSpace=Lt,s}let Tr=null;const Ar=new wn({color:16767370,transparent:!0,opacity:.95,blending:ei,depthWrite:!1,depthTest:!1,side:nn,toneMapped:!1}),Fg=new ai(1,1);function Ti(i,e,t=.2){Tr||(Tr=Ng()),Ar.map=Tr,Ar.needsUpdate=!0;const n=new Ke;n.position.copy(e);for(let s=0;s<2;s++){const a=O(Fg,Ar,[0,0,0],[0,0,s*Math.PI/2]);a.scale.setScalar(t),a.renderOrder=999,a.frustumCulled=!1,n.add(a)}return n.visible=!1,n.renderOrder=999,i.add(n),n}function zg(){const i=new Ke;i.name="vm-assault",O(K(.098,.115,.3),z.gold,[0,.02,-.1],[0,0,0],i),O(K(.106,.045,.26),z.goldLight,[0,.085,-.12],[0,0,0],i),O(K(.052,.022,.3),z.goldDark,[0,.108,-.13],[0,0,0],i);for(let a=0;a<5;a++)O(K(.058,.012,.016),z.goldDark,[0,.122,-.02-a*.05],[0,0,0],i);O(K(.046,.03,.032),z.goldDark,[0,.135,-.01],[0,0,0],i),O(K(.008,.017,.03),z.black,[-.012,.148,-.01],[0,0,0],i),O(K(.008,.017,.03),z.black,[.012,.148,-.01],[0,0,0],i),O(K(.09,.095,.2),z.gold,[0,.035,-.32],[0,0,0],i),O(K(.05,.06,.16),z.goldLight,[0,.075,-.3],[0,0,0],i);for(let a=0;a<3;a++)O(K(.094,.012,.018),z.goldDark,[0,0,-.27-a*.045],[0,0,0],i);O(K(.062,.068,.12),z.gold,[0,.045,-.43],[.06,0,0],i),O(tt(.019,.021,.2,12),z.goldLight,[0,.05,-.54],[Math.PI/2,0,0],i),O(tt(.03,.033,.055,12),z.gold,[0,.05,-.65],[Math.PI/2,0,0],i),O(tt(.026,.026,.012,12),z.black,[0,.05,-.678],[Math.PI/2,0,0],i);const e=O(An(.042,.011,4,8),z.goldLight,[0,.115,-.36],[0,0,0],i);e.rotation.z=Math.PI/8,O(K(.008,.058,.008),z.gold,[0,.115,-.36],[0,0,0],i),O(K(.03,.03,.02),z.goldDark,[0,.07,-.36],[0,0,0],i);const t=new Ke;t.position.set(0,-.055,-.115),O(K(.052,.12,.085),z.gold,[0,-.055,0],[0,0,0],t),O(K(.05,.1,.08),z.goldDark,[0,-.15,.022],[-.28,0,0],t),O(K(.058,.02,.095),z.goldLight,[0,-.2,.05],[-.28,0,0],t),i.add(t);const n={obj:t,base:t.position.clone()};O(K(.05,.145,.062),z.goldDark,[0,-.085,.035],[-.3,0,0],i),O(K(.054,.025,.07),z.goldLight,[0,-.155,.06],[-.3,0,0],i),O(An(.034,.006,4,10,Math.PI*1.25),z.gold,[0,-.055,-.028],[0,0,-.25],i),O(K(.009,.026,.009),z.gold,[0,-.05,-.045],[.3,0,0],i),O(K(.055,.105,.16),z.gold,[0,.002,.15],[.04,0,0],i),O(K(.06,.035,.05),z.goldLight,[0,.06,.1],[0,0,0],i),O(K(.058,.09,.035),z.goldDark,[0,-.01,.235],[0,0,0],i),O(K(.03,.03,.05),z.goldDark,[0,-.03,.1],[0,0,0],i),O(K(.012,.04,.07),z.black,[.05,.045,-.06],[0,0,0],i),O(K(.03,.014,.024),z.goldLight,[.055,.075,.01],[0,0,0],i),Ut(i,1,[.035,-.125,.06],[.55,-.12,-.08],.33),Ut(i,-1,[-.005,-.02,-.31],[.72,.22,.35],.3);const s=Ti(i,new w(0,.05,-.69),.22);return{group:i,isMelee:!1,canAds:!0,sight:new w(0,.138,-.06),muzzle:new w(0,.05,-.69),eject:new w(.055,.05,-.05),mag:n,flash:s}}function Og(){const i=new Ke;i.name="vm-sniper",O(K(.085,.1,.36),z.gunmetal,[0,.015,-.1],[0,0,0],i),O(K(.07,.03,.34),z.gunmetalLight,[0,.07,-.11],[0,0,0],i),O(tt(.019,.023,.46,12),z.gunmetal,[0,.045,-.5],[Math.PI/2,0,0],i),O(tt(.03,.03,.07,12),z.black,[0,.045,-.75],[Math.PI/2,0,0],i);for(let s=0;s<3;s++)O(K(.065,.012,.018),z.gunmetalLight,[0,.045,-.71-s*.025],[0,0,0],i);O(K(.075,.07,.26),z.gunmetalLight,[0,.02,-.35],[0,0,0],i),O(K(.082,.018,.24),z.black,[0,-.012,-.35],[0,0,0],i),O(tt(.008,.008,.22,6),z.gunmetal,[-.035,.005,-.44],[.5,0,.25],i),O(tt(.008,.008,.22,6),z.gunmetal,[.035,.005,-.44],[.5,0,-.25],i),O(K(.036,.045,.045),z.black,[0,.115,-.16],[0,0,0],i),O(K(.036,.045,.045),z.black,[0,.115,-.29],[0,0,0],i),O(tt(.048,.044,.24,14),z.gunmetal,[0,.165,-.22],[Math.PI/2,0,0],i),O(tt(.056,.05,.05,14),z.black,[0,.165,-.09],[Math.PI/2,0,0],i),O(tt(.058,.058,.02,14),z.gunmetalLight,[0,.165,-.345],[Math.PI/2,0,0],i),O(tt(.05,.05,.006,16),z.lens,[0,.165,-.352],[Math.PI/2,0,0],i),O(tt(.03,.03,.026,10),z.gunmetalLight,[0,.212,-.22],[0,0,0],i),O(tt(.03,.03,.026,10),z.gunmetalLight,[0,.118,-.22],[0,0,0],i),O(K(.02,.012,.05),z.black,[.058,.19,-.2],[0,0,.3],i),O(tt(.012,.012,.09,8),z.steel,[.06,.045,.04],[0,0,Math.PI/2],i),O(qo(.018,8,6),z.black,[.105,.045,.04],[0,0,0],i);const e=new Ke;e.position.set(0,-.05,-.12),O(K(.055,.09,.09),z.gunmetal,[0,-.03,0],[0,0,0],e),O(K(.058,.02,.095),z.black,[0,-.085,0],[0,0,0],e),i.add(e);const t={obj:e,base:e.position.clone()};O(K(.048,.13,.06),z.gunmetal,[0,-.075,.04],[-.28,0,0],i),O(An(.032,.006,4,10,Math.PI*1.2),z.gunmetal,[0,-.045,-.025],[0,0,-.2],i),O(K(.06,.12,.22),z.gunmetalLight,[0,0,.2],[.03,0,0],i),O(K(.062,.05,.09),z.black,[0,.075,.16],[0,0,0],i),O(K(.058,.12,.03),z.black,[0,-.02,.315],[0,0,0],i),O(An(.02,.005,4,8),z.gunmetal,[0,-.06,.22],[0,Math.PI/2,0],i),Ut(i,1,[.03,-.115,.07],[.6,-.1,-.08],.33),Ut(i,-1,[-.005,-.03,-.33],[.75,.2,.32],.3);const n=Ti(i,new w(0,.045,-.79),.24);return{group:i,isMelee:!1,canAds:!0,sight:new w(0,.165,-.09),muzzle:new w(0,.045,-.79),eject:new w(.058,.06,.02),mag:t,flash:n}}function kg(){const i=new Ke;i.name="vm-shotgun",O(K(.095,.105,.28),z.gunmetal,[0,.01,-.06],[0,0,0],i),O(K(.1,.03,.24),z.ceramic,[0,.075,-.08],[0,0,0],i),O(tt(.028,.03,.5,12),z.gunmetal,[0,.045,-.38],[Math.PI/2,0,0],i),O(tt(.032,.032,.035,12),z.black,[0,.045,-.625],[Math.PI/2,0,0],i),O(tt(.021,.021,.42,10),z.gunmetalLight,[0,-.005,-.36],[Math.PI/2,0,0],i),O(tt(.024,.024,.03,10),z.black,[0,-.005,-.575],[Math.PI/2,0,0],i),O(K(.085,.075,.16),z.black,[0,0,-.33],[0,0,0],i);for(let n=0;n<4;n++)O(K(.088,.008,.016),z.gunmetalLight,[0,0,-.27-n*.04],[0,0,0],i);O(qo(.009,6,5),z.brass,[0,.075,-.6],[0,0,0],i);for(let n=0;n<3;n++)O(tt(.015,.015,.055,8),z.brass,[.055,0,-.1-n*.06],[Math.PI/2,0,0],i),O(tt(.016,.016,.01,8),z.red,[.055,0,-.074-n*.06],[Math.PI/2,0,0],i);const e=new Ke;e.position.set(0,-.045,-.08),O(K(.05,.02,.08),z.steel,[0,0,0],[0,0,0],e),i.add(e),O(K(.05,.14,.065),z.wood,[0,-.075,.06],[-.3,0,0],i),O(An(.032,.007,4,10,Math.PI*1.2),z.gunmetal,[0,-.04,-.015],[0,0,-.2],i),O(K(.07,.11,.24),z.wood,[0,-.01,.22],[.08,0,0],i),O(K(.072,.04,.14),z.gunmetalLight,[0,.04,.24],[.08,0,0],i),O(K(.074,.13,.035),z.black,[0,-.035,.35],[0,0,0],i),Ut(i,1,[.035,-.12,.08],[.6,-.1,-.08],.32),Ut(i,-1,[-.01,-.025,-.34],[.7,.2,.3],.3);const t=Ti(i,new w(0,.045,-.65),.3);return{group:i,isMelee:!1,canAds:!0,sight:new w(0,.083,-.1),muzzle:new w(0,.045,-.65),eject:new w(.06,.03,-.02),flash:t}}function Bg(){const i=new Ke;i.name="vm-burst",O(K(.092,.12,.32),z.ceramic,[0,.02,-.08],[0,0,0],i),O(K(.098,.035,.26),z.cyan,[0,.075,-.1],[0,0,0],i),O(K(.05,.035,.16),z.gunmetal,[0,.12,-.06],[0,0,0],i),O(K(.018,.045,.02),z.gunmetal,[0,.1,.01],[0,0,0],i),O(K(.018,.045,.02),z.gunmetal,[0,.1,-.13],[0,0,0],i),O(K(.07,.08,.18),z.gunmetal,[0,.03,-.3],[0,0,0],i),O(tt(.017,.019,.2,10),z.gunmetalLight,[0,.04,-.48],[Math.PI/2,0,0],i),O(tt(.028,.03,.05,10),z.cyan,[0,.04,-.575],[Math.PI/2,0,0],i);for(let s=0;s<3;s++)O(K(.074,.014,.016),z.black,[0,.055,-.26-s*.035],[0,0,0],i);O(K(.03,.045,.03),z.gunmetal,[0,.105,-.22],[0,0,0],i),O(K(.006,.02,.006),z.red,[0,.125,-.22],[0,0,0],i);const e=new Ke;e.position.set(0,-.05,-.105),O(K(.058,.15,.08),z.gunmetal,[0,-.06,0],[0,0,0],e),O(K(.06,.025,.085),z.cyan,[0,-.14,0],[0,0,0],e),i.add(e);const t={obj:e,base:e.position.clone()};O(K(.05,.135,.062),z.gunmetal,[0,-.08,.05],[-.3,0,0],i),O(An(.032,.006,4,10,Math.PI*1.2),z.gunmetal,[0,-.045,-.02],[0,0,-.2],i),O(K(.055,.1,.18),z.ceramic,[0,0,.17],[.03,0,0],i),O(K(.058,.035,.05),z.cyan,[0,.055,.13],[0,0,0],i),O(K(.056,.11,.03),z.gunmetal,[0,-.01,.26],[0,0,0],i),Ut(i,1,[.035,-.125,.07],[.6,-.1,-.08],.33),Ut(i,-1,[-.005,-.02,-.3],[.75,.2,.33],.3);const n=Ti(i,new w(0,.04,-.605),.22);return{group:i,isMelee:!1,canAds:!0,sight:new w(0,.135,-.2),muzzle:new w(0,.04,-.605),eject:new w(.055,.055,0),mag:t,flash:n}}function Hg(){const i=new Ke;i.name="vm-handgun",O(K(.042,.058,.2),z.ceramic,[0,.05,-.07],[0,0,0],i),O(K(.044,.024,.19),z.gunmetal,[0,.086,-.075],[0,0,0],i),O(K(.036,.03,.17),z.gunmetalLight,[0,.033,-.075],[0,0,0],i),O(tt(.011,.011,.03,8),z.steel,[0,.05,-.175],[Math.PI/2,0,0],i),O(K(.008,.012,.008),z.black,[0,.102,-.155],[0,0,0],i),O(K(.03,.012,.01),z.black,[0,.102,.02],[0,0,0],i);for(let s=0;s<4;s++)O(K(.045,.03,.006),z.gunmetalLight,[0,.062,.01+s*.012],[0,0,0],i);O(K(.04,.135,.062),z.gunmetal,[0,-.055,.035],[-.22,0,0],i);for(let s=0;s<4;s++)O(K(.042,.008,.05),z.black,[0,-.03-s*.025,.042],[-.22,0,0],i);O(K(.044,.016,.07),z.cyan,[0,-.115,.055],[-.22,0,0],i),O(An(.026,.006,4,10,Math.PI*1.2),z.gunmetal,[0,-.01,-.02],[0,0,-.2],i);const e=new Ke;e.position.set(0,-.12,.05),O(K(.038,.02,.055),z.gunmetalLight,[0,0,0],[0,0,0],e),i.add(e);const t={obj:e,base:e.position.clone()};Ut(i,1,[.02,-.11,.055],[.55,-.08,-.08],.32),Ut(i,-1,[-.01,-.12,.02],[.7,.35,.35],.3);const n=Ti(i,new w(0,.05,-.19),.16);return{group:i,isMelee:!1,canAds:!0,sight:new w(0,.105,0),muzzle:new w(0,.05,-.19),eject:new w(.03,.07,-.02),mag:t,flash:n}}function Gg(){const i=new Ke;i.name="vm-revolver",O(K(.045,.07,.16),z.gunmetal,[0,.04,-.02],[0,0,0],i),O(K(.038,.045,.2),z.steel,[0,.055,-.2],[0,0,0],i),O(K(.024,.02,.19),z.gunmetalLight,[0,.03,-.2],[0,0,0],i),O(tt(.012,.012,.015,8),z.black,[0,.065,-.305],[Math.PI/2,0,0],i),O(K(.01,.02,.012),z.goldLight,[0,.086,-.295],[0,0,0],i),O(tt(.045,.045,.095,6),z.gunmetalLight,[0,.035,.015],[Math.PI/2,0,0],i);for(let t=0;t<6;t++){const n=t/6*Math.PI*2;O(tt(.008,.008,.012,6),z.black,[Math.cos(n)*.032,.035+Math.sin(n)*.032,.058],[Math.PI/2,0,0],i)}O(K(.022,.04,.03),z.gunmetal,[0,.085,.1],[-.5,0,0],i),O(K(.042,.14,.065),z.wood,[0,-.055,.085],[-.32,0,0],i),O(K(.046,.02,.07),z.brass,[0,-.12,.105],[-.32,0,0],i),O(An(.026,.006,4,10,Math.PI*1.15),z.gunmetal,[0,-.01,.005],[0,0,-.2],i),O(K(.008,.03,.008),z.steel,[0,-.005,.01],[.25,0,0],i),Ut(i,1,[.02,-.115,.095],[.55,-.08,-.08],.33),Ut(i,-1,[-.015,-.13,.06],[.72,.35,.35],.3);const e=Ti(i,new w(0,.065,-.31),.18);return{group:i,isMelee:!1,canAds:!0,sight:new w(0,.088,-.28),muzzle:new w(0,.065,-.31),eject:new w(.03,.07,.02),flash:e}}function Sc(){const i=new Ke;O(K(.13,.15,.36),z.ceramic,[0,-.02,.2],[.06,0,0],i),O(K(.135,.035,.05),z.ceramicShade,[0,.02,.02],[.06,0,0],i),O(K(.155,.17,.17),z.purple,[0,.03,-.06],[-.15,0,0],i),O(K(.16,.045,.15),z.purpleDark,[0,-.04,-.07],[-.15,0,0],i),O(K(.17,.03,.02),z.black,[0,.09,-.1],[-.15,0,0],i),O(K(.17,.03,.02),z.black,[0,.09,-.02],[-.15,0,0],i),O(K(.17,.03,.02),z.black,[0,.09,.06],[-.15,0,0],i),O(Ug(.035),z.violetGlow,[0,.055,-.145],[.2,0,0],i).scale.set(1,1.25,.55),O(K(.15,.06,.05),z.purpleDark,[0,.055,-.16],[-.15,0,0],i);const t=[];for(let n=0;n<3;n++){const s=O(Na(.018,.19,4),z.black,[-.05+n*.05,.13,-.18],[-.45,0,0],i);s.scale.set(1,1,.55),t.push(s),O(K(.018,.03,.03),z.purpleDark,[-.05+n*.05,.075,-.18],[0,0,0],i)}return O(Na(.014,.09,4),z.black,[.085,.09,-.06],[0,0,-.5],i),O(Na(.014,.09,4),z.black,[-.085,.09,-.06],[0,0,.5],i),{group:i,claws:t}}function Vg(){const i=new Ke;i.name="vm-fists";const e=Sc();e.group.position.set(-.19,-.055,-.02),e.group.rotation.set(.05,.34,.08),i.add(e.group);const t=Sc();return t.group.position.set(.19,-.055,-.02),t.group.rotation.set(.05,-.34,-.08),i.add(t.group),{group:i,isMelee:!0,canAds:!1,sight:new w(0,0,0),muzzle:new w(0,0,-.3),eject:new w(0,0,0),punchHands:[e.group,t.group],pose:{pos:new w(0,-.03,-.4),rot:new Dt(0,0,0,"YXZ")}}}function Wg(){const i=new Ke;i.name="vm-knife",O(K(.038,.05,.14),z.black,[0,0,0],[0,0,0],i),O(K(.045,.055,.02),z.gunmetalLight,[0,0,-.07],[0,0,0],i),O(K(.11,.016,.022),z.steel,[0,0,-.085],[0,0,0],i),O(K(.028,.008,.26),z.steel,[0,.004,-.22],[0,0,0],i),O(K(.03,.02,.2),z.ceramicShade,[0,.012,-.2],[0,0,0],i),O(Na(.014,.08,4),z.steel,[0,.004,-.38],[Math.PI/2,0,0],i);for(let e=0;e<5;e++)O(K(.006,.012,.012),z.gunmetal,[-.014,.012,-.12-e*.03],[0,0,0],i);return O(K(.042,.045,.03),z.gunmetal,[0,0,.075],[0,0,0],i),Ut(i,1,[0,-.075,.05],[.5,-.05,-.05],.33),Ut(i,-1,[-.11,-.12,-.08],[.7,.35,.4],.3),{group:i,isMelee:!0,canAds:!1,sight:new w(0,0,0),muzzle:new w(0,.004,-.4),eject:new w(0,0,0),pose:{pos:new w(.13,-.22,-.42),rot:new Dt(.1,.16,.02,"YXZ")}}}function qg(){const i=new Ke;i.name="vm-grenade";const e=new Ke;e.position.set(0,.115,-.02),O(qo(.062,12,10),z.olive,[0,0,0],[0,0,0],e),O(tt(.064,.064,.016,12),z.gunmetal,[0,.022,0],[0,0,0],e),O(tt(.064,.064,.016,12),z.gunmetal,[0,-.022,0],[0,0,0],e),O(tt(.03,.034,.03,10),z.gunmetalLight,[0,.065,0],[0,0,0],e),O(K(.018,.005,.09),z.steel,[.02,.075,-.03],[.1,0,0],e),O(An(.022,.004,4,10),z.brass,[.035,.08,.005],[Math.PI/2,0,0],e);for(let t=0;t<6;t++){const n=t/6*Math.PI*2;O(K(.012,.05,.012),z.gunmetal,[Math.cos(n)*.058,0,Math.sin(n)*.058],[0,0,0],e)}return i.add(e),Ut(i,1,[0,-.02,.02],[.35,-.05,-.05],.34),Ut(i,-1,[-.13,-.1,-.02],[.6,.4,.45],.3),{group:i,isMelee:!1,canAds:!1,sight:new w(0,0,0),muzzle:new w(0,.115,-.04),eject:new w(0,0,0),pose:{pos:new w(.16,-.24,-.42),rot:new Dt(.02,.2,.02,"YXZ")}}}function Xg(){const i=new Ke;i.name="vm-energy";const e=n=>{const s=new Ke;s.position.x=n*.075,s.scale.setScalar(.76),s.rotation.z=-n*.05,O(K(.05,.062,.24),z.purple,[0,.055,-.06],[0,0,0],s),O(K(.052,.018,.225),z.violetGlow,[0,.092,-.06],[0,0,0],s),O(K(.03,.03,.05),z.purpleDark,[0,.032,-.19],[0,0,0],s),O(tt(.014,.012,.035,8),z.cyan,[0,.06,-.205],[Math.PI/2,0,0],s),O(K(.006,.02,.2),z.cyan,[n*.027,.062,-.06],[0,0,0],s),O(K(.007,.004,.16),z.cyan,[n*.016,.103,-.08],[0,0,0],s),O(K(.012,.02,.05),z.purpleDark,[0,.115,0],[0,0,0],s),O(K(.045,.05,.014),z.purpleDark,[0,.052,.052],[0,0,0],s),O(K(.022,.012,.006),z.cyan,[0,.062,.06],[0,0,0],s),O(An(.018,.004,4,8,Math.PI*1.2),z.violetGlow,[0,.06,-.195],[Math.PI/2,0,0],s),O(K(.045,.14,.062),z.purpleDark,[0,-.06,.04],[-.22,0,0],s),O(K(.03,.055,.05),z.cyan,[0,-.045,.075],[-.22,0,0],s),O(K(.008,.014,.008),z.cyan,[0,.112,-.145],[0,0,0],s),O(K(.03,.012,.01),z.black,[0,.105,.03],[0,0,0],s),Ut(s,n,[n*.02,-.11,.06],[.55,-n*.08,-n*.08],.32),i.add(s)};e(1),e(-1);const t=Ti(i,new w(.085,.06,-.225),.15);return{group:i,isMelee:!1,canAds:!0,sight:new w(0,.108,0),muzzle:new w(.085,.06,-.225),eject:new w(.085,.07,-.02),flash:t,pose:{pos:new w(.205,-.29,-.45),rot:new Dt(.06,.17,-.02,"YXZ")}}}function Yg(i){switch(i){case"assault":return zg();case"sniper":return Og();case"shotgun":return kg();case"burst":return Bg();case"handgun":return Hg();case"revolver":return Gg();case"energy":return Xg();case"fists":return Vg();case"knife":return Wg();case"grenade":return qg()}}const bc=new w(.335,-.275,-.47),Ec=new Dt(.02,.155,-.03,"YXZ"),wc=-.4,Tc=1.2,Rr=new w(.05,-.055,.035),Cr=new Dt(-.14,.2,-.28,"YXZ");function $g(){const i=new Ke;i.name="viewmodel",i.userData.viewmodel=!0;const e=new Ba(16773853,1.35,2.4,2);e.position.set(-.55,.62,.55),i.add(e);const t=new Ba(10474751,.7,1.9,2);t.position.set(.7,.35,.2),i.add(t);const n=new Ke;n.scale.setScalar(Tc),i.add(n);const s=new Map,a=me=>{let H=s.get(me);return H||(H=Yg(me),H.group.visible=!1,s.set(me,H)),H};let r="assault",o=a("assault");n.add(o.group),o.group.visible=!0;const l=o.pose?o.pose.pos.clone():bc.clone(),c=o.pose?o.pose.rot.clone():Ec.clone(),h=new w,u=new Dt,f=new w,m=new w;let g=0,v=0,p=0,d=0,S=0,E=0,_=0,L=wc,R=1,A=0,P=0,y=0,x=0,C=0,k=0;function D(){m.copy(o.sight).multiplyScalar(Tc),m.applyEuler(c),f.set(-m.x,-m.y,L)}function V(me){if(me===r)return;const H=a(me);o.flash&&(o.flash.visible=!1),n.remove(o.group),o.group.visible=!1,o=H,n.add(o.group),o.group.visible=!0,r=me,l.copy(o.pose?o.pose.pos:bc),c.copy(o.pose?o.pose.rot:Ec),L=wc,D(),p=1,A=P=y=x=C=k=0,_=0,o.flash&&(o.flash.visible=!1)}function X(me=1){const H=Math.max(.25,me);if(P+=.85*H,x+=1.7*H,k+=(Math.random()*2-1)*2.6*H,_=.05,o.flash){o.flash.visible=!0,o.flash.rotation.z=Math.random()*Math.PI;const ne=.75+Math.random()*.55;o.flash.scale.setScalar(ne*H)}}function $(){d=1,E=1-E}function J(){S=1}function q(me){o.group.visible=!me}function ae(me){R=me}function ce(me,H){g+=me;const ne=o.isMelee,oe=o.canAds?H.ads:0,ve=(ne?H.sprint*.55:H.sprint)*(1-oe),Le=Math.abs(H.speed),Ve=Math.min(Le/8.35,1.35),ut=5.2+Math.min(Le,15)*.92;H.grounded&&Le>.4&&(v+=me*ut);const We=(H.grounded?1:.22)*Ve*(1-oe*.86)*(H.sliding?.55:1),_t=Math.sin(v)*.0125*We,F=Math.sin(v*2)*.0075*We-Math.abs(Math.sin(v))*.004*We,Nt=(1-oe*.7)*R,qe=Math.sin(g*1.15)*.0028*Nt,Xe=Math.sin(g*1.6)*.0032*Nt,Re=Math.sin(g*.85)*.006*Nt;h.copy(l).lerp(f,oe),u.copy(c),h.x+=Rr.x*ve,h.y+=Rr.y*ve,h.z+=Rr.z*ve;const Ce=-Math.max(-14,Math.min(14,H.vy))*.0038;h.y+=Math.max(-.055,Math.min(.055,Ce)),H.sliding&&(h.y-=.028,h.z+=.012);const T=H.reloading?Math.max(0,Math.min(1,H.reload)):0,M=H.reloading?Math.sin(Math.min(1,T*1.12)*Math.PI):0,B=H.reloading?Math.sin(T*Math.PI*2)*.5:0;if(h.y-=M*.075,h.z+=M*.02,o.mag){const Ae=Math.max(0,Math.min(1,(T-.22)/.42)),te=Math.sin(Ae*Math.PI);o.mag.obj.position.y=o.mag.base.y-te*.14,o.mag.obj.position.z=o.mag.base.z+te*.02,o.mag.obj.rotation.z=te*.25}if(p>0){p=Math.max(0,p-me/.22);const Ae=p*p;h.y-=Ae*.17,h.z+=Ae*.03}let Z=0,ee=0;if(d>0){d=Math.max(0,d-me/.3);const Ae=1-d,te=Math.sin(Ae*Math.PI)**.7;o.punchHands&&(E===0?ee=te:Z=te),ne||(h.z-=te*.05,u.x-=te*.06)}if(o.punchHands){const Ae=o.punchHands;Ae[0].position.z=-.02-Z*.24,Ae[0].position.x=-.19+Z*.05,Ae[0].rotation.x=.05+Z*.55,Ae[1].position.z=-.02-ee*.24,Ae[1].position.x=.19-ee*.05,Ae[1].rotation.x=.05+ee*.55}if(S>0){S=Math.max(0,S-me/.36);const Ae=1-S,te=Math.sin(Ae*Math.PI);h.z-=te*.16,h.y+=te*.06,u.x-=te*.5}const j=24;P+=(-210*A-j*P)*me,A+=P*me,x+=(-210*y-j*x)*me,y+=x*me,k+=(-210*.75*C-j*.9*k)*me,C+=k*me,A=Math.max(-.02,Math.min(.16,A)),y=Math.max(-.06,Math.min(.42,y)),C=Math.max(-.09,Math.min(.09,C)),n.position.set(h.x+_t+qe,h.y+F+Xe,h.z+A);const ye=u.x+y,he=u.y+Re*.5,ge=u.z+Re+C+B*.35+Cr.z*ve;if(n.rotation.set(ye,he,ge,"YXZ"),ve>.001&&(n.rotation.x+=Cr.x*ve,n.rotation.y+=Cr.y*ve),H.reloading&&(n.rotation.x+=Math.sin(T*Math.PI)*.22,n.rotation.z+=Math.sin(T*Math.PI*2)*.12),_>0&&(_-=me,o.flash)){const Ae=.8+Math.random()*.5;o.flash.scale.setScalar(Ae),_<=0&&(o.flash.visible=!1)}if(o.punchHands){const Ae=Math.max(Z,ee);z.violetGlow.emissiveIntensity=1.35+Ae*2.6}}function Me(me){return me.copy(o.muzzle),o.group.localToWorld(me),me}function Ie(me){return me.copy(o.eject),o.group.localToWorld(me),me}return D(),{group:i,setWeapon:V,fire:X,melee:$,throwGrenade:J,update:ce,muzzle:Me,ejection:Ie,setScope:q,setSwayScale:ae}}const jg=900,Kg=420,Zg=60,Jg=80,Qg=40,ev=36,tv=8,nv=4,Ac=new w(0,1,0),iv=new w(0,0,1);function Xa(i,e){const t=document.createElement("canvas");t.width=i,t.height=e;const n=t.getContext("2d");if(!n)throw new Error("2D canvas context unavailable");return{c:t,g:n}}function Ya(i){const e=new Bs(i);return e.colorSpace=Lt,e.minFilter=sn,e.magFilter=sn,e.needsUpdate=!0,e}function sv(i=64,e="rgba(255,255,255,1)",t="rgba(255,255,255,0)"){const{c:n,g:s}=Xa(i,i),a=s.createRadialGradient(i/2,i/2,0,i/2,i/2,i/2);return a.addColorStop(0,e),a.addColorStop(.45,e),a.addColorStop(1,t),s.fillStyle=a,s.fillRect(0,0,i,i),Ya(n)}function av(i=128){const{c:e,g:t}=Xa(i,i),n=i/2,s=i/2,a=t.createRadialGradient(n,s,0,n,s,i/2);a.addColorStop(0,"rgba(255,255,240,1)"),a.addColorStop(.18,"rgba(255,238,190,0.95)"),a.addColorStop(.5,"rgba(255,190,90,0.28)"),a.addColorStop(1,"rgba(255,150,50,0)"),t.fillStyle=a,t.fillRect(0,0,i,i),t.translate(n,s);for(let r=0;r<4;r++){t.rotate(Math.PI/2);const o=t.createLinearGradient(0,0,n,0);o.addColorStop(0,"rgba(255,245,220,0.95)"),o.addColorStop(1,"rgba(255,200,110,0)"),t.fillStyle=o,t.beginPath(),t.moveTo(0,-i*.022),t.lineTo(n*.98,0),t.lineTo(0,i*.022),t.closePath(),t.fill()}return Ya(e)}function rv(i=96){const{c:e,g:t}=Xa(i,i),n=t.createRadialGradient(i/2,i/2,0,i/2,i/2,i/2);return n.addColorStop(0,"rgba(255,255,255,0.9)"),n.addColorStop(.4,"rgba(255,255,255,0.35)"),n.addColorStop(1,"rgba(255,255,255,0)"),t.fillStyle=n,t.fillRect(0,0,i,i),Ya(e)}const ov=`
  attribute float asize;
  attribute float aalpha;
  attribute vec3 acolor;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vColor = acolor;
    vAlpha = aalpha;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp(asize * (520.0 / max(0.05, -mv.z)), 1.0, 190.0);
    gl_Position = projectionMatrix * mv;
  }
`,lv=`
  uniform float uSoft;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, uSoft, d) * vAlpha;
    if (a <= 0.003) discard;
    gl_FragColor = vec4(vColor, a);
  }
`;class Rc{constructor(e,t,n=.12,s=30){this.capacity=e,this.zOrder=s,this.positions=new Float32Array(e*3),this.colors=new Float32Array(e*3),this.sizes=new Float32Array(e),this.alphas=new Float32Array(e);const a=new Yt;this.posAttr=new Gt(this.positions,3).setUsage(Ys),this.colAttr=new Gt(this.colors,3).setUsage(Ys),this.sizeAttr=new Gt(this.sizes,1).setUsage(Ys),this.alphaAttr=new Gt(this.alphas,1).setUsage(Ys),a.setAttribute("position",this.posAttr),a.setAttribute("acolor",this.colAttr),a.setAttribute("asize",this.sizeAttr),a.setAttribute("aalpha",this.alphaAttr),a.boundingSphere=new ks(new w,1e5),this.material=new Tn({vertexShader:ov,fragmentShader:lv,uniforms:{uSoft:{value:n}},transparent:!0,depthWrite:!1,blending:t}),this.points=new tg(a,this.material),this.points.frustumCulled=!1,this.points.renderOrder=s;for(let r=0;r<e;r++)this.parts.push({live:!1,pos:new w,vel:new w,life:0,max:1,s0:.1,s1:.1,a0:1,drag:0,gravity:0,c0:new Ne(1,1,1),c1:new Ne(1,1,1)})}points;parts=[];cursor=0;liveCount=0;posAttr;colAttr;sizeAttr;alphaAttr;positions;colors;sizes;alphas;material;spawn(e){const t=this.parts[this.cursor];this.cursor=(this.cursor+1)%this.capacity,t.live||this.liveCount++,t.live=!0,t.pos.copy(e.pos),t.vel.copy(e.vel),t.life=e.life,t.max=e.life,t.s0=e.size,t.s1=e.sizeEnd??e.size,t.a0=e.alpha??1,t.drag=e.drag??1.8,t.gravity=e.gravity??12,t.c0.set(e.color),t.c1.set(e.colorEnd??e.color)}update(e){if(this.liveCount===0)return;let t=0;const n=this.positions,s=this.colors,a=this.sizes,r=this.alphas;for(let o=0;o<this.capacity;o++){const l=this.parts[o],c=o*3;if(!l.live){r[o]=0;continue}if(l.life-=e,l.life<=0){l.live=!1,r[o]=0;continue}t++;const h=Math.max(0,1-l.drag*e);l.vel.multiplyScalar(h),l.vel.y-=l.gravity*e,l.pos.addScaledVector(l.vel,e);const u=1-l.life/l.max,f=Math.min(1,u/.08),m=Math.min(1,l.life/(l.max*.42)),g=l.a0*f*m,v=l.s0+(l.s1-l.s0)*Math.sqrt(u);n[c]=l.pos.x,n[c+1]=l.pos.y,n[c+2]=l.pos.z,s[c]=l.c0.r+(l.c1.r-l.c0.r)*u,s[c+1]=l.c0.g+(l.c1.g-l.c0.g)*u,s[c+2]=l.c0.b+(l.c1.b-l.c0.b)*u,a[o]=v,r[o]=g}this.liveCount=t,this.posAttr.needsUpdate=!0,this.colAttr.needsUpdate=!0,this.sizeAttr.needsUpdate=!0,this.alphaAttr.needsUpdate=!0}dispose(){this.points.geometry.dispose(),this.material.dispose()}}const vt=new w,cv=new w,Sa=new Ei;new Ne;class hv{constructor(e){this.scene=e,this.sparks=new Rc(jg,ei,.06,32),this.smoke=new Rc(Kg,Mi,.02,31),this.starTex=av(),this.smokeTex=rv(),this.decalTex=sv(64,"rgba(255,255,255,0.95)","rgba(255,255,255,0)"),this.tracerGeo=new Hs(1,1,1,6,1,!0),this.decalGeo=new ai(1,1),this.chunkGeo=new Rn(1,1,1),this.ringGeo=new Go(.82,1,48),this.shellGeo=new ls(1,20,14),this.shellMat=new wn({color:16758628,transparent:!0,opacity:0,blending:ei,depthWrite:!1,side:nn}),this.shellMesh=new xt(this.shellGeo,this.shellMat),this.shellMesh.visible=!1,this.shellMesh.renderOrder=28,this.scene.add(this.shellMesh),this.chunkMats=[new dt({color:14240575,roughness:.75}),new dt({color:15921906,roughness:.7}),new dt({color:3028032,roughness:.8})];for(let t=0;t<Zg;t++){const n=new wn({color:16771504,transparent:!0,opacity:0,blending:ei,depthWrite:!1,side:nn}),s=new xt(this.tracerGeo,n);s.visible=!1,s.frustumCulled=!1,s.renderOrder=26,this.scene.add(s),this.tracers.push({mesh:s,mat:n,life:0,max:1,width:.02})}for(let t=0;t<Jg;t++){const n=new wn({map:this.decalTex,transparent:!0,opacity:0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),s=new xt(this.decalGeo,n);s.visible=!1,s.renderOrder=5,this.scene.add(s),this.decals.push({mesh:s,mat:n,life:0,max:12,baseOpacity:.5})}for(let t=0;t<Qg;t++){const{c:n,g:s}=Xa(256,128),a=Ya(n),r=new ka({map:a,transparent:!0,depthTest:!1,depthWrite:!1,opacity:0,sizeAttenuation:!0}),o=new yo(r);o.visible=!1,o.renderOrder=100,o.scale.set(.62,.31,1),this.scene.add(o),this.numbers.push({sprite:o,canvas:n,ctx:s,tex:a,life:0,max:.85,spread:new w})}for(let t=0;t<tv;t++){const n=new ka({map:this.starTex,transparent:!0,depthTest:!0,depthWrite:!1,blending:ei,opacity:0,rotation:Math.random()*Math.PI*2}),s=new yo(n);s.visible=!1,s.renderOrder=27,this.scene.add(s),this.flashes.push({sprite:s,mat:n,life:0,max:.05,scale:.5})}for(let t=0;t<ev;t++){const n=new xt(this.chunkGeo,this.chunkMats[t%this.chunkMats.length]);n.visible=!1,n.castShadow=!1,this.scene.add(n),this.chunks.push({mesh:n,vel:new w,spin:new w,life:0,max:1.4,size:.18})}for(let t=0;t<nv;t++){const n=new wn({color:16767392,transparent:!0,opacity:0,blending:ei,depthWrite:!1,side:nn}),s=new xt(this.ringGeo,n);s.rotation.x=-Math.PI/2,s.visible=!1,s.renderOrder=29,this.scene.add(s),this.rings.push({mesh:s,mat:n,life:0,max:.4,radius:3})}this.muzzleLight=new Ba(16767392,0,14,2),this.muzzleLight.castShadow=!1,this.scene.add(this.muzzleLight),this.boomLight=new Ba(16751172,0,42,2),this.boomLight.castShadow=!1,this.scene.add(this.boomLight)}sparks;smoke;tracers=[];decals=[];numbers=[];flashes=[];chunks=[];rings=[];muzzleLight;boomLight;tracerCursor=0;decalCursor=0;numberCursor=0;flashCursor=0;chunkCursor=0;ringCursor=0;starTex;smokeTex;decalTex;tracerGeo;decalGeo;chunkGeo;ringGeo;shellGeo;shellMat;shellMesh;shellLife=0;shellMax=.22;shellRadius=1;chunkMats;tracer(e,t,n=16771504,s=.022){vt.subVectors(t,e);const a=vt.length();if(a<.02)return;const r=this.tracers[this.tracerCursor];this.tracerCursor=(this.tracerCursor+1)%this.tracers.length,vt.multiplyScalar(1/a),r.mesh.position.copy(e).addScaledVector(vt,a*.5),Sa.setFromUnitVectors(Ac,vt),r.mesh.quaternion.copy(Sa),r.mesh.scale.set(s,a,s),r.mesh.visible=!0,r.mat.color.set(n),r.mat.opacity=.95,r.life=.055,r.max=.055,r.width=s}muzzleFlash(e,t,n){const s=this.flashes[this.flashCursor];this.flashCursor=(this.flashCursor+1)%this.flashes.length,s.sprite.position.copy(e).addScaledVector(t,.05),s.sprite.scale.setScalar(n),s.sprite.material.rotation=Math.random()*Math.PI*2,s.mat.opacity=1,s.sprite.visible=!0,s.life=.05,s.max=.05,s.scale=n,this.muzzleLight.position.copy(e),this.muzzleLight.intensity=9*Math.min(2.4,n);for(let a=0;a<3;a++)vt.set((Math.random()-.5)*.7,(Math.random()-.5)*.7,(Math.random()-.5)*.7).add(t),this.smoke.spawn({pos:e,vel:vt.clone().multiplyScalar(.7+Math.random()),life:.28+Math.random()*.2,size:.06,sizeEnd:.24,color:13158600,alpha:.22,drag:2.6,gravity:-.6})}impact(e,t,n){const s=t.lengthSq()>1e-4?t:Ac,a=n==="metal"?14:n==="glass"?12:n==="flesh"?8:7;for(let l=0;l<a;l++){vt.set(s.x+(Math.random()-.5)*1.1,s.y+(Math.random()-.5)*1.1+.25,s.z+(Math.random()-.5)*1.1).normalize();const c=2.2+Math.random()*(n==="metal"?9:5),h=n==="metal"?16765562:n==="glass"?12577279:n==="flesh"?13710636:13617600;this.sparks.spawn({pos:e,vel:vt.clone().multiplyScalar(c),life:.18+Math.random()*.35,size:.035+Math.random()*.045,sizeEnd:.004,color:h,colorEnd:n==="metal"?16738816:7829367,alpha:1,drag:2.2,gravity:14})}if(n==="world"||n==="glass")for(let l=0;l<4;l++)vt.copy(s).multiplyScalar(.6+Math.random()*.9),vt.x+=(Math.random()-.5)*.7,vt.z+=(Math.random()-.5)*.7,vt.y+=Math.random()*.5,this.smoke.spawn({pos:e,vel:vt,life:.4+Math.random()*.35,size:.12,sizeEnd:.5,color:n==="glass"?14216951:12565686,alpha:.35,drag:2.4,gravity:-.4});n==="flesh"&&this.blood(e,s);const r=this.decals[this.decalCursor];this.decalCursor=(this.decalCursor+1)%this.decals.length,r.mesh.position.copy(e).addScaledVector(s,.012),Sa.setFromUnitVectors(iv,s),r.mesh.quaternion.copy(Sa);const o=n==="flesh"?.26:.2+Math.random()*.1;r.mesh.scale.setScalar(o),r.mesh.rotateZ(Math.random()*Math.PI*2),r.mat.color.set(n==="flesh"?8000528:n==="metal"?2762272:5656649),r.baseOpacity=n==="flesh"?.55:.4,r.mat.opacity=r.baseOpacity,r.life=10+Math.random()*4,r.max=r.life,r.mesh.visible=!0}bloodEnabled=!0;numbersEnabled=!0;setBloodEnabled(e){this.bloodEnabled=e}setNumbersEnabled(e){this.numbersEnabled=e}blood(e,t){if(this.bloodEnabled)for(let n=0;n<10;n++)vt.set(t.x+(Math.random()-.5)*1.4,t.y+(Math.random()-.2)*1.4,t.z+(Math.random()-.5)*1.4).normalize(),this.smoke.spawn({pos:e,vel:vt.clone().multiplyScalar(1.6+Math.random()*3.4),life:.32+Math.random()*.3,size:.06+Math.random()*.05,sizeEnd:.14,color:10360594,colorEnd:5443596,alpha:.85,drag:2.6,gravity:9})}explosion(e,t){this.shellMesh.position.copy(e),this.shellMesh.scale.setScalar(.4),this.shellMat.opacity=.85,this.shellMesh.visible=!0,this.shellLife=.22,this.shellMax=.22,this.shellRadius=t;for(let s=0;s<80;s++){vt.set(Math.random()*2-1,Math.random()*2-1,Math.random()*2-1).normalize();const a=4+Math.random()*20;this.sparks.spawn({pos:e,vel:vt.clone().multiplyScalar(a),life:.25+Math.random()*.6,size:.05+Math.random()*.09,sizeEnd:.005,color:16765066,colorEnd:16730624,alpha:1,drag:1.1,gravity:15})}for(let s=0;s<26;s++)vt.set(Math.random()*2-1,Math.random()*1.6,Math.random()*2-1),this.smoke.spawn({pos:e,vel:vt.multiplyScalar(1.6+Math.random()*3.2),life:.7+Math.random()*.8,size:.5,sizeEnd:2.8,color:7039074,colorEnd:3815477,alpha:.4,drag:1.6,gravity:-1.2});for(let s=0;s<12;s++)this.spawnChunk(e,6+Math.random()*9,.16+Math.random()*.2);const n=this.rings[this.ringCursor];this.ringCursor=(this.ringCursor+1)%this.rings.length,n.mesh.position.set(e.x,e.y+.06,e.z),n.mesh.scale.setScalar(.6),n.mat.opacity=.85,n.mesh.visible=!0,n.life=.45,n.max=.45,n.radius=t*1.5,this.boomLight.position.copy(e),this.boomLight.intensity=90}killBurst(e){for(let t=0;t<22;t++)vt.set(Math.random()*2-1,Math.random()*1.8,Math.random()*2-1).normalize(),this.sparks.spawn({pos:e,vel:vt.clone().multiplyScalar(2+Math.random()*7),life:.4+Math.random()*.5,size:.04+Math.random()*.07,sizeEnd:.006,color:16777215,colorEnd:16738922,alpha:1,drag:1.6,gravity:12});for(let t=0;t<10;t++)vt.set(Math.random()*2-1,Math.random()*1.6,Math.random()*2-1),this.smoke.spawn({pos:e,vel:vt.multiplyScalar(2.4),life:.5+Math.random()*.4,size:.25,sizeEnd:.9,color:11540504,colorEnd:4852234,alpha:.45,drag:2,gravity:2.5});for(let t=0;t<10;t++)this.spawnChunk(e,3+Math.random()*5,.1+Math.random()*.14)}damageNumber(e,t,n){if(!this.numbersEnabled)return;const s=this.numbers[this.numberCursor];this.numberCursor=(this.numberCursor+1)%this.numbers.length;const a=String(Math.max(1,Math.round(t))),r=s.ctx;r.clearRect(0,0,s.canvas.width,s.canvas.height),r.font=`900 ${n?100:82}px "Arial Black", "Arial Bold", Arial, sans-serif`,r.textAlign="center",r.textBaseline="middle",r.lineJoin="round",r.lineWidth=16,r.strokeStyle="rgba(0,0,0,0.75)",r.strokeText(a,128,66),r.fillStyle=n?"#ffd93d":"#ffffff",r.fillText(a,128,66),s.tex.needsUpdate=!0,s.sprite.position.copy(e),s.spread.set((Math.random()-.5)*.35,Math.random()*.2,(Math.random()-.5)*.35),s.sprite.scale.set(n?.86:.62,n?.43:.31,1),s.sprite.material.opacity=1,s.sprite.visible=!0,s.life=.85,s.max=.85}spawnChunk(e,t,n){const s=this.chunks[this.chunkCursor];this.chunkCursor=(this.chunkCursor+1)%this.chunks.length,s.mesh.position.copy(e).add(cv.set((Math.random()-.5)*.4,(Math.random()-.5)*.6,(Math.random()-.5)*.4)),s.mesh.scale.setScalar(n),s.mesh.rotation.set(Math.random()*6,Math.random()*6,Math.random()*6),s.vel.set(Math.random()*2-1,Math.random()*1.4+.2,Math.random()*2-1).normalize().multiplyScalar(t),s.spin.set((Math.random()-.5)*18,(Math.random()-.5)*18,(Math.random()-.5)*18),s.mesh.visible=!0,s.life=1.2+Math.random()*.6,s.max=s.life,s.size=n}update(e,t){const n=Math.min(e,.05);this.sparks.update(n),this.smoke.update(n);for(const s of this.tracers){if(s.life<=0)continue;s.life-=n;const a=Math.max(0,s.life/s.max);s.mat.opacity=.95*a,s.mesh.scale.x=s.width*(.35+a*.9),s.mesh.scale.z=s.width*(.35+a*.9),s.life<=0&&(s.mesh.visible=!1)}for(const s of this.decals){if(s.life<=0)continue;s.life-=n;const a=Math.max(0,Math.min(1,s.life/1.2));s.mat.opacity=s.baseOpacity*a,s.life<=0&&(s.mesh.visible=!1)}for(const s of this.numbers){if(s.life<=0)continue;s.life-=n;const a=Math.max(0,s.life/s.max);s.sprite.position.y+=n*1.15,s.sprite.position.x+=n*s.spread.x,s.sprite.position.z+=n*s.spread.z;const r=s.sprite.material;r.opacity=a>.6?1:a/.6,s.life<=0&&(s.sprite.visible=!1)}for(const s of this.flashes)s.life<=0||(s.life-=n,s.mat.opacity=Math.max(0,s.life/s.max),s.sprite.visible=s.life>0);for(const s of this.chunks){if(s.life<=0)continue;s.life-=n,s.vel.y-=22*n,s.vel.multiplyScalar(1-.6*n),s.mesh.position.addScaledVector(s.vel,n),s.mesh.rotation.x+=s.spin.x*n,s.mesh.rotation.y+=s.spin.y*n,s.mesh.rotation.z+=s.spin.z*n;const a=Math.max(0,s.life/.4);s.mesh.scale.setScalar(s.size*Math.min(1,a)),s.life<=0&&(s.mesh.visible=!1)}for(const s of this.rings){if(s.life<=0)continue;s.life-=n;const a=1-s.life/s.max,r=.5+a*s.radius;s.mesh.scale.setScalar(r),s.mat.opacity=.85*(1-a)*(1-a),s.life<=0&&(s.mesh.visible=!1)}if(this.shellLife>0){this.shellLife-=n;const s=1-this.shellLife/this.shellMax;this.shellMesh.scale.setScalar(.4+s*this.shellRadius),this.shellMat.opacity=.85*(1-s)*(1-s),this.shellLife<=0&&(this.shellMesh.visible=!1)}this.muzzleLight.intensity>.02?this.muzzleLight.intensity*=Math.exp(-n*55):this.muzzleLight.intensity=0,this.boomLight.intensity>.02?this.boomLight.intensity*=Math.exp(-n*9):this.boomLight.intensity=0}dispose(){this.scene.remove(this.shellMesh,this.muzzleLight,this.boomLight),this.shellGeo.dispose(),this.shellMat.dispose(),this.sparks.dispose(),this.smoke.dispose(),this.starTex.dispose(),this.smokeTex.dispose(),this.decalTex.dispose(),this.tracerGeo.dispose(),this.decalGeo.dispose(),this.chunkGeo.dispose(),this.ringGeo.dispose(),this.chunkMats.forEach(e=>e.dispose());for(const e of this.tracers)this.scene.remove(e.mesh),e.mat.dispose();for(const e of this.decals)this.scene.remove(e.mesh),e.mat.dispose();for(const e of this.numbers)this.scene.remove(e.sprite),e.tex.dispose(),e.sprite.material.dispose();for(const e of this.flashes)this.scene.remove(e.sprite),e.mat.dispose();for(const e of this.chunks)this.scene.remove(e.mesh);for(const e of this.rings)this.scene.remove(e.mesh),e.mat.dispose()}}function dv(i){return new hv(i)}const uv=56,fv=130,pv=14;function mv(i,e=1.5,t=3.2){const n=i.sampleRate,s=Math.floor(n*e),a=i.createBuffer(2,s,n);for(let r=0;r<2;r++){const o=a.getChannelData(r);for(let l=0;l<s;l++){const c=l/s,h=Math.pow(1-c,t)*(1-.35*Math.sin(c*40+r));o[l]=(Math.random()*2-1)*h}}return a}function gv(i,e=2){const t=i.sampleRate,n=Math.floor(t*e),s=i.createBuffer(1,n,t),a=s.getChannelData(0);let r=0,o=0,l=0;for(let c=0;c<n;c++){const h=Math.random()*2-1;r=.99765*r+h*.099046,o=.963*o+h*.2965164,l=.57*l+h*1.0526913,a[c]=(r+o+l+h*.1848)*.22}return s}class vv{busRef=null;masterVol=.8;sfxVol=1;musicVol=.5;voices=0;shotTimes=[];lastFootstep=0;ambientWanted=!1;ambientNodes=null;unlock(){this.busRef||(this.busRef=this.init(),this.applyVolumes());const e=this.busRef?.ctx;e&&e.state!=="running"&&e.resume(),this.ambientWanted&&(this.ambientNodes=this.startAmbient())}init(){const e=window,t=e.AudioContext??e.webkitAudioContext;if(!t)return null;let n;try{n=new t}catch{return null}const s=n.createGain();s.gain.value=this.masterVol;const a=n.createDynamicsCompressor();a.threshold.value=-14,a.knee.value=22,a.ratio.value=7,a.attack.value=.0025,a.release.value=.16;const r=n.createGain();r.gain.value=this.sfxVol;const o=n.createGain();o.gain.value=this.musicVol;const l=n.createConvolver();l.buffer=mv(n);const c=n.createGain();return c.gain.value=.25,r.connect(a),o.connect(a),c.connect(l),l.connect(a),a.connect(s),s.connect(n.destination),{ctx:n,master:s,sfx:r,music:o,comp:a,reverb:l,reverbSend:c,noise:gv(n)}}applyVolumes(){const e=this.busRef;if(!e)return;const t=e.ctx.currentTime;e.master.gain.setTargetAtTime(this.masterVol,t,.03),e.sfx.gain.setTargetAtTime(this.sfxVol,t,.03),e.music.gain.setTargetAtTime(this.musicVol,t,.03)}setMasterVolume(e){this.masterVol=Math.min(1,Math.max(0,e)),this.applyVolumes()}setSfxVolume(e){this.sfxVol=Math.min(1,Math.max(0,e)),this.applyVolumes()}setMusicVolume(e){this.musicVol=Math.min(1,Math.max(0,e)),this.applyVolumes()}ready(){const e=this.busRef;return!e||e.ctx.state!=="running"||this.voices>=uv?null:e}countVoice(e){this.voices++,e.onended=()=>{this.voices=Math.max(0,this.voices-1)}}connectOut(e,t,n,s){let a=t;if(n&&n!==0&&typeof e.ctx.createStereoPanner=="function"){const r=e.ctx.createStereoPanner();r.pan.value=Math.max(-1,Math.min(1,n)),a.connect(r),a=r}if(a.connect(e.sfx),s>0){const r=e.ctx.createGain();r.gain.value=s,a.connect(r),r.connect(e.reverbSend)}}noiseHit(e){const t=this.ready();if(!t)return;const n=t.ctx,s=n.currentTime+(e.delay??0),a=n.createBufferSource();a.buffer=t.noise,a.loop=!0;const r=n.createBiquadFilter();r.type=e.type??"lowpass",r.frequency.setValueAtTime(Math.max(20,e.freq),s),e.freqEnd!==void 0&&r.frequency.exponentialRampToValueAtTime(Math.max(20,e.freqEnd),s+e.dur),r.Q.value=e.q??.8;const o=n.createGain(),l=Math.max(4e-4,e.gain),c=e.attack??.002;o.gain.setValueAtTime(1e-4,s),o.gain.exponentialRampToValueAtTime(l,s+c),o.gain.exponentialRampToValueAtTime(1e-4,s+e.dur),a.connect(r),r.connect(o),this.connectOut(t,o,e.pan,e.reverb??.14),a.start(s,Math.random()*Math.max(.01,t.noise.duration-e.dur-.1),e.dur+.05),a.stop(s+e.dur+.06),this.countVoice(a)}toneHit(e){const t=this.ready();if(!t)return;const n=t.ctx,s=n.currentTime+(e.delay??0),a=n.createOscillator();a.type=e.type??"sine",a.frequency.setValueAtTime(Math.max(20,e.freq),s),e.freqEnd!==void 0&&a.frequency.exponentialRampToValueAtTime(Math.max(20,e.freqEnd),s+e.dur);const r=n.createGain(),o=Math.max(4e-4,e.gain),l=e.attack??.003;r.gain.setValueAtTime(1e-4,s),r.gain.exponentialRampToValueAtTime(o,s+l),r.gain.exponentialRampToValueAtTime(1e-4,s+e.dur),a.connect(r),this.connectOut(t,r,e.pan,e.reverb??.1),a.start(s),a.stop(s+e.dur+.02),this.countVoice(a)}click(e,t,n,s=0){this.noiseHit({freq:e,type:"bandpass",q:2.2,dur:t,gain:n,delay:s,attack:.001}),this.toneHit({freq:e*1.6,dur:t*1.4,gain:n*.35,type:"triangle",delay:s})}shot(e){if(!this.ready())return;const n=performance.now();if(this.shotTimes=this.shotTimes.filter(s=>n-s<fv),!(this.shotTimes.length>=pv))switch(this.shotTimes.push(n),e){case"assault":this.noiseHit({freq:2600,freqEnd:700,type:"bandpass",q:.7,dur:.11,gain:.5,reverb:.2}),this.noiseHit({freq:5200,freqEnd:1800,type:"highpass",dur:.03,gain:.16,reverb:.05}),this.toneHit({freq:128,freqEnd:48,dur:.14,gain:.62,reverb:.16}),this.click(3400,.018,.12);break;case"burst":this.noiseHit({freq:3200,freqEnd:1100,type:"bandpass",q:.9,dur:.085,gain:.44,reverb:.16}),this.toneHit({freq:180,freqEnd:70,dur:.1,gain:.45,reverb:.12}),this.click(4200,.014,.1);break;case"handgun":this.noiseHit({freq:3400,freqEnd:1200,type:"bandpass",q:.8,dur:.07,gain:.4,reverb:.12}),this.toneHit({freq:210,freqEnd:90,dur:.08,gain:.4,reverb:.1}),this.click(4600,.012,.08);break;case"energy":this.toneHit({freq:1600,freqEnd:420,dur:.08,gain:.22,type:"square",reverb:.2}),this.noiseHit({freq:4200,freqEnd:1800,type:"bandpass",q:1.2,dur:.05,gain:.28,reverb:.1}),this.toneHit({freq:280,freqEnd:120,dur:.06,gain:.2,reverb:.1});break;case"revolver":this.noiseHit({freq:2200,freqEnd:600,type:"bandpass",q:.6,dur:.16,gain:.6,reverb:.3}),this.toneHit({freq:150,freqEnd:52,dur:.24,gain:.62,reverb:.26}),this.toneHit({freq:1380,freqEnd:900,dur:.18,gain:.05,type:"triangle",reverb:.3});break;case"shotgun":this.noiseHit({freq:1400,freqEnd:180,type:"lowpass",q:1.1,dur:.3,gain:.72,reverb:.35}),this.noiseHit({freq:4200,freqEnd:900,type:"bandpass",dur:.12,gain:.28,reverb:.2}),this.toneHit({freq:84,freqEnd:32,dur:.34,gain:.68,reverb:.3});break;case"sniper":this.noiseHit({freq:6e3,freqEnd:900,type:"bandpass",q:.5,dur:.09,gain:.8,reverb:.4}),this.noiseHit({freq:1200,freqEnd:260,type:"lowpass",dur:.7,gain:.32,reverb:.55}),this.toneHit({freq:95,freqEnd:30,dur:.55,gain:.75,reverb:.45}),this.click(5200,.02,.16);break;case"fists":case"knife":this.meleeSwing();break;case"grenade":this.noiseHit({freq:900,freqEnd:2400,type:"bandpass",q:.6,dur:.22,gain:.2,attack:.03,reverb:.1});break;default:this.noiseHit({freq:2400,freqEnd:800,dur:.08,gain:.4}),this.toneHit({freq:150,freqEnd:60,dur:.1,gain:.4})}}dryFire(){this.click(2600,.03,.16),this.toneHit({freq:320,freqEnd:180,dur:.05,gain:.08,type:"square",reverb:.05})}reload(e){const t=e==="shotgun"||e==="sniper"||e==="revolver",n=t?1.3:.9;this.click(1800,.03,.13,.02),this.noiseHit({freq:900,freqEnd:500,type:"bandpass",dur:.12,gain:.12,delay:.06,reverb:.08}),this.click(2600,.025,.11,n*.44),this.noiseHit({freq:1400,freqEnd:700,type:"bandpass",dur:.16,gain:.1,delay:n*.5,reverb:.1}),t&&this.click(1200,.04,.12,n*.72)}reloadDone(e){const t=e==="shotgun"||e==="sniper"||e==="revolver";this.click(t?2200:3200,.028,.18),this.click(t?1500:2400,.02,.12,.07),this.toneHit({freq:t?220:320,freqEnd:120,dur:.06,gain:.08,type:"triangle"})}equip(e){const t=e!=="fists";this.noiseHit({freq:1200,freqEnd:500,type:"bandpass",dur:.09,gain:.1,reverb:.06}),t&&this.click(2200,.02,.1)}hitmarker(e){const t=e?2350:1680;this.toneHit({freq:t,freqEnd:t*.86,dur:.05,gain:e?.22:.16,type:"triangle",reverb:.04}),this.noiseHit({freq:e?5200:4200,type:"bandpass",q:3,dur:.02,gain:.1})}hitmarkerKill(){this.toneHit({freq:950,dur:.09,gain:.2,type:"triangle",reverb:.2}),this.toneHit({freq:1420,dur:.14,gain:.18,type:"triangle",delay:.075,reverb:.25}),this.noiseHit({freq:6e3,type:"highpass",dur:.05,gain:.08,delay:.075})}footstep(e){const t=this.ready();if(!t)return;const n=t.ctx.currentTime;if(n-this.lastFootstep<.19)return;this.lastFootstep=n;const s=Math.max(0,Math.min(1.6,e/8.5));s<.15||(this.noiseHit({freq:1100+Math.random()*500,freqEnd:380,type:"lowpass",q:.9,dur:.055,gain:.035+s*.055,pan:(Math.random()-.5)*.5,reverb:.05}),this.toneHit({freq:110,freqEnd:70,dur:.05,gain:.02+s*.03}))}jump(){this.noiseHit({freq:700,freqEnd:2e3,type:"bandpass",q:.7,dur:.16,gain:.1,attack:.02,reverb:.05})}doubleJump(){this.noiseHit({freq:1200,freqEnd:3200,type:"bandpass",q:.8,dur:.2,gain:.14,attack:.02,reverb:.12}),this.toneHit({freq:520,freqEnd:900,dur:.12,gain:.06,type:"sine"})}land(e){const t=Math.max(0,Math.min(1,e));this.noiseHit({freq:700,freqEnd:180,type:"lowpass",dur:.11,gain:.08+t*.22,reverb:.08}),this.toneHit({freq:105,freqEnd:48,dur:.14,gain:.1+t*.35})}slide(){this.noiseHit({freq:1e3,freqEnd:320,type:"bandpass",q:.75,dur:.42,gain:.15,attack:.012,reverb:.08}),this.noiseHit({freq:260,type:"lowpass",dur:.36,gain:.07,attack:.02})}whizz(){this.noiseHit({freq:4200,freqEnd:900,type:"bandpass",q:4,dur:.13,gain:.13,attack:.01,pan:(Math.random()-.5)*1.4,reverb:.06})}explosion(){this.noiseHit({freq:900,freqEnd:90,type:"lowpass",q:.9,dur:.85,gain:.85,reverb:.5}),this.toneHit({freq:68,freqEnd:24,dur:.8,gain:.9,reverb:.4}),this.noiseHit({freq:3200,freqEnd:500,type:"bandpass",dur:.25,gain:.2,delay:.02,reverb:.3});for(let e=0;e<4;e++)this.click(1400+Math.random()*1800,.03,.07,.15+Math.random()*.45)}meleeSwing(){this.noiseHit({freq:1400,freqEnd:380,type:"bandpass",q:1.2,dur:.18,gain:.18,attack:.02,reverb:.05})}meleeHit(e){this.toneHit({freq:150,freqEnd:58,dur:.16,gain:e?.5:.36,reverb:.08}),this.noiseHit({freq:1800,freqEnd:500,type:"lowpass",dur:.1,gain:e?.32:.22,reverb:.06}),e&&this.click(3200,.03,.16)}scope(e){this.click(e?2800:2e3,.025,.08),this.toneHit({freq:e?640:420,freqEnd:e?880:300,dur:.06,gain:.04,type:"sine"})}grenadeBounce(){this.toneHit({freq:720,freqEnd:480,dur:.09,gain:.08,type:"triangle",reverb:.2}),this.noiseHit({freq:2400,type:"bandpass",dur:.03,gain:.06})}uiClick(){this.toneHit({freq:1250,freqEnd:900,dur:.035,gain:.07,type:"triangle"}),this.noiseHit({freq:5200,type:"highpass",dur:.012,gain:.03})}uiHover(){this.toneHit({freq:760,freqEnd:820,dur:.025,gain:.025,type:"sine"})}countdownTick(){this.toneHit({freq:880,dur:.11,gain:.1,type:"triangle",reverb:.15}),this.toneHit({freq:1760,dur:.06,gain:.03,type:"sine"})}damageTaken(){this.toneHit({freq:120,freqEnd:52,dur:.22,gain:.35,reverb:.1}),this.noiseHit({freq:900,freqEnd:200,type:"lowpass",dur:.16,gain:.18}),this.toneHit({freq:60,dur:.16,gain:.18,delay:.16,type:"sine"})}respawn(){this.toneHit({freq:420,freqEnd:620,dur:.28,gain:.09,type:"sine",reverb:.3}),this.toneHit({freq:630,freqEnd:940,dur:.32,gain:.06,type:"sine",delay:.06,reverb:.35}),this.noiseHit({freq:600,freqEnd:2600,type:"bandpass",dur:.35,gain:.05,attack:.1,reverb:.3})}ambient(e){if(this.ambientWanted=e,e){!this.ambientNodes&&this.busRef&&this.busRef.ctx.state==="running"&&(this.ambientNodes=this.startAmbient());return}const t=this.ambientNodes;if(this.ambientNodes=null,!t)return;const n=t.gain.context.currentTime;t.gain.gain.cancelScheduledValues(n),t.gain.gain.setTargetAtTime(1e-4,n,.25);try{t.src.stop(n+1.2)}catch{}}startAmbient(){const e=this.busRef;if(!e||e.ctx.state!=="running")return null;const t=e.ctx,n=t.createBufferSource();n.buffer=e.noise,n.loop=!0;const s=t.createBiquadFilter();s.type="lowpass",s.frequency.value=380,s.Q.value=.35;const a=t.createGain();a.gain.value=1e-4,a.gain.setTargetAtTime(.032,t.currentTime,.8),n.connect(s),s.connect(a),a.connect(e.sfx),n.start();const r=t.createOscillator();r.type="sine",r.frequency.value=.06;const o=t.createGain();return o.gain.value=140,r.connect(o),o.connect(s.frequency),r.start(),{src:n,gain:a,filter:s}}}function _v(){return new vv}const Cc=.3,Pc=1.4,ba=1.57,xv=.21,Mv=1.74,Lc=.34,Dc=26.5,ys=1.1,Ic=2.5,yv=4,Ea=["Slidez","BhopGod","NadeJump","FistsOnly","WallGlide","QuickScope","CrouchSpam"],Uc=[{torso:15790580,limb:15790580,leg:2764345,head:16053752,accent:16762941,eye:1579810},{torso:2759494,limb:1774121,leg:1183004,head:7027414,accent:10181887,eye:16051455},{torso:2363412,limb:1706766,leg:1115913,head:12593963,accent:16729413,eye:16771818},{torso:993836,limb:794658,leg:529943,head:2079428,accent:6746357,eye:401442}];function Sv(i,e){const t=document.createElement("canvas");t.width=t.height=i;const n=t.getContext("2d");n&&e(n,i);const s=new Bs(t);return s.colorSpace=Lt,s.anisotropy=4,s}function bo(i,e,t,n,s,a){const r=Math.min(a,n/2,s/2);i.beginPath(),i.moveTo(e+r,t),i.lineTo(e+n-r,t),i.quadraticCurveTo(e+n,t,e+n,t+r),i.lineTo(e+n,t+s-r),i.quadraticCurveTo(e+n,t+s,e+n-r,t+s),i.lineTo(e+r,t+s),i.quadraticCurveTo(e,t+s,e,t+s-r),i.lineTo(e,t+r),i.quadraticCurveTo(e,t,e+r,t),i.closePath()}const As=i=>`#${i.toString(16).padStart(6,"0")}`;function bv(i){return Sv(128,e=>{e.fillStyle=As(i.head),e.fillRect(0,0,128,128);const t=e.createLinearGradient(0,0,0,128);t.addColorStop(0,"rgba(255,255,255,0.22)"),t.addColorStop(.65,"rgba(255,255,255,0)"),t.addColorStop(1,"rgba(0,0,0,0.16)"),e.fillStyle=t,e.fillRect(0,0,128,128),e.fillStyle=As(i.eye),bo(e,27,45,23,27,9),e.fill(),bo(e,78,45,23,27,9),e.fill(),e.fillStyle="rgba(255,255,255,0.85)",e.fillRect(33,51,6,6),e.fillRect(84,51,6,6),e.strokeStyle=As(i.eye),e.lineWidth=5,e.lineCap="round",e.beginPath(),e.arc(64,88,17,.18*Math.PI,.82*Math.PI),e.stroke(),e.fillStyle=As(i.accent),e.globalAlpha=.9,e.fillRect(0,18,128,9),e.globalAlpha=1})}function Ev(i,e){const t=document.createElement("canvas");t.width=256,t.height=64;const n=t.getContext("2d");n&&(n.clearRect(0,0,256,64),n.font='bold 38px "Trebuchet MS", Arial, sans-serif',n.textAlign="center",n.textBaseline="middle",n.lineWidth=9,n.strokeStyle="rgba(6,9,14,0.92)",n.strokeText(i,128,26),n.fillStyle="#ffffff",n.fillText(i,128,26),n.fillStyle=As(e),bo(n,86,49,84,6,3),n.fill());const s=new Bs(t);return s.colorSpace=Lt,s.anisotropy=4,s}function jt(i,e,t,n){const s=new xt(new Rn(i,e,t),n);return s.castShadow=!0,s.receiveShadow=!0,s}function Eo(i,e,t,n,s,a,r,o,l,c){const h=i-r,u=e-o,f=t-l,m=h*n+u*s+f*a,g=h*h+u*u+f*f-c*c,v=m*m-g;if(v<0)return-1;const p=Math.sqrt(v),d=-m-p;if(d>=0)return d;const S=-m+p;return S>=0?S:-1}function wv(i,e,t,n,s,a,r,o,l,c,h,u=!0){let f=1/0;const m=n*n+a*a;if(m>1e-8){const v=i-r,p=t-o,d=v*n+p*a,S=v*v+p*p-h*h,E=d*d-m*S;if(E>=0){const _=Math.sqrt(E),L=(-d-_)/m;if(L>=0){const A=e+s*L;A>=l&&A<=c&&(f=Math.min(f,L))}const R=(-d+_)/m;if(R>=0){const A=e+s*R;A>=l&&A<=c&&(f=Math.min(f,R))}}}const g=Eo(i,e,t,n,s,a,r,l,o,h);if(g>=0&&(f=Math.min(f,g)),u){const v=Eo(i,e,t,n,s,a,r,c,o,h);v>=0&&(f=Math.min(f,v))}return f===1/0?-1:f}class Tv{bots=[];onPlayerHit=null;onBotShot=null;onBotKilled=null;scene;units=[];byId=new Map;spawns=[];enabled=!0;difficulty=1;count;ground=()=>0;worldRay=()=>null;boundsMin=new w(-24,-1,-24);boundsMax=new w(24,12,24);lastPlayerPos=new w;_v1=new w;_v2=new w;_v3=new w;_v4=new w;_aim=new w;_dir=new w;_t1=new w;_t2=new w;_up=new w(0,1,0);constructor(e,t,n={}){this.scene=e,this.difficulty=ht.clamp(n.difficulty??1,0,3),this.count=ht.clamp(n.count??Math.min(Math.max(t.length,2),4),0,6);for(const r of t)this.spawns.push(new w(r[0],r[1],r[2]));if(this.spawns.length===0)for(let r=0;r<4;r++)this.spawns.push(new w(Math.cos(r*1.7)*12,0,Math.sin(r*1.7)*12));const s=new w(1/0,1/0,1/0),a=new w(-1/0,-1/0,-1/0);for(const r of this.spawns)s.min(r),a.max(r);this.boundsMin.set(s.x-10,-1,s.z-10),this.boundsMax.set(a.x+10,14,a.z+10);for(let r=0;r<this.count;r++)this.createUnit(r);if(this.units.length>0)for(let r=0;r<this.units.length;r++){const o=this.spawns[r%this.spawns.length];this.placeAtSpawn(this.units[r],o,!1)}}createUnit(e){const t=Uc[e%Uc.length],n=bv(t),s=new Ke;s.name=`bot-${e}`;const a=new Ke;s.add(a);const r=[],o=(ne,oe=.55,se=.05)=>{const ve=new dt({color:ne,roughness:oe,metalness:se});return r.push(ve),ve},l=o(t.torso,.62),c=o(t.limb,.66),h=o(t.leg,.7),u=o(t.head,.6),f=o(t.accent,.35,.45),m=jt(.56,.68,.32,l);m.position.y=1.06,a.add(m);const g=jt(.5,.07,.34,f);g.position.set(0,1.2,.01),m.add(g);const v=jt(.58,.07,.34,f);v.position.set(0,.75,0),m.parent?.add(v);const p=new Ke;p.position.set(0,1.4,0),a.add(p);const d=new dt({map:n,roughness:.58});r.push(d);const S=new xt(new Rn(.34,.34,.34),[u,u,u,u,d,u]);S.position.y=.17,S.castShadow=!0,S.receiveShadow=!0,p.add(S);const _=jt(.36,.07,.36,f);_.position.y=.325,p.add(_);const L=ne=>{const oe=new Ke;oe.position.set(ne*.38,1.36,0);const se=jt(.2,.56,.2,c);se.position.y=-.28,oe.add(se);const ve=jt(.22,.16,.22,f);return ve.position.y=-.64,oe.add(ve),a.add(oe),oe},R=L(1),A=L(-1),P=ne=>{const oe=new Ke;oe.position.set(ne*.15,.72,0);const se=jt(.22,.72,.24,h);se.position.y=-.36,oe.add(se);const ve=jt(.24,.12,.32,f);return ve.position.set(0,-.7,.04),oe.add(ve),a.add(oe),oe},y=P(1),x=P(-1),C=new dt({color:2303534,roughness:.45,metalness:.55}),k=new Ke,D=jt(.08,.11,.5,C);D.position.z=-.18;const V=jt(.045,.045,.42,C);V.position.z=-.55;const X=jt(.07,.1,.22,C);X.position.z=.14;const $=jt(.06,.16,.08,C);$.position.set(0,-.11,.02);const J=jt(.06,.2,.12,C);J.position.set(0,-.14,-.16);const q=jt(.035,.05,.16,f);q.position.set(0,.075,-.2),k.add(D,V,X,$,J,q),k.position.set(0,-.5,-.06),k.rotation.x=-.05,R.add(k);const ae=new wn({color:16773288,transparent:!0,opacity:0}),ce=new xt(new ls(.09,6,5),ae);ce.position.set(0,0,-.78),k.add(ce);const Me=new ka({map:Ev(Ea[e%Ea.length],t.accent),transparent:!0,depthWrite:!1}),Ie=new yo(Me);Ie.scale.set(1.95,.49,1),Ie.position.set(0,2.16,0),s.add(Ie),this.scene.add(s);const me={id:e+1,pos:new w,vel:new w,hp:100,maxHp:100,alive:!0,name:Ea[e%Ea.length],bodyCenterY:.84,headY:ba,radius:Lc,height:Mv,hitFlash:0,moving:!1,deadT:0,aggro:!1,faceYaw:0},H={e:me,group:s,bodyRoot:a,torso:m,headGroup:p,head:S,armL:A,armR:R,legL:x,legR:y,muzzle:ce,mats:r,nameSprite:Ie,nameMat:Me,scheme:t,state:"roam",spawn:this.spawns[e%this.spawns.length].clone(),waypoint:new w,waypointTimer:0,hasTarget:!1,reactT:0,fireT:.6+Math.random()*.8,burstT:0,burstLeft:0,strafeDir:Math.random()<.5?-1:1,strafeT:1+Math.random(),jumpT:1.5+Math.random()*2.5,dashT:0,dashCd:2.5+Math.random()*3,dashDir:new w,vy:0,grounded:!0,canSee:!1,seenAgo:99,hurtT:0,respawnT:0,phase:Math.random()*Math.PI*2,squash:0,muzzleT:0,faceYaw:0,aimPitch:0,stuckT:0,retreatT:0,spawnDrop:!1};this.units.push(H),this.bots.push(me),this.byId.set(me.id,H),this.pickWaypoint(H)}placeAtSpawn(e,t,n){const s=this.ground(t.x,t.z,t.y+6)??t.y;e.e.pos.set(t.x,n?s+2.6:s,t.z),e.e.vel.set(0,0,0),e.e.hp=e.e.maxHp,e.e.alive=!0,e.e.deadT=0,e.e.hitFlash=0,e.e.aggro=!1,e.group.visible=this.enabled,e.faceYaw=t.x>0?-Math.PI/2:Math.PI/2,e.e.faceYaw=e.faceYaw,e.group.rotation.set(0,e.faceYaw,0),e.group.scale.set(1,1,1),e.bodyRoot.position.set(0,0,0),e.bodyRoot.rotation.set(0,0,0),e.bodyRoot.scale.set(1,1,1),e.vy=0,e.grounded=!n,e.spawnDrop=n,e.state="roam",e.fireT=.5+Math.random()*.7,e.reactT=0,e.burstLeft=0,e.dashT=0,e.hurtT=0,e.retreatT=0,e.seenAgo=99,e.hasTarget=!1,e.squash=0,e.nameSprite.visible=!0,e.aimPitch=0;for(const a of e.mats)a.opacity=1,a.transparent=!1,a.emissive.setHex(16777215),a.emissiveIntensity=0;e.nameMat.opacity=1,e.muzzle.material.opacity=0,this.pickWaypoint(e)}respawn(e,t){let n=this.spawns[0],s=-1;for(const o of this.spawns){const l=t?o.distanceToSquared(t):Math.random();l>s&&(s=l,n=o)}const a=1.2,r=this._v1.copy(n).add(this._v2.set((Math.random()-.5)*a,0,(Math.random()-.5)*a));this.placeAtSpawn(e,r,!0)}pickWaypoint(e){const t=this.lastPlayerPos,n=t.lengthSq()>.01;for(let s=0;s<8;s++){const a=n&&(s<2||Math.random()<.6);let r,o;if(a){const c=Math.random()*Math.PI*2,h=5+Math.random()*7;r=ht.clamp(t.x+Math.cos(c)*h,this.boundsMin.x,this.boundsMax.x),o=ht.clamp(t.z+Math.sin(c)*h,this.boundsMin.z,this.boundsMax.z)}else r=ht.lerp(this.boundsMin.x,this.boundsMax.x,Math.random()),o=ht.lerp(this.boundsMin.z,this.boundsMax.z,Math.random());const l=this.ground(r,o,this.boundsMax.y);if(l!==null){e.waypoint.set(r,l,o),e.waypointTimer=3+Math.random()*2.5;return}}e.waypoint.set(e.e.pos.x,e.e.pos.y,e.e.pos.z),e.waypointTimer=2}setEnabled(e){this.enabled=e;for(const t of this.units)t.group.visible=e&&(t.e.alive||t.e.deadT<ys),e&&!t.e.alive&&t.e.deadT>ys+t.respawnT&&this.respawn(t,null)}setCount(e){const t=ht.clamp(Math.round(e),0,6);if(t!==this.count){for(;this.units.length>t;){const n=this.units.pop();if(!n)break;this.scene.remove(n.group),this.byId.delete(n.e.id);const s=this.bots.indexOf(n.e);s>=0&&this.bots.splice(s,1);for(const a of n.mats)a.dispose();n.nameMat.map?.dispose(),n.nameMat.dispose()}for(;this.units.length<t;){const n=this.units.length;this.createUnit(n);const s=this.units[this.units.length-1];this.placeAtSpawn(s,this.spawns[n%this.spawns.length],!0)}this.count=t}}setDifficulty(e){this.difficulty=ht.clamp(e,0,3)}setGroundSampler(e){this.ground=e}setWorldRaycast(e){this.worldRay=e}reset(){for(let e=0;e<this.units.length;e++){const t=this.units[e];this.placeAtSpawn(t,this.spawns[e%this.spawns.length],!1)}}raycast(e,t,n){let s=null;const a=this._dir.copy(t).normalize(),r=e.x,o=e.y,l=e.z,c=a.x,h=a.y,u=a.z;for(const f of this.units){if(!f.e.alive)continue;const m=f.e.pos,g=wv(r,o,l,c,h,u,m.x,m.z,m.y+Cc,m.y+Pc,Lc,!1),v=Eo(r,o,l,c,h,u,m.x,m.y+ba,m.z,xv);let p=-1,d=!1;if(v>=0&&(g<0||v<=g+.01)?(p=v,d=!0):g>=0&&(p=g,d=!1),!(p<0||p>n)&&(!s||p<s.dist)){const S=new w(r+c*p,o+h*p,l+u*p),E=new w(S.x-m.x,d?S.y-(m.y+ba):0,S.z-m.z);E.lengthSq()<1e-6&&E.set(-c,-h,-u),E.normalize(),s={bot:f.e,point:S,normal:E,dist:p,head:d}}}return s}damage(e,t,n){const s=this.byId.get(e.id);return!s||!s.e.alive||t<=0?!1:(s.e.hp-=t,s.e.hitFlash=1,s.hurtT=.35,s.squash=Math.min(1,s.squash+.5),s.e.aggro=!0,s.state==="roam"&&(s.state="engage",s.reactT=.12),s.e.hp<=0?(s.e.hp=0,s.e.alive=!1,s.e.deadT=0,s.state="dead",s.respawnT=Ic+Math.random()*(yv-Ic),s.nameSprite.visible=!1,s.e.vel.set(0,0,0),this.onBotKilled?.(s.e,n),!0):!1)}update(e,t,n,s=1.15){if(!this.enabled)return;const a=Math.min(e,.05);this.lastPlayerPos.copy(t);for(const r of this.units){const o=r.e;r.hurtT>0&&(r.hurtT=Math.max(0,r.hurtT-a)),o.hitFlash>0&&(o.hitFlash=Math.max(0,o.hitFlash-a*6)),r.muzzleT>0&&(r.muzzleT-=a,r.muzzle.material.opacity=r.muzzleT>0?.95:0),r.squash>0&&(r.squash=Math.max(0,r.squash-a*3.2));const l=o.hitFlash;for(const c of r.mats)c.emissiveIntensity=l*.9,l>.02?c.emissive.setHex(16734794):c.emissive.setHex(16777215);if(!o.alive){this.updateDeath(r,a);continue}this.updateCombat(r,a,t,n,s),this.updateMovement(r,a,t),this.updateAnimation(r,a,t)}}updateDeath(e,t){const n=e.e;n.deadT+=t;const s=Math.min(1,n.deadT/ys),a=Av(Math.min(1,n.deadT/.45));e.bodyRoot.rotation.z=a*(e.e.id%2===0?1.45:-1.45),e.bodyRoot.rotation.x=a*.25,e.bodyRoot.position.y=-a*.15+Math.sin(n.deadT*18)*.01*(1-s),e.bodyRoot.scale.y=1-a*.04;const r=.6;if(n.deadT>r){const o=Math.max(0,1-(n.deadT-r)/(ys-r));for(const l of e.mats)l.transparent=!0,l.opacity=o}n.deadT>ys+e.respawnT&&(e.group.visible=!1,this.respawn(e,this.lastPlayerPos))}updateCombat(e,t,n,s,a){const r=e.e,o=this.difficulty;e.canSee=s&&this.hasLineOfSight(e,n,a),e.canSee?e.seenAgo=0:e.seenAgo+=t;const l=n.x-r.pos.x,c=n.z-r.pos.z,h=Math.hypot(l,c);s&&e.canSee&&h<42?(e.state!=="retreat"&&(e.state="engage"),r.aggro=!0):e.seenAgo>2.8&&e.state!=="retreat"&&(e.state="roam",r.aggro=!1),r.hp<30&&e.hurtT>0&&e.retreatT<=0&&h<30&&(e.state="retreat",e.retreatT=1.5,e.reactT=.25),e.retreatT>0&&(e.retreatT-=t,e.retreatT<=0&&(e.state=e.canSee?"engage":"roam")),e.canSee&&!e.hasTarget?(e.hasTarget=!0,e.reactT=ht.lerp(.62,.2,o/3)*(.85+Math.random()*.3)):!e.canSee&&e.seenAgo>.5&&(e.hasTarget=!1),e.reactT>0&&(e.reactT-=t);const u=n.y+1.2-(r.pos.y+1.35);e.aimPitch=Math.atan2(u,Math.max(.001,h)),e.fireT-=t,e.burstLeft>0&&(e.burstT-=t,e.burstT<=0&&(e.canSee?(e.burstT=.13,e.burstLeft--,this.botShoot(e,n,a)):e.burstLeft=0));const f=Math.sin(e.faceYaw),m=Math.cos(e.faceYaw),g=h>.1?(f*l+m*c)/h:1;if(s&&e.canSee&&e.reactT<=0&&e.fireT<=0&&e.burstLeft<=0&&h<38&&e.state!=="retreat"&&g>.45){const v=ht.lerp(.95,.3,o/3);e.fireT=v*(.82+Math.random()*.36);const p=o>=2?2+Math.floor(Math.random()*2):1;e.burstLeft=p,e.burstT=.02}}hasLineOfSight(e,t,n){const s=this._v1.set(e.e.pos.x,e.e.pos.y+1.52,e.e.pos.z),a=this._v2.set(t.x,t.y+n,t.z),r=this._v3.copy(a).sub(s),o=r.length();if(o<.001)return!0;r.divideScalar(o);const l=this.worldRay(s,r,o);return l===null||l>=o-.35}botShoot(e,t,n){e.e;const s=this.difficulty,a=this._v1.set(0,0,0);e.muzzle.getWorldPosition(a);const r=ht.lerp(.085,.017,s/3),o=this._v2.set(t.x,t.y+n,t.z),l=this._v3.copy(o).sub(a).normalize();this._t1.copy(this._up).cross(l),this._t1.lengthSq()<1e-5&&this._t1.set(1,0,0),this._t1.normalize(),this._t2.copy(l).cross(this._t1).normalize();const c=(Math.random()+Math.random()+Math.random()-1.5)*1.15,h=(Math.random()+Math.random()+Math.random()-1.5)*1.15;l.addScaledVector(this._t1,c*r).addScaledVector(this._t2,h*r).normalize();const u=70,f=this.worldRay(a,l,u),m=this._aim.copy(a).addScaledVector(l,f??u);let g=!1;if(f===null||f>.2){const v=this._v4.copy(o).sub(a),p=v.dot(l);p>0&&v.addScaledVector(l,-p).length()<.42&&p<u&&(f===null||p<f)&&(g=!0)}if(g){const v=1-ht.clamp((a.distanceTo(o)-18)/34,0,.45),p=(8+s*2.4+Math.random()*2)*v;this.onPlayerHit?.(p,a.clone())}this.onBotShot?.(a.clone(),m.clone()),e.muzzleT=.055,e.muzzle.material.opacity=.95,e.squash=Math.min(1,e.squash+.18)}updateMovement(e,t,n){const s=e.e,a=this.difficulty,r=n.x-s.pos.x,o=n.z-s.pos.z,l=Math.hypot(r,o);let c=0,h=0,u=ht.lerp(3.1,4.9,a/3);if(e.waypointTimer-=t,e.strafeT-=t,e.jumpT-=t,e.dashCd-=t,e.dashT>0&&(e.dashT-=t),e.state==="engage"||e.state==="retreat"){const R=r/Math.max(.001,l),A=o/Math.max(.001,l),P=e.state==="retreat"?24:13;e.strafeT<=0&&(e.strafeDir=Math.random()<.5?-1:1,e.strafeT=1.1+Math.random()*1.6),e.state==="retreat"||l<P-5?(c=-R,h=-A):l>P+6?(c=R,h=A):(c=-A*e.strafeDir+R*.12,h=R*e.strafeDir+A*.12),e.dashCd<=0&&e.grounded&&Math.random()<t*.9&&(e.dashCd=3.2+Math.random()*2.6,e.dashT=.33,e.strafeDir*=-1,e.dashDir.set(-A*e.strafeDir,0,R*e.strafeDir).normalize(),e.squash=Math.min(1,e.squash+.4)),e.jumpT<=0&&e.grounded&&(e.jumpT=2.2+Math.random()*2.6,e.vy=6.4,s.vel.y=e.vy,e.grounded=!1),e.dashT>0&&(c=e.dashDir.x,h=e.dashDir.z,u=Math.max(u,9.2))}else{const R=e.waypoint.x-s.pos.x,A=e.waypoint.z-s.pos.z,P=Math.hypot(R,A);(P<.9||e.waypointTimer<=0)&&this.pickWaypoint(e),P>.001&&(c=R/P,h=A/P),u*=.72,l<6&&s.aggro&&(c=-r/Math.max(.001,l),h=-o/Math.max(.001,l))}s.pos.x<this.boundsMin.x&&(c+=.9),s.pos.x>this.boundsMax.x&&(c-=.9),s.pos.z<this.boundsMin.z&&(h+=.9),s.pos.z>this.boundsMax.z&&(h-=.9);const f=Math.hypot(c,h);if(f>.001&&(c/=f,h/=f),f>.001){const R=this._v1.set(s.pos.x,s.pos.y+1.05,s.pos.z),A=this._v2.set(c,0,h),P=this.worldRay(R,A,1.15);if(P!==null&&P<.9){const y=-h,x=c;A.set(y,0,x);const C=this.worldRay(R,A,1.2);A.set(-y,0,-x);const k=this.worldRay(R,A,1.2);C===null||C>1.1?(c=y,h=x):k===null||k>1.1?(c=-y,h=-x):(c=0,h=0,e.grounded&&(e.vy=6.9,e.grounded=!1))}}const m=c*u,g=h*u,v=e.state==="roam"?10:16;s.vel.x=ht.damp(s.vel.x,m,v,t),s.vel.z=ht.damp(s.vel.z,g,v,t);const p=s.pos.x+s.vel.x*t,d=s.pos.z+s.vel.z*t,S=this.ground(p,d,s.pos.y+.62);S===null?(s.vel.x*=.2,s.vel.z*=.2):S<=s.pos.y+.62?(s.pos.x=p,s.pos.z=d):(e.grounded&&S<=s.pos.y+1.6&&(e.vy=7.4,e.grounded=!1),s.vel.x*=.1,s.vel.z*=.1,e.stuckT+=t,e.stuckT>.3&&(e.stuckT=0,this.pickWaypoint(e)));const E=this.ground(s.pos.x,s.pos.z,s.pos.y+.35)??s.pos.y;e.spawnDrop?(e.vy-=Dc*t,s.pos.y+=e.vy*t,s.pos.y<=E&&(s.pos.y=E,e.vy=0,e.spawnDrop=!1,e.grounded=!0,e.squash=1)):e.grounded?s.pos.y>E+.12?e.grounded=!1:(s.pos.y=E,e.vy=0):(e.vy-=Dc*t,s.pos.y+=e.vy*t,s.pos.y<=E&&(s.pos.y=E,e.vy<-7&&(e.squash=1),e.vy=0,e.grounded=!0)),s.vel.y=e.vy,s.headY=s.pos.y+ba,s.bodyCenterY=s.pos.y+(Cc+Pc)*.5,s.moving=Math.hypot(s.vel.x,s.vel.z)>.35,e.group.position.copy(s.pos);let _=s.vel.x,L=s.vel.z;if((e.state==="engage"||e.state==="retreat")&&(_=r,L=o),Math.hypot(_,L)>.05){let A=Math.atan2(_,L)-e.faceYaw;for(;A>Math.PI;)A-=Math.PI*2;for(;A<-Math.PI;)A+=Math.PI*2;e.faceYaw+=A*Math.min(1,t*10),e.e.faceYaw=e.faceYaw,e.group.rotation.y=e.faceYaw}}updateAnimation(e,t,n){const s=e.e,a=Math.hypot(s.vel.x,s.vel.z),r=ht.clamp(a/5.2,0,1);e.phase+=t*(4.2+a*1.35);const o=Math.sin(e.phase)*r*.95,l=e.state==="engage"||e.state==="retreat";if(l?(e.armR.rotation.x=ht.lerp(e.armR.rotation.x,-1.32-e.aimPitch*.6,Math.min(1,t*12)),e.armL.rotation.x=ht.lerp(e.armL.rotation.x,-1.22-e.aimPitch*.6,Math.min(1,t*12)),e.armR.rotation.z=ht.lerp(e.armR.rotation.z,-.08,Math.min(1,t*10)),e.armL.rotation.z=ht.lerp(e.armL.rotation.z,.2,Math.min(1,t*10))):(e.armR.rotation.x=o,e.armL.rotation.x=-o,e.armR.rotation.z=ht.lerp(e.armR.rotation.z,-.06,Math.min(1,t*8)),e.armL.rotation.z=ht.lerp(e.armL.rotation.z,.06,Math.min(1,t*8))),e.legR.rotation.x=-o*(l?.55:1),e.legL.rotation.x=o*(l?.55:1),l){const f=this._v1.copy(n).sub(s.pos);let g=Math.atan2(f.x,f.z)-e.faceYaw;for(;g>Math.PI;)g-=Math.PI*2;for(;g<-Math.PI;)g+=Math.PI*2;e.headGroup.rotation.y=ht.damp(e.headGroup.rotation.y,ht.clamp(g,-.7,.7),10,t)}else e.headGroup.rotation.y=ht.damp(e.headGroup.rotation.y,Math.sin(e.phase*.23)*.25,4,t);const c=1+Math.sin(e.phase*.5)*.012*(1-r),h=1-e.squash*.16;e.bodyRoot.scale.set(1+e.squash*.08,c*h,1+e.squash*.08),e.bodyRoot.position.y=Math.abs(Math.sin(e.phase))*.035*r;const u=e.dashT>0?-.32:r*-.06;e.bodyRoot.rotation.x=ht.damp(e.bodyRoot.rotation.x,u,10,t),e.nameSprite.position.y=2.16}}function Av(i){const e=1-i;return 1-e*e*e}function Rv(i,e,t){return new Tv(i,e,t)}const bn=i=>i,on={assault:bn({id:"assault",name:"Assault Rifle",slot:"primary",keys:0,tier:"Standard",damage:12,damageFar:3,falloffStart:14,falloffEnd:56,pellets:1,critMult:1.25,fireDelay:.1,burst:1,burstDelay:0,magSize:20,reserve:100,reloadTime:1.56,spread:.012,adsSpread:.0032,adsFov:70,moveMult:.9,auto:!0,ranged:!0,recoil:.62,recoilYaw:.22,recovery:9.5,doubleJump:!1,scoped:!1,description:"Balanced at all ranges. The workhorse of every loadout."}),sniper:bn({id:"sniper",name:"Sniper",slot:"primary",keys:75,tier:"Standard",damage:50,damageFar:50,falloffStart:400,falloffEnd:400,pellets:1,critMult:3,fireDelay:1.5,burst:1,burstDelay:0,magSize:4,reserve:12,reloadTime:1.8,spread:.09,adsSpread:6e-4,adsFov:16,moveMult:.8,auto:!1,ranged:!0,recoil:5.4,recoilYaw:.5,recovery:5.5,doubleJump:!1,scoped:!0,description:"Devastating long-range rifle. A critical hit eliminates instantly."}),shotgun:bn({id:"shotgun",name:"Shotgun",slot:"primary",keys:20,tier:"Standard",damage:8,damageFar:2.5,falloffStart:3,falloffEnd:15,pellets:10,critMult:1.5,fireDelay:.7,burst:1,burstDelay:0,magSize:7,reserve:35,reloadTime:2.6,spread:.075,adsSpread:.06,adsFov:78,moveMult:1,auto:!1,ranged:!0,recoil:3.6,recoilYaw:.9,recovery:6.5,doubleJump:!1,scoped:!1,description:"Ten pellets. Deadly up close, useless across the arena."}),burst:bn({id:"burst",name:"Burst Rifle",slot:"primary",keys:25,tier:"Standard",damage:18,damageFar:5,falloffStart:21,falloffEnd:56,pellets:1,critMult:1.39,fireDelay:.6,burst:3,burstDelay:.07,magSize:12,reserve:60,reloadTime:1.6,spread:.006,adsSpread:.0016,adsFov:66,moveMult:.9,auto:!1,ranged:!0,recoil:1.5,recoilYaw:.4,recovery:8,doubleJump:!1,scoped:!1,description:"Three-round bursts built for hit-and-run duels."}),handgun:bn({id:"handgun",name:"Handgun",slot:"secondary",keys:0,tier:"Standard",damage:12,damageFar:3,falloffStart:14,falloffEnd:56,pellets:1,critMult:1.25,fireDelay:.13,burst:1,burstDelay:0,magSize:13,reserve:91,reloadTime:1.06,spread:.014,adsSpread:.004,adsFov:74,moveMult:1,auto:!1,ranged:!0,recoil:.75,recoilYaw:.3,recovery:10,doubleJump:!1,scoped:!1,description:"Free backup pistol. Fast reload, respectable chip damage."}),revolver:bn({id:"revolver",name:"Revolver",slot:"secondary",keys:25,tier:"Standard",damage:30,damageFar:8,falloffStart:21,falloffEnd:56,pellets:1,critMult:1.33,fireDelay:.4,burst:1,burstDelay:0,magSize:6,reserve:36,reloadTime:1.8,spread:.006,adsSpread:.0018,adsFov:80,moveMult:.95,auto:!1,ranged:!0,recoil:2.2,recoilYaw:.5,recovery:7,doubleJump:!1,scoped:!1,description:"Six accurate, heavy-hitting shots."}),energy:bn({id:"energy",name:"Energy Pistols",slot:"secondary",keys:40,tier:"Standard",damage:12,damageFar:4,falloffStart:16,falloffEnd:52,pellets:1,critMult:1.3,fireDelay:.11,burst:1,burstDelay:0,magSize:20,reserve:120,reloadTime:1.35,spread:.011,adsSpread:.003,adsFov:74,moveMult:1,auto:!0,ranged:!0,recoil:.5,recoilYaw:.28,recovery:10.5,doubleJump:!1,scoped:!1,description:"Twin particle pistols. Fast, accurate chip damage."}),fists:bn({id:"fists",name:"Fists",slot:"melee",keys:0,tier:"Standard",damage:30,damageFar:30,falloffStart:4,falloffEnd:4,pellets:1,critMult:1.5,fireDelay:.35,burst:1,burstDelay:0,magSize:1/0,reserve:1/0,reloadTime:0,spread:0,adsSpread:0,adsFov:100,moveMult:1.05,auto:!1,ranged:!1,recoil:0,recoilYaw:0,recovery:12,doubleJump:!0,scoped:!1,meleeRange:3.2,description:"Free melee with a double jump. Pure movement tech."}),knife:bn({id:"knife",name:"Knife",slot:"melee",keys:20,tier:"Standard",damage:40,damageFar:40,falloffStart:4,falloffEnd:4,pellets:1,critMult:1,fireDelay:.6,burst:1,burstDelay:0,magSize:1/0,reserve:1/0,reloadTime:0,spread:0,adsSpread:0,adsFov:100,moveMult:1.1,auto:!1,ranged:!1,recoil:0,recoilYaw:0,recovery:12,doubleJump:!1,scoped:!1,meleeRange:3.4,description:"Fastest movement bonus in the game. Backstabs hit for 150."}),grenade:bn({id:"grenade",name:"Grenade",slot:"utility",keys:0,tier:"Standard",damage:95,damageFar:25,falloffStart:1.5,falloffEnd:6.2,pellets:1,critMult:1,fireDelay:1.1,burst:1,burstDelay:0,magSize:1,reserve:3,reloadTime:2.2,spread:0,adsSpread:0,adsFov:100,moveMult:1,auto:!1,ranged:!1,recoil:0,recoilYaw:0,recovery:12,doubleJump:!1,scoped:!1,description:"Cooked throwable. Self-knockback lets you grenade-jump."})},Kt=["primary","secondary","melee","utility"],Cv=["1","2","3","4"],Pv=["assault","sniper","shotgun","burst"],Lv=["handgun","revolver","energy"],Dv=["fists","knife"],Iv=["grenade"];function Uv(i,e){if(e<=i.falloffStart)return i.damage;if(e>=i.falloffEnd)return i.damageFar;const t=(e-i.falloffStart)/(i.falloffEnd-i.falloffStart);return i.damage+(i.damageFar-i.damage)*t}class Nv{constructor(e,t){this.deps=e,this.loadout={...t},this.slotIndex=0,this.equipped=this.loadout[Kt[0]];for(const a of Kt){const r=this.loadout[a],o=on[r];this.ammo.set(r,{ammo:o.magSize,reserve:o.reserve})}const n=new Bo(.09,0),s=new dt({color:3751980,roughness:.55,metalness:.3,emissive:1317392});this.grenadeMesh=new xt(n,s),this.grenadeMesh.castShadow=!0,this.grenadeMesh.visible=!1,e.scene.add(this.grenadeMesh),e.viewmodel.setWeapon(this.equipped)}loadout;ammo=new Map;slotIndex=0;equipped;equipT=0;cooldown=0;reloadT=0;reloading=!1;adsT=0;scoped=!1;hitmarkerT=0;hitmarkerCrit=!1;burstLeft=0;burstTimer=0;quickReturnT=0;quickReturnSlot=0;shotsFired=0;shotsHit=0;damageDealt=0;bestTTK=0;firstHitAt=new Map;elapsed=0;grenades=[];grenadeMesh;onKill=null;onDamage=null;onShake=null;onFire=null;onGrenadeExplode=null;get weapon(){return on[this.equipped]}get isAiming(){return this.adsT>.35&&this.weapon.ranged}get scopeActive(){return this.scoped}get adsAmount(){return this.adsT}get currentSpread(){const e=this.weapon;return e.ranged?e.spread+(e.adsSpread-e.spread)*this.adsT:0}snapshot(){const e=this.weapon,t=this.ammo.get(e.id),n=Kt.map((s,a)=>{const r=on[this.loadout[s]],o=this.ammo.get(r.id),l=Number.isFinite(r.magSize)?`${o.ammo}`:"∞";return{weapon:r,key:Cv[a],ammoText:l,active:s===e.slot&&this.quickReturnT<=0}});return{weapon:e,ammo:t.ammo,reserve:t.reserve,reloading:this.reloading,reloadT:this.reloading?1-this.reloadT/Math.max(.001,e.reloadTime):0,ads:this.adsT,scoped:this.scoped,spread:this.currentSpread,slots:n,hitmarker:this.hitmarkerT,hitmarkerCrit:this.hitmarkerCrit,shots:this.shotsFired,hits:this.shotsHit,damage:this.damageDealt,bestTTK:this.bestTTK}}resetStats(){this.shotsFired=0,this.shotsHit=0,this.damageDealt=0,this.bestTTK=0,this.firstHitAt.clear()}refillAll(){for(const e of Kt){const t=this.loadout[e],n=on[t];this.ammo.set(t,{ammo:n.magSize,reserve:n.reserve})}this.reloading=!1,this.reloadT=0}setLoadout(e,t){this.loadout[e]=t;const n=on[t];this.ammo.set(t,{ammo:n.magSize,reserve:n.reserve}),this.quickReturnT=0,this.slotIndex=Kt.indexOf(e),this.equipped=t,this.equipT=0,this.reloading=!1,this.adsT=0,this.scoped=!1,this.burstLeft=0,this.deps.viewmodel.setWeapon(t),this.deps.viewmodel.setScope(!1)}switchTo(e){return e=ln(e,0,Kt.length-1),e===this.slotIndex&&this.quickReturnT<=0?!1:(this.quickReturnT=0,this.slotIndex=e,this.equip(on[this.loadout[Kt[e]]]),!0)}equip(e){this.reloading=!1,this.reloadT=0,this.burstLeft=0,this.burstTimer=0,this.cooldown=Math.max(this.cooldown,.02),e.id!==this.equipped&&(this.equipped=e.id,this.equipT=.26,this.adsT=0,this.scoped=!1,this.deps.viewmodel.setWeapon(e.id),this.deps.viewmodel.setScope(!1),this.deps.audio.equip(e.id)),this.slotIndex=Kt.indexOf(e.slot)}quickMelee(){const e=this.loadout.melee,t=on[e];this.quickReturnT<=0&&(this.quickReturnSlot=this.slotIndex),this.quickReturnT=.62,this.equipped=e,this.slotIndex=Kt.indexOf("melee"),this.adsT=0,this.reloading=!1,this.burstLeft=0,this.deps.viewmodel.setWeapon(e),this.deps.viewmodel.melee(),this.deps.audio.equip(e),this.performMelee(t)}quickUtility(){const e=this.loadout.utility,t=on[e];this.quickReturnT<=0&&(this.quickReturnSlot=this.slotIndex),this.quickReturnT=.8,this.equipped=e,this.slotIndex=Kt.indexOf("utility"),this.adsT=0,this.reloading=!1,this.burstLeft=0,this.deps.viewmodel.setWeapon(e),this.deps.viewmodel.throwGrenade(),this.deps.audio.equip(e),this.throwGrenade(t)}update(e,t,n=1){if(this.elapsed+=e,this.equipT=Math.max(0,this.equipT-e),this.cooldown=Math.max(0,this.cooldown-e),this.hitmarkerT=Math.max(0,this.hitmarkerT-e),t.quickMeleePressed&&this.quickReturnT<=0&&this.quickMelee(),t.quickUtilityPressed&&this.quickReturnT<=0&&this.quickUtility(),this.quickReturnT>0&&(this.quickReturnT-=e,this.quickReturnT<=0)){this.quickReturnT=0;const l=on[this.loadout[Kt[this.quickReturnSlot]]];this.equipped=l.id,this.slotIndex=this.quickReturnSlot,this.deps.viewmodel.setWeapon(l.id)}if(t.slotPressed!==null&&this.switchTo(t.slotPressed),t.wheel!==0){const l=(this.slotIndex+(t.wheel>0?1:-1)+Kt.length)%Kt.length;this.switchTo(l)}const s=this.weapon,a=t.aim&&s.ranged&&this.equipT<=0&&!this.reloading,r=a?9.5:7;this.adsT=yi(this.adsT,a?1:0,r,e),this.adsT<.002&&(this.adsT=0);const o=this.scoped;if(this.scoped=s.scoped&&this.adsT>.82,this.scoped!==o&&(this.deps.viewmodel.setScope(this.scoped),this.deps.viewmodel.update(e,this.viewstate()),this.deps.audio.scope(this.scoped)),this.reloading?(this.reloadT-=e,this.reloadT<=0&&this.finishReload(s)):t.reloadPressed&&this.startReload(s),this.quickReturnT<=0&&this.equipT<=0)if(s.slot==="utility")t.firePressed&&(this.deps.viewmodel.throwGrenade(),this.throwGrenade(s));else if(s.ranged){const l=t.firePressed,c=s.auto&&t.fire;this.burstLeft>0?(this.burstTimer-=e,this.burstTimer<=0&&(this.burstLeft--,this.burstTimer=s.burstDelay,this.fireHitscan(s,t))):(l||c)&&this.cooldown<=0&&(this.reloading||(this.getAmmo(s.id).ammo<=0?(this.deps.audio.dryFire(),this.startReload(s),this.cooldown=.25):this.fireHitscan(s,t)))}else t.firePressed&&this.cooldown<=0&&(this.deps.viewmodel.melee(),this.deps.audio.meleeSwing(),this.performMelee(s));this.updateGrenades(e),this.deps.viewmodel.update(e,this.viewstate())}viewstate(){const e=this.deps.player;return{speed:e.speed,grounded:e.onGround,sliding:e.sliding,ads:this.adsT,sprint:e.sprinting&&e.speed>re.sprintSpeed*.6?1:0,reload:this.reloading?1-this.reloadT/Math.max(.001,this.weapon.reloadTime):0,reloading:this.reloading,time:this.elapsed,vy:e.vel.y}}getAmmo(e){let t=this.ammo.get(e);if(!t){const n=on[e];t={ammo:n.magSize,reserve:n.reserve},this.ammo.set(e,t)}return t}startReload(e){if(!e.ranged||this.reloading||this.equipT>0)return;const t=this.getAmmo(e.id);t.ammo>=e.magSize||t.reserve<=0||(this.reloading=!0,this.reloadT=e.reloadTime,this.adsT=Math.min(this.adsT,.2),this.scoped=!1,this.deps.viewmodel.setScope(!1),this.deps.audio.reload(e.id))}finishReload(e){const t=this.getAmmo(e.id),n=e.magSize-t.ammo,s=Math.min(n,t.reserve);t.ammo+=s,t.reserve-=s,this.reloading=!1,this.reloadT=0,this.deps.audio.reloadDone(e.id)}fireHitscan(e,t){const n=this.getAmmo(e.id);n.ammo=Math.max(0,n.ammo-1),this.cooldown=e.fireDelay,e.burst>1&&this.burstLeft===0&&(this.burstLeft=e.burst-1,this.burstTimer=e.burstDelay),this.deps.viewmodel.fire(1),this.deps.audio.shot(e.id);const s=this.deps.player,a=s.eye($i),r=s.aimDirection(Ss),o=this.currentSpread,l=this.deps.viewmodel.muzzle(bs);l.distanceToSquared(a)<.04&&l.copy(a);const h=e.id==="shotgun"?e.pellets:1;this.shotsFired+=h;let u=!1,f=!1,m=!1;for(let v=0;v<h;v++){const p=Fv.copy(r);if(o>0){const _=o*Math.sqrt(Math.random()),L=Math.random()*Math.PI*2,R=Math.abs(p.y)>.95?Nc.set(0,0,1):Nc.set(0,1,0),A=zv.crossVectors(p,R).normalize(),P=Ov.crossVectors(A,p).normalize();p.addScaledVector(A,Math.cos(L)*_).addScaledVector(P,Math.sin(L)*_).normalize()}const d=this.deps.bots.raycast(a,p,220),S=this.deps.world.raycast(a,p,220);let E=160;if(S&&(E=S.dist),d&&d.dist<=E){E=d.dist,u=!0,f=f||d.head;const _=Uv(e,d.dist),L=Math.max(1,_*(d.head?e.critMult:1));this.shotsHit+=1,this.damageDealt+=L,this.deps.effects.blood(d.point,p),this.deps.effects.damageNumber(d.point,Math.round(L),d.head);const R=this.deps.bots.damage(d.bot,L,d.head);if(this.onDamage?.(Math.round(L),d.head),this.firstHitAt.get(d.bot.id)===void 0&&this.firstHitAt.set(d.bot.id,this.elapsed),R){m=!0;const P=this.firstHitAt.get(d.bot.id);if(P!==void 0){const y=this.elapsed-P;y>.02&&(this.bestTTK===0||y<this.bestTTK)&&(this.bestTTK=y)}this.firstHitAt.delete(d.bot.id),this.deps.effects.killBurst(d.point),this.onKill?.(d.bot,d.head,e)}}else S&&this.deps.effects.impact(S.point,S.normal,"world");this.deps.effects.tracer(l,kv.copy(a).addScaledVector(p,E),16773560,.016)}const g=1-this.adsT*.45;s.addRecoil(e.recoil*(e.id==="shotgun"?.7:1)*g,e.recoilYaw*g),this.onShake?.(e.recoil*.045*g),this.deps.effects.muzzleFlash(l,r,e.pellets>1?1.5:1),u&&(this.hitmarkerT=.2,this.hitmarkerCrit=f,this.deps.audio.hitmarker(f),m&&(this.hitmarkerT=.34,this.deps.audio.hitmarkerKill())),this.onFire?.()}performMelee(e){this.cooldown=e.fireDelay;const t=this.deps.player,n=t.eye($i),s=t.aimDirection(Ss),a=(e.meleeRange??re.meleeRange)+.4;let r=null,o=1/0,l=!1;for(const p of this.deps.bots.bots){if(!p.alive)continue;const d=bs.set(p.pos.x,p.pos.y+1,p.pos.z).sub(n),S=d.length();if(S>a+p.radius)continue;const E=d.clone().normalize().dot(s);E<.55||S<o&&(o=S,r=p,l=E>.92&&Math.abs(d.y)>.45)}if(!r){this.deps.audio.meleeSwing();return}let c=!1;if(e.id==="knife"){const p=Math.sin(r.faceYaw),d=Math.cos(r.faceYaw),S=this.deps.player.pos.x-r.pos.x,E=this.deps.player.pos.z-r.pos.z,_=Math.hypot(S,E)||1;c=(p*S+d*E)/_<-.35}const h=l&&e.id!=="knife",u=c||h,m=e.damage*(c?3.75:h?e.critMult:1);this.damageDealt+=m;const g=bs.set(r.pos.x,r.pos.y+(l?1.55:1),r.pos.z);this.deps.effects.blood(g,s),this.deps.effects.damageNumber(g,Math.round(m),u);const v=this.deps.bots.damage(r,m,u);this.hitmarkerT=.22,this.hitmarkerCrit=u,this.deps.audio.meleeHit(u),this.onDamage?.(Math.round(m),u),v&&(this.deps.effects.killBurst(g),this.deps.audio.hitmarkerKill(),this.onKill?.(r,l,e))}throwGrenade(e){const t=this.deps.player,n=t.eye($i),s=t.aimDirection(Ss),a=this.grenadeMesh,r=a.clone();r.visible=!0,r.material=a.material.clone(),this.deps.scene.add(r);const o=bs.copy(n).addScaledVector(s,.42);r.position.copy(o);const l=s.clone().multiplyScalar(re.grenadeThrowSpeed);l.y+=2.4,l.addScaledVector(t.vel,.45),this.grenades.push({mesh:r,vel:l,pos:o.clone(),fuse:re.grenadeFuse,bounces:0,alive:!0,weapon:e}),this.deps.audio.meleeSwing(),this.onFire?.(),this.cooldown=Math.max(this.cooldown,.6),this.getAmmo(e.id).ammo=Math.max(0,this.getAmmo(e.id).ammo-1),this.getAmmo(e.id).ammo<=0&&this.startReload(e)}updateGrenades(e){for(const t of this.grenades){if(!t.alive)continue;t.fuse-=e;const n=2;for(let s=0;s<n;s++){const a=e/n;t.vel.y-=re.gravity*.85*a;const r=$i.copy(t.vel).multiplyScalar(a),o=r.length();if(o>1e-4){const l=Ss.copy(r).normalize(),c=this.deps.world.raycast(t.pos,l,o+.1);if(c){t.pos.copy(c.point).addScaledVector(c.normal,.06);const h=t.vel.dot(c.normal);t.vel.addScaledVector(c.normal,-1.35*h).multiplyScalar(.62),Math.abs(h)>1.4&&(this.deps.audio.grenadeBounce(),this.deps.effects.impact(c.point,c.normal,"metal")),t.bounces++}else t.pos.add(r)}}t.mesh.position.copy(t.pos),t.mesh.rotation.x+=e*7,t.mesh.rotation.z+=e*5,t.fuse<=0&&(this.detonate(t),t.alive=!1,this.deps.scene.remove(t.mesh),t.mesh.material.dispose())}this.grenades=this.grenades.filter(t=>t.alive)}detonate(e){const t=e.pos,n=re.grenadeRadius;this.deps.effects.explosion(t,n),this.deps.audio.explosion(),this.onShake?.(.9),this.onGrenadeExplode?.(t.clone());for(const o of this.deps.bots.bots){if(!o.alive)continue;const c=$i.set(o.pos.x,o.pos.y+1,o.pos.z).sub(t).length();if(c>n)continue;const h=1-ln(c/n,0,1),u=re.grenadeDamage*(.35+.65*h),f=this.deps.bots.damage(o,u,!1);this.damageDealt+=u,this.deps.effects.damageNumber(Ss.set(o.pos.x,o.pos.y+1.3,o.pos.z),Math.round(u),!1),this.onDamage?.(Math.round(u),!1),f&&this.onKill?.(o,!1,e.weapon)}const s=this.deps.player,a=$i.set(s.pos.x,s.pos.y+.9,s.pos.z).sub(t),r=a.length();if(r<n*1.15){const o=1-ln(r/(n*1.15),0,1);a.y=0,a.lengthSq()>1e-4&&a.normalize(),s.addImpulse(bs.set(a.x*8*o,15.5*o,a.z*8*o)),this.onShake?.(.6*o)}}respawnReset(){this.refillAll(),this.reloading=!1,this.adsT=0,this.scoped=!1,this.deps.viewmodel.setScope(!1),this.equipped=on[this.loadout[Kt[0]]].id,this.slotIndex=0,this.quickReturnT=0,this.deps.viewmodel.setWeapon(this.equipped);for(const e of this.grenades)this.deps.scene.remove(e.mesh),e.mesh.material.dispose();this.grenades.length=0}dispose(){this.respawnReset(),this.deps.scene.remove(this.grenadeMesh),this.grenadeMesh.geometry.dispose(),this.grenadeMesh.material.dispose()}}const $i=new w,Ss=new w,bs=new w,Fv=new w,Nc=new w,zv=new w,Ov=new w,kv=new w,Bv={assault:"M3 20h22l5-7h9l4 7h12v5H41l-6 9h-9l5-9H24l-3 3H9l2-3H3z M45 13h3v5h-3z M18 29h6v5h-6z",sniper:"M2 21h20l4-5h8l2 5h16v4H34l-5 8h-8l4-8H14l-2 3H4l2-3H2z M35 12h14l2 4H35z M49 14h3v4h-3z M51 20h2v9h-2z",shotgun:"M2 21h26l3-6h10l2 6h13v5H41l-4 7h-8l3-7H18l-2 3H5l2-3H2z M22 27h12v4H22z M37 28h5v6h-5z",burst:"M4 21h19l4-6h9l2 6h15v4H37l-5 8h-8l4-8H21l-2 3H7l2-3H4z M45 15h2v6h-2z M23 27h6v6h-6z",handgun:"M16 15h26l2 7H34l-3 4h-3l1 15h-8l-3-15h-4l1-6h1z M42 18h4v4h-4z",revolver:"M14 16h28l2 7H35l-4 5h-4l1 14h-7l-3-14h-3l1-6h-2z M34 23h6v6h-6z M44 19h3v5h-3z",energy:"M6 14h18l2 6h8l2-3h10l2 6h8l2 4H44l-3 4h-5l1 12h-7l-2-12h-2l-2 9H16l-2-9h-2l1-6H6z M52 14h6v5h-6z M30 8h6v5h-6z",fists:"M18 20h8v-6h7v3h7v-3h7v9h-3v13H31V25h-5v11H16V24h-2v-4z M18 12h8v6h-8z M44 12h6v8h-6z",knife:"M46 8l6 2-2 20-6 6-5-4 2-18z M36 30l5 5-6 12-5-2 4-13z M33 39l6 6-3 7-7-1 2-9z",grenade:"M27 10h10l2 4-2 4h4v6H23v-6h4l-2-4z M24 26h16l4 14-4 8H24l-4-8z M30 6h4v5h-4z M40 11h8v4h-8z"};function Qn(i,e=34){return`<svg class="wicon" width="${e}" height="${e}" viewBox="0 0 64 56" fill="currentColor" aria-hidden="true"><path d="${Bv[i]}"/></svg>`}const Hv=(i=22)=>`
<svg width="${i}" height="${i}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
  <path d="M12 2C7.3 2 3.5 5.6 3.5 10.2c0 2.7 1.3 5.1 3.4 6.7V21c0 .6.4 1 1 1h1.7l.6-2.4h3.6l.6 2.4h1.7c.6 0 1-.4 1-1v-4.1c2.1-1.6 3.4-4 3.4-6.7C20.5 5.6 16.7 2 12 2zm-3.2 10.6a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4zm6.4 0a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4z"/>
</svg>`,Gv=(i=20)=>`
<svg width="${i}" height="${i}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
  <path d="M19.4 13a7.6 7.6 0 0 0 .1-1 7.6 7.6 0 0 0-.1-1l2.1-1.6a.5.5 0 0 0 .1-.6l-2-3.4a.5.5 0 0 0-.6-.2l-2.5 1a7.4 7.4 0 0 0-1.7-1l-.4-2.6a.5.5 0 0 0-.5-.4h-4a.5.5 0 0 0-.5.4l-.4 2.6a7.4 7.4 0 0 0-1.7 1l-2.5-1a.5.5 0 0 0-.6.2l-2 3.4a.5.5 0 0 0 .1.6L4.5 11a7.6 7.6 0 0 0 0 2l-2.1 1.6a.5.5 0 0 0-.1.6l2 3.4c.1.2.4.3.6.2l2.5-1a7.4 7.4 0 0 0 1.7 1l.4 2.6c0 .2.2.4.5.4h4c.3 0 .5-.2.5-.4l.4-2.6a7.4 7.4 0 0 0 1.7-1l2.5 1c.2.1.5 0 .6-.2l2-3.4a.5.5 0 0 0-.1-.6L19.4 13zM12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7z"/>
</svg>`,Vv=(i=16)=>`
<svg width="${i}" height="${i}" viewBox="0 0 24 24" fill="currentColor"><path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 1-2z"/></svg>`,Wv=(i=16)=>`
<svg width="${i}" height="${i}" viewBox="0 0 24 24" fill="currentColor"><path d="M12 15a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v7a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V22h2v-3.1A7 7 0 0 0 19 12h-2z"/></svg>`,qv=()=>`
<svg width="18" height="14" viewBox="0 0 18 14" fill="currentColor" aria-hidden="true">
  <rect x="0" y="9" width="3" height="5" rx="1"/><rect x="5" y="6" width="3" height="8" rx="1"/>
  <rect x="10" y="3" width="3" height="11" rx="1"/><rect x="15" y="0" width="3" height="14" rx="1"/>
</svg>`,Fc=()=>`
<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">
  <defs>
    <linearGradient id="gemR" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ff8a8a"/><stop offset="0.45" stop-color="#e0202f"/><stop offset="1" stop-color="#8e0d18"/>
    </linearGradient>
  </defs>
  <path d="M20 2l13 8 5 10-18 18L2 20 7 10z" fill="url(#gemR)" stroke="#2a0509" stroke-width="1.4"/>
  <path d="M20 2l13 8H7z" fill="#ffb3b3" opacity=".55"/>
  <path d="M7 10h26l-6 8H13z" fill="#ffffff" opacity=".18"/>
  <path d="M13 18h14l-7 20z" fill="#ffffff" opacity=".12"/>
</svg>`;class Xv{root;hud;$;slotEls=[];slotSignature="";lastHealth=-1;lastWeaponName="";lastAmmo="";lastRank="";lastScoped=!1;crosshairArms=[];crosshairSquare;scopeEl;hitEl;killToastTimer=0;fpsAccum=0;fpsFrames=0;displayedFps=60;lowHealth=!1;constructor(e){this.root=e,this.hud=document.createElement("div"),this.hud.className="hud",this.hud.innerHTML=`
      <div class="hud-top">
        <div class="top-left">
          <div class="ico-pill">
            <button class="ico-btn" data-hint="Chat">${Vv(16)}</button>
            <button class="ico-btn mic" data-hint="Voice chat">${Wv(16)}</button>
          </div>
        </div>

        <div class="top-center">
          <div class="elim-badge" title="Session eliminations">
            <div class="elim-skull">${Hv(24)}<span class="elim-best" id="elimBest">212</span></div>
            <div class="elim-count" id="elimCount">0</div>
          </div>
          <div class="inf-badge" title="Endless training">∞</div>
        </div>

        <div class="top-right">
          <div class="server-info">
            <div class="region" id="region">United Kingdom</div>
            <div class="perf">
              <span id="fpsText">60fps</span>
              <span class="sep">·</span>
              <span id="pingText">8ms</span>
              <span class="signal">${qv()}</span>
            </div>
          </div>
          <button class="ico-btn gear" id="gearBtn" aria-label="Settings">${Gv(19)}</button>
        </div>
      </div>

      <div class="mastery" id="mastery">
        <div class="mastery-head">
          <div class="weapon-diamond" id="masteryIcon">${Qn("assault",30)}</div>
          <div class="mastery-name" id="masteryName">Assault Rifle</div>
        </div>
        <div class="mastery-row">
          <div class="row-glyph">${Qn("assault",18)}</div>
          <div class="row-main">
            <div class="row-labels">
              <span class="row-label">Eliminations</span>
              <span class="row-value" id="masteryElims">0 / 10,000</span>
            </div>
            <div class="bar gold"><i id="masteryElimBar"></i></div>
          </div>
          <div class="rank-gem" id="rankGem">${Fc()}<span class="rank-name">Bronze</span></div>
        </div>
        <div class="mastery-row time-row">
          <div class="row-glyph">${Qn("assault",18)}</div>
          <div class="row-main">
            <div class="row-labels">
              <span class="row-label">Playtime</span>
              <span class="row-value" id="masteryTime">0m / 2d 0h 0m</span>
            </div>
            <div class="bar blue"><i id="masteryTimeBar"></i></div>
          </div>
          <div class="avatar-chip"><span class="avatar-face">◕‿◕</span></div>
          <div class="mult-chip">×1</div>
        </div>
      </div>

      <div class="killfeed" id="killfeed"></div>
      <div class="toast" id="toast"><span></span></div>
      <div class="damage-vignette" id="damageVignette"></div>
      <div class="hit-flash" id="hitFlash"></div>

      <div class="crosshair" id="crosshair">
        <span class="ch-arm ch-up"></span><span class="ch-arm ch-down"></span>
        <span class="ch-arm ch-left"></span><span class="ch-arm ch-right"></span>
        <span class="ch-square"></span>
        <span class="ch-dot"></span>
        <span class="hitmarker" id="hitmarker">
          <i></i><i></i><i></i><i></i>
        </span>
      </div>

      <div class="scope" id="scope">
        <div class="scope-mask"></div>
        <div class="scope-lens"></div>
        <div class="scope-line-v"></div>
        <div class="scope-line-h"></div>
        <div class="scope-dot"></div>
        <div class="scope-ticks"></div>
      </div>

      <div class="hud-bottom">
        <div class="health-wrap">
          <div class="health-bar" id="healthBar">
            <div class="health-fill" id="healthFill"></div>
            <div class="health-shine"></div>
            <div class="health-text" id="healthText">100</div>
          </div>
        </div>

        <div class="weapon-dock">
          <div class="weapon-title" id="weaponTitle">Assault Rifle</div>
          <div class="slots" id="slots"></div>
          <div class="dock-hints">
            <span class="hint-chip"><b>Emote</b><kbd>B</kbd></span>
            <span class="hint-chip"><b>Scoreboard</b><kbd>Tab</kbd></span>
            <span class="hint-chip"><b>Quick Melee</b><kbd>F</kbd></span>
            <span class="hint-chip"><b>Quick Utility</b><kbd>G</kbd></span>
          </div>
        </div>
      </div>

      <div class="reload-hint" id="reloadHint"><span>RELOADING</span><i id="reloadBar"></i></div>
      <div class="center-prompt" id="centerPrompt"></div>
      <div class="session-stats" id="sessionStats">
        <span>ACCURACY <b id="statAcc">—</b></span>
        <span>BEST TTK <b id="statTtk">—</b></span>
        <span>STREAK <b id="statStreak">0</b></span>
      </div>
    `,e.appendChild(this.hud),this.$=t=>{const n=this.hud.querySelector(t);if(!n)throw new Error(`HUD element missing: ${t}`);return n},this.crosshairArms=Array.from(this.hud.querySelectorAll(".ch-arm")),this.crosshairSquare=this.hud.querySelector(".ch-square"),this.scopeEl=this.$("#scope"),this.hitEl=this.$("#hitmarker")}setMeta(e,t){this.$("#region").textContent=e,this.$("#elimBest").textContent=String(t)}setStyleSettings(e){this.hud.style.setProperty("--ch-color",e.color),this.hud.style.setProperty("--ch-gap",`${e.gap}px`),this.hud.style.setProperty("--ch-thickness",`${e.thickness}px`),this.hud.classList.toggle("no-dot",!e.dot),this.hud.classList.toggle("no-outline",!e.outline),this.hud.classList.toggle("dynamic-crosshair",e.dynamic),this.hud.classList.toggle("hide-fps",!e.showFps),this.hud.classList.toggle("hide-hints",!e.showHints)}show(e){this.hud.classList.toggle("hidden",!e)}update(e){if(e.health!==this.lastHealth){this.lastHealth=e.health;const u=Math.max(0,Math.min(1,e.health/e.maxHealth))*100;this.$("#healthFill").style.width=`${u}%`,this.$("#healthText").textContent=String(Math.ceil(e.health));const f=this.$("#healthBar");f.classList.toggle("low",u<=30),f.classList.toggle("mid",u>30&&u<=60),f.classList.toggle("critical",u<=12)}const t=this.$("#elimCount");t.textContent!==String(e.eliminationsSession)&&(t.textContent=String(e.eliminationsSession));const n=e.weapon;n.name!==this.lastWeaponName&&(this.lastWeaponName=n.name,this.$("#masteryName").textContent=n.name,this.$("#masteryIcon").innerHTML=Qn(n.id,30),this.$("#weaponTitle").textContent=n.name,this.hud.querySelectorAll(".row-glyph")[0].innerHTML=Qn(n.id,18),this.hud.querySelectorAll(".row-glyph")[1].innerHTML=Qn(n.id,18));const s=Math.round(e.elims);this.$("#masteryElims").textContent=`${hc(s)} / ${hc(e.masteryTarget)}`,this.$("#masteryElimBar").style.width=`${Math.min(100,s/e.masteryTarget*100)}%`,this.$("#masteryTime").textContent=`${zc(e.playtime)} / ${zc(e.playtimeTarget)}`,this.$("#masteryTimeBar").style.width=`${Math.min(100,e.playtime/e.playtimeTarget*100)}%`,e.rank!==this.lastRank&&(this.lastRank=e.rank,this.$("#rankGem").innerHTML=`${Fc()}<span class="rank-name">${e.rank}</span>`,this.$("#rankGem").className=`rank-gem rank-${e.rank.toLowerCase()}`);const a=e.slots.map(u=>`${u.weapon.id}${u.active?"*":""}`).join("|");if(a!==this.slotSignature){this.slotSignature=a;const u=this.$("#slots");u.innerHTML=e.slots.map(f=>`
        <div class="slot ${f.active?"active":""}" data-weapon="${f.weapon.id}">
          <div class="slot-icon">${Qn(f.weapon.id,38)}</div>
          <div class="slot-meta">
            <span class="slot-name">${f.weapon.name}</span>
            <span class="slot-ammo">${f.ammoText}</span>
          </div>
          <span class="slot-key">${f.key}</span>
        </div>`).join(""),this.slotEls=Array.from(u.querySelectorAll(".slot"))}if(e.slots.length){const u=e.slots.map(f=>f.ammoText).join("/");u!==this.lastAmmo&&(this.lastAmmo=u,e.slots.forEach((f,m)=>{const g=this.slotEls[m]?.querySelector(".slot-ammo");g&&(g.textContent=f.ammoText)}))}this.$("#reloadHint").classList.toggle("show",e.reloading),e.reloading&&(this.$("#reloadBar").style.width=`${Math.min(1,e.reloadT)*100}%`);const r=window.innerHeight/2/Math.tan((window.__fov??100)*Math.PI/360),o=Math.min(48,e.spread*r),l=this.hud.classList.contains("dynamic-crosshair");this.hud.style.setProperty("--ch-spread",`${l?o:0}px`),this.hud.classList.toggle("sprinting",!1);const c=Math.min(1,e.hitmarker*7);this.hitEl.style.opacity=String(c),this.hitEl.classList.toggle("crit",e.hitmarkerCrit),this.hitEl.style.transform=`translate(-50%, -50%) scale(${1.15-Math.min(.15,e.hitmarker*.5)})`,e.scoped!==this.lastScoped&&(this.lastScoped=e.scoped,this.scopeEl.classList.toggle("show",e.scoped),this.hud.classList.toggle("scoped",e.scoped)),this.fpsAccum+=window.__frameDt??.016,this.fpsFrames++,this.fpsAccum>.4&&(this.displayedFps=Math.round(this.fpsFrames/this.fpsAccum),this.fpsAccum=0,this.fpsFrames=0,this.$("#fpsText").textContent=`${this.displayedFps}fps`,this.$("#pingText").textContent=`${8+Math.round(Math.random()*4)}ms`);const h=this.$("#statAcc");h.textContent=e.accuracy>0?`${Math.round(e.accuracy*100)}%`:"—",this.$("#statTtk").textContent=e.bestTTK>0?`${e.bestTTK.toFixed(2)}s`:"—",this.$("#statStreak").textContent=String(e.streak)}setPrompt(e){const t=this.$("#centerPrompt");t.textContent=e??"",t.classList.toggle("show",!!e)}toast(e,t=!1){const n=this.$("#toast");n.querySelector("span").textContent=e,n.classList.remove("show","crit"),n.offsetWidth,n.classList.add("show"),n.classList.toggle("crit",t),this.killToastTimer=window.setTimeout(()=>n.classList.remove("show"),1200)}killfeed(e,t=!1){const n=this.$("#killfeed"),s=document.createElement("div");for(s.className=`kill-row${t?" crit":""}`,s.innerHTML=e,n.appendChild(s);n.children.length>5;)n.removeChild(n.firstElementChild);window.setTimeout(()=>{s.classList.add("fade"),window.setTimeout(()=>s.remove(),400)},3600)}damageFlash(e){const t=this.$("#damageVignette");t.style.opacity=String(Math.min(.85,e)),setTimeout(()=>{t.style.opacity="0"},90)}hitFlash(){const e=this.$("#hitFlash");e.classList.remove("show"),e.offsetWidth,e.classList.add("show")}destroy(){window.clearTimeout(this.killToastTimer),this.hud.remove()}}function zc(i){const e=Math.max(0,Math.floor(i)),t=Math.floor(e/86400),n=Math.floor(e%86400/3600),s=Math.floor(e%3600/60);return t>0?`${t}d ${n}h ${s}m`:n>0?`${n}h ${s}m`:`${s}m`}const Pr=[{key:"sensitivity",label:"Sensitivity",min:.1,max:3,step:.05,hint:"Mouse look speed. Rivals players usually sit around 0.8–1.4.",format:i=>i.toFixed(2)},{key:"adsSensitivity",label:"ADS sensitivity",min:.3,max:1.6,step:.05,hint:"Multiplier while aiming down sights.",format:i=>`×${i.toFixed(2)}`},{key:"fov",label:"Field of view",min:70,max:120,step:1,hint:"Rivals default is 100. 90–100 for duels, 105–110 for open arenas.",format:i=>`${i}°`},{key:"crosshairGap",label:"Crosshair gap",min:0,max:14,step:1,format:i=>`${i}px`},{key:"crosshairThickness",label:"Crosshair thickness",min:1,max:4,step:1,format:i=>`${i}px`},{key:"masterVolume",label:"Master volume",min:0,max:1,step:.01,format:i=>`${Math.round(i*100)}%`},{key:"sfxVolume",label:"SFX volume",min:0,max:1,step:.01,format:i=>`${Math.round(i*100)}%`}],Yv=[{key:"autoSprint",label:"Auto sprint",hint:"Always sprint like every Rivals player does."},{key:"easySlide",label:"Easy slide",hint:"Tap crouch while running to slide."},{key:"dynamicCrosshair",label:"Dynamic crosshair",hint:"Gap follows your weapon spread."},{key:"crosshairDot",label:"Crosshair dot"},{key:"crosshairOutline",label:"Crosshair outline",hint:"Keeps the reticle readable on white walls."},{key:"cameraShake",label:"Camera shake"},{key:"viewmodelSway",label:"Viewmodel sway"},{key:"showDamageNumbers",label:"Damage numbers"},{key:"damageFlash",label:"Damage flashing"},{key:"showBlood",label:"Show blood"},{key:"showFps",label:"Show FPS / ping"},{key:"showScoreboardHints",label:"Show hotkey hints"},{key:"invertY",label:"Invert Y axis"},{key:"botsEnabled",label:"Duel bots",hint:"Turn off for a pure shooting range."}];class $v{root;layer;callbacks;settings;save;screens={};returnScreen="main";current="none";scoreOpen=!1;scoreEl;constructor(e,t,n,s){this.root=e,this.settings=t,this.save=n,this.callbacks=s,this.layer=document.createElement("div"),this.layer.className="menu-layer",this.layer.innerHTML=this.templates(),e.appendChild(this.layer);for(const a of Array.from(this.layer.querySelectorAll(".screen")))a.id&&(this.screens[a.id.replace("scr-","")]=a);this.scoreEl=this.layer.querySelector("#scr-score"),this.bind(),this.syncSettings(),this.syncLoadout()}get isOpen(){return this.current!=="none"}get screen(){return this.current}templates(){const e=a=>`
      <div class="setting">
        <label>${a.label}</label>
        <output data-out="${String(a.key)}">–</output>
        <input type="range" data-key="${String(a.key)}" data-kind="range" min="${a.min}" max="${a.max}" step="${a.step}" />
        ${a.hint?`<span class="hint">${a.hint}</span>`:""}
      </div>`,t=a=>`
      <div class="setting">
        <label>${a.label}</label>
        <button class="toggle" data-key="${String(a.key)}" data-kind="toggle" aria-label="${a.label}"></button>
        ${a.hint?`<span class="hint">${a.hint}</span>`:""}
      </div>`,n=(a,r)=>`<div class="wc-stat"><span>${a}</span><b>${r}</b></div>`,s=(a,r)=>{const o=on[r];return`
        <button class="weapon-card" data-slot="${a}" data-weapon="${r}">
          <span class="wc-cost">${o.keys===0?"FREE":`${o.keys} KEYS`}</span>
          <div class="wc-top">
            <span class="wc-icon">${Qn(r,30)}</span>
            <span class="wc-name">${o.name}</span>
          </div>
          <div class="wc-desc">${o.description}</div>
          <div class="wc-stats">
            ${n(o.ranged?"Damage":"Melee",o.ranged?o.id==="shotgun"?`${o.damage}×${o.pellets}`:`${o.damage}`:`${o.damage}`)}
            ${n("Fire rate",`${(1/o.fireDelay).toFixed(1)}/s`)}
            ${n("Ammo",Number.isFinite(o.magSize)?`${o.magSize} / ${o.reserve}`:"∞")}
            ${n("Move",`${o.moveMult>=1?"+":""}${Math.round((o.moveMult-1)*100)}%`)}
          </div>
        </button>`};return`
      <!-- MAIN -->
      <div class="screen" id="scr-main">
        <div class="screen-inner">
          <div class="menu-hero">
            <div>
              <div class="brand">
                <div class="brand-kicker">ROBLOX RIVALS · FAN RECREATION</div>
                <div class="brand-logo">RIV<span>Λ</span>LS</div>
                <div class="brand-sub">
                  The training range, ported to your browser. Slide-jump, strafe, double-jump and duel
                  bots on a fully recreated white-tile arena. No account, no server, no download — it
                  runs entirely in this tab.
                </div>
                <div class="brand-tags">
                  <span class="tag">Slide jumping</span>
                  <span class="tag">Bhop physics</span>
                  <span class="tag">Sniper scopes</span>
                  <span class="tag dim">No backend</span>
                  <span class="tag dim">GitHub Pages</span>
                </div>
              </div>
              <div class="menu-actions">
                <button class="btn btn-primary" data-act="play">Enter the range</button>
                <div class="btn-row">
                  <button class="btn btn-ghost btn-small" data-act="loadout-main" style="flex:1">Loadout</button>
                  <button class="btn btn-ghost btn-small" data-act="settings-main" style="flex:1">Settings</button>
                </div>
              </div>
              <div class="site-foot">
                <span>Fan-made. Not affiliated with Roblox Corporation or the RIVALS developers.</span>
                <span>v1.0 · static build</span>
              </div>
            </div>

            <div class="panel">
              <h3>Controls</h3>
              <div class="controls-list">
                <kbd>WASD</kbd><span>Move (auto-sprint is on)</span>
                <kbd>Mouse</kbd><span>Aim · LMB fire · RMB aim / scope</span>
                <kbd>C / Ctrl</kbd><span>Slide (hold while sprinting)</span>
                <kbd>Space</kbd><span>Jump — press again with Fists for a double jump</span>
                <kbd>1–4</kbd><span>Weapons · wheel cycles</span>
                <kbd>R</kbd><span>Reload</span>
                <kbd>F</kbd><span>Quick melee</span>
                <kbd>G</kbd><span>Quick utility (grenade)</span>
                <kbd>Tab</kbd><span>Scoreboard</span>
                <kbd>Esc</kbd><span>Pause &amp; settings</span>
              </div>
              <h3 style="margin-top:16px">Movement tech</h3>
              <div class="controls-list">
                <kbd>C → Space</kbd><span>Slide-jump — keeps ~all momentum</span>
                <kbd>Ramp + jump</kbd><span>Ramp super-jump</span>
                <kbd>Grenade</kbd><span>Grenade-jump (no self-damage)</span>
                <kbd>Hold Space</kbd><span>Bunny-hop chain on landing</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- PAUSE -->
      <div class="screen" id="scr-pause">
        <div class="screen-inner" style="display:flex;justify-content:center">
          <div class="panel pause-card">
            <h2>PAUSED</h2>
            <p>Your session is still live. Bots are frozen while this menu is open.</p>
            <div class="pause-stats" id="pauseStats">
              <div class="pause-stat"><span>Eliminations</span><b data-ps="kills">0</b></div>
              <div class="pause-stat"><span>Accuracy</span><b data-ps="acc">—</b></div>
              <div class="pause-stat"><span>Best TTK</span><b data-ps="ttk">—</b></div>
            </div>
            <div class="menu-actions" style="max-width:none;margin-top:10px">
              <button class="btn btn-primary" data-act="resume">Resume</button>
              <div class="btn-row">
                <button class="btn btn-ghost btn-small" data-act="loadout-pause" style="flex:1">Loadout</button>
                <button class="btn btn-ghost btn-small" data-act="settings-pause" style="flex:1">Settings</button>
              </div>
              <div class="btn-row">
                <button class="btn btn-ghost btn-small" data-act="restart" style="flex:1">Restart session</button>
                <button class="btn btn-ghost btn-small" data-act="quit" style="flex:1">Main menu</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- SETTINGS -->
      <div class="screen" id="scr-settings">
        <div class="screen-inner">
          <div class="panel">
            <h2 style="font-size:12px;letter-spacing:3px;color:#ffc531;font-weight:900;margin-bottom:14px">SETTINGS</h2>
            <div class="settings-grid">
              <div class="settings-col">
                ${Pr.map(e).join("")}
                <div class="setting">
                  <label>Crosshair colour</label>
                  <input type="color" data-key="crosshairColor" data-kind="color" />
                  <span class="hint">Cyan or green reads best on the white tiles.</span>
                </div>
              </div>
              <div class="settings-col">
                ${Yv.map(t).join("")}
                <div class="setting">
                  <label>Bot difficulty</label>
                  <select class="select" data-key="botDifficulty" data-kind="select">
                    <option value="0">Rookie</option>
                    <option value="1">Easy</option>
                    <option value="2">Rivals player</option>
                    <option value="3">Diamond</option>
                  </select>
                  <span class="hint">Applies immediately.</span>
                </div>
                <div class="setting">
                  <label>Bot count</label>
                  <select class="select" data-key="botCount" data-kind="select">
                    <option value="1">1</option><option value="2">2</option>
                    <option value="3">3</option><option value="4">4</option>
                    <option value="5">5</option><option value="6">6</option>
                  </select>
                  <span class="hint">Applies immediately.</span>
                </div>
                <div class="setting">
                  <label>Quality</label>
                  <select class="select" data-key="quality" data-kind="select">
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                  <span class="hint">Shadows and render scale.</span>
                </div>
              </div>
            </div>
            <div class="settings-actions">
              <button class="btn btn-ghost btn-small" data-act="defaults">Reset defaults</button>
              <div class="btn-row">
                <button class="btn btn-primary btn-small" data-act="close-settings">Done</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- LOADOUT -->
      <div class="screen" id="scr-loadout">
        <div class="screen-inner">
          <div class="panel">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
              <h2 style="font-size:12px;letter-spacing:3px;color:#ffc531;font-weight:900">LOADOUT</h2>
              <span style="font-size:9px;color:rgba(255,255,255,.35);letter-spacing:1px">EVERY WEAPON IS UNLOCKED IN TRAINING</span>
            </div>
            <div class="loadout-grid">
              <div class="loadout-col"><h3>Primary</h3>${Pv.map(a=>s("primary",a)).join("")}</div>
              <div class="loadout-col"><h3>Secondary</h3>${Lv.map(a=>s("secondary",a)).join("")}</div>
              <div class="loadout-col"><h3>Melee</h3>${Dv.map(a=>s("melee",a)).join("")}</div>
              <div class="loadout-col"><h3>Utility</h3>${Iv.map(a=>s("utility",a)).join("")}</div>
            </div>
            <div class="settings-actions">
              <span style="font-size:9px;color:rgba(255,255,255,.35)">Fists grant a double jump · Knife is the fastest movement bonus</span>
              <button class="btn btn-primary btn-small" data-act="close-loadout">Done</button>
            </div>
          </div>
        </div>
      </div>

      <!-- DEATH -->
      <div class="screen" id="scr-death">
        <div class="screen-inner" style="display:flex;justify-content:center">
          <div class="panel pause-card" style="text-align:center">
            <h2 style="color:#ff5b52">ELIMINATED</h2>
            <p id="deathSub">A bot got you. Respawn and keep the streak alive.</p>
            <div class="menu-actions" style="max-width:none">
              <button class="btn btn-primary" data-act="respawn">Respawn</button>
              <button class="btn btn-ghost btn-small" data-act="quit">Main menu</button>
            </div>
          </div>
        </div>
      </div>

      <!-- SCOREBOARD -->
      <div class="screen" id="scr-score" style="background:rgba(6,9,14,.55);backdrop-filter:blur(3px)">
        <div class="panel scoreboard">
          <h2>SCOREBOARD</h2>
          <table class="score-table">
            <thead><tr><th>Player</th><th class="num">Elims</th><th class="num">Deaths</th><th class="num">Score</th></tr></thead>
            <tbody id="scoreBody"></tbody>
          </table>
        </div>
      </div>
    `}bind(){this.layer.addEventListener("click",e=>{const t=e.target,n=t.closest("[data-act]");if(n){switch(n.dataset.act){case"play":this.callbacks.onPlay();break;case"resume":this.callbacks.onResume();break;case"restart":this.callbacks.onRestart();break;case"quit":this.callbacks.onQuit();break;case"respawn":this.callbacks.onRespawn();break;case"settings-main":this.show("settings","main");break;case"settings-pause":this.show("settings","pause");break;case"loadout-main":this.show("loadout","main");break;case"loadout-pause":this.show("loadout","pause");break;case"close-settings":this.show(this.returnScreen,"main");break;case"close-loadout":this.show(this.returnScreen,"main");break;case"defaults":this.resetDefaults();break}return}const s=t.closest(".weapon-card");if(s){const r=s.dataset.slot,o=s.dataset.weapon;r&&o&&(this.callbacks.onLoadout(r,o),this.syncLoadout());return}const a=t.closest('[data-kind="toggle"]');if(a){const r=a.dataset.key,o=!this.settings[r];this.callbacks.onSettings({[r]:o}),a.classList.toggle("on",o)}}),this.layer.addEventListener("input",e=>{const t=e.target,n=t.dataset.key,s=t.dataset.kind;if(n)if(s==="range"){const a=Number(t.value),r=this.layer.querySelector(`[data-out="${n}"]`),o=Pr.find(l=>l.key===n);r&&o?.format&&(r.textContent=o.format(a)),this.callbacks.onSettings({[n]:a})}else s==="color"&&this.callbacks.onSettings({crosshairColor:t.value})}),this.layer.addEventListener("change",e=>{const t=e.target,n=t.dataset.key;n&&(n==="quality"?this.callbacks.onSettings({quality:t.value}):this.callbacks.onSettings({[n]:Number(t.value)}))})}resetDefaults(){const e={sensitivity:1,adsSensitivity:.85,fov:100,crosshairColor:"#ffffff",crosshairGap:5,crosshairThickness:2,crosshairDot:!0,crosshairOutline:!0,dynamicCrosshair:!0,autoSprint:!0,easySlide:!0,masterVolume:.85,sfxVolume:1,cameraShake:!0,viewmodelSway:!0,showDamageNumbers:!0,damageFlash:!0,showBlood:!0,showFps:!0,showScoreboardHints:!0,invertY:!1,quality:"high"};this.callbacks.onSettings(e),this.syncSettings()}syncSettings(){for(const e of Array.from(this.layer.querySelectorAll("[data-key]"))){const t=e.dataset.key,n=e.dataset.kind,s=this.settings[t];if(n==="range"&&e instanceof HTMLInputElement){e.value=String(s);const a=Pr.find(o=>o.key===t),r=this.layer.querySelector(`[data-out="${t}"]`);r&&a?.format&&(r.textContent=a.format(Number(s)))}else n==="toggle"?e.classList.toggle("on",!!s):(n==="color"&&e instanceof HTMLInputElement||n==="select"&&e instanceof HTMLSelectElement)&&(e.value=String(s))}}syncLoadout(){for(const e of Array.from(this.layer.querySelectorAll(".weapon-card"))){const t=e.dataset.slot,n=e.dataset.weapon;e.classList.toggle("selected",this.settings.loadout[t]===n)}}updateSave(e){this.save=e}show(e,t="main"){(e==="settings"||e==="loadout")&&(this.returnScreen=t),e!=="settings"&&e!=="loadout"&&(this.returnScreen=e),e==="settings"&&this.syncSettings(),e==="loadout"&&this.syncLoadout(),this.current=e;for(const n of Object.keys(this.screens))this.screens[n].classList.toggle("show",n===e)}hide(){this.current="none";for(const e of Object.keys(this.screens))this.screens[e].classList.remove("show");this.scoreOpen=!1,this.scoreEl.classList.remove("show")}back(){return this.current==="settings"||this.current==="loadout"?(this.show(this.returnScreen,this.returnScreen),!0):this.current==="pause"?(this.callbacks.onResume(),!0):!1}updatePauseStats(e=0,t=0,n=0){const s=this.layer.querySelector('[data-ps="kills"]'),a=this.layer.querySelector('[data-ps="acc"]'),r=this.layer.querySelector('[data-ps="ttk"]');s&&(s.textContent=String(e)),a&&(a.textContent=t>0?`${Math.round(t*100)}%`:"—"),r&&(r.textContent=n>0?`${n.toFixed(2)}s`:"—")}showDeath(e){const t=this.layer.querySelector("#deathSub");t&&(t.textContent=e),this.show("death")}setScoreboard(e){const t=this.layer.querySelector("#scoreBody");t&&(t.innerHTML=e.map(n=>`<tr class="${n.you?"you":""}${n.alive?"":" dead"}">
          <td>${jv(n.name)}</td>
          <td class="num">${n.kills}</td>
          <td class="num">${n.deaths}</td>
          <td class="num">${Math.round(n.score)}</td>
        </tr>`).join(""))}toggleScoreboard(e,t){return this.scoreOpen=t??!this.scoreOpen,this.setScoreboard(e),this.scoreEl.classList.toggle("show",this.scoreOpen),this.scoreOpen}get scoreboardOpen(){return this.scoreOpen}destroy(){this.layer.remove()}}function jv(i){return i.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`)}const Ns=document.getElementById("app");if(!Ns)throw new Error("Missing #app");const Oc=document.getElementById("loader"),Je=og(),Te=Je.settings,Ct=new Zm({antialias:!0,powerPreference:"high-performance"});Ct.setPixelRatio(Math.min(window.devicePixelRatio||1,2));Ct.setSize(window.innerWidth,window.innerHeight);Ct.shadowMap.enabled=!0;Ct.shadowMap.type=Vc;Ct.toneMapping=qc;Ct.toneMappingExposure=1.02;Ct.outputColorSpace=Lt;Ct.domElement.setAttribute("tabindex","0");Ct.domElement.setAttribute("aria-label","RIVALS training range");Ns.insertBefore(Ct.domElement,Ns.firstChild);const Ai=new Jm,mt=new tn(Te.fov,window.innerWidth/window.innerHeight,.02,1400);mt.rotation.order="YXZ";Ai.add(mt);const Mn=Tg(Ai),Vs=new Ag(Mn.boxes),nt=new Lg(Vs,new w(Mn.spawn[0],Mn.spawn[1],Mn.spawn[2]));nt.yaw=0;const yn=$g();mt.add(yn.group);yn.group.visible=!1;const ri=dv(Ai),wt=_v(),qt=Rv(Ai,Mn.botSpawns,{count:Te.botCount,difficulty:Te.botDifficulty});qt.setEnabled(Te.botsEnabled);const kc=new w,Kv=new w(0,-1,0);qt.setGroundSampler((i,e,t)=>{kc.set(i,t+2.5,e);const n=Vs.raycast(kc,Kv,14);return n?n.point.y:null});qt.setWorldRaycast((i,e,t)=>{const n=Vs.raycast(i,e,t);return n?n.dist:null});const It=new Nv({camera:mt,player:nt,bots:qt,effects:ri,audio:wt,viewmodel:yn,world:Vs,scene:Ai},Te.loadout),Zt=new Xv(Ns);Zt.show(!1);Zt.setMeta("United Kingdom",Je.elims);let St="menu",Fs=0,vi=1;const Ze={elims:0,deaths:0,streak:0,bestStreak:Je.bestStreak,startTime:0,elapsed:0,bestTTK:0},wo=new Map;function Xo(i){let e=wo.get(i);return e||(e={kills:0,deaths:0},wo.set(i,e)),e}const bt=new $v(Ns,Te,Je,{onPlay:()=>To(!0),onResume:()=>Lh(),onRestart:()=>To(!1),onQuit:()=>Qv(),onRespawn:()=>jo(),onSettings:i=>Zv(i),onLoadout:(i,e)=>Jv(i,e)});bt.show("main");ri.setBloodEnabled(Te.showBlood);ri.setNumbersEnabled(Te.showDamageNumbers);yn.setSwayScale(Te.viewmodelSway?1:0);document.querySelector("#gearBtn")?.addEventListener("click",()=>{St==="playing"&&$o(),bt.show("settings",St==="paused"?"pause":"main")});function Zv(i){Object.assign(Te,i),Je.settings=Te,Yo(),Ph(),Zt.setStyleSettings({color:Te.crosshairColor,gap:Te.crosshairGap,thickness:Te.crosshairThickness,dot:Te.crosshairDot,outline:Te.crosshairOutline,dynamic:Te.dynamicCrosshair,showFps:Te.showFps,showHints:Te.showScoreboardHints}),qt.setEnabled(Te.botsEnabled),qt.setDifficulty(Te.botDifficulty),i.botCount!==void 0&&qt.setCount(i.botCount),ri.setBloodEnabled(Te.showBlood),ri.setNumbersEnabled(Te.showDamageNumbers),yn.setSwayScale(Te.viewmodelSway?1:0),Gs(()=>Je)}function Jv(i,e){Te.loadout[i]=e,Je.settings=Te,It.setLoadout(i,e),bt.syncLoadout(),Gs(()=>Je)}function Yo(){wt.setMasterVolume(Te.masterVolume),wt.setSfxVolume(Te.sfxVolume),wt.setMusicVolume(Te.musicVolume)}function Ph(){Ct.shadowMap.enabled=Te.quality!=="low",Ao()}Yo();Ph();Zt.setStyleSettings({color:Te.crosshairColor,gap:Te.crosshairGap,thickness:Te.crosshairThickness,dot:Te.crosshairDot,outline:Te.crosshairOutline,dynamic:Te.dynamicCrosshair,showFps:Te.showFps,showHints:Te.showScoreboardHints});const Xt=new ag(Ct.domElement);Xt.onLockChange=i=>{!i&&St==="playing"&&$o()};Ct.domElement.addEventListener("click",()=>{St==="playing"&&!Xt.isLocked&&Xt.requestLock()});nt.events={onJump:()=>wt.jump(),onDoubleJump:()=>wt.doubleJump(),onLand:i=>wt.land(i),onSlide:()=>wt.slide(),onFootstep:i=>wt.footstep(i)};let Ps=0;It.onShake=i=>{Te.cameraShake&&(Ps=Math.min(1.4,Ps+i))};It.onKill=(i,e,t)=>{Ze.elims+=1,Ze.streak+=1,Ze.bestStreak=Math.max(Ze.bestStreak,Ze.streak),Je.elims+=1,Je.kills+=1;const n=t.id;Je.mastery[n]=(Je.mastery[n]??0)+1,Je.bestStreak=Math.max(Je.bestStreak,Ze.bestStreak),Xo(i.id).deaths+=1,Zt.toast(e?"HEADSHOT ELIMINATED":`ELIMINATED ${i.name}`,e),Zt.killfeed(`<b>You</b> · ${t.name} → <b>${d_(i.name)}</b>${e?" ✦":""}`,e),Ze.bestTTK=It.snapshot().bestTTK,e&&Ze.streak>=3&&wt.hitmarkerKill(),Gs(()=>Je)};qt.onBotShot=(i,e)=>{ri.tracer(i,e,16764792,.012);const t=nt.eye(a_),n=r_.copy(e).sub(i),s=n.length();if(s>.01){n.multiplyScalar(1/s);const a=ln(o_.copy(t).sub(i).dot(n),0,s);l_.copy(i).addScaledVector(n,a).distanceTo(t)<1.9&&wt.whizz()}wt.shot("handgun")};qt.onPlayerHit=(i,e)=>{if(!(St!=="playing"||Fs>0)&&(nt.takeDamage(i),Zt.damageFlash(.35+i/100),Te.damageFlash&&Zt.hitFlash(),wt.damageTaken(),!nt.alive)){let t=null;for(const n of qt.bots){const s=n.pos.distanceTo(e);(!t||s<t.dist)&&(t={id:n.id,dist:s})}t&&(Xo(t.id).kills+=1),Dh()}};function To(i){wt.unlock(),wt.ambient(!0),Yo(),St="playing",Ze.startTime=performance.now(),Ze.elapsed=0,Ze.bestTTK=0,Fs=1.6,Xt.resetButtons(),i&&(Ze.elims=0,Ze.deaths=0,Ze.streak=0),nt.respawn(new w(Mn.spawn[0],Mn.spawn[1]+.2,Mn.spawn[2])),nt.yaw=0,It.respawnReset(),It.resetStats(),qt.reset(),wo.clear(),Zt.show(!0),bt.hide(),bt.toggleScoreboard([],!1),yn.group.visible=!0,Xt.requestLock()}function Lh(){St==="paused"&&(St="playing",bt.hide(),Xt.resetButtons(),Xt.requestLock())}function $o(){if(St!=="playing")return;St="paused";const i=It.snapshot(),e=i.shots>0?i.hits/i.shots:0;bt.show("pause"),bt.updatePauseStats(Ze.elims,e,i.bestTTK),yn.group.visible=!0,wt.ambient(!1),Je.playtime+=Ze.elapsed,Ze.elapsed=0,Gs(()=>Je)}function Qv(){St==="playing"&&(Je.playtime+=Ze.elapsed,Ze.elapsed=0),St="menu",Xt.exitLock(),bt.hide(),bt.show("main"),Zt.show(!1),yn.group.visible=!1,wt.ambient(!1),qa(Je)}function Dh(){St!=="dead"&&(St="dead",Ze.deaths+=1,Ze.streak=0,Je.deaths+=1,Je.bestStreak=Math.max(Je.bestStreak,Ze.bestStreak),wt.damageTaken(),bt.showDeath("A bot got you. Respawn and keep the streak alive."),Xt.exitLock(),Zt.show(!1),Gs(()=>Je))}function jo(){nt.respawn(new w(Mn.spawn[0],Mn.spawn[1]+.2,Mn.spawn[2])),nt.yaw=0,It.respawnReset(),qt.reset(),Fs=1.6,Xt.resetButtons(),St="playing",bt.hide(),Zt.show(!0),yn.group.visible=!0,Xt.requestLock()}window.addEventListener("keydown",i=>{if(i.code==="Tab"){if(i.preventDefault(),i.repeat)return;(St==="playing"||St==="paused")&&bt.toggleScoreboard(Ko());return}i.code==="Escape"&&(bt.screen==="settings"||bt.screen==="loadout"?(bt.back(),i.preventDefault()):bt.screen==="pause"&&(Lh(),i.preventDefault())),i.code==="Enter"&&St==="dead"&&jo()});window.addEventListener("keyup",i=>{i.code==="Tab"&&bt.scoreboardOpen&&bt.toggleScoreboard(Ko(),!1)});function Ko(){const i=e_(),e=[{name:`${Je.name}`,kills:Ze.elims,deaths:Ze.deaths,score:Ze.elims*100+i*50,you:!0,alive:nt.alive}];for(const t of qt.bots){const n=Xo(t.id);e.push({name:t.name,kills:n.kills,deaths:n.deaths,score:n.kills*100+(t.alive?25:0),you:!1,alive:t.alive})}return e.sort((t,n)=>n.score-t.score),e}function e_(){const i=It.snapshot();return i.shots>0?i.hits/i.shots:0}let wa=Te.fov,Lr=0;function t_(i){const e=It.adsAmount,t=Th(Te.fov,It.weapon.adsFov,e);wa=yi(wa,t,14,i),Math.abs(mt.fov-wa)>.005&&(mt.fov=wa,mt.updateProjectionMatrix()),window.__fov=mt.fov,nt.eyePosition(mt.position),Ps=yi(Ps,0,7.5,i);const n=Te.cameraShake?Ps:0,s=(Math.random()*2-1)*n*.007,a=(Math.random()*2-1)*n*.009,r=(Math.random()*2-1)*n*.012;mt.rotation.y=nt.yaw+nt.recoilYaw+s,mt.rotation.x=ln(nt.pitch+nt.recoilPitch+a,-re.pitchLimit,re.pitchLimit);const l=-Xt.snapshot().right*.008-(nt.sliding?.045:0)-(nt.sprinting?.008:0)+r;Lr=yi(Lr,l,9,i),mt.rotation.z=Lr}let Dr=0,Bc=!1;function n_(){const i=Te.quality==="low"?1:Te.quality==="medium"?1.3:2;return Math.min(window.devicePixelRatio||1,i)}function Ao(){Ct.setPixelRatio(n_()*vi),Ct.setSize(window.innerWidth,window.innerHeight)}function i_(i){Dr+=i,!(Dr<2.5)&&(Dr=0,Ls<46&&vi>.66?(vi=Math.max(.66,vi-.17),Ao()):Ls<32&&!Bc?(Bc=!0,Ct.shadowMap.enabled=!1):Ls>58&&vi<1&&(vi=Math.min(1,vi+.11),Ao()))}let Ta=0;function s_(i){Ta+=i*.055;const e=26,t=Math.sin(Ta)*e,n=Math.cos(Ta)*e+6,s=8.5+Math.sin(Ta*.7)*1.4;mt.position.set(t,s,n),mt.lookAt(0,2.4,0),mt.rotation.z=0,Math.abs(mt.fov-Te.fov)>.01&&(mt.fov=Te.fov,mt.updateProjectionMatrix()),window.__fov=mt.fov}let Hc=performance.now(),Aa=0,Ir=0,Ra=0,Ls=60;const a_=new w,r_=new w,o_=new w,l_=new w;function Ih(i){requestAnimationFrame(Ih);const e=(i-Hc)/1e3;Hc=i;const t=Math.min(Math.max(e,0),re.maxFrameDelta);Ir++,Ra+=e,Ra>.5&&(Ls=Math.round(Ir/Ra),Ir=0,Ra=0);const n=Xt.snapshot();if(window.__frameDt=t,St==="playing"){const s=Th(1,Te.adsSensitivity,It.adsAmount);if(nt.applyLook(n.mouseDX,n.mouseDY,re.sensBase*Te.sensitivity,s,Te.invertY),n.emotePressed){const c=["GG!","NICE SHOT!","EZ","ON TOP!","TOO FAST!"];Zt.toast(c[Math.floor(Math.random()*c.length)],!0),yn.melee(),wt.meleeSwing()}const a={moveMult:It.weapon.moveMult,doubleJump:It.weapon.doubleJump,autoSprint:Te.autoSprint,easySlide:Te.easySlide};Aa+=t;let r=0;const o={...n};for(;Aa>=re.fixedStep&&r<8;)nt.update(re.fixedStep,o,a),Aa-=re.fixedStep,r++,o.jumpPressed=!1,o.crouchPressed=!1;r===8&&(Aa=0),It.update(t,n,s);const l=nt.sliding?.55:nt.crouching?.75:1.15;qt.update(t,nt.pos,nt.alive,l),Fs=Math.max(0,Fs-t),t_(t),ri.update(t,mt),i_(t),Ze.elapsed+=t,Zt.update(c_()),bt.scoreboardOpen&&bt.setScoreboard(Ko()),nt.pos.y<-20&&jo()}else s_(t),ri.update(t,mt),St==="menu"&&(yn.group.visible=!1);Ct.render(Ai,mt),Xt.endFrame()}function c_(i){const e=It.snapshot(),t=Je.mastery[e.weapon.id]??0,n=e.shots>0?e.hits/e.shots:0;return{health:nt.health,maxHealth:re.maxHealth,weapon:e.weapon,ammo:e.ammo,reserve:e.reserve,reloading:e.reloading,reloadT:e.reloadT,slots:e.slots,elims:t,masteryTarget:1e4,playtime:Je.playtime+Ze.elapsed,playtimeTarget:172800,rank:h_(t),xpMult:1,fps:Ls,ping:8,region:"United Kingdom",eliminationsSession:Ze.elims,streak:Ze.streak,scoped:e.scoped,spread:e.spread,hitmarker:e.hitmarker,hitmarkerCrit:e.hitmarkerCrit,killToast:null,damageNumbersEnabled:Te.showDamageNumbers,accuracy:n,dps:0,bestTTK:e.bestTTK,sessionTime:Ze.elapsed,showFps:Te.showFps}}function h_(i){return i>=7500?"Prime":i>=1500?"Diamond":i>=250?"Gold":i>=75?"Silver":"Bronze"}window.addEventListener("resize",()=>{mt.aspect=window.innerWidth/window.innerHeight,mt.updateProjectionMatrix(),Ct.setSize(window.innerWidth,window.innerHeight)});window.addEventListener("beforeunload",()=>{Je.settings=Te,qa(Je)});document.addEventListener("visibilitychange",()=>{document.hidden&&(St==="playing"&&$o(),qa(Je))});requestAnimationFrame(Ih);window.setTimeout(()=>{Oc?.classList.add("done"),window.setTimeout(()=>Oc?.remove(),600)},320);function d_(i){return i.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`)}window.__rivals={player:nt,weapons:It,bots:qt,world:Vs,scene:Ai,camera:mt,renderer:Ct,input:Xt,settings:Te,save:Je,session:Ze,start:()=>To(!0),mode:()=>St,teleport:(i,e,t)=>nt.setPosition(i,e,t),damagePlayer:i=>{nt.takeDamage(i),nt.alive||Dh()}};Je.bestTTK;
