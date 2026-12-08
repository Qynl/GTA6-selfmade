(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const a of s)if(a.type==="childList")for(const r of a.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&n(r)}).observe(document,{childList:!0,subtree:!0});function t(s){const a={};return s.integrity&&(a.integrity=s.integrity),s.referrerPolicy&&(a.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?a.credentials="include":s.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function n(s){if(s.ep)return;s.ep=!0;const a=t(s);fetch(s.href,a)}})();/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const rh="170",Qp=0,qh=1,e0=2,gf=1,t0=2,Li=3,Fi=0,Sn=1,Un=2,as=0,Ls=1,ns=2,Yh=3,Xh=4,n0=5,Cs=100,i0=101,s0=102,a0=103,r0=104,o0=200,l0=201,c0=202,h0=203,ic=204,sc=205,d0=206,u0=207,f0=208,p0=209,m0=210,g0=211,y0=212,v0=213,b0=214,ac=0,rc=1,oc=2,wa=3,lc=4,cc=5,hc=6,dc=7,oh=0,x0=1,S0=2,rs=0,M0=1,_0=2,w0=3,lh=4,E0=5,T0=6,A0=7,yf=300,Ea=301,Ta=302,ko=303,uc=304,Go=306,jn=1e3,yi=1001,fc=1002,Bn=1003,R0=1004,Dr=1005,en=1006,cl=1007,ss=1008,li=1009,vf=1010,bf=1011,pr=1012,ch=1013,Ns=1014,vi=1015,_r=1016,hh=1017,dh=1018,Aa=1020,xf=35902,Sf=1021,Mf=1022,On=1023,_f=1024,wf=1025,ga=1026,Ra=1027,uh=1028,fh=1029,Ef=1030,ph=1031,mh=1033,Mo=33776,_o=33777,wo=33778,Eo=33779,pc=35840,mc=35841,gc=35842,yc=35843,vc=36196,bc=37492,xc=37496,Sc=37808,Mc=37809,_c=37810,wc=37811,Ec=37812,Tc=37813,Ac=37814,Rc=37815,Cc=37816,Pc=37817,Lc=37818,Ic=37819,kc=37820,Dc=37821,To=36492,Nc=36494,Uc=36495,Tf=36283,Oc=36284,Fc=36285,zc=36286,C0=3200,P0=3201,gh=0,L0=1,is="",zt="srgb",La="srgb-linear",Wo="linear",Ct="srgb",Hs=7680,Kh=519,I0=512,k0=513,D0=514,Af=515,N0=516,U0=517,O0=518,F0=519,Bc=35044,Nr=35048,jh="300 es",ki=2e3,Do=2001;class Ia{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;const n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;const s=this._listeners[e];if(s!==void 0){const a=s.indexOf(t);a!==-1&&s.splice(a,1)}}dispatchEvent(e){if(this._listeners===void 0)return;const n=this._listeners[e.type];if(n!==void 0){e.target=this;const s=n.slice(0);for(let a=0,r=s.length;a<r;a++)s[a].call(this,e);e.target=null}}}const dn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Zh=1234567;const hr=Math.PI/180,mr=180/Math.PI;function Di(){const i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(dn[i&255]+dn[i>>8&255]+dn[i>>16&255]+dn[i>>24&255]+"-"+dn[e&255]+dn[e>>8&255]+"-"+dn[e>>16&15|64]+dn[e>>24&255]+"-"+dn[t&63|128]+dn[t>>8&255]+"-"+dn[t>>16&255]+dn[t>>24&255]+dn[n&255]+dn[n>>8&255]+dn[n>>16&255]+dn[n>>24&255]).toLowerCase()}function vn(i,e,t){return Math.max(e,Math.min(t,i))}function yh(i,e){return(i%e+e)%e}function z0(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function B0(i,e,t){return i!==e?(t-i)/(e-i):0}function dr(i,e,t){return(1-t)*i+t*e}function H0(i,e,t,n){return dr(i,e,1-Math.exp(-t*n))}function G0(i,e=1){return e-Math.abs(yh(i,e*2)-e)}function W0(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function $0(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function V0(i,e){return i+Math.floor(Math.random()*(e-i+1))}function q0(i,e){return i+Math.random()*(e-i)}function Y0(i){return i*(.5-Math.random())}function X0(i){i!==void 0&&(Zh=i);let e=Zh+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function K0(i){return i*hr}function j0(i){return i*mr}function Z0(i){return(i&i-1)===0&&i!==0}function J0(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Q0(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function em(i,e,t,n,s){const a=Math.cos,r=Math.sin,o=a(t/2),l=r(t/2),c=a((e+n)/2),h=r((e+n)/2),d=a((e-n)/2),u=r((e-n)/2),f=a((n-e)/2),g=r((n-e)/2);switch(s){case"XYX":i.set(o*h,l*d,l*u,o*c);break;case"YZY":i.set(l*u,o*h,l*d,o*c);break;case"ZXZ":i.set(l*d,l*u,o*h,o*c);break;case"XZX":i.set(o*h,l*g,l*f,o*c);break;case"YXY":i.set(l*f,o*h,l*g,o*c);break;case"ZYZ":i.set(l*g,l*f,o*h,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function ri(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Rt(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}const kt={DEG2RAD:hr,RAD2DEG:mr,generateUUID:Di,clamp:vn,euclideanModulo:yh,mapLinear:z0,inverseLerp:B0,lerp:dr,damp:H0,pingpong:G0,smoothstep:W0,smootherstep:$0,randInt:V0,randFloat:q0,randFloatSpread:Y0,seededRandom:X0,degToRad:K0,radToDeg:j0,isPowerOfTwo:Z0,ceilPowerOfTwo:J0,floorPowerOfTwo:Q0,setQuaternionFromProperEuler:em,normalize:Rt,denormalize:ri};class Je{constructor(e=0,t=0){Je.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(vn(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),s=Math.sin(t),a=this.x-e.x,r=this.y-e.y;return this.x=a*n-r*s+e.x,this.y=a*s+r*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class st{constructor(e,t,n,s,a,r,o,l,c){st.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,a,r,o,l,c)}set(e,t,n,s,a,r,o,l,c){const h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=a,h[5]=l,h[6]=n,h[7]=r,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,a=this.elements,r=n[0],o=n[3],l=n[6],c=n[1],h=n[4],d=n[7],u=n[2],f=n[5],g=n[8],y=s[0],p=s[3],m=s[6],S=s[1],M=s[4],b=s[7],P=s[2],A=s[5],_=s[8];return a[0]=r*y+o*S+l*P,a[3]=r*p+o*M+l*A,a[6]=r*m+o*b+l*_,a[1]=c*y+h*S+d*P,a[4]=c*p+h*M+d*A,a[7]=c*m+h*b+d*_,a[2]=u*y+f*S+g*P,a[5]=u*p+f*M+g*A,a[8]=u*m+f*b+g*_,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],s=e[2],a=e[3],r=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*r*h-t*o*c-n*a*h+n*o*l+s*a*c-s*r*l}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],a=e[3],r=e[4],o=e[5],l=e[6],c=e[7],h=e[8],d=h*r-o*c,u=o*l-h*a,f=c*a-r*l,g=t*d+n*u+s*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const y=1/g;return e[0]=d*y,e[1]=(s*c-h*n)*y,e[2]=(o*n-s*r)*y,e[3]=u*y,e[4]=(h*t-s*l)*y,e[5]=(s*a-o*t)*y,e[6]=f*y,e[7]=(n*l-c*t)*y,e[8]=(r*t-n*a)*y,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,a,r,o){const l=Math.cos(a),c=Math.sin(a);return this.set(n*l,n*c,-n*(l*r+c*o)+r+e,-s*c,s*l,-s*(-c*r+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(hl.makeScale(e,t)),this}rotate(e){return this.premultiply(hl.makeRotation(-e)),this}translate(e,t){return this.premultiply(hl.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const hl=new st;function Rf(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function No(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function tm(){const i=No("canvas");return i.style.display="block",i}const Jh={};function ir(i){i in Jh||(Jh[i]=!0,console.warn(i))}function nm(i,e,t){return new Promise(function(n,s){function a(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(a,t);break;default:n()}}setTimeout(a,t)})}function im(i){const e=i.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function sm(i){const e=i.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}const vt={enabled:!0,workingColorSpace:La,spaces:{},convert:function(i,e,t){return this.enabled===!1||e===t||!e||!t||(this.spaces[e].transfer===Ct&&(i.r=Ni(i.r),i.g=Ni(i.g),i.b=Ni(i.b)),this.spaces[e].primaries!==this.spaces[t].primaries&&(i.applyMatrix3(this.spaces[e].toXYZ),i.applyMatrix3(this.spaces[t].fromXYZ)),this.spaces[t].transfer===Ct&&(i.r=ya(i.r),i.g=ya(i.g),i.b=ya(i.b))),i},fromWorkingColorSpace:function(i,e){return this.convert(i,this.workingColorSpace,e)},toWorkingColorSpace:function(i,e){return this.convert(i,e,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===is?Wo:this.spaces[i].transfer},getLuminanceCoefficients:function(i,e=this.workingColorSpace){return i.fromArray(this.spaces[e].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,e,t){return i.copy(this.spaces[e].toXYZ).multiply(this.spaces[t].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}};function Ni(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function ya(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}const Qh=[.64,.33,.3,.6,.15,.06],ed=[.2126,.7152,.0722],td=[.3127,.329],nd=new st().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),id=new st().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);vt.define({[La]:{primaries:Qh,whitePoint:td,transfer:Wo,toXYZ:nd,fromXYZ:id,luminanceCoefficients:ed,workingColorSpaceConfig:{unpackColorSpace:zt},outputColorSpaceConfig:{drawingBufferColorSpace:zt}},[zt]:{primaries:Qh,whitePoint:td,transfer:Ct,toXYZ:nd,fromXYZ:id,luminanceCoefficients:ed,outputColorSpaceConfig:{drawingBufferColorSpace:zt}}});let Gs;class am{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{Gs===void 0&&(Gs=No("canvas")),Gs.width=e.width,Gs.height=e.height;const n=Gs.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=Gs}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=No("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const s=n.getImageData(0,0,e.width,e.height),a=s.data;for(let r=0;r<a.length;r++)a[r]=Ni(a[r]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Ni(t[n]/255)*255):t[n]=Ni(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let rm=0;class Cf{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:rm++}),this.uuid=Di(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let a;if(Array.isArray(s)){a=[];for(let r=0,o=s.length;r<o;r++)s[r].isDataTexture?a.push(dl(s[r].image)):a.push(dl(s[r]))}else a=dl(s);n.url=a}return t||(e.images[this.uuid]=n),n}}function dl(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?am.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let om=0;class pn extends Ia{constructor(e=pn.DEFAULT_IMAGE,t=pn.DEFAULT_MAPPING,n=yi,s=yi,a=en,r=ss,o=On,l=li,c=pn.DEFAULT_ANISOTROPY,h=is){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:om++}),this.uuid=Di(),this.name="",this.source=new Cf(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=a,this.minFilter=r,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Je(0,0),this.repeat=new Je(1,1),this.center=new Je(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new st,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==yf)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case jn:e.x=e.x-Math.floor(e.x);break;case yi:e.x=e.x<0?0:1;break;case fc:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case jn:e.y=e.y-Math.floor(e.y);break;case yi:e.y=e.y<0?0:1;break;case fc:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}pn.DEFAULT_IMAGE=null;pn.DEFAULT_MAPPING=yf;pn.DEFAULT_ANISOTROPY=1;class Lt{constructor(e=0,t=0,n=0,s=1){Lt.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,a=this.w,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s+r[12]*a,this.y=r[1]*t+r[5]*n+r[9]*s+r[13]*a,this.z=r[2]*t+r[6]*n+r[10]*s+r[14]*a,this.w=r[3]*t+r[7]*n+r[11]*s+r[15]*a,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,a;const l=e.elements,c=l[0],h=l[4],d=l[8],u=l[1],f=l[5],g=l[9],y=l[2],p=l[6],m=l[10];if(Math.abs(h-u)<.01&&Math.abs(d-y)<.01&&Math.abs(g-p)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+y)<.1&&Math.abs(g+p)<.1&&Math.abs(c+f+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const M=(c+1)/2,b=(f+1)/2,P=(m+1)/2,A=(h+u)/4,_=(d+y)/4,I=(g+p)/4;return M>b&&M>P?M<.01?(n=0,s=.707106781,a=.707106781):(n=Math.sqrt(M),s=A/n,a=_/n):b>P?b<.01?(n=.707106781,s=0,a=.707106781):(s=Math.sqrt(b),n=A/s,a=I/s):P<.01?(n=.707106781,s=.707106781,a=0):(a=Math.sqrt(P),n=_/a,s=I/a),this.set(n,s,a,t),this}let S=Math.sqrt((p-g)*(p-g)+(d-y)*(d-y)+(u-h)*(u-h));return Math.abs(S)<.001&&(S=1),this.x=(p-g)/S,this.y=(d-y)/S,this.z=(u-h)/S,this.w=Math.acos((c+f+m-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class lm extends Ia{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new Lt(0,0,e,t),this.scissorTest=!1,this.viewport=new Lt(0,0,e,t);const s={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:en,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const a=new pn(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);a.flipY=!1,a.generateMipmaps=n.generateMipmaps,a.internalFormat=n.internalFormat,this.textures=[];const r=n.count;for(let o=0;o<r;o++)this.textures[o]=a.clone(),this.textures[o].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,a=this.textures.length;s<a;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let n=0,s=e.textures.length;n<s;n++)this.textures[n]=e.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;const t=Object.assign({},e.texture.image);return this.texture.source=new Cf(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class zi extends lm{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class Pf extends pn{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Bn,this.minFilter=Bn,this.wrapR=yi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class cm extends pn{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Bn,this.minFilter=Bn,this.wrapR=yi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Mi{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,a,r,o){let l=n[s+0],c=n[s+1],h=n[s+2],d=n[s+3];const u=a[r+0],f=a[r+1],g=a[r+2],y=a[r+3];if(o===0){e[t+0]=l,e[t+1]=c,e[t+2]=h,e[t+3]=d;return}if(o===1){e[t+0]=u,e[t+1]=f,e[t+2]=g,e[t+3]=y;return}if(d!==y||l!==u||c!==f||h!==g){let p=1-o;const m=l*u+c*f+h*g+d*y,S=m>=0?1:-1,M=1-m*m;if(M>Number.EPSILON){const P=Math.sqrt(M),A=Math.atan2(P,m*S);p=Math.sin(p*A)/P,o=Math.sin(o*A)/P}const b=o*S;if(l=l*p+u*b,c=c*p+f*b,h=h*p+g*b,d=d*p+y*b,p===1-o){const P=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=P,c*=P,h*=P,d*=P}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=d}static multiplyQuaternionsFlat(e,t,n,s,a,r){const o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],d=a[r],u=a[r+1],f=a[r+2],g=a[r+3];return e[t]=o*g+h*d+l*f-c*u,e[t+1]=l*g+h*u+c*d-o*f,e[t+2]=c*g+h*f+o*u-l*d,e[t+3]=h*g-o*d-l*u-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,s=e._y,a=e._z,r=e._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),d=o(a/2),u=l(n/2),f=l(s/2),g=l(a/2);switch(r){case"XYZ":this._x=u*h*d+c*f*g,this._y=c*f*d-u*h*g,this._z=c*h*g+u*f*d,this._w=c*h*d-u*f*g;break;case"YXZ":this._x=u*h*d+c*f*g,this._y=c*f*d-u*h*g,this._z=c*h*g-u*f*d,this._w=c*h*d+u*f*g;break;case"ZXY":this._x=u*h*d-c*f*g,this._y=c*f*d+u*h*g,this._z=c*h*g+u*f*d,this._w=c*h*d-u*f*g;break;case"ZYX":this._x=u*h*d-c*f*g,this._y=c*f*d+u*h*g,this._z=c*h*g-u*f*d,this._w=c*h*d+u*f*g;break;case"YZX":this._x=u*h*d+c*f*g,this._y=c*f*d+u*h*g,this._z=c*h*g-u*f*d,this._w=c*h*d-u*f*g;break;case"XZY":this._x=u*h*d-c*f*g,this._y=c*f*d-u*h*g,this._z=c*h*g+u*f*d,this._w=c*h*d+u*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+r)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],s=t[4],a=t[8],r=t[1],o=t[5],l=t[9],c=t[2],h=t[6],d=t[10],u=n+o+d;if(u>0){const f=.5/Math.sqrt(u+1);this._w=.25/f,this._x=(h-l)*f,this._y=(a-c)*f,this._z=(r-s)*f}else if(n>o&&n>d){const f=2*Math.sqrt(1+n-o-d);this._w=(h-l)/f,this._x=.25*f,this._y=(s+r)/f,this._z=(a+c)/f}else if(o>d){const f=2*Math.sqrt(1+o-n-d);this._w=(a-c)/f,this._x=(s+r)/f,this._y=.25*f,this._z=(l+h)/f}else{const f=2*Math.sqrt(1+d-n-o);this._w=(r-s)/f,this._x=(a+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(vn(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,s=e._y,a=e._z,r=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+r*o+s*c-a*l,this._y=s*h+r*l+a*o-n*c,this._z=a*h+r*c+n*l-s*o,this._w=r*h-n*o-s*l-a*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const n=this._x,s=this._y,a=this._z,r=this._w;let o=r*e._w+n*e._x+s*e._y+a*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=r,this._x=n,this._y=s,this._z=a,this;const l=1-o*o;if(l<=Number.EPSILON){const f=1-t;return this._w=f*r+t*this._w,this._x=f*n+t*this._x,this._y=f*s+t*this._y,this._z=f*a+t*this._z,this.normalize(),this}const c=Math.sqrt(l),h=Math.atan2(c,o),d=Math.sin((1-t)*h)/c,u=Math.sin(t*h)/c;return this._w=r*d+this._w*u,this._x=n*d+this._x*u,this._y=s*d+this._y*u,this._z=a*d+this._z*u,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),a=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),a*Math.sin(t),a*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class E{constructor(e=0,t=0,n=0){E.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(sd.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(sd.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,s=this.z,a=e.elements;return this.x=a[0]*t+a[3]*n+a[6]*s,this.y=a[1]*t+a[4]*n+a[7]*s,this.z=a[2]*t+a[5]*n+a[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,a=e.elements,r=1/(a[3]*t+a[7]*n+a[11]*s+a[15]);return this.x=(a[0]*t+a[4]*n+a[8]*s+a[12])*r,this.y=(a[1]*t+a[5]*n+a[9]*s+a[13])*r,this.z=(a[2]*t+a[6]*n+a[10]*s+a[14])*r,this}applyQuaternion(e){const t=this.x,n=this.y,s=this.z,a=e.x,r=e.y,o=e.z,l=e.w,c=2*(r*s-o*n),h=2*(o*t-a*s),d=2*(a*n-r*t);return this.x=t+l*c+r*d-o*h,this.y=n+l*h+o*c-a*d,this.z=s+l*d+a*h-r*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,s=this.z,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s,this.y=a[1]*t+a[5]*n+a[9]*s,this.z=a[2]*t+a[6]*n+a[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,s=e.y,a=e.z,r=t.x,o=t.y,l=t.z;return this.x=s*l-a*o,this.y=a*r-n*l,this.z=n*o-s*r,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return ul.copy(this).projectOnVector(e),this.sub(ul)}reflect(e){return this.sub(ul.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(vn(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const ul=new E,sd=new Mi;class ls{constructor(e=new E(1/0,1/0,1/0),t=new E(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(ni.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(ni.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=ni.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const a=n.getAttribute("position");if(t===!0&&a!==void 0&&e.isInstancedMesh!==!0)for(let r=0,o=a.count;r<o;r++)e.isMesh===!0?e.getVertexPosition(r,ni):ni.fromBufferAttribute(a,r),ni.applyMatrix4(e.matrixWorld),this.expandByPoint(ni);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Ur.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ur.copy(n.boundingBox)),Ur.applyMatrix4(e.matrixWorld),this.union(Ur)}const s=e.children;for(let a=0,r=s.length;a<r;a++)this.expandByObject(s[a],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,ni),ni.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(za),Or.subVectors(this.max,za),Ws.subVectors(e.a,za),$s.subVectors(e.b,za),Vs.subVectors(e.c,za),Xi.subVectors($s,Ws),Ki.subVectors(Vs,$s),fs.subVectors(Ws,Vs);let t=[0,-Xi.z,Xi.y,0,-Ki.z,Ki.y,0,-fs.z,fs.y,Xi.z,0,-Xi.x,Ki.z,0,-Ki.x,fs.z,0,-fs.x,-Xi.y,Xi.x,0,-Ki.y,Ki.x,0,-fs.y,fs.x,0];return!fl(t,Ws,$s,Vs,Or)||(t=[1,0,0,0,1,0,0,0,1],!fl(t,Ws,$s,Vs,Or))?!1:(Fr.crossVectors(Xi,Ki),t=[Fr.x,Fr.y,Fr.z],fl(t,Ws,$s,Vs,Or))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,ni).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(ni).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Ti[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Ti[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Ti[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Ti[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Ti[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Ti[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Ti[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Ti[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Ti),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}}const Ti=[new E,new E,new E,new E,new E,new E,new E,new E],ni=new E,Ur=new ls,Ws=new E,$s=new E,Vs=new E,Xi=new E,Ki=new E,fs=new E,za=new E,Or=new E,Fr=new E,ps=new E;function fl(i,e,t,n,s){for(let a=0,r=i.length-3;a<=r;a+=3){ps.fromArray(i,a);const o=s.x*Math.abs(ps.x)+s.y*Math.abs(ps.y)+s.z*Math.abs(ps.z),l=e.dot(ps),c=t.dot(ps),h=n.dot(ps);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const hm=new ls,Ba=new E,pl=new E;class Us{constructor(e=new E,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):hm.setFromPoints(e).getCenter(n);let s=0;for(let a=0,r=e.length;a<r;a++)s=Math.max(s,n.distanceToSquared(e[a]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Ba.subVectors(e,this.center);const t=Ba.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Ba,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(pl.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Ba.copy(e.center).add(pl)),this.expandByPoint(Ba.copy(e.center).sub(pl))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}}const Ai=new E,ml=new E,zr=new E,ji=new E,gl=new E,Br=new E,yl=new E;class vh{constructor(e=new E,t=new E(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Ai)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=Ai.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Ai.copy(this.origin).addScaledVector(this.direction,t),Ai.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){ml.copy(e).add(t).multiplyScalar(.5),zr.copy(t).sub(e).normalize(),ji.copy(this.origin).sub(ml);const a=e.distanceTo(t)*.5,r=-this.direction.dot(zr),o=ji.dot(this.direction),l=-ji.dot(zr),c=ji.lengthSq(),h=Math.abs(1-r*r);let d,u,f,g;if(h>0)if(d=r*l-o,u=r*o-l,g=a*h,d>=0)if(u>=-g)if(u<=g){const y=1/h;d*=y,u*=y,f=d*(d+r*u+2*o)+u*(r*d+u+2*l)+c}else u=a,d=Math.max(0,-(r*u+o)),f=-d*d+u*(u+2*l)+c;else u=-a,d=Math.max(0,-(r*u+o)),f=-d*d+u*(u+2*l)+c;else u<=-g?(d=Math.max(0,-(-r*a+o)),u=d>0?-a:Math.min(Math.max(-a,-l),a),f=-d*d+u*(u+2*l)+c):u<=g?(d=0,u=Math.min(Math.max(-a,-l),a),f=u*(u+2*l)+c):(d=Math.max(0,-(r*a+o)),u=d>0?a:Math.min(Math.max(-a,-l),a),f=-d*d+u*(u+2*l)+c);else u=r>0?-a:a,d=Math.max(0,-(r*u+o)),f=-d*d+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(ml).addScaledVector(zr,u),f}intersectSphere(e,t){Ai.subVectors(e.center,this.origin);const n=Ai.dot(this.direction),s=Ai.dot(Ai)-n*n,a=e.radius*e.radius;if(s>a)return null;const r=Math.sqrt(a-s),o=n-r,l=n+r;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,a,r,o,l;const c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return c>=0?(n=(e.min.x-u.x)*c,s=(e.max.x-u.x)*c):(n=(e.max.x-u.x)*c,s=(e.min.x-u.x)*c),h>=0?(a=(e.min.y-u.y)*h,r=(e.max.y-u.y)*h):(a=(e.max.y-u.y)*h,r=(e.min.y-u.y)*h),n>r||a>s||((a>n||isNaN(n))&&(n=a),(r<s||isNaN(s))&&(s=r),d>=0?(o=(e.min.z-u.z)*d,l=(e.max.z-u.z)*d):(o=(e.max.z-u.z)*d,l=(e.min.z-u.z)*d),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Ai)!==null}intersectTriangle(e,t,n,s,a){gl.subVectors(t,e),Br.subVectors(n,e),yl.crossVectors(gl,Br);let r=this.direction.dot(yl),o;if(r>0){if(s)return null;o=1}else if(r<0)o=-1,r=-r;else return null;ji.subVectors(this.origin,e);const l=o*this.direction.dot(Br.crossVectors(ji,Br));if(l<0)return null;const c=o*this.direction.dot(gl.cross(ji));if(c<0||l+c>r)return null;const h=-o*ji.dot(yl);return h<0?null:this.at(h/r,a)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Mt{constructor(e,t,n,s,a,r,o,l,c,h,d,u,f,g,y,p){Mt.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,a,r,o,l,c,h,d,u,f,g,y,p)}set(e,t,n,s,a,r,o,l,c,h,d,u,f,g,y,p){const m=this.elements;return m[0]=e,m[4]=t,m[8]=n,m[12]=s,m[1]=a,m[5]=r,m[9]=o,m[13]=l,m[2]=c,m[6]=h,m[10]=d,m[14]=u,m[3]=f,m[7]=g,m[11]=y,m[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Mt().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,n=e.elements,s=1/qs.setFromMatrixColumn(e,0).length(),a=1/qs.setFromMatrixColumn(e,1).length(),r=1/qs.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*a,t[5]=n[5]*a,t[6]=n[6]*a,t[7]=0,t[8]=n[8]*r,t[9]=n[9]*r,t[10]=n[10]*r,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,s=e.y,a=e.z,r=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(a),d=Math.sin(a);if(e.order==="XYZ"){const u=r*h,f=r*d,g=o*h,y=o*d;t[0]=l*h,t[4]=-l*d,t[8]=c,t[1]=f+g*c,t[5]=u-y*c,t[9]=-o*l,t[2]=y-u*c,t[6]=g+f*c,t[10]=r*l}else if(e.order==="YXZ"){const u=l*h,f=l*d,g=c*h,y=c*d;t[0]=u+y*o,t[4]=g*o-f,t[8]=r*c,t[1]=r*d,t[5]=r*h,t[9]=-o,t[2]=f*o-g,t[6]=y+u*o,t[10]=r*l}else if(e.order==="ZXY"){const u=l*h,f=l*d,g=c*h,y=c*d;t[0]=u-y*o,t[4]=-r*d,t[8]=g+f*o,t[1]=f+g*o,t[5]=r*h,t[9]=y-u*o,t[2]=-r*c,t[6]=o,t[10]=r*l}else if(e.order==="ZYX"){const u=r*h,f=r*d,g=o*h,y=o*d;t[0]=l*h,t[4]=g*c-f,t[8]=u*c+y,t[1]=l*d,t[5]=y*c+u,t[9]=f*c-g,t[2]=-c,t[6]=o*l,t[10]=r*l}else if(e.order==="YZX"){const u=r*l,f=r*c,g=o*l,y=o*c;t[0]=l*h,t[4]=y-u*d,t[8]=g*d+f,t[1]=d,t[5]=r*h,t[9]=-o*h,t[2]=-c*h,t[6]=f*d+g,t[10]=u-y*d}else if(e.order==="XZY"){const u=r*l,f=r*c,g=o*l,y=o*c;t[0]=l*h,t[4]=-d,t[8]=c*h,t[1]=u*d+y,t[5]=r*h,t[9]=f*d-g,t[2]=g*d-f,t[6]=o*h,t[10]=y*d+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(dm,e,um)}lookAt(e,t,n){const s=this.elements;return In.subVectors(e,t),In.lengthSq()===0&&(In.z=1),In.normalize(),Zi.crossVectors(n,In),Zi.lengthSq()===0&&(Math.abs(n.z)===1?In.x+=1e-4:In.z+=1e-4,In.normalize(),Zi.crossVectors(n,In)),Zi.normalize(),Hr.crossVectors(In,Zi),s[0]=Zi.x,s[4]=Hr.x,s[8]=In.x,s[1]=Zi.y,s[5]=Hr.y,s[9]=In.y,s[2]=Zi.z,s[6]=Hr.z,s[10]=In.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,a=this.elements,r=n[0],o=n[4],l=n[8],c=n[12],h=n[1],d=n[5],u=n[9],f=n[13],g=n[2],y=n[6],p=n[10],m=n[14],S=n[3],M=n[7],b=n[11],P=n[15],A=s[0],_=s[4],I=s[8],w=s[12],x=s[1],k=s[5],O=s[9],N=s[13],W=s[2],$=s[6],V=s[10],J=s[14],X=s[3],ue=s[7],ye=s[11],Pe=s[15];return a[0]=r*A+o*x+l*W+c*X,a[4]=r*_+o*k+l*$+c*ue,a[8]=r*I+o*O+l*V+c*ye,a[12]=r*w+o*N+l*J+c*Pe,a[1]=h*A+d*x+u*W+f*X,a[5]=h*_+d*k+u*$+f*ue,a[9]=h*I+d*O+u*V+f*ye,a[13]=h*w+d*N+u*J+f*Pe,a[2]=g*A+y*x+p*W+m*X,a[6]=g*_+y*k+p*$+m*ue,a[10]=g*I+y*O+p*V+m*ye,a[14]=g*w+y*N+p*J+m*Pe,a[3]=S*A+M*x+b*W+P*X,a[7]=S*_+M*k+b*$+P*ue,a[11]=S*I+M*O+b*V+P*ye,a[15]=S*w+M*N+b*J+P*Pe,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],s=e[8],a=e[12],r=e[1],o=e[5],l=e[9],c=e[13],h=e[2],d=e[6],u=e[10],f=e[14],g=e[3],y=e[7],p=e[11],m=e[15];return g*(+a*l*d-s*c*d-a*o*u+n*c*u+s*o*f-n*l*f)+y*(+t*l*f-t*c*u+a*r*u-s*r*f+s*c*h-a*l*h)+p*(+t*c*d-t*o*f-a*r*d+n*r*f+a*o*h-n*c*h)+m*(-s*o*h-t*l*d+t*o*u+s*r*d-n*r*u+n*l*h)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],a=e[3],r=e[4],o=e[5],l=e[6],c=e[7],h=e[8],d=e[9],u=e[10],f=e[11],g=e[12],y=e[13],p=e[14],m=e[15],S=d*p*c-y*u*c+y*l*f-o*p*f-d*l*m+o*u*m,M=g*u*c-h*p*c-g*l*f+r*p*f+h*l*m-r*u*m,b=h*y*c-g*d*c+g*o*f-r*y*f-h*o*m+r*d*m,P=g*d*l-h*y*l-g*o*u+r*y*u+h*o*p-r*d*p,A=t*S+n*M+s*b+a*P;if(A===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const _=1/A;return e[0]=S*_,e[1]=(y*u*a-d*p*a-y*s*f+n*p*f+d*s*m-n*u*m)*_,e[2]=(o*p*a-y*l*a+y*s*c-n*p*c-o*s*m+n*l*m)*_,e[3]=(d*l*a-o*u*a-d*s*c+n*u*c+o*s*f-n*l*f)*_,e[4]=M*_,e[5]=(h*p*a-g*u*a+g*s*f-t*p*f-h*s*m+t*u*m)*_,e[6]=(g*l*a-r*p*a-g*s*c+t*p*c+r*s*m-t*l*m)*_,e[7]=(r*u*a-h*l*a+h*s*c-t*u*c-r*s*f+t*l*f)*_,e[8]=b*_,e[9]=(g*d*a-h*y*a-g*n*f+t*y*f+h*n*m-t*d*m)*_,e[10]=(r*y*a-g*o*a+g*n*c-t*y*c-r*n*m+t*o*m)*_,e[11]=(h*o*a-r*d*a-h*n*c+t*d*c+r*n*f-t*o*f)*_,e[12]=P*_,e[13]=(h*y*s-g*d*s+g*n*u-t*y*u-h*n*p+t*d*p)*_,e[14]=(g*o*s-r*y*s-g*n*l+t*y*l+r*n*p-t*o*p)*_,e[15]=(r*d*s-h*o*s+h*n*l-t*d*l-r*n*u+t*o*u)*_,this}scale(e){const t=this.elements,n=e.x,s=e.y,a=e.z;return t[0]*=n,t[4]*=s,t[8]*=a,t[1]*=n,t[5]*=s,t[9]*=a,t[2]*=n,t[6]*=s,t[10]*=a,t[3]*=n,t[7]*=s,t[11]*=a,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),s=Math.sin(t),a=1-n,r=e.x,o=e.y,l=e.z,c=a*r,h=a*o;return this.set(c*r+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*r,0,c*l-s*o,h*l+s*r,a*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,a,r){return this.set(1,n,a,0,e,1,r,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){const s=this.elements,a=t._x,r=t._y,o=t._z,l=t._w,c=a+a,h=r+r,d=o+o,u=a*c,f=a*h,g=a*d,y=r*h,p=r*d,m=o*d,S=l*c,M=l*h,b=l*d,P=n.x,A=n.y,_=n.z;return s[0]=(1-(y+m))*P,s[1]=(f+b)*P,s[2]=(g-M)*P,s[3]=0,s[4]=(f-b)*A,s[5]=(1-(u+m))*A,s[6]=(p+S)*A,s[7]=0,s[8]=(g+M)*_,s[9]=(p-S)*_,s[10]=(1-(u+y))*_,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){const s=this.elements;let a=qs.set(s[0],s[1],s[2]).length();const r=qs.set(s[4],s[5],s[6]).length(),o=qs.set(s[8],s[9],s[10]).length();this.determinant()<0&&(a=-a),e.x=s[12],e.y=s[13],e.z=s[14],ii.copy(this);const c=1/a,h=1/r,d=1/o;return ii.elements[0]*=c,ii.elements[1]*=c,ii.elements[2]*=c,ii.elements[4]*=h,ii.elements[5]*=h,ii.elements[6]*=h,ii.elements[8]*=d,ii.elements[9]*=d,ii.elements[10]*=d,t.setFromRotationMatrix(ii),n.x=a,n.y=r,n.z=o,this}makePerspective(e,t,n,s,a,r,o=ki){const l=this.elements,c=2*a/(t-e),h=2*a/(n-s),d=(t+e)/(t-e),u=(n+s)/(n-s);let f,g;if(o===ki)f=-(r+a)/(r-a),g=-2*r*a/(r-a);else if(o===Do)f=-r/(r-a),g=-r*a/(r-a);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=h,l[9]=u,l[13]=0,l[2]=0,l[6]=0,l[10]=f,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,a,r,o=ki){const l=this.elements,c=1/(t-e),h=1/(n-s),d=1/(r-a),u=(t+e)*c,f=(n+s)*h;let g,y;if(o===ki)g=(r+a)*d,y=-2*d;else if(o===Do)g=a*d,y=-1*d;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-u,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-f,l[2]=0,l[6]=0,l[10]=y,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}}const qs=new E,ii=new Mt,dm=new E(0,0,0),um=new E(1,1,1),Zi=new E,Hr=new E,In=new E,ad=new Mt,rd=new Mi;class Zt{constructor(e=0,t=0,n=0,s=Zt.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const s=e.elements,a=s[0],r=s[4],o=s[8],l=s[1],c=s[5],h=s[9],d=s[2],u=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(vn(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-r,a)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-vn(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,a),this._z=0);break;case"ZXY":this._x=Math.asin(vn(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-r,c)):(this._y=0,this._z=Math.atan2(l,a));break;case"ZYX":this._y=Math.asin(-vn(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,f),this._z=Math.atan2(l,a)):(this._x=0,this._z=Math.atan2(-r,c));break;case"YZX":this._z=Math.asin(vn(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,a)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-vn(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,a)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return ad.makeRotationFromQuaternion(e),this.setFromRotationMatrix(ad,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return rd.setFromEuler(this),this.setFromQuaternion(rd,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Zt.DEFAULT_ORDER="XYZ";class bh{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let fm=0;const od=new E,Ys=new Mi,Ri=new Mt,Gr=new E,Ha=new E,pm=new E,mm=new Mi,ld=new E(1,0,0),cd=new E(0,1,0),hd=new E(0,0,1),dd={type:"added"},gm={type:"removed"},Xs={type:"childadded",child:null},vl={type:"childremoved",child:null};class tn extends Ia{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:fm++}),this.uuid=Di(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=tn.DEFAULT_UP.clone();const e=new E,t=new Zt,n=new Mi,s=new E(1,1,1);function a(){n.setFromEuler(t,!1)}function r(){t.setFromQuaternion(n,void 0,!1)}t._onChange(a),n._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Mt},normalMatrix:{value:new st}}),this.matrix=new Mt,this.matrixWorld=new Mt,this.matrixAutoUpdate=tn.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=tn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new bh,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Ys.setFromAxisAngle(e,t),this.quaternion.multiply(Ys),this}rotateOnWorldAxis(e,t){return Ys.setFromAxisAngle(e,t),this.quaternion.premultiply(Ys),this}rotateX(e){return this.rotateOnAxis(ld,e)}rotateY(e){return this.rotateOnAxis(cd,e)}rotateZ(e){return this.rotateOnAxis(hd,e)}translateOnAxis(e,t){return od.copy(e).applyQuaternion(this.quaternion),this.position.add(od.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(ld,e)}translateY(e){return this.translateOnAxis(cd,e)}translateZ(e){return this.translateOnAxis(hd,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Ri.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Gr.copy(e):Gr.set(e,t,n);const s=this.parent;this.updateWorldMatrix(!0,!1),Ha.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ri.lookAt(Ha,Gr,this.up):Ri.lookAt(Gr,Ha,this.up),this.quaternion.setFromRotationMatrix(Ri),s&&(Ri.extractRotation(s.matrixWorld),Ys.setFromRotationMatrix(Ri),this.quaternion.premultiply(Ys.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(dd),Xs.child=e,this.dispatchEvent(Xs),Xs.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(gm),vl.child=e,this.dispatchEvent(vl),vl.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Ri.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Ri.multiply(e.parent.matrixWorld)),e.applyMatrix4(Ri),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(dd),Xs.child=e,this.dispatchEvent(Xs),Xs.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){const r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const s=this.children;for(let a=0,r=s.length;a<r;a++)s[a].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ha,e,pm),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ha,mm,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){const n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){const s=this.children;for(let a=0,r=s.length;a<r;a++)s[a].updateWorldMatrix(!1,!0)}}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function a(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=a(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const d=l[c];a(e.shapes,d)}else a(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(a(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(a(e.materials,this.material[l]));s.material=o}else s.material=a(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];s.animations.push(a(e.animations,l))}}if(t){const o=r(e.geometries),l=r(e.materials),c=r(e.textures),h=r(e.images),d=r(e.shapes),u=r(e.skeletons),f=r(e.animations),g=r(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),u.length>0&&(n.skeletons=u),f.length>0&&(n.animations=f),g.length>0&&(n.nodes=g)}return n.object=s,n;function r(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const s=e.children[n];this.add(s.clone())}return this}}tn.DEFAULT_UP=new E(0,1,0);tn.DEFAULT_MATRIX_AUTO_UPDATE=!0;tn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const si=new E,Ci=new E,bl=new E,Pi=new E,Ks=new E,js=new E,ud=new E,xl=new E,Sl=new E,Ml=new E,_l=new Lt,wl=new Lt,El=new Lt;class Yn{constructor(e=new E,t=new E,n=new E){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),si.subVectors(e,t),s.cross(si);const a=s.lengthSq();return a>0?s.multiplyScalar(1/Math.sqrt(a)):s.set(0,0,0)}static getBarycoord(e,t,n,s,a){si.subVectors(s,t),Ci.subVectors(n,t),bl.subVectors(e,t);const r=si.dot(si),o=si.dot(Ci),l=si.dot(bl),c=Ci.dot(Ci),h=Ci.dot(bl),d=r*c-o*o;if(d===0)return a.set(0,0,0),null;const u=1/d,f=(c*l-o*h)*u,g=(r*h-o*l)*u;return a.set(1-f-g,g,f)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Pi)===null?!1:Pi.x>=0&&Pi.y>=0&&Pi.x+Pi.y<=1}static getInterpolation(e,t,n,s,a,r,o,l){return this.getBarycoord(e,t,n,s,Pi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(a,Pi.x),l.addScaledVector(r,Pi.y),l.addScaledVector(o,Pi.z),l)}static getInterpolatedAttribute(e,t,n,s,a,r){return _l.setScalar(0),wl.setScalar(0),El.setScalar(0),_l.fromBufferAttribute(e,t),wl.fromBufferAttribute(e,n),El.fromBufferAttribute(e,s),r.setScalar(0),r.addScaledVector(_l,a.x),r.addScaledVector(wl,a.y),r.addScaledVector(El,a.z),r}static isFrontFacing(e,t,n,s){return si.subVectors(n,t),Ci.subVectors(e,t),si.cross(Ci).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return si.subVectors(this.c,this.b),Ci.subVectors(this.a,this.b),si.cross(Ci).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return Yn.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return Yn.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,a){return Yn.getInterpolation(e,this.a,this.b,this.c,t,n,s,a)}containsPoint(e){return Yn.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return Yn.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,s=this.b,a=this.c;let r,o;Ks.subVectors(s,n),js.subVectors(a,n),xl.subVectors(e,n);const l=Ks.dot(xl),c=js.dot(xl);if(l<=0&&c<=0)return t.copy(n);Sl.subVectors(e,s);const h=Ks.dot(Sl),d=js.dot(Sl);if(h>=0&&d<=h)return t.copy(s);const u=l*d-h*c;if(u<=0&&l>=0&&h<=0)return r=l/(l-h),t.copy(n).addScaledVector(Ks,r);Ml.subVectors(e,a);const f=Ks.dot(Ml),g=js.dot(Ml);if(g>=0&&f<=g)return t.copy(a);const y=f*c-l*g;if(y<=0&&c>=0&&g<=0)return o=c/(c-g),t.copy(n).addScaledVector(js,o);const p=h*g-f*d;if(p<=0&&d-h>=0&&f-g>=0)return ud.subVectors(a,s),o=(d-h)/(d-h+(f-g)),t.copy(s).addScaledVector(ud,o);const m=1/(p+y+u);return r=y*m,o=u*m,t.copy(n).addScaledVector(Ks,r).addScaledVector(js,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const Lf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ji={h:0,s:0,l:0},Wr={h:0,s:0,l:0};function Tl(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}class He{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=zt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,vt.toWorkingColorSpace(this,t),this}setRGB(e,t,n,s=vt.workingColorSpace){return this.r=e,this.g=t,this.b=n,vt.toWorkingColorSpace(this,s),this}setHSL(e,t,n,s=vt.workingColorSpace){if(e=yh(e,1),t=vn(t,0,1),n=vn(n,0,1),t===0)this.r=this.g=this.b=n;else{const a=n<=.5?n*(1+t):n+t-n*t,r=2*n-a;this.r=Tl(r,a,e+1/3),this.g=Tl(r,a,e),this.b=Tl(r,a,e-1/3)}return vt.toWorkingColorSpace(this,s),this}setStyle(e,t=zt){function n(a){a!==void 0&&parseFloat(a)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let a;const r=s[1],o=s[2];switch(r){case"rgb":case"rgba":if(a=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(a[4]),this.setRGB(Math.min(255,parseInt(a[1],10))/255,Math.min(255,parseInt(a[2],10))/255,Math.min(255,parseInt(a[3],10))/255,t);if(a=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(a[4]),this.setRGB(Math.min(100,parseInt(a[1],10))/100,Math.min(100,parseInt(a[2],10))/100,Math.min(100,parseInt(a[3],10))/100,t);break;case"hsl":case"hsla":if(a=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(a[4]),this.setHSL(parseFloat(a[1])/360,parseFloat(a[2])/100,parseFloat(a[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const a=s[1],r=a.length;if(r===3)return this.setRGB(parseInt(a.charAt(0),16)/15,parseInt(a.charAt(1),16)/15,parseInt(a.charAt(2),16)/15,t);if(r===6)return this.setHex(parseInt(a,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=zt){const n=Lf[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ni(e.r),this.g=Ni(e.g),this.b=Ni(e.b),this}copyLinearToSRGB(e){return this.r=ya(e.r),this.g=ya(e.g),this.b=ya(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=zt){return vt.fromWorkingColorSpace(un.copy(this),e),Math.round(vn(un.r*255,0,255))*65536+Math.round(vn(un.g*255,0,255))*256+Math.round(vn(un.b*255,0,255))}getHexString(e=zt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=vt.workingColorSpace){vt.fromWorkingColorSpace(un.copy(this),t);const n=un.r,s=un.g,a=un.b,r=Math.max(n,s,a),o=Math.min(n,s,a);let l,c;const h=(o+r)/2;if(o===r)l=0,c=0;else{const d=r-o;switch(c=h<=.5?d/(r+o):d/(2-r-o),r){case n:l=(s-a)/d+(s<a?6:0);break;case s:l=(a-n)/d+2;break;case a:l=(n-s)/d+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=vt.workingColorSpace){return vt.fromWorkingColorSpace(un.copy(this),t),e.r=un.r,e.g=un.g,e.b=un.b,e}getStyle(e=zt){vt.fromWorkingColorSpace(un.copy(this),e);const t=un.r,n=un.g,s=un.b;return e!==zt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Ji),this.setHSL(Ji.h+e,Ji.s+t,Ji.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Ji),e.getHSL(Wr);const n=dr(Ji.h,Wr.h,t),s=dr(Ji.s,Wr.s,t),a=dr(Ji.l,Wr.l,t);return this.setHSL(n,s,a),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,s=this.b,a=e.elements;return this.r=a[0]*t+a[3]*n+a[6]*s,this.g=a[1]*t+a[4]*n+a[7]*s,this.b=a[2]*t+a[5]*n+a[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const un=new He;He.NAMES=Lf;let ym=0;class cs extends Ia{static get type(){return"Material"}get type(){return this.constructor.type}set type(e){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:ym++}),this.uuid=Di(),this.name="",this.blending=Ls,this.side=Fi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ic,this.blendDst=sc,this.blendEquation=Cs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new He(0,0,0),this.blendAlpha=0,this.depthFunc=wa,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Kh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Hs,this.stencilZFail=Hs,this.stencilZPass=Hs,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Ls&&(n.blending=this.blending),this.side!==Fi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==ic&&(n.blendSrc=this.blendSrc),this.blendDst!==sc&&(n.blendDst=this.blendDst),this.blendEquation!==Cs&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==wa&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Kh&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Hs&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Hs&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Hs&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(a){const r=[];for(const o in a){const l=a[o];delete l.metadata,r.push(l)}return r}if(t){const a=s(e.textures),r=s(e.images);a.length>0&&(n.textures=a),r.length>0&&(n.images=r)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const s=t.length;n=new Array(s);for(let a=0;a!==s;++a)n[a]=t[a].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class fn extends cs{static get type(){return"MeshBasicMaterial"}constructor(e){super(),this.isMeshBasicMaterial=!0,this.color=new He(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Zt,this.combine=oh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const Xt=new E,$r=new Je;class Kt{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Bc,this.updateRanges=[],this.gpuType=vi,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,a=this.itemSize;s<a;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)$r.fromBufferAttribute(this,t),$r.applyMatrix3(e),this.setXY(t,$r.x,$r.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Xt.fromBufferAttribute(this,t),Xt.applyMatrix3(e),this.setXYZ(t,Xt.x,Xt.y,Xt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Xt.fromBufferAttribute(this,t),Xt.applyMatrix4(e),this.setXYZ(t,Xt.x,Xt.y,Xt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Xt.fromBufferAttribute(this,t),Xt.applyNormalMatrix(e),this.setXYZ(t,Xt.x,Xt.y,Xt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Xt.fromBufferAttribute(this,t),Xt.transformDirection(e),this.setXYZ(t,Xt.x,Xt.y,Xt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=ri(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Rt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=ri(t,this.array)),t}setX(e,t){return this.normalized&&(t=Rt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=ri(t,this.array)),t}setY(e,t){return this.normalized&&(t=Rt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=ri(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Rt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=ri(t,this.array)),t}setW(e,t){return this.normalized&&(t=Rt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Rt(t,this.array),n=Rt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=Rt(t,this.array),n=Rt(n,this.array),s=Rt(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,a){return e*=this.itemSize,this.normalized&&(t=Rt(t,this.array),n=Rt(n,this.array),s=Rt(s,this.array),a=Rt(a,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=a,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Bc&&(e.usage=this.usage),e}}class If extends Kt{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class kf extends Kt{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class Yt extends Kt{constructor(e,t,n){super(new Float32Array(e),t,n)}}let vm=0;const $n=new Mt,Al=new tn,Zs=new E,kn=new ls,Ga=new ls,rn=new E;class cn extends Ia{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:vm++}),this.uuid=Di(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Rf(e)?kf:If)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const a=new st().getNormalMatrix(e);n.applyNormalMatrix(a),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return $n.makeRotationFromQuaternion(e),this.applyMatrix4($n),this}rotateX(e){return $n.makeRotationX(e),this.applyMatrix4($n),this}rotateY(e){return $n.makeRotationY(e),this.applyMatrix4($n),this}rotateZ(e){return $n.makeRotationZ(e),this.applyMatrix4($n),this}translate(e,t,n){return $n.makeTranslation(e,t,n),this.applyMatrix4($n),this}scale(e,t,n){return $n.makeScale(e,t,n),this.applyMatrix4($n),this}lookAt(e){return Al.lookAt(e),Al.updateMatrix(),this.applyMatrix4(Al.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Zs).negate(),this.translate(Zs.x,Zs.y,Zs.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let s=0,a=e.length;s<a;s++){const r=e[s];n.push(r.x,r.y,r.z||0)}this.setAttribute("position",new Yt(n,3))}else{for(let n=0,s=t.count;n<s;n++){const a=e[n];t.setXYZ(n,a.x,a.y,a.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ls);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new E(-1/0,-1/0,-1/0),new E(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){const a=t[n];kn.setFromBufferAttribute(a),this.morphTargetsRelative?(rn.addVectors(this.boundingBox.min,kn.min),this.boundingBox.expandByPoint(rn),rn.addVectors(this.boundingBox.max,kn.max),this.boundingBox.expandByPoint(rn)):(this.boundingBox.expandByPoint(kn.min),this.boundingBox.expandByPoint(kn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Us);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new E,1/0);return}if(e){const n=this.boundingSphere.center;if(kn.setFromBufferAttribute(e),t)for(let a=0,r=t.length;a<r;a++){const o=t[a];Ga.setFromBufferAttribute(o),this.morphTargetsRelative?(rn.addVectors(kn.min,Ga.min),kn.expandByPoint(rn),rn.addVectors(kn.max,Ga.max),kn.expandByPoint(rn)):(kn.expandByPoint(Ga.min),kn.expandByPoint(Ga.max))}kn.getCenter(n);let s=0;for(let a=0,r=e.count;a<r;a++)rn.fromBufferAttribute(e,a),s=Math.max(s,n.distanceToSquared(rn));if(t)for(let a=0,r=t.length;a<r;a++){const o=t[a],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)rn.fromBufferAttribute(o,c),l&&(Zs.fromBufferAttribute(e,c),rn.add(Zs)),s=Math.max(s,n.distanceToSquared(rn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,s=t.normal,a=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Kt(new Float32Array(4*n.count),4));const r=this.getAttribute("tangent"),o=[],l=[];for(let I=0;I<n.count;I++)o[I]=new E,l[I]=new E;const c=new E,h=new E,d=new E,u=new Je,f=new Je,g=new Je,y=new E,p=new E;function m(I,w,x){c.fromBufferAttribute(n,I),h.fromBufferAttribute(n,w),d.fromBufferAttribute(n,x),u.fromBufferAttribute(a,I),f.fromBufferAttribute(a,w),g.fromBufferAttribute(a,x),h.sub(c),d.sub(c),f.sub(u),g.sub(u);const k=1/(f.x*g.y-g.x*f.y);isFinite(k)&&(y.copy(h).multiplyScalar(g.y).addScaledVector(d,-f.y).multiplyScalar(k),p.copy(d).multiplyScalar(f.x).addScaledVector(h,-g.x).multiplyScalar(k),o[I].add(y),o[w].add(y),o[x].add(y),l[I].add(p),l[w].add(p),l[x].add(p))}let S=this.groups;S.length===0&&(S=[{start:0,count:e.count}]);for(let I=0,w=S.length;I<w;++I){const x=S[I],k=x.start,O=x.count;for(let N=k,W=k+O;N<W;N+=3)m(e.getX(N+0),e.getX(N+1),e.getX(N+2))}const M=new E,b=new E,P=new E,A=new E;function _(I){P.fromBufferAttribute(s,I),A.copy(P);const w=o[I];M.copy(w),M.sub(P.multiplyScalar(P.dot(w))).normalize(),b.crossVectors(A,w);const k=b.dot(l[I])<0?-1:1;r.setXYZW(I,M.x,M.y,M.z,k)}for(let I=0,w=S.length;I<w;++I){const x=S[I],k=x.start,O=x.count;for(let N=k,W=k+O;N<W;N+=3)_(e.getX(N+0)),_(e.getX(N+1)),_(e.getX(N+2))}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Kt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let u=0,f=n.count;u<f;u++)n.setXYZ(u,0,0,0);const s=new E,a=new E,r=new E,o=new E,l=new E,c=new E,h=new E,d=new E;if(e)for(let u=0,f=e.count;u<f;u+=3){const g=e.getX(u+0),y=e.getX(u+1),p=e.getX(u+2);s.fromBufferAttribute(t,g),a.fromBufferAttribute(t,y),r.fromBufferAttribute(t,p),h.subVectors(r,a),d.subVectors(s,a),h.cross(d),o.fromBufferAttribute(n,g),l.fromBufferAttribute(n,y),c.fromBufferAttribute(n,p),o.add(h),l.add(h),c.add(h),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(y,l.x,l.y,l.z),n.setXYZ(p,c.x,c.y,c.z)}else for(let u=0,f=t.count;u<f;u+=3)s.fromBufferAttribute(t,u+0),a.fromBufferAttribute(t,u+1),r.fromBufferAttribute(t,u+2),h.subVectors(r,a),d.subVectors(s,a),h.cross(d),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)rn.fromBufferAttribute(e,t),rn.normalize(),e.setXYZ(t,rn.x,rn.y,rn.z)}toNonIndexed(){function e(o,l){const c=o.array,h=o.itemSize,d=o.normalized,u=new c.constructor(l.length*h);let f=0,g=0;for(let y=0,p=l.length;y<p;y++){o.isInterleavedBufferAttribute?f=l[y]*o.data.stride+o.offset:f=l[y]*h;for(let m=0;m<h;m++)u[g++]=c[f++]}return new Kt(u,h,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new cn,n=this.index.array,s=this.attributes;for(const o in s){const l=s[o],c=e(l,n);t.setAttribute(o,c)}const a=this.morphAttributes;for(const o in a){const l=[],c=a[o];for(let h=0,d=c.length;h<d;h++){const u=c[h],f=e(u,n);l.push(f)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;const r=this.groups;for(let o=0,l=r.length;o<l;o++){const c=r[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const l in n){const c=n[l];e.data.attributes[l]=c.toJSON(e.data)}const s={};let a=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let d=0,u=c.length;d<u;d++){const f=c[d];h.push(f.toJSON(e.data))}h.length>0&&(s[l]=h,a=!0)}a&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const r=this.groups;r.length>0&&(e.data.groups=JSON.parse(JSON.stringify(r)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone(t));const s=e.attributes;for(const c in s){const h=s[c];this.setAttribute(c,h.clone(t))}const a=e.morphAttributes;for(const c in a){const h=[],d=a[c];for(let u=0,f=d.length;u<f;u++)h.push(d[u].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;const r=e.groups;for(let c=0,h=r.length;c<h;c++){const d=r[c];this.addGroup(d.start,d.count,d.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const fd=new Mt,ms=new vh,Vr=new Us,pd=new E,qr=new E,Yr=new E,Xr=new E,Rl=new E,Kr=new E,md=new E,jr=new E;class Ue extends tn{constructor(e=new cn,t=new fn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let a=0,r=s.length;a<r;a++){const o=s[a].name||String(a);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=a}}}}getVertexPosition(e,t){const n=this.geometry,s=n.attributes.position,a=n.morphAttributes.position,r=n.morphTargetsRelative;t.fromBufferAttribute(s,e);const o=this.morphTargetInfluences;if(a&&o){Kr.set(0,0,0);for(let l=0,c=a.length;l<c;l++){const h=o[l],d=a[l];h!==0&&(Rl.fromBufferAttribute(d,e),r?Kr.addScaledVector(Rl,h):Kr.addScaledVector(Rl.sub(t),h))}t.add(Kr)}return t}raycast(e,t){const n=this.geometry,s=this.material,a=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Vr.copy(n.boundingSphere),Vr.applyMatrix4(a),ms.copy(e.ray).recast(e.near),!(Vr.containsPoint(ms.origin)===!1&&(ms.intersectSphere(Vr,pd)===null||ms.origin.distanceToSquared(pd)>(e.far-e.near)**2))&&(fd.copy(a).invert(),ms.copy(e.ray).applyMatrix4(fd),!(n.boundingBox!==null&&ms.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,ms)))}_computeIntersections(e,t,n){let s;const a=this.geometry,r=this.material,o=a.index,l=a.attributes.position,c=a.attributes.uv,h=a.attributes.uv1,d=a.attributes.normal,u=a.groups,f=a.drawRange;if(o!==null)if(Array.isArray(r))for(let g=0,y=u.length;g<y;g++){const p=u[g],m=r[p.materialIndex],S=Math.max(p.start,f.start),M=Math.min(o.count,Math.min(p.start+p.count,f.start+f.count));for(let b=S,P=M;b<P;b+=3){const A=o.getX(b),_=o.getX(b+1),I=o.getX(b+2);s=Zr(this,m,e,n,c,h,d,A,_,I),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{const g=Math.max(0,f.start),y=Math.min(o.count,f.start+f.count);for(let p=g,m=y;p<m;p+=3){const S=o.getX(p),M=o.getX(p+1),b=o.getX(p+2);s=Zr(this,r,e,n,c,h,d,S,M,b),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(r))for(let g=0,y=u.length;g<y;g++){const p=u[g],m=r[p.materialIndex],S=Math.max(p.start,f.start),M=Math.min(l.count,Math.min(p.start+p.count,f.start+f.count));for(let b=S,P=M;b<P;b+=3){const A=b,_=b+1,I=b+2;s=Zr(this,m,e,n,c,h,d,A,_,I),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{const g=Math.max(0,f.start),y=Math.min(l.count,f.start+f.count);for(let p=g,m=y;p<m;p+=3){const S=p,M=p+1,b=p+2;s=Zr(this,r,e,n,c,h,d,S,M,b),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}}}function bm(i,e,t,n,s,a,r,o){let l;if(e.side===Sn?l=n.intersectTriangle(r,a,s,!0,o):l=n.intersectTriangle(s,a,r,e.side===Fi,o),l===null)return null;jr.copy(o),jr.applyMatrix4(i.matrixWorld);const c=t.ray.origin.distanceTo(jr);return c<t.near||c>t.far?null:{distance:c,point:jr.clone(),object:i}}function Zr(i,e,t,n,s,a,r,o,l,c){i.getVertexPosition(o,qr),i.getVertexPosition(l,Yr),i.getVertexPosition(c,Xr);const h=bm(i,e,t,n,qr,Yr,Xr,md);if(h){const d=new E;Yn.getBarycoord(md,qr,Yr,Xr,d),s&&(h.uv=Yn.getInterpolatedAttribute(s,o,l,c,d,new Je)),a&&(h.uv1=Yn.getInterpolatedAttribute(a,o,l,c,d,new Je)),r&&(h.normal=Yn.getInterpolatedAttribute(r,o,l,c,d,new E),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const u={a:o,b:l,c,normal:new E,materialIndex:0};Yn.getNormal(qr,Yr,Xr,u.normal),h.face=u,h.barycoord=d}return h}class yt extends cn{constructor(e=1,t=1,n=1,s=1,a=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:a,depthSegments:r};const o=this;s=Math.floor(s),a=Math.floor(a),r=Math.floor(r);const l=[],c=[],h=[],d=[];let u=0,f=0;g("z","y","x",-1,-1,n,t,e,r,a,0),g("z","y","x",1,-1,n,t,-e,r,a,1),g("x","z","y",1,1,e,n,t,s,r,2),g("x","z","y",1,-1,e,n,-t,s,r,3),g("x","y","z",1,-1,e,t,n,s,a,4),g("x","y","z",-1,-1,e,t,-n,s,a,5),this.setIndex(l),this.setAttribute("position",new Yt(c,3)),this.setAttribute("normal",new Yt(h,3)),this.setAttribute("uv",new Yt(d,2));function g(y,p,m,S,M,b,P,A,_,I,w){const x=b/_,k=P/I,O=b/2,N=P/2,W=A/2,$=_+1,V=I+1;let J=0,X=0;const ue=new E;for(let ye=0;ye<V;ye++){const Pe=ye*k-N;for(let Ye=0;Ye<$;Ye++){const ft=Ye*x-O;ue[y]=ft*S,ue[p]=Pe*M,ue[m]=W,c.push(ue.x,ue.y,ue.z),ue[y]=0,ue[p]=0,ue[m]=A>0?1:-1,h.push(ue.x,ue.y,ue.z),d.push(Ye/_),d.push(1-ye/I),J+=1}}for(let ye=0;ye<I;ye++)for(let Pe=0;Pe<_;Pe++){const Ye=u+Pe+$*ye,ft=u+Pe+$*(ye+1),ne=u+(Pe+1)+$*(ye+1),he=u+(Pe+1)+$*ye;l.push(Ye,ft,he),l.push(ft,ne,he),X+=6}o.addGroup(f,X,w),f+=X,u+=J}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new yt(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function Ca(i){const e={};for(const t in i){e[t]={};for(const n in i[t]){const s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function yn(i){const e={};for(let t=0;t<i.length;t++){const n=Ca(i[t]);for(const s in n)e[s]=n[s]}return e}function xm(i){const e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Df(i){const e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:vt.workingColorSpace}const Sm={clone:Ca,merge:yn};var Mm=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,_m=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class ci extends cs{static get type(){return"ShaderMaterial"}constructor(e){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Mm,this.fragmentShader=_m,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ca(e.uniforms),this.uniformsGroups=xm(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const r=this.uniforms[s].value;r&&r.isTexture?t.uniforms[s]={type:"t",value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[s]={type:"c",value:r.getHex()}:r&&r.isVector2?t.uniforms[s]={type:"v2",value:r.toArray()}:r&&r.isVector3?t.uniforms[s]={type:"v3",value:r.toArray()}:r&&r.isVector4?t.uniforms[s]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?t.uniforms[s]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?t.uniforms[s]={type:"m4",value:r.toArray()}:t.uniforms[s]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}}class Nf extends tn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Mt,this.projectionMatrix=new Mt,this.projectionMatrixInverse=new Mt,this.coordinateSystem=ki}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Qi=new E,gd=new Je,yd=new Je;class Cn extends Nf{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=mr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(hr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return mr*2*Math.atan(Math.tan(hr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Qi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Qi.x,Qi.y).multiplyScalar(-e/Qi.z),Qi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Qi.x,Qi.y).multiplyScalar(-e/Qi.z)}getViewSize(e,t){return this.getViewBounds(e,gd,yd),t.subVectors(yd,gd)}setViewOffset(e,t,n,s,a,r){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=a,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(hr*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,a=-.5*s;const r=this.view;if(this.view!==null&&this.view.enabled){const l=r.fullWidth,c=r.fullHeight;a+=r.offsetX*s/l,t-=r.offsetY*n/c,s*=r.width/l,n*=r.height/c}const o=this.filmOffset;o!==0&&(a+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(a,a+s,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const Js=-90,Qs=1;class wm extends tn{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new Cn(Js,Qs,e,t);s.layers=this.layers,this.add(s);const a=new Cn(Js,Qs,e,t);a.layers=this.layers,this.add(a);const r=new Cn(Js,Qs,e,t);r.layers=this.layers,this.add(r);const o=new Cn(Js,Qs,e,t);o.layers=this.layers,this.add(o);const l=new Cn(Js,Qs,e,t);l.layers=this.layers,this.add(l);const c=new Cn(Js,Qs,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,s,a,r,o,l]=t;for(const c of t)this.remove(c);if(e===ki)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),a.up.set(0,0,-1),a.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Do)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),a.up.set(0,0,1),a.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[a,r,o,l,c,h]=this.children,d=e.getRenderTarget(),u=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;const y=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,a),e.setRenderTarget(n,1,s),e.render(t,r),e.setRenderTarget(n,2,s),e.render(t,o),e.setRenderTarget(n,3,s),e.render(t,l),e.setRenderTarget(n,4,s),e.render(t,c),n.texture.generateMipmaps=y,e.setRenderTarget(n,5,s),e.render(t,h),e.setRenderTarget(d,u,f),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class Uf extends pn{constructor(e,t,n,s,a,r,o,l,c,h){e=e!==void 0?e:[],t=t!==void 0?t:Ea,super(e,t,n,s,a,r,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Em extends zi{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Uf(s,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:en}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new yt(5,5,5),a=new ci({name:"CubemapFromEquirect",uniforms:Ca(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Sn,blending:as});a.uniforms.tEquirect.value=t;const r=new Ue(s,a),o=t.minFilter;return t.minFilter===ss&&(t.minFilter=en),new wm(1,10,this).update(e,r),t.minFilter=o,r.geometry.dispose(),r.material.dispose(),this}clear(e,t,n,s){const a=e.getRenderTarget();for(let r=0;r<6;r++)e.setRenderTarget(this,r),e.clear(t,n,s);e.setRenderTarget(a)}}const Cl=new E,Tm=new E,Am=new st;class Es{constructor(e=new E(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const s=Cl.subVectors(n,t).cross(Tm.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const n=e.delta(Cl),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const a=-(e.start.dot(this.normal)+this.constant)/s;return a<0||a>1?null:t.copy(e.start).addScaledVector(n,a)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||Am.getNormalMatrix(e),s=this.coplanarPoint(Cl).applyMatrix4(e),a=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(a),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const gs=new Us,Jr=new E;class xh{constructor(e=new Es,t=new Es,n=new Es,s=new Es,a=new Es,r=new Es){this.planes=[e,t,n,s,a,r]}set(e,t,n,s,a,r){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(a),o[5].copy(r),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=ki){const n=this.planes,s=e.elements,a=s[0],r=s[1],o=s[2],l=s[3],c=s[4],h=s[5],d=s[6],u=s[7],f=s[8],g=s[9],y=s[10],p=s[11],m=s[12],S=s[13],M=s[14],b=s[15];if(n[0].setComponents(l-a,u-c,p-f,b-m).normalize(),n[1].setComponents(l+a,u+c,p+f,b+m).normalize(),n[2].setComponents(l+r,u+h,p+g,b+S).normalize(),n[3].setComponents(l-r,u-h,p-g,b-S).normalize(),n[4].setComponents(l-o,u-d,p-y,b-M).normalize(),t===ki)n[5].setComponents(l+o,u+d,p+y,b+M).normalize();else if(t===Do)n[5].setComponents(o,d,y,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),gs.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),gs.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(gs)}intersectsSprite(e){return gs.center.set(0,0,0),gs.radius=.7071067811865476,gs.applyMatrix4(e.matrixWorld),this.intersectsSphere(gs)}intersectsSphere(e){const t=this.planes,n=e.center,s=-e.radius;for(let a=0;a<6;a++)if(t[a].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const s=t[n];if(Jr.x=s.normal.x>0?e.max.x:e.min.x,Jr.y=s.normal.y>0?e.max.y:e.min.y,Jr.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Jr)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function Of(){let i=null,e=!1,t=null,n=null;function s(a,r){t(a,r),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(a){t=a},setContext:function(a){i=a}}}function Rm(i){const e=new WeakMap;function t(o,l){const c=o.array,h=o.usage,d=c.byteLength,u=i.createBuffer();i.bindBuffer(l,u),i.bufferData(l,c,h),o.onUploadCallback();let f;if(c instanceof Float32Array)f=i.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=i.SHORT;else if(c instanceof Uint32Array)f=i.UNSIGNED_INT;else if(c instanceof Int32Array)f=i.INT;else if(c instanceof Int8Array)f=i.BYTE;else if(c instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:d}}function n(o,l,c){const h=l.array,d=l.updateRanges;if(i.bindBuffer(c,o),d.length===0)i.bufferSubData(c,0,h);else{d.sort((f,g)=>f.start-g.start);let u=0;for(let f=1;f<d.length;f++){const g=d[u],y=d[f];y.start<=g.start+g.count+1?g.count=Math.max(g.count,y.start+y.count-g.start):(++u,d[u]=y)}d.length=u+1;for(let f=0,g=d.length;f<g;f++){const y=d[f];i.bufferSubData(c,y.start*h.BYTES_PER_ELEMENT,h,y.start,y.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function a(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=e.get(o);l&&(i.deleteBuffer(l.buffer),e.delete(o))}function r(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:s,remove:a,update:r}}class Pn extends cn{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};const a=e/2,r=t/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,d=e/o,u=t/l,f=[],g=[],y=[],p=[];for(let m=0;m<h;m++){const S=m*u-r;for(let M=0;M<c;M++){const b=M*d-a;g.push(b,-S,0),y.push(0,0,1),p.push(M/o),p.push(1-m/l)}}for(let m=0;m<l;m++)for(let S=0;S<o;S++){const M=S+c*m,b=S+c*(m+1),P=S+1+c*(m+1),A=S+1+c*m;f.push(M,b,A),f.push(b,P,A)}this.setIndex(f),this.setAttribute("position",new Yt(g,3)),this.setAttribute("normal",new Yt(y,3)),this.setAttribute("uv",new Yt(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Pn(e.width,e.height,e.widthSegments,e.heightSegments)}}var Cm=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Pm=`#ifdef USE_ALPHAHASH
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
#endif`,Lm=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Im=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,km=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Dm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Nm=`#ifdef USE_AOMAP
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
#endif`,Um=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Om=`#ifdef USE_BATCHING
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
#endif`,Fm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,zm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Bm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Hm=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Gm=`#ifdef USE_IRIDESCENCE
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
#endif`,Wm=`#ifdef USE_BUMPMAP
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
#endif`,$m=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Vm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,qm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Ym=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Xm=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Km=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,jm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Zm=`#if defined( USE_COLOR_ALPHA )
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
#endif`,Jm=`#define PI 3.141592653589793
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
} // validated`,Qm=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,eg=`vec3 transformedNormal = objectNormal;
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
#endif`,tg=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,ng=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,ig=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,sg=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,ag="gl_FragColor = linearToOutputTexel( gl_FragColor );",rg=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,og=`#ifdef USE_ENVMAP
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
#endif`,lg=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,cg=`#ifdef USE_ENVMAP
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
#endif`,hg=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,dg=`#ifdef USE_ENVMAP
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
#endif`,ug=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fg=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,pg=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,mg=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gg=`#ifdef USE_GRADIENTMAP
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
}`,yg=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,vg=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,bg=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,xg=`uniform bool receiveShadow;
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
#endif`,Sg=`#ifdef USE_ENVMAP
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
#endif`,Mg=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,_g=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,wg=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Eg=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Tg=`PhysicalMaterial material;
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
#endif`,Ag=`struct PhysicalMaterial {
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
}`,Rg=`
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
#endif`,Cg=`#if defined( RE_IndirectDiffuse )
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
#endif`,Pg=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Lg=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Ig=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,kg=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Dg=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Ng=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Ug=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Og=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Fg=`#if defined( USE_POINTS_UV )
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
#endif`,zg=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Bg=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Hg=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Gg=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Wg=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,$g=`#ifdef USE_MORPHTARGETS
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
#endif`,Vg=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,qg=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Yg=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Xg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Kg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,jg=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Zg=`#ifdef USE_NORMALMAP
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
#endif`,Jg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Qg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,ey=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,ty=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,ny=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,iy=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,sy=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,ay=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,ry=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,oy=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,ly=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,cy=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,hy=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,dy=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,uy=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,fy=`float getShadowMask() {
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
}`,py=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,my=`#ifdef USE_SKINNING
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
#endif`,gy=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,yy=`#ifdef USE_SKINNING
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
#endif`,vy=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,by=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,xy=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Sy=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,My=`#ifdef USE_TRANSMISSION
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
#endif`,_y=`#ifdef USE_TRANSMISSION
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
#endif`,wy=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Ey=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Ty=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Ay=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Ry=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Cy=`uniform sampler2D t2D;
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
}`,Py=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ly=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Iy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ky=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Dy=`#include <common>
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
}`,Ny=`#if DEPTH_PACKING == 3200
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
}`,Uy=`#define DISTANCE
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
}`,Oy=`#define DISTANCE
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
}`,Fy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,zy=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,By=`uniform float scale;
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
}`,Hy=`uniform vec3 diffuse;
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
}`,Gy=`#include <common>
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
}`,Wy=`uniform vec3 diffuse;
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
}`,$y=`#define LAMBERT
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
}`,Vy=`#define LAMBERT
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
}`,qy=`#define MATCAP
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
}`,Yy=`#define MATCAP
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
}`,Xy=`#define NORMAL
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
}`,Ky=`#define NORMAL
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
}`,jy=`#define PHONG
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
}`,Zy=`#define PHONG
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
}`,Jy=`#define STANDARD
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
}`,Qy=`#define STANDARD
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
}`,e1=`#define TOON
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
}`,t1=`#define TOON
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
}`,n1=`uniform float size;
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
}`,i1=`uniform vec3 diffuse;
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
}`,s1=`#include <common>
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
}`,a1=`uniform vec3 color;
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
}`,r1=`uniform float rotation;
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
}`,o1=`uniform vec3 diffuse;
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
}`,ot={alphahash_fragment:Cm,alphahash_pars_fragment:Pm,alphamap_fragment:Lm,alphamap_pars_fragment:Im,alphatest_fragment:km,alphatest_pars_fragment:Dm,aomap_fragment:Nm,aomap_pars_fragment:Um,batching_pars_vertex:Om,batching_vertex:Fm,begin_vertex:zm,beginnormal_vertex:Bm,bsdfs:Hm,iridescence_fragment:Gm,bumpmap_pars_fragment:Wm,clipping_planes_fragment:$m,clipping_planes_pars_fragment:Vm,clipping_planes_pars_vertex:qm,clipping_planes_vertex:Ym,color_fragment:Xm,color_pars_fragment:Km,color_pars_vertex:jm,color_vertex:Zm,common:Jm,cube_uv_reflection_fragment:Qm,defaultnormal_vertex:eg,displacementmap_pars_vertex:tg,displacementmap_vertex:ng,emissivemap_fragment:ig,emissivemap_pars_fragment:sg,colorspace_fragment:ag,colorspace_pars_fragment:rg,envmap_fragment:og,envmap_common_pars_fragment:lg,envmap_pars_fragment:cg,envmap_pars_vertex:hg,envmap_physical_pars_fragment:Sg,envmap_vertex:dg,fog_vertex:ug,fog_pars_vertex:fg,fog_fragment:pg,fog_pars_fragment:mg,gradientmap_pars_fragment:gg,lightmap_pars_fragment:yg,lights_lambert_fragment:vg,lights_lambert_pars_fragment:bg,lights_pars_begin:xg,lights_toon_fragment:Mg,lights_toon_pars_fragment:_g,lights_phong_fragment:wg,lights_phong_pars_fragment:Eg,lights_physical_fragment:Tg,lights_physical_pars_fragment:Ag,lights_fragment_begin:Rg,lights_fragment_maps:Cg,lights_fragment_end:Pg,logdepthbuf_fragment:Lg,logdepthbuf_pars_fragment:Ig,logdepthbuf_pars_vertex:kg,logdepthbuf_vertex:Dg,map_fragment:Ng,map_pars_fragment:Ug,map_particle_fragment:Og,map_particle_pars_fragment:Fg,metalnessmap_fragment:zg,metalnessmap_pars_fragment:Bg,morphinstance_vertex:Hg,morphcolor_vertex:Gg,morphnormal_vertex:Wg,morphtarget_pars_vertex:$g,morphtarget_vertex:Vg,normal_fragment_begin:qg,normal_fragment_maps:Yg,normal_pars_fragment:Xg,normal_pars_vertex:Kg,normal_vertex:jg,normalmap_pars_fragment:Zg,clearcoat_normal_fragment_begin:Jg,clearcoat_normal_fragment_maps:Qg,clearcoat_pars_fragment:ey,iridescence_pars_fragment:ty,opaque_fragment:ny,packing:iy,premultiplied_alpha_fragment:sy,project_vertex:ay,dithering_fragment:ry,dithering_pars_fragment:oy,roughnessmap_fragment:ly,roughnessmap_pars_fragment:cy,shadowmap_pars_fragment:hy,shadowmap_pars_vertex:dy,shadowmap_vertex:uy,shadowmask_pars_fragment:fy,skinbase_vertex:py,skinning_pars_vertex:my,skinning_vertex:gy,skinnormal_vertex:yy,specularmap_fragment:vy,specularmap_pars_fragment:by,tonemapping_fragment:xy,tonemapping_pars_fragment:Sy,transmission_fragment:My,transmission_pars_fragment:_y,uv_pars_fragment:wy,uv_pars_vertex:Ey,uv_vertex:Ty,worldpos_vertex:Ay,background_vert:Ry,background_frag:Cy,backgroundCube_vert:Py,backgroundCube_frag:Ly,cube_vert:Iy,cube_frag:ky,depth_vert:Dy,depth_frag:Ny,distanceRGBA_vert:Uy,distanceRGBA_frag:Oy,equirect_vert:Fy,equirect_frag:zy,linedashed_vert:By,linedashed_frag:Hy,meshbasic_vert:Gy,meshbasic_frag:Wy,meshlambert_vert:$y,meshlambert_frag:Vy,meshmatcap_vert:qy,meshmatcap_frag:Yy,meshnormal_vert:Xy,meshnormal_frag:Ky,meshphong_vert:jy,meshphong_frag:Zy,meshphysical_vert:Jy,meshphysical_frag:Qy,meshtoon_vert:e1,meshtoon_frag:t1,points_vert:n1,points_frag:i1,shadow_vert:s1,shadow_frag:a1,sprite_vert:r1,sprite_frag:o1},xe={common:{diffuse:{value:new He(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new st},alphaMap:{value:null},alphaMapTransform:{value:new st},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new st}},envmap:{envMap:{value:null},envMapRotation:{value:new st},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new st}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new st}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new st},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new st},normalScale:{value:new Je(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new st},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new st}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new st}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new st}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new He(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new He(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new st},alphaTest:{value:0},uvTransform:{value:new st}},sprite:{diffuse:{value:new He(16777215)},opacity:{value:1},center:{value:new Je(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new st},alphaMap:{value:null},alphaMapTransform:{value:new st},alphaTest:{value:0}}},gi={basic:{uniforms:yn([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.fog]),vertexShader:ot.meshbasic_vert,fragmentShader:ot.meshbasic_frag},lambert:{uniforms:yn([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,xe.lights,{emissive:{value:new He(0)}}]),vertexShader:ot.meshlambert_vert,fragmentShader:ot.meshlambert_frag},phong:{uniforms:yn([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,xe.lights,{emissive:{value:new He(0)},specular:{value:new He(1118481)},shininess:{value:30}}]),vertexShader:ot.meshphong_vert,fragmentShader:ot.meshphong_frag},standard:{uniforms:yn([xe.common,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.roughnessmap,xe.metalnessmap,xe.fog,xe.lights,{emissive:{value:new He(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ot.meshphysical_vert,fragmentShader:ot.meshphysical_frag},toon:{uniforms:yn([xe.common,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.gradientmap,xe.fog,xe.lights,{emissive:{value:new He(0)}}]),vertexShader:ot.meshtoon_vert,fragmentShader:ot.meshtoon_frag},matcap:{uniforms:yn([xe.common,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,{matcap:{value:null}}]),vertexShader:ot.meshmatcap_vert,fragmentShader:ot.meshmatcap_frag},points:{uniforms:yn([xe.points,xe.fog]),vertexShader:ot.points_vert,fragmentShader:ot.points_frag},dashed:{uniforms:yn([xe.common,xe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ot.linedashed_vert,fragmentShader:ot.linedashed_frag},depth:{uniforms:yn([xe.common,xe.displacementmap]),vertexShader:ot.depth_vert,fragmentShader:ot.depth_frag},normal:{uniforms:yn([xe.common,xe.bumpmap,xe.normalmap,xe.displacementmap,{opacity:{value:1}}]),vertexShader:ot.meshnormal_vert,fragmentShader:ot.meshnormal_frag},sprite:{uniforms:yn([xe.sprite,xe.fog]),vertexShader:ot.sprite_vert,fragmentShader:ot.sprite_frag},background:{uniforms:{uvTransform:{value:new st},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ot.background_vert,fragmentShader:ot.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new st}},vertexShader:ot.backgroundCube_vert,fragmentShader:ot.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ot.cube_vert,fragmentShader:ot.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ot.equirect_vert,fragmentShader:ot.equirect_frag},distanceRGBA:{uniforms:yn([xe.common,xe.displacementmap,{referencePosition:{value:new E},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ot.distanceRGBA_vert,fragmentShader:ot.distanceRGBA_frag},shadow:{uniforms:yn([xe.lights,xe.fog,{color:{value:new He(0)},opacity:{value:1}}]),vertexShader:ot.shadow_vert,fragmentShader:ot.shadow_frag}};gi.physical={uniforms:yn([gi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new st},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new st},clearcoatNormalScale:{value:new Je(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new st},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new st},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new st},sheen:{value:0},sheenColor:{value:new He(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new st},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new st},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new st},transmissionSamplerSize:{value:new Je},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new st},attenuationDistance:{value:0},attenuationColor:{value:new He(0)},specularColor:{value:new He(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new st},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new st},anisotropyVector:{value:new Je},anisotropyMap:{value:null},anisotropyMapTransform:{value:new st}}]),vertexShader:ot.meshphysical_vert,fragmentShader:ot.meshphysical_frag};const Qr={r:0,b:0,g:0},ys=new Zt,l1=new Mt;function c1(i,e,t,n,s,a,r){const o=new He(0);let l=a===!0?0:1,c,h,d=null,u=0,f=null;function g(S){let M=S.isScene===!0?S.background:null;return M&&M.isTexture&&(M=(S.backgroundBlurriness>0?t:e).get(M)),M}function y(S){let M=!1;const b=g(S);b===null?m(o,l):b&&b.isColor&&(m(b,1),M=!0);const P=i.xr.getEnvironmentBlendMode();P==="additive"?n.buffers.color.setClear(0,0,0,1,r):P==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,r),(i.autoClear||M)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function p(S,M){const b=g(M);b&&(b.isCubeTexture||b.mapping===Go)?(h===void 0&&(h=new Ue(new yt(1,1,1),new ci({name:"BackgroundCubeMaterial",uniforms:Ca(gi.backgroundCube.uniforms),vertexShader:gi.backgroundCube.vertexShader,fragmentShader:gi.backgroundCube.fragmentShader,side:Sn,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(P,A,_){this.matrixWorld.copyPosition(_.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),ys.copy(M.backgroundRotation),ys.x*=-1,ys.y*=-1,ys.z*=-1,b.isCubeTexture&&b.isRenderTargetTexture===!1&&(ys.y*=-1,ys.z*=-1),h.material.uniforms.envMap.value=b,h.material.uniforms.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(l1.makeRotationFromEuler(ys)),h.material.toneMapped=vt.getTransfer(b.colorSpace)!==Ct,(d!==b||u!==b.version||f!==i.toneMapping)&&(h.material.needsUpdate=!0,d=b,u=b.version,f=i.toneMapping),h.layers.enableAll(),S.unshift(h,h.geometry,h.material,0,0,null)):b&&b.isTexture&&(c===void 0&&(c=new Ue(new Pn(2,2),new ci({name:"BackgroundMaterial",uniforms:Ca(gi.background.uniforms),vertexShader:gi.background.vertexShader,fragmentShader:gi.background.fragmentShader,side:Fi,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=b,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.toneMapped=vt.getTransfer(b.colorSpace)!==Ct,b.matrixAutoUpdate===!0&&b.updateMatrix(),c.material.uniforms.uvTransform.value.copy(b.matrix),(d!==b||u!==b.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,d=b,u=b.version,f=i.toneMapping),c.layers.enableAll(),S.unshift(c,c.geometry,c.material,0,0,null))}function m(S,M){S.getRGB(Qr,Df(i)),n.buffers.color.setClear(Qr.r,Qr.g,Qr.b,M,r)}return{getClearColor:function(){return o},setClearColor:function(S,M=1){o.set(S),l=M,m(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(S){l=S,m(o,l)},render:y,addToRenderList:p}}function h1(i,e){const t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null);let a=s,r=!1;function o(x,k,O,N,W){let $=!1;const V=d(N,O,k);a!==V&&(a=V,c(a.object)),$=f(x,N,O,W),$&&g(x,N,O,W),W!==null&&e.update(W,i.ELEMENT_ARRAY_BUFFER),($||r)&&(r=!1,b(x,k,O,N),W!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(W).buffer))}function l(){return i.createVertexArray()}function c(x){return i.bindVertexArray(x)}function h(x){return i.deleteVertexArray(x)}function d(x,k,O){const N=O.wireframe===!0;let W=n[x.id];W===void 0&&(W={},n[x.id]=W);let $=W[k.id];$===void 0&&($={},W[k.id]=$);let V=$[N];return V===void 0&&(V=u(l()),$[N]=V),V}function u(x){const k=[],O=[],N=[];for(let W=0;W<t;W++)k[W]=0,O[W]=0,N[W]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:k,enabledAttributes:O,attributeDivisors:N,object:x,attributes:{},index:null}}function f(x,k,O,N){const W=a.attributes,$=k.attributes;let V=0;const J=O.getAttributes();for(const X in J)if(J[X].location>=0){const ye=W[X];let Pe=$[X];if(Pe===void 0&&(X==="instanceMatrix"&&x.instanceMatrix&&(Pe=x.instanceMatrix),X==="instanceColor"&&x.instanceColor&&(Pe=x.instanceColor)),ye===void 0||ye.attribute!==Pe||Pe&&ye.data!==Pe.data)return!0;V++}return a.attributesNum!==V||a.index!==N}function g(x,k,O,N){const W={},$=k.attributes;let V=0;const J=O.getAttributes();for(const X in J)if(J[X].location>=0){let ye=$[X];ye===void 0&&(X==="instanceMatrix"&&x.instanceMatrix&&(ye=x.instanceMatrix),X==="instanceColor"&&x.instanceColor&&(ye=x.instanceColor));const Pe={};Pe.attribute=ye,ye&&ye.data&&(Pe.data=ye.data),W[X]=Pe,V++}a.attributes=W,a.attributesNum=V,a.index=N}function y(){const x=a.newAttributes;for(let k=0,O=x.length;k<O;k++)x[k]=0}function p(x){m(x,0)}function m(x,k){const O=a.newAttributes,N=a.enabledAttributes,W=a.attributeDivisors;O[x]=1,N[x]===0&&(i.enableVertexAttribArray(x),N[x]=1),W[x]!==k&&(i.vertexAttribDivisor(x,k),W[x]=k)}function S(){const x=a.newAttributes,k=a.enabledAttributes;for(let O=0,N=k.length;O<N;O++)k[O]!==x[O]&&(i.disableVertexAttribArray(O),k[O]=0)}function M(x,k,O,N,W,$,V){V===!0?i.vertexAttribIPointer(x,k,O,W,$):i.vertexAttribPointer(x,k,O,N,W,$)}function b(x,k,O,N){y();const W=N.attributes,$=O.getAttributes(),V=k.defaultAttributeValues;for(const J in $){const X=$[J];if(X.location>=0){let ue=W[J];if(ue===void 0&&(J==="instanceMatrix"&&x.instanceMatrix&&(ue=x.instanceMatrix),J==="instanceColor"&&x.instanceColor&&(ue=x.instanceColor)),ue!==void 0){const ye=ue.normalized,Pe=ue.itemSize,Ye=e.get(ue);if(Ye===void 0)continue;const ft=Ye.buffer,ne=Ye.type,he=Ye.bytesPerElement,ve=ne===i.INT||ne===i.UNSIGNED_INT||ue.gpuType===ch;if(ue.isInterleavedBufferAttribute){const ge=ue.data,Le=ge.stride,$e=ue.offset;if(ge.isInstancedInterleavedBuffer){for(let je=0;je<X.locationSize;je++)m(X.location+je,ge.meshPerAttribute);x.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=ge.meshPerAttribute*ge.count)}else for(let je=0;je<X.locationSize;je++)p(X.location+je);i.bindBuffer(i.ARRAY_BUFFER,ft);for(let je=0;je<X.locationSize;je++)M(X.location+je,Pe/X.locationSize,ne,ye,Le*he,($e+Pe/X.locationSize*je)*he,ve)}else{if(ue.isInstancedBufferAttribute){for(let ge=0;ge<X.locationSize;ge++)m(X.location+ge,ue.meshPerAttribute);x.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=ue.meshPerAttribute*ue.count)}else for(let ge=0;ge<X.locationSize;ge++)p(X.location+ge);i.bindBuffer(i.ARRAY_BUFFER,ft);for(let ge=0;ge<X.locationSize;ge++)M(X.location+ge,Pe/X.locationSize,ne,ye,Pe*he,Pe/X.locationSize*ge*he,ve)}}else if(V!==void 0){const ye=V[J];if(ye!==void 0)switch(ye.length){case 2:i.vertexAttrib2fv(X.location,ye);break;case 3:i.vertexAttrib3fv(X.location,ye);break;case 4:i.vertexAttrib4fv(X.location,ye);break;default:i.vertexAttrib1fv(X.location,ye)}}}}S()}function P(){I();for(const x in n){const k=n[x];for(const O in k){const N=k[O];for(const W in N)h(N[W].object),delete N[W];delete k[O]}delete n[x]}}function A(x){if(n[x.id]===void 0)return;const k=n[x.id];for(const O in k){const N=k[O];for(const W in N)h(N[W].object),delete N[W];delete k[O]}delete n[x.id]}function _(x){for(const k in n){const O=n[k];if(O[x.id]===void 0)continue;const N=O[x.id];for(const W in N)h(N[W].object),delete N[W];delete O[x.id]}}function I(){w(),r=!0,a!==s&&(a=s,c(a.object))}function w(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:I,resetDefaultState:w,dispose:P,releaseStatesOfGeometry:A,releaseStatesOfProgram:_,initAttributes:y,enableAttribute:p,disableUnusedAttributes:S}}function d1(i,e,t){let n;function s(c){n=c}function a(c,h){i.drawArrays(n,c,h),t.update(h,n,1)}function r(c,h,d){d!==0&&(i.drawArraysInstanced(n,c,h,d),t.update(h,n,d))}function o(c,h,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,d);let f=0;for(let g=0;g<d;g++)f+=h[g];t.update(f,n,1)}function l(c,h,d,u){if(d===0)return;const f=e.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<c.length;g++)r(c[g],h[g],u[g]);else{f.multiDrawArraysInstancedWEBGL(n,c,0,h,0,u,0,d);let g=0;for(let y=0;y<d;y++)g+=h[y]*u[y];t.update(g,n,1)}}this.setMode=s,this.render=a,this.renderInstances=r,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function u1(i,e,t,n){let s;function a(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const _=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function r(_){return!(_!==On&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(_){const I=_===_r&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(_!==li&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&_!==vi&&!I)}function l(_){if(_==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const d=t.logarithmicDepthBuffer===!0,u=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=i.getParameter(i.MAX_TEXTURE_SIZE),p=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),S=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),M=i.getParameter(i.MAX_VARYING_VECTORS),b=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),P=g>0,A=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:l,textureFormatReadable:r,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reverseDepthBuffer:u,maxTextures:f,maxVertexTextures:g,maxTextureSize:y,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:S,maxVaryings:M,maxFragmentUniforms:b,vertexTextures:P,maxSamples:A}}function f1(i){const e=this;let t=null,n=0,s=!1,a=!1;const r=new Es,o=new st,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,u){const f=d.length!==0||u||n!==0||s;return s=u,n=d.length,f},this.beginShadows=function(){a=!0,h(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(d,u){t=h(d,u,0)},this.setState=function(d,u,f){const g=d.clippingPlanes,y=d.clipIntersection,p=d.clipShadows,m=i.get(d);if(!s||g===null||g.length===0||a&&!p)a?h(null):c();else{const S=a?0:n,M=S*4;let b=m.clippingState||null;l.value=b,b=h(g,u,M,f);for(let P=0;P!==M;++P)b[P]=t[P];m.clippingState=b,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=S}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(d,u,f,g){const y=d!==null?d.length:0;let p=null;if(y!==0){if(p=l.value,g!==!0||p===null){const m=f+y*4,S=u.matrixWorldInverse;o.getNormalMatrix(S),(p===null||p.length<m)&&(p=new Float32Array(m));for(let M=0,b=f;M!==y;++M,b+=4)r.copy(d[M]).applyMatrix4(S,o),r.normal.toArray(p,b),p[b+3]=r.constant}l.value=p,l.needsUpdate=!0}return e.numPlanes=y,e.numIntersection=0,p}}function p1(i){let e=new WeakMap;function t(r,o){return o===ko?r.mapping=Ea:o===uc&&(r.mapping=Ta),r}function n(r){if(r&&r.isTexture){const o=r.mapping;if(o===ko||o===uc)if(e.has(r)){const l=e.get(r).texture;return t(l,r.mapping)}else{const l=r.image;if(l&&l.height>0){const c=new Em(l.height);return c.fromEquirectangularTexture(i,r),e.set(r,c),r.addEventListener("dispose",s),t(c.texture,r.mapping)}else return null}}return r}function s(r){const o=r.target;o.removeEventListener("dispose",s);const l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function a(){e=new WeakMap}return{get:n,dispose:a}}class $o extends Nf{constructor(e=-1,t=1,n=1,s=-1,a=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=a,this.far=r,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,a,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=a,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let a=n-e,r=n+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;a+=c*this.view.offsetX,r=a+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(a,r,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}const ua=4,vd=[.125,.215,.35,.446,.526,.582],Ps=20,Pl=new $o,bd=new He;let Ll=null,Il=0,kl=0,Dl=!1;const Ts=(1+Math.sqrt(5))/2,ea=1/Ts,xd=[new E(-Ts,ea,0),new E(Ts,ea,0),new E(-ea,0,Ts),new E(ea,0,Ts),new E(0,Ts,-ea),new E(0,Ts,ea),new E(-1,1,-1),new E(1,1,-1),new E(-1,1,1),new E(1,1,1)];class Sd{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100){Ll=this._renderer.getRenderTarget(),Il=this._renderer.getActiveCubeFace(),kl=this._renderer.getActiveMipmapLevel(),Dl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const a=this._allocateTargets();return a.depthBuffer=!0,this._sceneToCubeUV(e,n,s,a),t>0&&this._blur(a,0,0,t),this._applyPMREM(a),this._cleanup(a),a}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=wd(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=_d(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(Ll,Il,kl),this._renderer.xr.enabled=Dl,e.scissorTest=!1,eo(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Ea||e.mapping===Ta?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Ll=this._renderer.getRenderTarget(),Il=this._renderer.getActiveCubeFace(),kl=this._renderer.getActiveMipmapLevel(),Dl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:en,minFilter:en,generateMipmaps:!1,type:_r,format:On,colorSpace:La,depthBuffer:!1},s=Md(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Md(e,t,n);const{_lodMax:a}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=m1(a)),this._blurMaterial=g1(a,e,t)}return s}_compileMaterial(e){const t=new Ue(this._lodPlanes[0],e);this._renderer.compile(t,Pl)}_sceneToCubeUV(e,t,n,s){const o=new Cn(90,1,t,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,d=h.autoClear,u=h.toneMapping;h.getClearColor(bd),h.toneMapping=rs,h.autoClear=!1;const f=new fn({name:"PMREM.Background",side:Sn,depthWrite:!1,depthTest:!1}),g=new Ue(new yt,f);let y=!1;const p=e.background;p?p.isColor&&(f.color.copy(p),e.background=null,y=!0):(f.color.copy(bd),y=!0);for(let m=0;m<6;m++){const S=m%3;S===0?(o.up.set(0,l[m],0),o.lookAt(c[m],0,0)):S===1?(o.up.set(0,0,l[m]),o.lookAt(0,c[m],0)):(o.up.set(0,l[m],0),o.lookAt(0,0,c[m]));const M=this._cubeSize;eo(s,S*M,m>2?M:0,M,M),h.setRenderTarget(s),y&&h.render(g,o),h.render(e,o)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=u,h.autoClear=d,e.background=p}_textureToCubeUV(e,t){const n=this._renderer,s=e.mapping===Ea||e.mapping===Ta;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=wd()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=_d());const a=s?this._cubemapMaterial:this._equirectMaterial,r=new Ue(this._lodPlanes[0],a),o=a.uniforms;o.envMap.value=e;const l=this._cubeSize;eo(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(r,Pl)}_applyPMREM(e){const t=this._renderer,n=t.autoClear;t.autoClear=!1;const s=this._lodPlanes.length;for(let a=1;a<s;a++){const r=Math.sqrt(this._sigmas[a]*this._sigmas[a]-this._sigmas[a-1]*this._sigmas[a-1]),o=xd[(s-a-1)%xd.length];this._blur(e,a-1,a,r,o)}t.autoClear=n}_blur(e,t,n,s,a){const r=this._pingPongRenderTarget;this._halfBlur(e,r,t,n,s,"latitudinal",a),this._halfBlur(r,e,n,n,s,"longitudinal",a)}_halfBlur(e,t,n,s,a,r,o){const l=this._renderer,c=this._blurMaterial;r!=="latitudinal"&&r!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,d=new Ue(this._lodPlanes[s],c),u=c.uniforms,f=this._sizeLods[n]-1,g=isFinite(a)?Math.PI/(2*f):2*Math.PI/(2*Ps-1),y=a/g,p=isFinite(a)?1+Math.floor(h*y):Ps;p>Ps&&console.warn(`sigmaRadians, ${a}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${Ps}`);const m=[];let S=0;for(let _=0;_<Ps;++_){const I=_/y,w=Math.exp(-I*I/2);m.push(w),_===0?S+=w:_<p&&(S+=2*w)}for(let _=0;_<m.length;_++)m[_]=m[_]/S;u.envMap.value=e.texture,u.samples.value=p,u.weights.value=m,u.latitudinal.value=r==="latitudinal",o&&(u.poleAxis.value=o);const{_lodMax:M}=this;u.dTheta.value=g,u.mipInt.value=M-n;const b=this._sizeLods[s],P=3*b*(s>M-ua?s-M+ua:0),A=4*(this._cubeSize-b);eo(t,P,A,3*b,2*b),l.setRenderTarget(t),l.render(d,Pl)}}function m1(i){const e=[],t=[],n=[];let s=i;const a=i-ua+1+vd.length;for(let r=0;r<a;r++){const o=Math.pow(2,s);t.push(o);let l=1/o;r>i-ua?l=vd[r-i+ua-1]:r===0&&(l=0),n.push(l);const c=1/(o-2),h=-c,d=1+c,u=[h,h,d,h,d,d,h,h,d,d,h,d],f=6,g=6,y=3,p=2,m=1,S=new Float32Array(y*g*f),M=new Float32Array(p*g*f),b=new Float32Array(m*g*f);for(let A=0;A<f;A++){const _=A%3*2/3-1,I=A>2?0:-1,w=[_,I,0,_+2/3,I,0,_+2/3,I+1,0,_,I,0,_+2/3,I+1,0,_,I+1,0];S.set(w,y*g*A),M.set(u,p*g*A);const x=[A,A,A,A,A,A];b.set(x,m*g*A)}const P=new cn;P.setAttribute("position",new Kt(S,y)),P.setAttribute("uv",new Kt(M,p)),P.setAttribute("faceIndex",new Kt(b,m)),e.push(P),s>ua&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function Md(i,e,t){const n=new zi(i,e,t);return n.texture.mapping=Go,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function eo(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function g1(i,e,t){const n=new Float32Array(Ps),s=new E(0,1,0);return new ci({name:"SphericalGaussianBlur",defines:{n:Ps,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Sh(),fragmentShader:`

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
		`,blending:as,depthTest:!1,depthWrite:!1})}function _d(){return new ci({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Sh(),fragmentShader:`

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
		`,blending:as,depthTest:!1,depthWrite:!1})}function wd(){return new ci({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Sh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:as,depthTest:!1,depthWrite:!1})}function Sh(){return`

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
	`}function y1(i){let e=new WeakMap,t=null;function n(o){if(o&&o.isTexture){const l=o.mapping,c=l===ko||l===uc,h=l===Ea||l===Ta;if(c||h){let d=e.get(o);const u=d!==void 0?d.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==u)return t===null&&(t=new Sd(i)),d=c?t.fromEquirectangular(o,d):t.fromCubemap(o,d),d.texture.pmremVersion=o.pmremVersion,e.set(o,d),d.texture;if(d!==void 0)return d.texture;{const f=o.image;return c&&f&&f.height>0||h&&f&&s(f)?(t===null&&(t=new Sd(i)),d=c?t.fromEquirectangular(o):t.fromCubemap(o),d.texture.pmremVersion=o.pmremVersion,e.set(o,d),o.addEventListener("dispose",a),d.texture):null}}}return o}function s(o){let l=0;const c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function a(o){const l=o.target;l.removeEventListener("dispose",a);const c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function r(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:r}}function v1(i){const e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const s=t(n);return s===null&&ir("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function b1(i,e,t,n){const s={},a=new WeakMap;function r(d){const u=d.target;u.index!==null&&e.remove(u.index);for(const g in u.attributes)e.remove(u.attributes[g]);for(const g in u.morphAttributes){const y=u.morphAttributes[g];for(let p=0,m=y.length;p<m;p++)e.remove(y[p])}u.removeEventListener("dispose",r),delete s[u.id];const f=a.get(u);f&&(e.remove(f),a.delete(u)),n.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,t.memory.geometries--}function o(d,u){return s[u.id]===!0||(u.addEventListener("dispose",r),s[u.id]=!0,t.memory.geometries++),u}function l(d){const u=d.attributes;for(const g in u)e.update(u[g],i.ARRAY_BUFFER);const f=d.morphAttributes;for(const g in f){const y=f[g];for(let p=0,m=y.length;p<m;p++)e.update(y[p],i.ARRAY_BUFFER)}}function c(d){const u=[],f=d.index,g=d.attributes.position;let y=0;if(f!==null){const S=f.array;y=f.version;for(let M=0,b=S.length;M<b;M+=3){const P=S[M+0],A=S[M+1],_=S[M+2];u.push(P,A,A,_,_,P)}}else if(g!==void 0){const S=g.array;y=g.version;for(let M=0,b=S.length/3-1;M<b;M+=3){const P=M+0,A=M+1,_=M+2;u.push(P,A,A,_,_,P)}}else return;const p=new(Rf(u)?kf:If)(u,1);p.version=y;const m=a.get(d);m&&e.remove(m),a.set(d,p)}function h(d){const u=a.get(d);if(u){const f=d.index;f!==null&&u.version<f.version&&c(d)}else c(d);return a.get(d)}return{get:o,update:l,getWireframeAttribute:h}}function x1(i,e,t){let n;function s(u){n=u}let a,r;function o(u){a=u.type,r=u.bytesPerElement}function l(u,f){i.drawElements(n,f,a,u*r),t.update(f,n,1)}function c(u,f,g){g!==0&&(i.drawElementsInstanced(n,f,a,u*r,g),t.update(f,n,g))}function h(u,f,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,a,u,0,g);let p=0;for(let m=0;m<g;m++)p+=f[m];t.update(p,n,1)}function d(u,f,g,y){if(g===0)return;const p=e.get("WEBGL_multi_draw");if(p===null)for(let m=0;m<u.length;m++)c(u[m]/r,f[m],y[m]);else{p.multiDrawElementsInstancedWEBGL(n,f,0,a,u,0,y,0,g);let m=0;for(let S=0;S<g;S++)m+=f[S]*y[S];t.update(m,n,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=d}function S1(i){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(a,r,o){switch(t.calls++,r){case i.TRIANGLES:t.triangles+=o*(a/3);break;case i.LINES:t.lines+=o*(a/2);break;case i.LINE_STRIP:t.lines+=o*(a-1);break;case i.LINE_LOOP:t.lines+=o*a;break;case i.POINTS:t.points+=o*a;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",r);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function M1(i,e,t){const n=new WeakMap,s=new Lt;function a(r,o,l){const c=r.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=h!==void 0?h.length:0;let u=n.get(o);if(u===void 0||u.count!==d){let x=function(){I.dispose(),n.delete(o),o.removeEventListener("dispose",x)};var f=x;u!==void 0&&u.texture.dispose();const g=o.morphAttributes.position!==void 0,y=o.morphAttributes.normal!==void 0,p=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],S=o.morphAttributes.normal||[],M=o.morphAttributes.color||[];let b=0;g===!0&&(b=1),y===!0&&(b=2),p===!0&&(b=3);let P=o.attributes.position.count*b,A=1;P>e.maxTextureSize&&(A=Math.ceil(P/e.maxTextureSize),P=e.maxTextureSize);const _=new Float32Array(P*A*4*d),I=new Pf(_,P,A,d);I.type=vi,I.needsUpdate=!0;const w=b*4;for(let k=0;k<d;k++){const O=m[k],N=S[k],W=M[k],$=P*A*4*k;for(let V=0;V<O.count;V++){const J=V*w;g===!0&&(s.fromBufferAttribute(O,V),_[$+J+0]=s.x,_[$+J+1]=s.y,_[$+J+2]=s.z,_[$+J+3]=0),y===!0&&(s.fromBufferAttribute(N,V),_[$+J+4]=s.x,_[$+J+5]=s.y,_[$+J+6]=s.z,_[$+J+7]=0),p===!0&&(s.fromBufferAttribute(W,V),_[$+J+8]=s.x,_[$+J+9]=s.y,_[$+J+10]=s.z,_[$+J+11]=W.itemSize===4?s.w:1)}}u={count:d,texture:I,size:new Je(P,A)},n.set(o,u),o.addEventListener("dispose",x)}if(r.isInstancedMesh===!0&&r.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",r.morphTexture,t);else{let g=0;for(let p=0;p<c.length;p++)g+=c[p];const y=o.morphTargetsRelative?1:1-g;l.getUniforms().setValue(i,"morphTargetBaseInfluence",y),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",u.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:a}}function _1(i,e,t,n){let s=new WeakMap;function a(l){const c=n.render.frame,h=l.geometry,d=e.get(l,h);if(s.get(d)!==c&&(e.update(d),s.set(d,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){const u=l.skeleton;s.get(u)!==c&&(u.update(),s.set(u,c))}return d}function r(){s=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:a,dispose:r}}class Ff extends pn{constructor(e,t,n,s,a,r,o,l,c,h=ga){if(h!==ga&&h!==Ra)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===ga&&(n=Ns),n===void 0&&h===Ra&&(n=Aa),super(null,s,a,r,o,l,h,n,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=o!==void 0?o:Bn,this.minFilter=l!==void 0?l:Bn,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}const zf=new pn,Ed=new Ff(1,1),Bf=new Pf,Hf=new cm,Gf=new Uf,Td=[],Ad=[],Rd=new Float32Array(16),Cd=new Float32Array(9),Pd=new Float32Array(4);function ka(i,e,t){const n=i[0];if(n<=0||n>0)return i;const s=e*t;let a=Td[s];if(a===void 0&&(a=new Float32Array(s),Td[s]=a),e!==0){n.toArray(a,0);for(let r=1,o=0;r!==e;++r)o+=t,i[r].toArray(a,o)}return a}function nn(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function sn(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Vo(i,e){let t=Ad[e];t===void 0&&(t=new Int32Array(e),Ad[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function w1(i,e){const t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function E1(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(nn(t,e))return;i.uniform2fv(this.addr,e),sn(t,e)}}function T1(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(nn(t,e))return;i.uniform3fv(this.addr,e),sn(t,e)}}function A1(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(nn(t,e))return;i.uniform4fv(this.addr,e),sn(t,e)}}function R1(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(nn(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),sn(t,e)}else{if(nn(t,n))return;Pd.set(n),i.uniformMatrix2fv(this.addr,!1,Pd),sn(t,n)}}function C1(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(nn(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),sn(t,e)}else{if(nn(t,n))return;Cd.set(n),i.uniformMatrix3fv(this.addr,!1,Cd),sn(t,n)}}function P1(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(nn(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),sn(t,e)}else{if(nn(t,n))return;Rd.set(n),i.uniformMatrix4fv(this.addr,!1,Rd),sn(t,n)}}function L1(i,e){const t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function I1(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(nn(t,e))return;i.uniform2iv(this.addr,e),sn(t,e)}}function k1(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(nn(t,e))return;i.uniform3iv(this.addr,e),sn(t,e)}}function D1(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(nn(t,e))return;i.uniform4iv(this.addr,e),sn(t,e)}}function N1(i,e){const t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function U1(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(nn(t,e))return;i.uniform2uiv(this.addr,e),sn(t,e)}}function O1(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(nn(t,e))return;i.uniform3uiv(this.addr,e),sn(t,e)}}function F1(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(nn(t,e))return;i.uniform4uiv(this.addr,e),sn(t,e)}}function z1(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let a;this.type===i.SAMPLER_2D_SHADOW?(Ed.compareFunction=Af,a=Ed):a=zf,t.setTexture2D(e||a,s)}function B1(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Hf,s)}function H1(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||Gf,s)}function G1(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Bf,s)}function W1(i){switch(i){case 5126:return w1;case 35664:return E1;case 35665:return T1;case 35666:return A1;case 35674:return R1;case 35675:return C1;case 35676:return P1;case 5124:case 35670:return L1;case 35667:case 35671:return I1;case 35668:case 35672:return k1;case 35669:case 35673:return D1;case 5125:return N1;case 36294:return U1;case 36295:return O1;case 36296:return F1;case 35678:case 36198:case 36298:case 36306:case 35682:return z1;case 35679:case 36299:case 36307:return B1;case 35680:case 36300:case 36308:case 36293:return H1;case 36289:case 36303:case 36311:case 36292:return G1}}function $1(i,e){i.uniform1fv(this.addr,e)}function V1(i,e){const t=ka(e,this.size,2);i.uniform2fv(this.addr,t)}function q1(i,e){const t=ka(e,this.size,3);i.uniform3fv(this.addr,t)}function Y1(i,e){const t=ka(e,this.size,4);i.uniform4fv(this.addr,t)}function X1(i,e){const t=ka(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function K1(i,e){const t=ka(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function j1(i,e){const t=ka(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function Z1(i,e){i.uniform1iv(this.addr,e)}function J1(i,e){i.uniform2iv(this.addr,e)}function Q1(i,e){i.uniform3iv(this.addr,e)}function ev(i,e){i.uniform4iv(this.addr,e)}function tv(i,e){i.uniform1uiv(this.addr,e)}function nv(i,e){i.uniform2uiv(this.addr,e)}function iv(i,e){i.uniform3uiv(this.addr,e)}function sv(i,e){i.uniform4uiv(this.addr,e)}function av(i,e,t){const n=this.cache,s=e.length,a=Vo(t,s);nn(n,a)||(i.uniform1iv(this.addr,a),sn(n,a));for(let r=0;r!==s;++r)t.setTexture2D(e[r]||zf,a[r])}function rv(i,e,t){const n=this.cache,s=e.length,a=Vo(t,s);nn(n,a)||(i.uniform1iv(this.addr,a),sn(n,a));for(let r=0;r!==s;++r)t.setTexture3D(e[r]||Hf,a[r])}function ov(i,e,t){const n=this.cache,s=e.length,a=Vo(t,s);nn(n,a)||(i.uniform1iv(this.addr,a),sn(n,a));for(let r=0;r!==s;++r)t.setTextureCube(e[r]||Gf,a[r])}function lv(i,e,t){const n=this.cache,s=e.length,a=Vo(t,s);nn(n,a)||(i.uniform1iv(this.addr,a),sn(n,a));for(let r=0;r!==s;++r)t.setTexture2DArray(e[r]||Bf,a[r])}function cv(i){switch(i){case 5126:return $1;case 35664:return V1;case 35665:return q1;case 35666:return Y1;case 35674:return X1;case 35675:return K1;case 35676:return j1;case 5124:case 35670:return Z1;case 35667:case 35671:return J1;case 35668:case 35672:return Q1;case 35669:case 35673:return ev;case 5125:return tv;case 36294:return nv;case 36295:return iv;case 36296:return sv;case 35678:case 36198:case 36298:case 36306:case 35682:return av;case 35679:case 36299:case 36307:return rv;case 35680:case 36300:case 36308:case 36293:return ov;case 36289:case 36303:case 36311:case 36292:return lv}}class hv{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=W1(t.type)}}class dv{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=cv(t.type)}}class uv{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const s=this.seq;for(let a=0,r=s.length;a!==r;++a){const o=s[a];o.setValue(e,t[o.id],n)}}}const Nl=/(\w+)(\])?(\[|\.)?/g;function Ld(i,e){i.seq.push(e),i.map[e.id]=e}function fv(i,e,t){const n=i.name,s=n.length;for(Nl.lastIndex=0;;){const a=Nl.exec(n),r=Nl.lastIndex;let o=a[1];const l=a[2]==="]",c=a[3];if(l&&(o=o|0),c===void 0||c==="["&&r+2===s){Ld(t,c===void 0?new hv(o,i,e):new dv(o,i,e));break}else{let d=t.map[o];d===void 0&&(d=new uv(o),Ld(t,d)),t=d}}}class Ao{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const a=e.getActiveUniform(t,s),r=e.getUniformLocation(t,a.name);fv(a,r,this)}}setValue(e,t,n,s){const a=this.map[t];a!==void 0&&a.setValue(e,n,s)}setOptional(e,t,n){const s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let a=0,r=t.length;a!==r;++a){const o=t[a],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){const n=[];for(let s=0,a=e.length;s!==a;++s){const r=e[s];r.id in t&&n.push(r)}return n}}function Id(i,e,t){const n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}const pv=37297;let mv=0;function gv(i,e){const t=i.split(`
`),n=[],s=Math.max(e-6,0),a=Math.min(e+6,t.length);for(let r=s;r<a;r++){const o=r+1;n.push(`${o===e?">":" "} ${o}: ${t[r]}`)}return n.join(`
`)}const kd=new st;function yv(i){vt._getMatrix(kd,vt.workingColorSpace,i);const e=`mat3( ${kd.elements.map(t=>t.toFixed(4))} )`;switch(vt.getTransfer(i)){case Wo:return[e,"LinearTransferOETF"];case Ct:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Dd(i,e,t){const n=i.getShaderParameter(e,i.COMPILE_STATUS),s=i.getShaderInfoLog(e).trim();if(n&&s==="")return"";const a=/ERROR: 0:(\d+)/.exec(s);if(a){const r=parseInt(a[1]);return t.toUpperCase()+`

`+s+`

`+gv(i.getShaderSource(e),r)}else return s}function vv(i,e){const t=yv(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function bv(i,e){let t;switch(e){case M0:t="Linear";break;case _0:t="Reinhard";break;case w0:t="Cineon";break;case lh:t="ACESFilmic";break;case T0:t="AgX";break;case A0:t="Neutral";break;case E0:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const to=new E;function xv(){vt.getLuminanceCoefficients(to);const i=to.x.toFixed(4),e=to.y.toFixed(4),t=to.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Sv(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(sr).join(`
`)}function Mv(i){const e=[];for(const t in i){const n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function _v(i,e){const t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const a=i.getActiveAttrib(e,s),r=a.name;let o=1;a.type===i.FLOAT_MAT2&&(o=2),a.type===i.FLOAT_MAT3&&(o=3),a.type===i.FLOAT_MAT4&&(o=4),t[r]={type:a.type,location:i.getAttribLocation(e,r),locationSize:o}}return t}function sr(i){return i!==""}function Nd(i,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Ud(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const wv=/^[ \t]*#include +<([\w\d./]+)>/gm;function Hc(i){return i.replace(wv,Tv)}const Ev=new Map;function Tv(i,e){let t=ot[e];if(t===void 0){const n=Ev.get(e);if(n!==void 0)t=ot[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return Hc(t)}const Av=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Od(i){return i.replace(Av,Rv)}function Rv(i,e,t,n){let s="";for(let a=parseInt(e);a<parseInt(t);a++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+a+" ]").replace(/UNROLLED_LOOP_INDEX/g,a);return s}function Fd(i){let e=`precision ${i.precision} float;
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
#define LOW_PRECISION`),e}function Cv(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===gf?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===t0?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Li&&(e="SHADOWMAP_TYPE_VSM"),e}function Pv(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Ea:case Ta:e="ENVMAP_TYPE_CUBE";break;case Go:e="ENVMAP_TYPE_CUBE_UV";break}return e}function Lv(i){let e="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case Ta:e="ENVMAP_MODE_REFRACTION";break}return e}function Iv(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case oh:e="ENVMAP_BLENDING_MULTIPLY";break;case x0:e="ENVMAP_BLENDING_MIX";break;case S0:e="ENVMAP_BLENDING_ADD";break}return e}function kv(i){const e=i.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function Dv(i,e,t,n){const s=i.getContext(),a=t.defines;let r=t.vertexShader,o=t.fragmentShader;const l=Cv(t),c=Pv(t),h=Lv(t),d=Iv(t),u=kv(t),f=Sv(t),g=Mv(a),y=s.createProgram();let p,m,S=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(sr).join(`
`),p.length>0&&(p+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(sr).join(`
`),m.length>0&&(m+=`
`)):(p=[Fd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(sr).join(`
`),m=[Fd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+d:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==rs?"#define TONE_MAPPING":"",t.toneMapping!==rs?ot.tonemapping_pars_fragment:"",t.toneMapping!==rs?bv("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",ot.colorspace_pars_fragment,vv("linearToOutputTexel",t.outputColorSpace),xv(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(sr).join(`
`)),r=Hc(r),r=Nd(r,t),r=Ud(r,t),o=Hc(o),o=Nd(o,t),o=Ud(o,t),r=Od(r),o=Od(o),t.isRawShaderMaterial!==!0&&(S=`#version 300 es
`,p=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,m=["#define varying in",t.glslVersion===jh?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===jh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const M=S+p+r,b=S+m+o,P=Id(s,s.VERTEX_SHADER,M),A=Id(s,s.FRAGMENT_SHADER,b);s.attachShader(y,P),s.attachShader(y,A),t.index0AttributeName!==void 0?s.bindAttribLocation(y,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(y,0,"position"),s.linkProgram(y);function _(k){if(i.debug.checkShaderErrors){const O=s.getProgramInfoLog(y).trim(),N=s.getShaderInfoLog(P).trim(),W=s.getShaderInfoLog(A).trim();let $=!0,V=!0;if(s.getProgramParameter(y,s.LINK_STATUS)===!1)if($=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,y,P,A);else{const J=Dd(s,P,"vertex"),X=Dd(s,A,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(y,s.VALIDATE_STATUS)+`

Material Name: `+k.name+`
Material Type: `+k.type+`

Program Info Log: `+O+`
`+J+`
`+X)}else O!==""?console.warn("THREE.WebGLProgram: Program Info Log:",O):(N===""||W==="")&&(V=!1);V&&(k.diagnostics={runnable:$,programLog:O,vertexShader:{log:N,prefix:p},fragmentShader:{log:W,prefix:m}})}s.deleteShader(P),s.deleteShader(A),I=new Ao(s,y),w=_v(s,y)}let I;this.getUniforms=function(){return I===void 0&&_(this),I};let w;this.getAttributes=function(){return w===void 0&&_(this),w};let x=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return x===!1&&(x=s.getProgramParameter(y,pv)),x},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(y),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=mv++,this.cacheKey=e,this.usedTimes=1,this.program=y,this.vertexShader=P,this.fragmentShader=A,this}let Nv=0;class Uv{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),a=this._getShaderStage(n),r=this._getShaderCacheForMaterial(e);return r.has(s)===!1&&(r.add(s),s.usedTimes++),r.has(a)===!1&&(r.add(a),a.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new Ov(e),t.set(e,n)),n}}class Ov{constructor(e){this.id=Nv++,this.code=e,this.usedTimes=0}}function Fv(i,e,t,n,s,a,r){const o=new bh,l=new Uv,c=new Set,h=[],d=s.logarithmicDepthBuffer,u=s.vertexTextures;let f=s.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function y(w){return c.add(w),w===0?"uv":`uv${w}`}function p(w,x,k,O,N){const W=O.fog,$=N.geometry,V=w.isMeshStandardMaterial?O.environment:null,J=(w.isMeshStandardMaterial?t:e).get(w.envMap||V),X=J&&J.mapping===Go?J.image.height:null,ue=g[w.type];w.precision!==null&&(f=s.getMaxPrecision(w.precision),f!==w.precision&&console.warn("THREE.WebGLProgram.getParameters:",w.precision,"not supported, using",f,"instead."));const ye=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,Pe=ye!==void 0?ye.length:0;let Ye=0;$.morphAttributes.position!==void 0&&(Ye=1),$.morphAttributes.normal!==void 0&&(Ye=2),$.morphAttributes.color!==void 0&&(Ye=3);let ft,ne,he,ve;if(ue){const At=gi[ue];ft=At.vertexShader,ne=At.fragmentShader}else ft=w.vertexShader,ne=w.fragmentShader,l.update(w),he=l.getVertexShaderID(w),ve=l.getFragmentShaderID(w);const ge=i.getRenderTarget(),Le=i.state.buffers.depth.getReversed(),$e=N.isInstancedMesh===!0,je=N.isBatchedMesh===!0,_t=!!w.map,lt=!!w.matcap,It=!!J,B=!!w.aoMap,an=!!w.lightMap,ee=!!w.bumpMap,pe=!!w.normalMap,se=!!w.displacementMap,tt=!!w.emissiveMap,q=!!w.metalnessMap,C=!!w.roughnessMap,v=w.anisotropy>0,D=w.clearcoat>0,Z=w.dispersion>0,oe=w.iridescence>0,ie=w.sheen>0,Ie=w.transmission>0,be=v&&!!w.anisotropyMap,Te=D&&!!w.clearcoatMap,pt=D&&!!w.clearcoatNormalMap,fe=D&&!!w.clearcoatRoughnessMap,Re=oe&&!!w.iridescenceMap,We=oe&&!!w.iridescenceThicknessMap,Ge=ie&&!!w.sheenColorMap,Ae=ie&&!!w.sheenRoughnessMap,ut=!!w.specularMap,Xe=!!w.specularColorMap,bt=!!w.specularIntensityMap,F=Ie&&!!w.transmissionMap,Se=Ie&&!!w.thicknessMap,Q=!!w.gradientMap,ae=!!w.alphaMap,_e=w.alphaTest>0,de=!!w.alphaHash,ze=!!w.extensions;let qt=rs;w.toneMapped&&(ge===null||ge.isXRRenderTarget===!0)&&(qt=i.toneMapping);const hn={shaderID:ue,shaderType:w.type,shaderName:w.name,vertexShader:ft,fragmentShader:ne,defines:w.defines,customVertexShaderID:he,customFragmentShaderID:ve,isRawShaderMaterial:w.isRawShaderMaterial===!0,glslVersion:w.glslVersion,precision:f,batching:je,batchingColor:je&&N._colorsTexture!==null,instancing:$e,instancingColor:$e&&N.instanceColor!==null,instancingMorph:$e&&N.morphTexture!==null,supportsVertexTextures:u,outputColorSpace:ge===null?i.outputColorSpace:ge.isXRRenderTarget===!0?ge.texture.colorSpace:La,alphaToCoverage:!!w.alphaToCoverage,map:_t,matcap:lt,envMap:It,envMapMode:It&&J.mapping,envMapCubeUVHeight:X,aoMap:B,lightMap:an,bumpMap:ee,normalMap:pe,displacementMap:u&&se,emissiveMap:tt,normalMapObjectSpace:pe&&w.normalMapType===L0,normalMapTangentSpace:pe&&w.normalMapType===gh,metalnessMap:q,roughnessMap:C,anisotropy:v,anisotropyMap:be,clearcoat:D,clearcoatMap:Te,clearcoatNormalMap:pt,clearcoatRoughnessMap:fe,dispersion:Z,iridescence:oe,iridescenceMap:Re,iridescenceThicknessMap:We,sheen:ie,sheenColorMap:Ge,sheenRoughnessMap:Ae,specularMap:ut,specularColorMap:Xe,specularIntensityMap:bt,transmission:Ie,transmissionMap:F,thicknessMap:Se,gradientMap:Q,opaque:w.transparent===!1&&w.blending===Ls&&w.alphaToCoverage===!1,alphaMap:ae,alphaTest:_e,alphaHash:de,combine:w.combine,mapUv:_t&&y(w.map.channel),aoMapUv:B&&y(w.aoMap.channel),lightMapUv:an&&y(w.lightMap.channel),bumpMapUv:ee&&y(w.bumpMap.channel),normalMapUv:pe&&y(w.normalMap.channel),displacementMapUv:se&&y(w.displacementMap.channel),emissiveMapUv:tt&&y(w.emissiveMap.channel),metalnessMapUv:q&&y(w.metalnessMap.channel),roughnessMapUv:C&&y(w.roughnessMap.channel),anisotropyMapUv:be&&y(w.anisotropyMap.channel),clearcoatMapUv:Te&&y(w.clearcoatMap.channel),clearcoatNormalMapUv:pt&&y(w.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:fe&&y(w.clearcoatRoughnessMap.channel),iridescenceMapUv:Re&&y(w.iridescenceMap.channel),iridescenceThicknessMapUv:We&&y(w.iridescenceThicknessMap.channel),sheenColorMapUv:Ge&&y(w.sheenColorMap.channel),sheenRoughnessMapUv:Ae&&y(w.sheenRoughnessMap.channel),specularMapUv:ut&&y(w.specularMap.channel),specularColorMapUv:Xe&&y(w.specularColorMap.channel),specularIntensityMapUv:bt&&y(w.specularIntensityMap.channel),transmissionMapUv:F&&y(w.transmissionMap.channel),thicknessMapUv:Se&&y(w.thicknessMap.channel),alphaMapUv:ae&&y(w.alphaMap.channel),vertexTangents:!!$.attributes.tangent&&(pe||v),vertexColors:w.vertexColors,vertexAlphas:w.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!$.attributes.uv&&(_t||ae),fog:!!W,useFog:w.fog===!0,fogExp2:!!W&&W.isFogExp2,flatShading:w.flatShading===!0,sizeAttenuation:w.sizeAttenuation===!0,logarithmicDepthBuffer:d,reverseDepthBuffer:Le,skinning:N.isSkinnedMesh===!0,morphTargets:$.morphAttributes.position!==void 0,morphNormals:$.morphAttributes.normal!==void 0,morphColors:$.morphAttributes.color!==void 0,morphTargetsCount:Pe,morphTextureStride:Ye,numDirLights:x.directional.length,numPointLights:x.point.length,numSpotLights:x.spot.length,numSpotLightMaps:x.spotLightMap.length,numRectAreaLights:x.rectArea.length,numHemiLights:x.hemi.length,numDirLightShadows:x.directionalShadowMap.length,numPointLightShadows:x.pointShadowMap.length,numSpotLightShadows:x.spotShadowMap.length,numSpotLightShadowsWithMaps:x.numSpotLightShadowsWithMaps,numLightProbes:x.numLightProbes,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:w.dithering,shadowMapEnabled:i.shadowMap.enabled&&k.length>0,shadowMapType:i.shadowMap.type,toneMapping:qt,decodeVideoTexture:_t&&w.map.isVideoTexture===!0&&vt.getTransfer(w.map.colorSpace)===Ct,decodeVideoTextureEmissive:tt&&w.emissiveMap.isVideoTexture===!0&&vt.getTransfer(w.emissiveMap.colorSpace)===Ct,premultipliedAlpha:w.premultipliedAlpha,doubleSided:w.side===Un,flipSided:w.side===Sn,useDepthPacking:w.depthPacking>=0,depthPacking:w.depthPacking||0,index0AttributeName:w.index0AttributeName,extensionClipCullDistance:ze&&w.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ze&&w.extensions.multiDraw===!0||je)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:w.customProgramCacheKey()};return hn.vertexUv1s=c.has(1),hn.vertexUv2s=c.has(2),hn.vertexUv3s=c.has(3),c.clear(),hn}function m(w){const x=[];if(w.shaderID?x.push(w.shaderID):(x.push(w.customVertexShaderID),x.push(w.customFragmentShaderID)),w.defines!==void 0)for(const k in w.defines)x.push(k),x.push(w.defines[k]);return w.isRawShaderMaterial===!1&&(S(x,w),M(x,w),x.push(i.outputColorSpace)),x.push(w.customProgramCacheKey),x.join()}function S(w,x){w.push(x.precision),w.push(x.outputColorSpace),w.push(x.envMapMode),w.push(x.envMapCubeUVHeight),w.push(x.mapUv),w.push(x.alphaMapUv),w.push(x.lightMapUv),w.push(x.aoMapUv),w.push(x.bumpMapUv),w.push(x.normalMapUv),w.push(x.displacementMapUv),w.push(x.emissiveMapUv),w.push(x.metalnessMapUv),w.push(x.roughnessMapUv),w.push(x.anisotropyMapUv),w.push(x.clearcoatMapUv),w.push(x.clearcoatNormalMapUv),w.push(x.clearcoatRoughnessMapUv),w.push(x.iridescenceMapUv),w.push(x.iridescenceThicknessMapUv),w.push(x.sheenColorMapUv),w.push(x.sheenRoughnessMapUv),w.push(x.specularMapUv),w.push(x.specularColorMapUv),w.push(x.specularIntensityMapUv),w.push(x.transmissionMapUv),w.push(x.thicknessMapUv),w.push(x.combine),w.push(x.fogExp2),w.push(x.sizeAttenuation),w.push(x.morphTargetsCount),w.push(x.morphAttributeCount),w.push(x.numDirLights),w.push(x.numPointLights),w.push(x.numSpotLights),w.push(x.numSpotLightMaps),w.push(x.numHemiLights),w.push(x.numRectAreaLights),w.push(x.numDirLightShadows),w.push(x.numPointLightShadows),w.push(x.numSpotLightShadows),w.push(x.numSpotLightShadowsWithMaps),w.push(x.numLightProbes),w.push(x.shadowMapType),w.push(x.toneMapping),w.push(x.numClippingPlanes),w.push(x.numClipIntersection),w.push(x.depthPacking)}function M(w,x){o.disableAll(),x.supportsVertexTextures&&o.enable(0),x.instancing&&o.enable(1),x.instancingColor&&o.enable(2),x.instancingMorph&&o.enable(3),x.matcap&&o.enable(4),x.envMap&&o.enable(5),x.normalMapObjectSpace&&o.enable(6),x.normalMapTangentSpace&&o.enable(7),x.clearcoat&&o.enable(8),x.iridescence&&o.enable(9),x.alphaTest&&o.enable(10),x.vertexColors&&o.enable(11),x.vertexAlphas&&o.enable(12),x.vertexUv1s&&o.enable(13),x.vertexUv2s&&o.enable(14),x.vertexUv3s&&o.enable(15),x.vertexTangents&&o.enable(16),x.anisotropy&&o.enable(17),x.alphaHash&&o.enable(18),x.batching&&o.enable(19),x.dispersion&&o.enable(20),x.batchingColor&&o.enable(21),w.push(o.mask),o.disableAll(),x.fog&&o.enable(0),x.useFog&&o.enable(1),x.flatShading&&o.enable(2),x.logarithmicDepthBuffer&&o.enable(3),x.reverseDepthBuffer&&o.enable(4),x.skinning&&o.enable(5),x.morphTargets&&o.enable(6),x.morphNormals&&o.enable(7),x.morphColors&&o.enable(8),x.premultipliedAlpha&&o.enable(9),x.shadowMapEnabled&&o.enable(10),x.doubleSided&&o.enable(11),x.flipSided&&o.enable(12),x.useDepthPacking&&o.enable(13),x.dithering&&o.enable(14),x.transmission&&o.enable(15),x.sheen&&o.enable(16),x.opaque&&o.enable(17),x.pointsUvs&&o.enable(18),x.decodeVideoTexture&&o.enable(19),x.decodeVideoTextureEmissive&&o.enable(20),x.alphaToCoverage&&o.enable(21),w.push(o.mask)}function b(w){const x=g[w.type];let k;if(x){const O=gi[x];k=Sm.clone(O.uniforms)}else k=w.uniforms;return k}function P(w,x){let k;for(let O=0,N=h.length;O<N;O++){const W=h[O];if(W.cacheKey===x){k=W,++k.usedTimes;break}}return k===void 0&&(k=new Dv(i,x,w,a),h.push(k)),k}function A(w){if(--w.usedTimes===0){const x=h.indexOf(w);h[x]=h[h.length-1],h.pop(),w.destroy()}}function _(w){l.remove(w)}function I(){l.dispose()}return{getParameters:p,getProgramCacheKey:m,getUniforms:b,acquireProgram:P,releaseProgram:A,releaseShaderCache:_,programs:h,dispose:I}}function zv(){let i=new WeakMap;function e(r){return i.has(r)}function t(r){let o=i.get(r);return o===void 0&&(o={},i.set(r,o)),o}function n(r){i.delete(r)}function s(r,o,l){i.get(r)[o]=l}function a(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:a}}function Bv(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function zd(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Bd(){const i=[];let e=0;const t=[],n=[],s=[];function a(){e=0,t.length=0,n.length=0,s.length=0}function r(d,u,f,g,y,p){let m=i[e];return m===void 0?(m={id:d.id,object:d,geometry:u,material:f,groupOrder:g,renderOrder:d.renderOrder,z:y,group:p},i[e]=m):(m.id=d.id,m.object=d,m.geometry=u,m.material=f,m.groupOrder=g,m.renderOrder=d.renderOrder,m.z=y,m.group=p),e++,m}function o(d,u,f,g,y,p){const m=r(d,u,f,g,y,p);f.transmission>0?n.push(m):f.transparent===!0?s.push(m):t.push(m)}function l(d,u,f,g,y,p){const m=r(d,u,f,g,y,p);f.transmission>0?n.unshift(m):f.transparent===!0?s.unshift(m):t.unshift(m)}function c(d,u){t.length>1&&t.sort(d||Bv),n.length>1&&n.sort(u||zd),s.length>1&&s.sort(u||zd)}function h(){for(let d=e,u=i.length;d<u;d++){const f=i[d];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:t,transmissive:n,transparent:s,init:a,push:o,unshift:l,finish:h,sort:c}}function Hv(){let i=new WeakMap;function e(n,s){const a=i.get(n);let r;return a===void 0?(r=new Bd,i.set(n,[r])):s>=a.length?(r=new Bd,a.push(r)):r=a[s],r}function t(){i=new WeakMap}return{get:e,dispose:t}}function Gv(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new E,color:new He};break;case"SpotLight":t={position:new E,direction:new E,color:new He,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new E,color:new He,distance:0,decay:0};break;case"HemisphereLight":t={direction:new E,skyColor:new He,groundColor:new He};break;case"RectAreaLight":t={color:new He,position:new E,halfWidth:new E,halfHeight:new E};break}return i[e.id]=t,t}}}function Wv(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Je};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Je};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Je,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}let $v=0;function Vv(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function qv(i){const e=new Gv,t=Wv(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new E);const s=new E,a=new Mt,r=new Mt;function o(c){let h=0,d=0,u=0;for(let w=0;w<9;w++)n.probe[w].set(0,0,0);let f=0,g=0,y=0,p=0,m=0,S=0,M=0,b=0,P=0,A=0,_=0;c.sort(Vv);for(let w=0,x=c.length;w<x;w++){const k=c[w],O=k.color,N=k.intensity,W=k.distance,$=k.shadow&&k.shadow.map?k.shadow.map.texture:null;if(k.isAmbientLight)h+=O.r*N,d+=O.g*N,u+=O.b*N;else if(k.isLightProbe){for(let V=0;V<9;V++)n.probe[V].addScaledVector(k.sh.coefficients[V],N);_++}else if(k.isDirectionalLight){const V=e.get(k);if(V.color.copy(k.color).multiplyScalar(k.intensity),k.castShadow){const J=k.shadow,X=t.get(k);X.shadowIntensity=J.intensity,X.shadowBias=J.bias,X.shadowNormalBias=J.normalBias,X.shadowRadius=J.radius,X.shadowMapSize=J.mapSize,n.directionalShadow[f]=X,n.directionalShadowMap[f]=$,n.directionalShadowMatrix[f]=k.shadow.matrix,S++}n.directional[f]=V,f++}else if(k.isSpotLight){const V=e.get(k);V.position.setFromMatrixPosition(k.matrixWorld),V.color.copy(O).multiplyScalar(N),V.distance=W,V.coneCos=Math.cos(k.angle),V.penumbraCos=Math.cos(k.angle*(1-k.penumbra)),V.decay=k.decay,n.spot[y]=V;const J=k.shadow;if(k.map&&(n.spotLightMap[P]=k.map,P++,J.updateMatrices(k),k.castShadow&&A++),n.spotLightMatrix[y]=J.matrix,k.castShadow){const X=t.get(k);X.shadowIntensity=J.intensity,X.shadowBias=J.bias,X.shadowNormalBias=J.normalBias,X.shadowRadius=J.radius,X.shadowMapSize=J.mapSize,n.spotShadow[y]=X,n.spotShadowMap[y]=$,b++}y++}else if(k.isRectAreaLight){const V=e.get(k);V.color.copy(O).multiplyScalar(N),V.halfWidth.set(k.width*.5,0,0),V.halfHeight.set(0,k.height*.5,0),n.rectArea[p]=V,p++}else if(k.isPointLight){const V=e.get(k);if(V.color.copy(k.color).multiplyScalar(k.intensity),V.distance=k.distance,V.decay=k.decay,k.castShadow){const J=k.shadow,X=t.get(k);X.shadowIntensity=J.intensity,X.shadowBias=J.bias,X.shadowNormalBias=J.normalBias,X.shadowRadius=J.radius,X.shadowMapSize=J.mapSize,X.shadowCameraNear=J.camera.near,X.shadowCameraFar=J.camera.far,n.pointShadow[g]=X,n.pointShadowMap[g]=$,n.pointShadowMatrix[g]=k.shadow.matrix,M++}n.point[g]=V,g++}else if(k.isHemisphereLight){const V=e.get(k);V.skyColor.copy(k.color).multiplyScalar(N),V.groundColor.copy(k.groundColor).multiplyScalar(N),n.hemi[m]=V,m++}}p>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=xe.LTC_FLOAT_1,n.rectAreaLTC2=xe.LTC_FLOAT_2):(n.rectAreaLTC1=xe.LTC_HALF_1,n.rectAreaLTC2=xe.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=d,n.ambient[2]=u;const I=n.hash;(I.directionalLength!==f||I.pointLength!==g||I.spotLength!==y||I.rectAreaLength!==p||I.hemiLength!==m||I.numDirectionalShadows!==S||I.numPointShadows!==M||I.numSpotShadows!==b||I.numSpotMaps!==P||I.numLightProbes!==_)&&(n.directional.length=f,n.spot.length=y,n.rectArea.length=p,n.point.length=g,n.hemi.length=m,n.directionalShadow.length=S,n.directionalShadowMap.length=S,n.pointShadow.length=M,n.pointShadowMap.length=M,n.spotShadow.length=b,n.spotShadowMap.length=b,n.directionalShadowMatrix.length=S,n.pointShadowMatrix.length=M,n.spotLightMatrix.length=b+P-A,n.spotLightMap.length=P,n.numSpotLightShadowsWithMaps=A,n.numLightProbes=_,I.directionalLength=f,I.pointLength=g,I.spotLength=y,I.rectAreaLength=p,I.hemiLength=m,I.numDirectionalShadows=S,I.numPointShadows=M,I.numSpotShadows=b,I.numSpotMaps=P,I.numLightProbes=_,n.version=$v++)}function l(c,h){let d=0,u=0,f=0,g=0,y=0;const p=h.matrixWorldInverse;for(let m=0,S=c.length;m<S;m++){const M=c[m];if(M.isDirectionalLight){const b=n.directional[d];b.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(p),d++}else if(M.isSpotLight){const b=n.spot[f];b.position.setFromMatrixPosition(M.matrixWorld),b.position.applyMatrix4(p),b.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(p),f++}else if(M.isRectAreaLight){const b=n.rectArea[g];b.position.setFromMatrixPosition(M.matrixWorld),b.position.applyMatrix4(p),r.identity(),a.copy(M.matrixWorld),a.premultiply(p),r.extractRotation(a),b.halfWidth.set(M.width*.5,0,0),b.halfHeight.set(0,M.height*.5,0),b.halfWidth.applyMatrix4(r),b.halfHeight.applyMatrix4(r),g++}else if(M.isPointLight){const b=n.point[u];b.position.setFromMatrixPosition(M.matrixWorld),b.position.applyMatrix4(p),u++}else if(M.isHemisphereLight){const b=n.hemi[y];b.direction.setFromMatrixPosition(M.matrixWorld),b.direction.transformDirection(p),y++}}}return{setup:o,setupView:l,state:n}}function Hd(i){const e=new qv(i),t=[],n=[];function s(h){c.camera=h,t.length=0,n.length=0}function a(h){t.push(h)}function r(h){n.push(h)}function o(){e.setup(t)}function l(h){e.setupView(t,h)}const c={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:a,pushShadow:r}}function Yv(i){let e=new WeakMap;function t(s,a=0){const r=e.get(s);let o;return r===void 0?(o=new Hd(i),e.set(s,[o])):a>=r.length?(o=new Hd(i),r.push(o)):o=r[a],o}function n(){e=new WeakMap}return{get:t,dispose:n}}class Xv extends cs{static get type(){return"MeshDepthMaterial"}constructor(e){super(),this.isMeshDepthMaterial=!0,this.depthPacking=C0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Kv extends cs{static get type(){return"MeshDistanceMaterial"}constructor(e){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}const jv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Zv=`uniform sampler2D shadow_pass;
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
}`;function Jv(i,e,t){let n=new xh;const s=new Je,a=new Je,r=new Lt,o=new Xv({depthPacking:P0}),l=new Kv,c={},h=t.maxTextureSize,d={[Fi]:Sn,[Sn]:Fi,[Un]:Un},u=new ci({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Je},radius:{value:4}},vertexShader:jv,fragmentShader:Zv}),f=u.clone();f.defines.HORIZONTAL_PASS=1;const g=new cn;g.setAttribute("position",new Kt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const y=new Ue(g,u),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=gf;let m=this.type;this.render=function(A,_,I){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||A.length===0)return;const w=i.getRenderTarget(),x=i.getActiveCubeFace(),k=i.getActiveMipmapLevel(),O=i.state;O.setBlending(as),O.buffers.color.setClear(1,1,1,1),O.buffers.depth.setTest(!0),O.setScissorTest(!1);const N=m!==Li&&this.type===Li,W=m===Li&&this.type!==Li;for(let $=0,V=A.length;$<V;$++){const J=A[$],X=J.shadow;if(X===void 0){console.warn("THREE.WebGLShadowMap:",J,"has no shadow.");continue}if(X.autoUpdate===!1&&X.needsUpdate===!1)continue;s.copy(X.mapSize);const ue=X.getFrameExtents();if(s.multiply(ue),a.copy(X.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(a.x=Math.floor(h/ue.x),s.x=a.x*ue.x,X.mapSize.x=a.x),s.y>h&&(a.y=Math.floor(h/ue.y),s.y=a.y*ue.y,X.mapSize.y=a.y)),X.map===null||N===!0||W===!0){const Pe=this.type!==Li?{minFilter:Bn,magFilter:Bn}:{};X.map!==null&&X.map.dispose(),X.map=new zi(s.x,s.y,Pe),X.map.texture.name=J.name+".shadowMap",X.camera.updateProjectionMatrix()}i.setRenderTarget(X.map),i.clear();const ye=X.getViewportCount();for(let Pe=0;Pe<ye;Pe++){const Ye=X.getViewport(Pe);r.set(a.x*Ye.x,a.y*Ye.y,a.x*Ye.z,a.y*Ye.w),O.viewport(r),X.updateMatrices(J,Pe),n=X.getFrustum(),b(_,I,X.camera,J,this.type)}X.isPointLightShadow!==!0&&this.type===Li&&S(X,I),X.needsUpdate=!1}m=this.type,p.needsUpdate=!1,i.setRenderTarget(w,x,k)};function S(A,_){const I=e.update(y);u.defines.VSM_SAMPLES!==A.blurSamples&&(u.defines.VSM_SAMPLES=A.blurSamples,f.defines.VSM_SAMPLES=A.blurSamples,u.needsUpdate=!0,f.needsUpdate=!0),A.mapPass===null&&(A.mapPass=new zi(s.x,s.y)),u.uniforms.shadow_pass.value=A.map.texture,u.uniforms.resolution.value=A.mapSize,u.uniforms.radius.value=A.radius,i.setRenderTarget(A.mapPass),i.clear(),i.renderBufferDirect(_,null,I,u,y,null),f.uniforms.shadow_pass.value=A.mapPass.texture,f.uniforms.resolution.value=A.mapSize,f.uniforms.radius.value=A.radius,i.setRenderTarget(A.map),i.clear(),i.renderBufferDirect(_,null,I,f,y,null)}function M(A,_,I,w){let x=null;const k=I.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(k!==void 0)x=k;else if(x=I.isPointLight===!0?l:o,i.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0){const O=x.uuid,N=_.uuid;let W=c[O];W===void 0&&(W={},c[O]=W);let $=W[N];$===void 0&&($=x.clone(),W[N]=$,_.addEventListener("dispose",P)),x=$}if(x.visible=_.visible,x.wireframe=_.wireframe,w===Li?x.side=_.shadowSide!==null?_.shadowSide:_.side:x.side=_.shadowSide!==null?_.shadowSide:d[_.side],x.alphaMap=_.alphaMap,x.alphaTest=_.alphaTest,x.map=_.map,x.clipShadows=_.clipShadows,x.clippingPlanes=_.clippingPlanes,x.clipIntersection=_.clipIntersection,x.displacementMap=_.displacementMap,x.displacementScale=_.displacementScale,x.displacementBias=_.displacementBias,x.wireframeLinewidth=_.wireframeLinewidth,x.linewidth=_.linewidth,I.isPointLight===!0&&x.isMeshDistanceMaterial===!0){const O=i.properties.get(x);O.light=I}return x}function b(A,_,I,w,x){if(A.visible===!1)return;if(A.layers.test(_.layers)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&x===Li)&&(!A.frustumCulled||n.intersectsObject(A))){A.modelViewMatrix.multiplyMatrices(I.matrixWorldInverse,A.matrixWorld);const N=e.update(A),W=A.material;if(Array.isArray(W)){const $=N.groups;for(let V=0,J=$.length;V<J;V++){const X=$[V],ue=W[X.materialIndex];if(ue&&ue.visible){const ye=M(A,ue,w,x);A.onBeforeShadow(i,A,_,I,N,ye,X),i.renderBufferDirect(I,null,N,ye,A,X),A.onAfterShadow(i,A,_,I,N,ye,X)}}}else if(W.visible){const $=M(A,W,w,x);A.onBeforeShadow(i,A,_,I,N,$,null),i.renderBufferDirect(I,null,N,$,A,null),A.onAfterShadow(i,A,_,I,N,$,null)}}const O=A.children;for(let N=0,W=O.length;N<W;N++)b(O[N],_,I,w,x)}function P(A){A.target.removeEventListener("dispose",P);for(const I in c){const w=c[I],x=A.target.uuid;x in w&&(w[x].dispose(),delete w[x])}}}const Qv={[ac]:rc,[oc]:hc,[lc]:dc,[wa]:cc,[rc]:ac,[hc]:oc,[dc]:lc,[cc]:wa};function eb(i,e){function t(){let F=!1;const Se=new Lt;let Q=null;const ae=new Lt(0,0,0,0);return{setMask:function(_e){Q!==_e&&!F&&(i.colorMask(_e,_e,_e,_e),Q=_e)},setLocked:function(_e){F=_e},setClear:function(_e,de,ze,qt,hn){hn===!0&&(_e*=qt,de*=qt,ze*=qt),Se.set(_e,de,ze,qt),ae.equals(Se)===!1&&(i.clearColor(_e,de,ze,qt),ae.copy(Se))},reset:function(){F=!1,Q=null,ae.set(-1,0,0,0)}}}function n(){let F=!1,Se=!1,Q=null,ae=null,_e=null;return{setReversed:function(de){if(Se!==de){const ze=e.get("EXT_clip_control");Se?ze.clipControlEXT(ze.LOWER_LEFT_EXT,ze.ZERO_TO_ONE_EXT):ze.clipControlEXT(ze.LOWER_LEFT_EXT,ze.NEGATIVE_ONE_TO_ONE_EXT);const qt=_e;_e=null,this.setClear(qt)}Se=de},getReversed:function(){return Se},setTest:function(de){de?ge(i.DEPTH_TEST):Le(i.DEPTH_TEST)},setMask:function(de){Q!==de&&!F&&(i.depthMask(de),Q=de)},setFunc:function(de){if(Se&&(de=Qv[de]),ae!==de){switch(de){case ac:i.depthFunc(i.NEVER);break;case rc:i.depthFunc(i.ALWAYS);break;case oc:i.depthFunc(i.LESS);break;case wa:i.depthFunc(i.LEQUAL);break;case lc:i.depthFunc(i.EQUAL);break;case cc:i.depthFunc(i.GEQUAL);break;case hc:i.depthFunc(i.GREATER);break;case dc:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ae=de}},setLocked:function(de){F=de},setClear:function(de){_e!==de&&(Se&&(de=1-de),i.clearDepth(de),_e=de)},reset:function(){F=!1,Q=null,ae=null,_e=null,Se=!1}}}function s(){let F=!1,Se=null,Q=null,ae=null,_e=null,de=null,ze=null,qt=null,hn=null;return{setTest:function(At){F||(At?ge(i.STENCIL_TEST):Le(i.STENCIL_TEST))},setMask:function(At){Se!==At&&!F&&(i.stencilMask(At),Se=At)},setFunc:function(At,ei,wi){(Q!==At||ae!==ei||_e!==wi)&&(i.stencilFunc(At,ei,wi),Q=At,ae=ei,_e=wi)},setOp:function(At,ei,wi){(de!==At||ze!==ei||qt!==wi)&&(i.stencilOp(At,ei,wi),de=At,ze=ei,qt=wi)},setLocked:function(At){F=At},setClear:function(At){hn!==At&&(i.clearStencil(At),hn=At)},reset:function(){F=!1,Se=null,Q=null,ae=null,_e=null,de=null,ze=null,qt=null,hn=null}}}const a=new t,r=new n,o=new s,l=new WeakMap,c=new WeakMap;let h={},d={},u=new WeakMap,f=[],g=null,y=!1,p=null,m=null,S=null,M=null,b=null,P=null,A=null,_=new He(0,0,0),I=0,w=!1,x=null,k=null,O=null,N=null,W=null;const $=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let V=!1,J=0;const X=i.getParameter(i.VERSION);X.indexOf("WebGL")!==-1?(J=parseFloat(/^WebGL (\d)/.exec(X)[1]),V=J>=1):X.indexOf("OpenGL ES")!==-1&&(J=parseFloat(/^OpenGL ES (\d)/.exec(X)[1]),V=J>=2);let ue=null,ye={};const Pe=i.getParameter(i.SCISSOR_BOX),Ye=i.getParameter(i.VIEWPORT),ft=new Lt().fromArray(Pe),ne=new Lt().fromArray(Ye);function he(F,Se,Q,ae){const _e=new Uint8Array(4),de=i.createTexture();i.bindTexture(F,de),i.texParameteri(F,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(F,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let ze=0;ze<Q;ze++)F===i.TEXTURE_3D||F===i.TEXTURE_2D_ARRAY?i.texImage3D(Se,0,i.RGBA,1,1,ae,0,i.RGBA,i.UNSIGNED_BYTE,_e):i.texImage2D(Se+ze,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,_e);return de}const ve={};ve[i.TEXTURE_2D]=he(i.TEXTURE_2D,i.TEXTURE_2D,1),ve[i.TEXTURE_CUBE_MAP]=he(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),ve[i.TEXTURE_2D_ARRAY]=he(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),ve[i.TEXTURE_3D]=he(i.TEXTURE_3D,i.TEXTURE_3D,1,1),a.setClear(0,0,0,1),r.setClear(1),o.setClear(0),ge(i.DEPTH_TEST),r.setFunc(wa),ee(!1),pe(qh),ge(i.CULL_FACE),B(as);function ge(F){h[F]!==!0&&(i.enable(F),h[F]=!0)}function Le(F){h[F]!==!1&&(i.disable(F),h[F]=!1)}function $e(F,Se){return d[F]!==Se?(i.bindFramebuffer(F,Se),d[F]=Se,F===i.DRAW_FRAMEBUFFER&&(d[i.FRAMEBUFFER]=Se),F===i.FRAMEBUFFER&&(d[i.DRAW_FRAMEBUFFER]=Se),!0):!1}function je(F,Se){let Q=f,ae=!1;if(F){Q=u.get(Se),Q===void 0&&(Q=[],u.set(Se,Q));const _e=F.textures;if(Q.length!==_e.length||Q[0]!==i.COLOR_ATTACHMENT0){for(let de=0,ze=_e.length;de<ze;de++)Q[de]=i.COLOR_ATTACHMENT0+de;Q.length=_e.length,ae=!0}}else Q[0]!==i.BACK&&(Q[0]=i.BACK,ae=!0);ae&&i.drawBuffers(Q)}function _t(F){return g!==F?(i.useProgram(F),g=F,!0):!1}const lt={[Cs]:i.FUNC_ADD,[i0]:i.FUNC_SUBTRACT,[s0]:i.FUNC_REVERSE_SUBTRACT};lt[a0]=i.MIN,lt[r0]=i.MAX;const It={[o0]:i.ZERO,[l0]:i.ONE,[c0]:i.SRC_COLOR,[ic]:i.SRC_ALPHA,[m0]:i.SRC_ALPHA_SATURATE,[f0]:i.DST_COLOR,[d0]:i.DST_ALPHA,[h0]:i.ONE_MINUS_SRC_COLOR,[sc]:i.ONE_MINUS_SRC_ALPHA,[p0]:i.ONE_MINUS_DST_COLOR,[u0]:i.ONE_MINUS_DST_ALPHA,[g0]:i.CONSTANT_COLOR,[y0]:i.ONE_MINUS_CONSTANT_COLOR,[v0]:i.CONSTANT_ALPHA,[b0]:i.ONE_MINUS_CONSTANT_ALPHA};function B(F,Se,Q,ae,_e,de,ze,qt,hn,At){if(F===as){y===!0&&(Le(i.BLEND),y=!1);return}if(y===!1&&(ge(i.BLEND),y=!0),F!==n0){if(F!==p||At!==w){if((m!==Cs||b!==Cs)&&(i.blendEquation(i.FUNC_ADD),m=Cs,b=Cs),At)switch(F){case Ls:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ns:i.blendFunc(i.ONE,i.ONE);break;case Yh:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Xh:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",F);break}else switch(F){case Ls:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ns:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case Yh:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Xh:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",F);break}S=null,M=null,P=null,A=null,_.set(0,0,0),I=0,p=F,w=At}return}_e=_e||Se,de=de||Q,ze=ze||ae,(Se!==m||_e!==b)&&(i.blendEquationSeparate(lt[Se],lt[_e]),m=Se,b=_e),(Q!==S||ae!==M||de!==P||ze!==A)&&(i.blendFuncSeparate(It[Q],It[ae],It[de],It[ze]),S=Q,M=ae,P=de,A=ze),(qt.equals(_)===!1||hn!==I)&&(i.blendColor(qt.r,qt.g,qt.b,hn),_.copy(qt),I=hn),p=F,w=!1}function an(F,Se){F.side===Un?Le(i.CULL_FACE):ge(i.CULL_FACE);let Q=F.side===Sn;Se&&(Q=!Q),ee(Q),F.blending===Ls&&F.transparent===!1?B(as):B(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),r.setFunc(F.depthFunc),r.setTest(F.depthTest),r.setMask(F.depthWrite),a.setMask(F.colorWrite);const ae=F.stencilWrite;o.setTest(ae),ae&&(o.setMask(F.stencilWriteMask),o.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),o.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),tt(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?ge(i.SAMPLE_ALPHA_TO_COVERAGE):Le(i.SAMPLE_ALPHA_TO_COVERAGE)}function ee(F){x!==F&&(F?i.frontFace(i.CW):i.frontFace(i.CCW),x=F)}function pe(F){F!==Qp?(ge(i.CULL_FACE),F!==k&&(F===qh?i.cullFace(i.BACK):F===e0?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Le(i.CULL_FACE),k=F}function se(F){F!==O&&(V&&i.lineWidth(F),O=F)}function tt(F,Se,Q){F?(ge(i.POLYGON_OFFSET_FILL),(N!==Se||W!==Q)&&(i.polygonOffset(Se,Q),N=Se,W=Q)):Le(i.POLYGON_OFFSET_FILL)}function q(F){F?ge(i.SCISSOR_TEST):Le(i.SCISSOR_TEST)}function C(F){F===void 0&&(F=i.TEXTURE0+$-1),ue!==F&&(i.activeTexture(F),ue=F)}function v(F,Se,Q){Q===void 0&&(ue===null?Q=i.TEXTURE0+$-1:Q=ue);let ae=ye[Q];ae===void 0&&(ae={type:void 0,texture:void 0},ye[Q]=ae),(ae.type!==F||ae.texture!==Se)&&(ue!==Q&&(i.activeTexture(Q),ue=Q),i.bindTexture(F,Se||ve[F]),ae.type=F,ae.texture=Se)}function D(){const F=ye[ue];F!==void 0&&F.type!==void 0&&(i.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function Z(){try{i.compressedTexImage2D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function oe(){try{i.compressedTexImage3D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function ie(){try{i.texSubImage2D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Ie(){try{i.texSubImage3D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function be(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Te(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function pt(){try{i.texStorage2D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function fe(){try{i.texStorage3D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Re(){try{i.texImage2D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function We(){try{i.texImage3D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Ge(F){ft.equals(F)===!1&&(i.scissor(F.x,F.y,F.z,F.w),ft.copy(F))}function Ae(F){ne.equals(F)===!1&&(i.viewport(F.x,F.y,F.z,F.w),ne.copy(F))}function ut(F,Se){let Q=c.get(Se);Q===void 0&&(Q=new WeakMap,c.set(Se,Q));let ae=Q.get(F);ae===void 0&&(ae=i.getUniformBlockIndex(Se,F.name),Q.set(F,ae))}function Xe(F,Se){const ae=c.get(Se).get(F);l.get(Se)!==ae&&(i.uniformBlockBinding(Se,ae,F.__bindingPointIndex),l.set(Se,ae))}function bt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),r.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},ue=null,ye={},d={},u=new WeakMap,f=[],g=null,y=!1,p=null,m=null,S=null,M=null,b=null,P=null,A=null,_=new He(0,0,0),I=0,w=!1,x=null,k=null,O=null,N=null,W=null,ft.set(0,0,i.canvas.width,i.canvas.height),ne.set(0,0,i.canvas.width,i.canvas.height),a.reset(),r.reset(),o.reset()}return{buffers:{color:a,depth:r,stencil:o},enable:ge,disable:Le,bindFramebuffer:$e,drawBuffers:je,useProgram:_t,setBlending:B,setMaterial:an,setFlipSided:ee,setCullFace:pe,setLineWidth:se,setPolygonOffset:tt,setScissorTest:q,activeTexture:C,bindTexture:v,unbindTexture:D,compressedTexImage2D:Z,compressedTexImage3D:oe,texImage2D:Re,texImage3D:We,updateUBOMapping:ut,uniformBlockBinding:Xe,texStorage2D:pt,texStorage3D:fe,texSubImage2D:ie,texSubImage3D:Ie,compressedTexSubImage2D:be,compressedTexSubImage3D:Te,scissor:Ge,viewport:Ae,reset:bt}}function Gd(i,e,t,n){const s=tb(n);switch(t){case Sf:return i*e;case _f:return i*e;case wf:return i*e*2;case uh:return i*e/s.components*s.byteLength;case fh:return i*e/s.components*s.byteLength;case Ef:return i*e*2/s.components*s.byteLength;case ph:return i*e*2/s.components*s.byteLength;case Mf:return i*e*3/s.components*s.byteLength;case On:return i*e*4/s.components*s.byteLength;case mh:return i*e*4/s.components*s.byteLength;case Mo:case _o:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case wo:case Eo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case mc:case yc:return Math.max(i,16)*Math.max(e,8)/4;case pc:case gc:return Math.max(i,8)*Math.max(e,8)/2;case vc:case bc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case xc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Sc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Mc:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case _c:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case wc:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Ec:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Tc:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Ac:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Rc:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Cc:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Pc:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Lc:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Ic:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case kc:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Dc:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case To:case Nc:case Uc:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Tf:case Oc:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Fc:case zc:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function tb(i){switch(i){case li:case vf:return{byteLength:1,components:1};case pr:case bf:case _r:return{byteLength:2,components:1};case hh:case dh:return{byteLength:2,components:4};case Ns:case ch:case vi:return{byteLength:4,components:1};case xf:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function nb(i,e,t,n,s,a,r){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Je,h=new WeakMap;let d;const u=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(C,v){return f?new OffscreenCanvas(C,v):No("canvas")}function y(C,v,D){let Z=1;const oe=q(C);if((oe.width>D||oe.height>D)&&(Z=D/Math.max(oe.width,oe.height)),Z<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){const ie=Math.floor(Z*oe.width),Ie=Math.floor(Z*oe.height);d===void 0&&(d=g(ie,Ie));const be=v?g(ie,Ie):d;return be.width=ie,be.height=Ie,be.getContext("2d").drawImage(C,0,0,ie,Ie),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+oe.width+"x"+oe.height+") to ("+ie+"x"+Ie+")."),be}else return"data"in C&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+oe.width+"x"+oe.height+")."),C;return C}function p(C){return C.generateMipmaps}function m(C){i.generateMipmap(C)}function S(C){return C.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?i.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function M(C,v,D,Z,oe=!1){if(C!==null){if(i[C]!==void 0)return i[C];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let ie=v;if(v===i.RED&&(D===i.FLOAT&&(ie=i.R32F),D===i.HALF_FLOAT&&(ie=i.R16F),D===i.UNSIGNED_BYTE&&(ie=i.R8)),v===i.RED_INTEGER&&(D===i.UNSIGNED_BYTE&&(ie=i.R8UI),D===i.UNSIGNED_SHORT&&(ie=i.R16UI),D===i.UNSIGNED_INT&&(ie=i.R32UI),D===i.BYTE&&(ie=i.R8I),D===i.SHORT&&(ie=i.R16I),D===i.INT&&(ie=i.R32I)),v===i.RG&&(D===i.FLOAT&&(ie=i.RG32F),D===i.HALF_FLOAT&&(ie=i.RG16F),D===i.UNSIGNED_BYTE&&(ie=i.RG8)),v===i.RG_INTEGER&&(D===i.UNSIGNED_BYTE&&(ie=i.RG8UI),D===i.UNSIGNED_SHORT&&(ie=i.RG16UI),D===i.UNSIGNED_INT&&(ie=i.RG32UI),D===i.BYTE&&(ie=i.RG8I),D===i.SHORT&&(ie=i.RG16I),D===i.INT&&(ie=i.RG32I)),v===i.RGB_INTEGER&&(D===i.UNSIGNED_BYTE&&(ie=i.RGB8UI),D===i.UNSIGNED_SHORT&&(ie=i.RGB16UI),D===i.UNSIGNED_INT&&(ie=i.RGB32UI),D===i.BYTE&&(ie=i.RGB8I),D===i.SHORT&&(ie=i.RGB16I),D===i.INT&&(ie=i.RGB32I)),v===i.RGBA_INTEGER&&(D===i.UNSIGNED_BYTE&&(ie=i.RGBA8UI),D===i.UNSIGNED_SHORT&&(ie=i.RGBA16UI),D===i.UNSIGNED_INT&&(ie=i.RGBA32UI),D===i.BYTE&&(ie=i.RGBA8I),D===i.SHORT&&(ie=i.RGBA16I),D===i.INT&&(ie=i.RGBA32I)),v===i.RGB&&D===i.UNSIGNED_INT_5_9_9_9_REV&&(ie=i.RGB9_E5),v===i.RGBA){const Ie=oe?Wo:vt.getTransfer(Z);D===i.FLOAT&&(ie=i.RGBA32F),D===i.HALF_FLOAT&&(ie=i.RGBA16F),D===i.UNSIGNED_BYTE&&(ie=Ie===Ct?i.SRGB8_ALPHA8:i.RGBA8),D===i.UNSIGNED_SHORT_4_4_4_4&&(ie=i.RGBA4),D===i.UNSIGNED_SHORT_5_5_5_1&&(ie=i.RGB5_A1)}return(ie===i.R16F||ie===i.R32F||ie===i.RG16F||ie===i.RG32F||ie===i.RGBA16F||ie===i.RGBA32F)&&e.get("EXT_color_buffer_float"),ie}function b(C,v){let D;return C?v===null||v===Ns||v===Aa?D=i.DEPTH24_STENCIL8:v===vi?D=i.DEPTH32F_STENCIL8:v===pr&&(D=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):v===null||v===Ns||v===Aa?D=i.DEPTH_COMPONENT24:v===vi?D=i.DEPTH_COMPONENT32F:v===pr&&(D=i.DEPTH_COMPONENT16),D}function P(C,v){return p(C)===!0||C.isFramebufferTexture&&C.minFilter!==Bn&&C.minFilter!==en?Math.log2(Math.max(v.width,v.height))+1:C.mipmaps!==void 0&&C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?v.mipmaps.length:1}function A(C){const v=C.target;v.removeEventListener("dispose",A),I(v),v.isVideoTexture&&h.delete(v)}function _(C){const v=C.target;v.removeEventListener("dispose",_),x(v)}function I(C){const v=n.get(C);if(v.__webglInit===void 0)return;const D=C.source,Z=u.get(D);if(Z){const oe=Z[v.__cacheKey];oe.usedTimes--,oe.usedTimes===0&&w(C),Object.keys(Z).length===0&&u.delete(D)}n.remove(C)}function w(C){const v=n.get(C);i.deleteTexture(v.__webglTexture);const D=C.source,Z=u.get(D);delete Z[v.__cacheKey],r.memory.textures--}function x(C){const v=n.get(C);if(C.depthTexture&&(C.depthTexture.dispose(),n.remove(C.depthTexture)),C.isWebGLCubeRenderTarget)for(let Z=0;Z<6;Z++){if(Array.isArray(v.__webglFramebuffer[Z]))for(let oe=0;oe<v.__webglFramebuffer[Z].length;oe++)i.deleteFramebuffer(v.__webglFramebuffer[Z][oe]);else i.deleteFramebuffer(v.__webglFramebuffer[Z]);v.__webglDepthbuffer&&i.deleteRenderbuffer(v.__webglDepthbuffer[Z])}else{if(Array.isArray(v.__webglFramebuffer))for(let Z=0;Z<v.__webglFramebuffer.length;Z++)i.deleteFramebuffer(v.__webglFramebuffer[Z]);else i.deleteFramebuffer(v.__webglFramebuffer);if(v.__webglDepthbuffer&&i.deleteRenderbuffer(v.__webglDepthbuffer),v.__webglMultisampledFramebuffer&&i.deleteFramebuffer(v.__webglMultisampledFramebuffer),v.__webglColorRenderbuffer)for(let Z=0;Z<v.__webglColorRenderbuffer.length;Z++)v.__webglColorRenderbuffer[Z]&&i.deleteRenderbuffer(v.__webglColorRenderbuffer[Z]);v.__webglDepthRenderbuffer&&i.deleteRenderbuffer(v.__webglDepthRenderbuffer)}const D=C.textures;for(let Z=0,oe=D.length;Z<oe;Z++){const ie=n.get(D[Z]);ie.__webglTexture&&(i.deleteTexture(ie.__webglTexture),r.memory.textures--),n.remove(D[Z])}n.remove(C)}let k=0;function O(){k=0}function N(){const C=k;return C>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+C+" texture units while this GPU supports only "+s.maxTextures),k+=1,C}function W(C){const v=[];return v.push(C.wrapS),v.push(C.wrapT),v.push(C.wrapR||0),v.push(C.magFilter),v.push(C.minFilter),v.push(C.anisotropy),v.push(C.internalFormat),v.push(C.format),v.push(C.type),v.push(C.generateMipmaps),v.push(C.premultiplyAlpha),v.push(C.flipY),v.push(C.unpackAlignment),v.push(C.colorSpace),v.join()}function $(C,v){const D=n.get(C);if(C.isVideoTexture&&se(C),C.isRenderTargetTexture===!1&&C.version>0&&D.__version!==C.version){const Z=C.image;if(Z===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Z.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{ne(D,C,v);return}}t.bindTexture(i.TEXTURE_2D,D.__webglTexture,i.TEXTURE0+v)}function V(C,v){const D=n.get(C);if(C.version>0&&D.__version!==C.version){ne(D,C,v);return}t.bindTexture(i.TEXTURE_2D_ARRAY,D.__webglTexture,i.TEXTURE0+v)}function J(C,v){const D=n.get(C);if(C.version>0&&D.__version!==C.version){ne(D,C,v);return}t.bindTexture(i.TEXTURE_3D,D.__webglTexture,i.TEXTURE0+v)}function X(C,v){const D=n.get(C);if(C.version>0&&D.__version!==C.version){he(D,C,v);return}t.bindTexture(i.TEXTURE_CUBE_MAP,D.__webglTexture,i.TEXTURE0+v)}const ue={[jn]:i.REPEAT,[yi]:i.CLAMP_TO_EDGE,[fc]:i.MIRRORED_REPEAT},ye={[Bn]:i.NEAREST,[R0]:i.NEAREST_MIPMAP_NEAREST,[Dr]:i.NEAREST_MIPMAP_LINEAR,[en]:i.LINEAR,[cl]:i.LINEAR_MIPMAP_NEAREST,[ss]:i.LINEAR_MIPMAP_LINEAR},Pe={[I0]:i.NEVER,[F0]:i.ALWAYS,[k0]:i.LESS,[Af]:i.LEQUAL,[D0]:i.EQUAL,[O0]:i.GEQUAL,[N0]:i.GREATER,[U0]:i.NOTEQUAL};function Ye(C,v){if(v.type===vi&&e.has("OES_texture_float_linear")===!1&&(v.magFilter===en||v.magFilter===cl||v.magFilter===Dr||v.magFilter===ss||v.minFilter===en||v.minFilter===cl||v.minFilter===Dr||v.minFilter===ss)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(C,i.TEXTURE_WRAP_S,ue[v.wrapS]),i.texParameteri(C,i.TEXTURE_WRAP_T,ue[v.wrapT]),(C===i.TEXTURE_3D||C===i.TEXTURE_2D_ARRAY)&&i.texParameteri(C,i.TEXTURE_WRAP_R,ue[v.wrapR]),i.texParameteri(C,i.TEXTURE_MAG_FILTER,ye[v.magFilter]),i.texParameteri(C,i.TEXTURE_MIN_FILTER,ye[v.minFilter]),v.compareFunction&&(i.texParameteri(C,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(C,i.TEXTURE_COMPARE_FUNC,Pe[v.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(v.magFilter===Bn||v.minFilter!==Dr&&v.minFilter!==ss||v.type===vi&&e.has("OES_texture_float_linear")===!1)return;if(v.anisotropy>1||n.get(v).__currentAnisotropy){const D=e.get("EXT_texture_filter_anisotropic");i.texParameterf(C,D.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(v.anisotropy,s.getMaxAnisotropy())),n.get(v).__currentAnisotropy=v.anisotropy}}}function ft(C,v){let D=!1;C.__webglInit===void 0&&(C.__webglInit=!0,v.addEventListener("dispose",A));const Z=v.source;let oe=u.get(Z);oe===void 0&&(oe={},u.set(Z,oe));const ie=W(v);if(ie!==C.__cacheKey){oe[ie]===void 0&&(oe[ie]={texture:i.createTexture(),usedTimes:0},r.memory.textures++,D=!0),oe[ie].usedTimes++;const Ie=oe[C.__cacheKey];Ie!==void 0&&(oe[C.__cacheKey].usedTimes--,Ie.usedTimes===0&&w(v)),C.__cacheKey=ie,C.__webglTexture=oe[ie].texture}return D}function ne(C,v,D){let Z=i.TEXTURE_2D;(v.isDataArrayTexture||v.isCompressedArrayTexture)&&(Z=i.TEXTURE_2D_ARRAY),v.isData3DTexture&&(Z=i.TEXTURE_3D);const oe=ft(C,v),ie=v.source;t.bindTexture(Z,C.__webglTexture,i.TEXTURE0+D);const Ie=n.get(ie);if(ie.version!==Ie.__version||oe===!0){t.activeTexture(i.TEXTURE0+D);const be=vt.getPrimaries(vt.workingColorSpace),Te=v.colorSpace===is?null:vt.getPrimaries(v.colorSpace),pt=v.colorSpace===is||be===Te?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,v.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,v.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,pt);let fe=y(v.image,!1,s.maxTextureSize);fe=tt(v,fe);const Re=a.convert(v.format,v.colorSpace),We=a.convert(v.type);let Ge=M(v.internalFormat,Re,We,v.colorSpace,v.isVideoTexture);Ye(Z,v);let Ae;const ut=v.mipmaps,Xe=v.isVideoTexture!==!0,bt=Ie.__version===void 0||oe===!0,F=ie.dataReady,Se=P(v,fe);if(v.isDepthTexture)Ge=b(v.format===Ra,v.type),bt&&(Xe?t.texStorage2D(i.TEXTURE_2D,1,Ge,fe.width,fe.height):t.texImage2D(i.TEXTURE_2D,0,Ge,fe.width,fe.height,0,Re,We,null));else if(v.isDataTexture)if(ut.length>0){Xe&&bt&&t.texStorage2D(i.TEXTURE_2D,Se,Ge,ut[0].width,ut[0].height);for(let Q=0,ae=ut.length;Q<ae;Q++)Ae=ut[Q],Xe?F&&t.texSubImage2D(i.TEXTURE_2D,Q,0,0,Ae.width,Ae.height,Re,We,Ae.data):t.texImage2D(i.TEXTURE_2D,Q,Ge,Ae.width,Ae.height,0,Re,We,Ae.data);v.generateMipmaps=!1}else Xe?(bt&&t.texStorage2D(i.TEXTURE_2D,Se,Ge,fe.width,fe.height),F&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,fe.width,fe.height,Re,We,fe.data)):t.texImage2D(i.TEXTURE_2D,0,Ge,fe.width,fe.height,0,Re,We,fe.data);else if(v.isCompressedTexture)if(v.isCompressedArrayTexture){Xe&&bt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Se,Ge,ut[0].width,ut[0].height,fe.depth);for(let Q=0,ae=ut.length;Q<ae;Q++)if(Ae=ut[Q],v.format!==On)if(Re!==null)if(Xe){if(F)if(v.layerUpdates.size>0){const _e=Gd(Ae.width,Ae.height,v.format,v.type);for(const de of v.layerUpdates){const ze=Ae.data.subarray(de*_e/Ae.data.BYTES_PER_ELEMENT,(de+1)*_e/Ae.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Q,0,0,de,Ae.width,Ae.height,1,Re,ze)}v.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Q,0,0,0,Ae.width,Ae.height,fe.depth,Re,Ae.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,Q,Ge,Ae.width,Ae.height,fe.depth,0,Ae.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Xe?F&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,Q,0,0,0,Ae.width,Ae.height,fe.depth,Re,We,Ae.data):t.texImage3D(i.TEXTURE_2D_ARRAY,Q,Ge,Ae.width,Ae.height,fe.depth,0,Re,We,Ae.data)}else{Xe&&bt&&t.texStorage2D(i.TEXTURE_2D,Se,Ge,ut[0].width,ut[0].height);for(let Q=0,ae=ut.length;Q<ae;Q++)Ae=ut[Q],v.format!==On?Re!==null?Xe?F&&t.compressedTexSubImage2D(i.TEXTURE_2D,Q,0,0,Ae.width,Ae.height,Re,Ae.data):t.compressedTexImage2D(i.TEXTURE_2D,Q,Ge,Ae.width,Ae.height,0,Ae.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Xe?F&&t.texSubImage2D(i.TEXTURE_2D,Q,0,0,Ae.width,Ae.height,Re,We,Ae.data):t.texImage2D(i.TEXTURE_2D,Q,Ge,Ae.width,Ae.height,0,Re,We,Ae.data)}else if(v.isDataArrayTexture)if(Xe){if(bt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Se,Ge,fe.width,fe.height,fe.depth),F)if(v.layerUpdates.size>0){const Q=Gd(fe.width,fe.height,v.format,v.type);for(const ae of v.layerUpdates){const _e=fe.data.subarray(ae*Q/fe.data.BYTES_PER_ELEMENT,(ae+1)*Q/fe.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ae,fe.width,fe.height,1,Re,We,_e)}v.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,fe.width,fe.height,fe.depth,Re,We,fe.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Ge,fe.width,fe.height,fe.depth,0,Re,We,fe.data);else if(v.isData3DTexture)Xe?(bt&&t.texStorage3D(i.TEXTURE_3D,Se,Ge,fe.width,fe.height,fe.depth),F&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,fe.width,fe.height,fe.depth,Re,We,fe.data)):t.texImage3D(i.TEXTURE_3D,0,Ge,fe.width,fe.height,fe.depth,0,Re,We,fe.data);else if(v.isFramebufferTexture){if(bt)if(Xe)t.texStorage2D(i.TEXTURE_2D,Se,Ge,fe.width,fe.height);else{let Q=fe.width,ae=fe.height;for(let _e=0;_e<Se;_e++)t.texImage2D(i.TEXTURE_2D,_e,Ge,Q,ae,0,Re,We,null),Q>>=1,ae>>=1}}else if(ut.length>0){if(Xe&&bt){const Q=q(ut[0]);t.texStorage2D(i.TEXTURE_2D,Se,Ge,Q.width,Q.height)}for(let Q=0,ae=ut.length;Q<ae;Q++)Ae=ut[Q],Xe?F&&t.texSubImage2D(i.TEXTURE_2D,Q,0,0,Re,We,Ae):t.texImage2D(i.TEXTURE_2D,Q,Ge,Re,We,Ae);v.generateMipmaps=!1}else if(Xe){if(bt){const Q=q(fe);t.texStorage2D(i.TEXTURE_2D,Se,Ge,Q.width,Q.height)}F&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,Re,We,fe)}else t.texImage2D(i.TEXTURE_2D,0,Ge,Re,We,fe);p(v)&&m(Z),Ie.__version=ie.version,v.onUpdate&&v.onUpdate(v)}C.__version=v.version}function he(C,v,D){if(v.image.length!==6)return;const Z=ft(C,v),oe=v.source;t.bindTexture(i.TEXTURE_CUBE_MAP,C.__webglTexture,i.TEXTURE0+D);const ie=n.get(oe);if(oe.version!==ie.__version||Z===!0){t.activeTexture(i.TEXTURE0+D);const Ie=vt.getPrimaries(vt.workingColorSpace),be=v.colorSpace===is?null:vt.getPrimaries(v.colorSpace),Te=v.colorSpace===is||Ie===be?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,v.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,v.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Te);const pt=v.isCompressedTexture||v.image[0].isCompressedTexture,fe=v.image[0]&&v.image[0].isDataTexture,Re=[];for(let ae=0;ae<6;ae++)!pt&&!fe?Re[ae]=y(v.image[ae],!0,s.maxCubemapSize):Re[ae]=fe?v.image[ae].image:v.image[ae],Re[ae]=tt(v,Re[ae]);const We=Re[0],Ge=a.convert(v.format,v.colorSpace),Ae=a.convert(v.type),ut=M(v.internalFormat,Ge,Ae,v.colorSpace),Xe=v.isVideoTexture!==!0,bt=ie.__version===void 0||Z===!0,F=oe.dataReady;let Se=P(v,We);Ye(i.TEXTURE_CUBE_MAP,v);let Q;if(pt){Xe&&bt&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Se,ut,We.width,We.height);for(let ae=0;ae<6;ae++){Q=Re[ae].mipmaps;for(let _e=0;_e<Q.length;_e++){const de=Q[_e];v.format!==On?Ge!==null?Xe?F&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ae,_e,0,0,de.width,de.height,Ge,de.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ae,_e,ut,de.width,de.height,0,de.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Xe?F&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ae,_e,0,0,de.width,de.height,Ge,Ae,de.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ae,_e,ut,de.width,de.height,0,Ge,Ae,de.data)}}}else{if(Q=v.mipmaps,Xe&&bt){Q.length>0&&Se++;const ae=q(Re[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Se,ut,ae.width,ae.height)}for(let ae=0;ae<6;ae++)if(fe){Xe?F&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ae,0,0,0,Re[ae].width,Re[ae].height,Ge,Ae,Re[ae].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ae,0,ut,Re[ae].width,Re[ae].height,0,Ge,Ae,Re[ae].data);for(let _e=0;_e<Q.length;_e++){const ze=Q[_e].image[ae].image;Xe?F&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ae,_e+1,0,0,ze.width,ze.height,Ge,Ae,ze.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ae,_e+1,ut,ze.width,ze.height,0,Ge,Ae,ze.data)}}else{Xe?F&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ae,0,0,0,Ge,Ae,Re[ae]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ae,0,ut,Ge,Ae,Re[ae]);for(let _e=0;_e<Q.length;_e++){const de=Q[_e];Xe?F&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ae,_e+1,0,0,Ge,Ae,de.image[ae]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ae,_e+1,ut,Ge,Ae,de.image[ae])}}}p(v)&&m(i.TEXTURE_CUBE_MAP),ie.__version=oe.version,v.onUpdate&&v.onUpdate(v)}C.__version=v.version}function ve(C,v,D,Z,oe,ie){const Ie=a.convert(D.format,D.colorSpace),be=a.convert(D.type),Te=M(D.internalFormat,Ie,be,D.colorSpace),pt=n.get(v),fe=n.get(D);if(fe.__renderTarget=v,!pt.__hasExternalTextures){const Re=Math.max(1,v.width>>ie),We=Math.max(1,v.height>>ie);oe===i.TEXTURE_3D||oe===i.TEXTURE_2D_ARRAY?t.texImage3D(oe,ie,Te,Re,We,v.depth,0,Ie,be,null):t.texImage2D(oe,ie,Te,Re,We,0,Ie,be,null)}t.bindFramebuffer(i.FRAMEBUFFER,C),pe(v)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Z,oe,fe.__webglTexture,0,ee(v)):(oe===i.TEXTURE_2D||oe>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&oe<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,Z,oe,fe.__webglTexture,ie),t.bindFramebuffer(i.FRAMEBUFFER,null)}function ge(C,v,D){if(i.bindRenderbuffer(i.RENDERBUFFER,C),v.depthBuffer){const Z=v.depthTexture,oe=Z&&Z.isDepthTexture?Z.type:null,ie=b(v.stencilBuffer,oe),Ie=v.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,be=ee(v);pe(v)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,be,ie,v.width,v.height):D?i.renderbufferStorageMultisample(i.RENDERBUFFER,be,ie,v.width,v.height):i.renderbufferStorage(i.RENDERBUFFER,ie,v.width,v.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Ie,i.RENDERBUFFER,C)}else{const Z=v.textures;for(let oe=0;oe<Z.length;oe++){const ie=Z[oe],Ie=a.convert(ie.format,ie.colorSpace),be=a.convert(ie.type),Te=M(ie.internalFormat,Ie,be,ie.colorSpace),pt=ee(v);D&&pe(v)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,pt,Te,v.width,v.height):pe(v)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,pt,Te,v.width,v.height):i.renderbufferStorage(i.RENDERBUFFER,Te,v.width,v.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Le(C,v){if(v&&v.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,C),!(v.depthTexture&&v.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const Z=n.get(v.depthTexture);Z.__renderTarget=v,(!Z.__webglTexture||v.depthTexture.image.width!==v.width||v.depthTexture.image.height!==v.height)&&(v.depthTexture.image.width=v.width,v.depthTexture.image.height=v.height,v.depthTexture.needsUpdate=!0),$(v.depthTexture,0);const oe=Z.__webglTexture,ie=ee(v);if(v.depthTexture.format===ga)pe(v)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,oe,0,ie):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,oe,0);else if(v.depthTexture.format===Ra)pe(v)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,oe,0,ie):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,oe,0);else throw new Error("Unknown depthTexture format")}function $e(C){const v=n.get(C),D=C.isWebGLCubeRenderTarget===!0;if(v.__boundDepthTexture!==C.depthTexture){const Z=C.depthTexture;if(v.__depthDisposeCallback&&v.__depthDisposeCallback(),Z){const oe=()=>{delete v.__boundDepthTexture,delete v.__depthDisposeCallback,Z.removeEventListener("dispose",oe)};Z.addEventListener("dispose",oe),v.__depthDisposeCallback=oe}v.__boundDepthTexture=Z}if(C.depthTexture&&!v.__autoAllocateDepthBuffer){if(D)throw new Error("target.depthTexture not supported in Cube render targets");Le(v.__webglFramebuffer,C)}else if(D){v.__webglDepthbuffer=[];for(let Z=0;Z<6;Z++)if(t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer[Z]),v.__webglDepthbuffer[Z]===void 0)v.__webglDepthbuffer[Z]=i.createRenderbuffer(),ge(v.__webglDepthbuffer[Z],C,!1);else{const oe=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ie=v.__webglDepthbuffer[Z];i.bindRenderbuffer(i.RENDERBUFFER,ie),i.framebufferRenderbuffer(i.FRAMEBUFFER,oe,i.RENDERBUFFER,ie)}}else if(t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer),v.__webglDepthbuffer===void 0)v.__webglDepthbuffer=i.createRenderbuffer(),ge(v.__webglDepthbuffer,C,!1);else{const Z=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,oe=v.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,oe),i.framebufferRenderbuffer(i.FRAMEBUFFER,Z,i.RENDERBUFFER,oe)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function je(C,v,D){const Z=n.get(C);v!==void 0&&ve(Z.__webglFramebuffer,C,C.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),D!==void 0&&$e(C)}function _t(C){const v=C.texture,D=n.get(C),Z=n.get(v);C.addEventListener("dispose",_);const oe=C.textures,ie=C.isWebGLCubeRenderTarget===!0,Ie=oe.length>1;if(Ie||(Z.__webglTexture===void 0&&(Z.__webglTexture=i.createTexture()),Z.__version=v.version,r.memory.textures++),ie){D.__webglFramebuffer=[];for(let be=0;be<6;be++)if(v.mipmaps&&v.mipmaps.length>0){D.__webglFramebuffer[be]=[];for(let Te=0;Te<v.mipmaps.length;Te++)D.__webglFramebuffer[be][Te]=i.createFramebuffer()}else D.__webglFramebuffer[be]=i.createFramebuffer()}else{if(v.mipmaps&&v.mipmaps.length>0){D.__webglFramebuffer=[];for(let be=0;be<v.mipmaps.length;be++)D.__webglFramebuffer[be]=i.createFramebuffer()}else D.__webglFramebuffer=i.createFramebuffer();if(Ie)for(let be=0,Te=oe.length;be<Te;be++){const pt=n.get(oe[be]);pt.__webglTexture===void 0&&(pt.__webglTexture=i.createTexture(),r.memory.textures++)}if(C.samples>0&&pe(C)===!1){D.__webglMultisampledFramebuffer=i.createFramebuffer(),D.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,D.__webglMultisampledFramebuffer);for(let be=0;be<oe.length;be++){const Te=oe[be];D.__webglColorRenderbuffer[be]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,D.__webglColorRenderbuffer[be]);const pt=a.convert(Te.format,Te.colorSpace),fe=a.convert(Te.type),Re=M(Te.internalFormat,pt,fe,Te.colorSpace,C.isXRRenderTarget===!0),We=ee(C);i.renderbufferStorageMultisample(i.RENDERBUFFER,We,Re,C.width,C.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+be,i.RENDERBUFFER,D.__webglColorRenderbuffer[be])}i.bindRenderbuffer(i.RENDERBUFFER,null),C.depthBuffer&&(D.__webglDepthRenderbuffer=i.createRenderbuffer(),ge(D.__webglDepthRenderbuffer,C,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(ie){t.bindTexture(i.TEXTURE_CUBE_MAP,Z.__webglTexture),Ye(i.TEXTURE_CUBE_MAP,v);for(let be=0;be<6;be++)if(v.mipmaps&&v.mipmaps.length>0)for(let Te=0;Te<v.mipmaps.length;Te++)ve(D.__webglFramebuffer[be][Te],C,v,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+be,Te);else ve(D.__webglFramebuffer[be],C,v,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+be,0);p(v)&&m(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Ie){for(let be=0,Te=oe.length;be<Te;be++){const pt=oe[be],fe=n.get(pt);t.bindTexture(i.TEXTURE_2D,fe.__webglTexture),Ye(i.TEXTURE_2D,pt),ve(D.__webglFramebuffer,C,pt,i.COLOR_ATTACHMENT0+be,i.TEXTURE_2D,0),p(pt)&&m(i.TEXTURE_2D)}t.unbindTexture()}else{let be=i.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(be=C.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(be,Z.__webglTexture),Ye(be,v),v.mipmaps&&v.mipmaps.length>0)for(let Te=0;Te<v.mipmaps.length;Te++)ve(D.__webglFramebuffer[Te],C,v,i.COLOR_ATTACHMENT0,be,Te);else ve(D.__webglFramebuffer,C,v,i.COLOR_ATTACHMENT0,be,0);p(v)&&m(be),t.unbindTexture()}C.depthBuffer&&$e(C)}function lt(C){const v=C.textures;for(let D=0,Z=v.length;D<Z;D++){const oe=v[D];if(p(oe)){const ie=S(C),Ie=n.get(oe).__webglTexture;t.bindTexture(ie,Ie),m(ie),t.unbindTexture()}}}const It=[],B=[];function an(C){if(C.samples>0){if(pe(C)===!1){const v=C.textures,D=C.width,Z=C.height;let oe=i.COLOR_BUFFER_BIT;const ie=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Ie=n.get(C),be=v.length>1;if(be)for(let Te=0;Te<v.length;Te++)t.bindFramebuffer(i.FRAMEBUFFER,Ie.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Te,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,Ie.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Te,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,Ie.__webglMultisampledFramebuffer),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ie.__webglFramebuffer);for(let Te=0;Te<v.length;Te++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(oe|=i.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(oe|=i.STENCIL_BUFFER_BIT)),be){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Ie.__webglColorRenderbuffer[Te]);const pt=n.get(v[Te]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,pt,0)}i.blitFramebuffer(0,0,D,Z,0,0,D,Z,oe,i.NEAREST),l===!0&&(It.length=0,B.length=0,It.push(i.COLOR_ATTACHMENT0+Te),C.depthBuffer&&C.resolveDepthBuffer===!1&&(It.push(ie),B.push(ie),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,B)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,It))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),be)for(let Te=0;Te<v.length;Te++){t.bindFramebuffer(i.FRAMEBUFFER,Ie.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Te,i.RENDERBUFFER,Ie.__webglColorRenderbuffer[Te]);const pt=n.get(v[Te]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,Ie.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Te,i.TEXTURE_2D,pt,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ie.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.resolveDepthBuffer===!1&&l){const v=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[v])}}}function ee(C){return Math.min(s.maxSamples,C.samples)}function pe(C){const v=n.get(C);return C.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&v.__useRenderToTexture!==!1}function se(C){const v=r.render.frame;h.get(C)!==v&&(h.set(C,v),C.update())}function tt(C,v){const D=C.colorSpace,Z=C.format,oe=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||D!==La&&D!==is&&(vt.getTransfer(D)===Ct?(Z!==On||oe!==li)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",D)),v}function q(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(c.width=C.naturalWidth||C.width,c.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(c.width=C.displayWidth,c.height=C.displayHeight):(c.width=C.width,c.height=C.height),c}this.allocateTextureUnit=N,this.resetTextureUnits=O,this.setTexture2D=$,this.setTexture2DArray=V,this.setTexture3D=J,this.setTextureCube=X,this.rebindTextures=je,this.setupRenderTarget=_t,this.updateRenderTargetMipmap=lt,this.updateMultisampleRenderTarget=an,this.setupDepthRenderbuffer=$e,this.setupFrameBufferTexture=ve,this.useMultisampledRTT=pe}function ib(i,e){function t(n,s=is){let a;const r=vt.getTransfer(s);if(n===li)return i.UNSIGNED_BYTE;if(n===hh)return i.UNSIGNED_SHORT_4_4_4_4;if(n===dh)return i.UNSIGNED_SHORT_5_5_5_1;if(n===xf)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===vf)return i.BYTE;if(n===bf)return i.SHORT;if(n===pr)return i.UNSIGNED_SHORT;if(n===ch)return i.INT;if(n===Ns)return i.UNSIGNED_INT;if(n===vi)return i.FLOAT;if(n===_r)return i.HALF_FLOAT;if(n===Sf)return i.ALPHA;if(n===Mf)return i.RGB;if(n===On)return i.RGBA;if(n===_f)return i.LUMINANCE;if(n===wf)return i.LUMINANCE_ALPHA;if(n===ga)return i.DEPTH_COMPONENT;if(n===Ra)return i.DEPTH_STENCIL;if(n===uh)return i.RED;if(n===fh)return i.RED_INTEGER;if(n===Ef)return i.RG;if(n===ph)return i.RG_INTEGER;if(n===mh)return i.RGBA_INTEGER;if(n===Mo||n===_o||n===wo||n===Eo)if(r===Ct)if(a=e.get("WEBGL_compressed_texture_s3tc_srgb"),a!==null){if(n===Mo)return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===_o)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===wo)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Eo)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(a=e.get("WEBGL_compressed_texture_s3tc"),a!==null){if(n===Mo)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===_o)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===wo)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Eo)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===pc||n===mc||n===gc||n===yc)if(a=e.get("WEBGL_compressed_texture_pvrtc"),a!==null){if(n===pc)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===mc)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===gc)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===yc)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===vc||n===bc||n===xc)if(a=e.get("WEBGL_compressed_texture_etc"),a!==null){if(n===vc||n===bc)return r===Ct?a.COMPRESSED_SRGB8_ETC2:a.COMPRESSED_RGB8_ETC2;if(n===xc)return r===Ct?a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:a.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Sc||n===Mc||n===_c||n===wc||n===Ec||n===Tc||n===Ac||n===Rc||n===Cc||n===Pc||n===Lc||n===Ic||n===kc||n===Dc)if(a=e.get("WEBGL_compressed_texture_astc"),a!==null){if(n===Sc)return r===Ct?a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:a.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Mc)return r===Ct?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:a.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===_c)return r===Ct?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:a.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===wc)return r===Ct?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:a.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Ec)return r===Ct?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:a.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Tc)return r===Ct?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:a.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Ac)return r===Ct?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:a.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Rc)return r===Ct?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:a.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Cc)return r===Ct?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:a.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Pc)return r===Ct?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:a.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Lc)return r===Ct?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:a.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Ic)return r===Ct?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:a.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===kc)return r===Ct?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:a.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Dc)return r===Ct?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:a.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===To||n===Nc||n===Uc)if(a=e.get("EXT_texture_compression_bptc"),a!==null){if(n===To)return r===Ct?a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:a.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Nc)return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Uc)return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Tf||n===Oc||n===Fc||n===zc)if(a=e.get("EXT_texture_compression_rgtc"),a!==null){if(n===To)return a.COMPRESSED_RED_RGTC1_EXT;if(n===Oc)return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Fc)return a.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===zc)return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Aa?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}class sb extends Cn{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}}class Oe extends tn{constructor(){super(),this.isGroup=!0,this.type="Group"}}const ab={type:"move"};class Ul{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Oe,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Oe,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new E,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new E),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Oe,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new E,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new E),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,a=null,r=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){r=!0;for(const y of e.hand.values()){const p=t.getJointPose(y,n),m=this._getHandJoint(c,y);p!==null&&(m.matrix.fromArray(p.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=p.radius),m.visible=p!==null}const h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],u=h.position.distanceTo(d.position),f=.02,g=.005;c.inputState.pinching&&u>f+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&u<=f-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(a=t.getPose(e.gripSpace,n),a!==null&&(l.matrix.fromArray(a.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,a.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(a.linearVelocity)):l.hasLinearVelocity=!1,a.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(a.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&a!==null&&(s=a),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(ab)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=a!==null),c!==null&&(c.visible=r!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new Oe;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}const rb=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,ob=`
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

}`;class lb{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){const s=new pn,a=e.properties.get(s);a.__webglTexture=t.texture,(t.depthNear!=n.depthNear||t.depthFar!=n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=s}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new ci({vertexShader:rb,fragmentShader:ob,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Ue(new Pn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class cb extends Ia{constructor(e,t){super();const n=this;let s=null,a=1,r=null,o="local-floor",l=1,c=null,h=null,d=null,u=null,f=null,g=null;const y=new lb,p=t.getContextAttributes();let m=null,S=null;const M=[],b=[],P=new Je;let A=null;const _=new Cn;_.viewport=new Lt;const I=new Cn;I.viewport=new Lt;const w=[_,I],x=new sb;let k=null,O=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(ne){let he=M[ne];return he===void 0&&(he=new Ul,M[ne]=he),he.getTargetRaySpace()},this.getControllerGrip=function(ne){let he=M[ne];return he===void 0&&(he=new Ul,M[ne]=he),he.getGripSpace()},this.getHand=function(ne){let he=M[ne];return he===void 0&&(he=new Ul,M[ne]=he),he.getHandSpace()};function N(ne){const he=b.indexOf(ne.inputSource);if(he===-1)return;const ve=M[he];ve!==void 0&&(ve.update(ne.inputSource,ne.frame,c||r),ve.dispatchEvent({type:ne.type,data:ne.inputSource}))}function W(){s.removeEventListener("select",N),s.removeEventListener("selectstart",N),s.removeEventListener("selectend",N),s.removeEventListener("squeeze",N),s.removeEventListener("squeezestart",N),s.removeEventListener("squeezeend",N),s.removeEventListener("end",W),s.removeEventListener("inputsourceschange",$);for(let ne=0;ne<M.length;ne++){const he=b[ne];he!==null&&(b[ne]=null,M[ne].disconnect(he))}k=null,O=null,y.reset(),e.setRenderTarget(m),f=null,u=null,d=null,s=null,S=null,ft.stop(),n.isPresenting=!1,e.setPixelRatio(A),e.setSize(P.width,P.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(ne){a=ne,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(ne){o=ne,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||r},this.setReferenceSpace=function(ne){c=ne},this.getBaseLayer=function(){return u!==null?u:f},this.getBinding=function(){return d},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(ne){if(s=ne,s!==null){if(m=e.getRenderTarget(),s.addEventListener("select",N),s.addEventListener("selectstart",N),s.addEventListener("selectend",N),s.addEventListener("squeeze",N),s.addEventListener("squeezestart",N),s.addEventListener("squeezeend",N),s.addEventListener("end",W),s.addEventListener("inputsourceschange",$),p.xrCompatible!==!0&&await t.makeXRCompatible(),A=e.getPixelRatio(),e.getSize(P),s.renderState.layers===void 0){const he={antialias:p.antialias,alpha:!0,depth:p.depth,stencil:p.stencil,framebufferScaleFactor:a};f=new XRWebGLLayer(s,t,he),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),S=new zi(f.framebufferWidth,f.framebufferHeight,{format:On,type:li,colorSpace:e.outputColorSpace,stencilBuffer:p.stencil})}else{let he=null,ve=null,ge=null;p.depth&&(ge=p.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,he=p.stencil?Ra:ga,ve=p.stencil?Aa:Ns);const Le={colorFormat:t.RGBA8,depthFormat:ge,scaleFactor:a};d=new XRWebGLBinding(s,t),u=d.createProjectionLayer(Le),s.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),S=new zi(u.textureWidth,u.textureHeight,{format:On,type:li,depthTexture:new Ff(u.textureWidth,u.textureHeight,ve,void 0,void 0,void 0,void 0,void 0,void 0,he),stencilBuffer:p.stencil,colorSpace:e.outputColorSpace,samples:p.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(l),c=null,r=await s.requestReferenceSpace(o),ft.setContext(s),ft.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return y.getDepthTexture()};function $(ne){for(let he=0;he<ne.removed.length;he++){const ve=ne.removed[he],ge=b.indexOf(ve);ge>=0&&(b[ge]=null,M[ge].disconnect(ve))}for(let he=0;he<ne.added.length;he++){const ve=ne.added[he];let ge=b.indexOf(ve);if(ge===-1){for(let $e=0;$e<M.length;$e++)if($e>=b.length){b.push(ve),ge=$e;break}else if(b[$e]===null){b[$e]=ve,ge=$e;break}if(ge===-1)break}const Le=M[ge];Le&&Le.connect(ve)}}const V=new E,J=new E;function X(ne,he,ve){V.setFromMatrixPosition(he.matrixWorld),J.setFromMatrixPosition(ve.matrixWorld);const ge=V.distanceTo(J),Le=he.projectionMatrix.elements,$e=ve.projectionMatrix.elements,je=Le[14]/(Le[10]-1),_t=Le[14]/(Le[10]+1),lt=(Le[9]+1)/Le[5],It=(Le[9]-1)/Le[5],B=(Le[8]-1)/Le[0],an=($e[8]+1)/$e[0],ee=je*B,pe=je*an,se=ge/(-B+an),tt=se*-B;if(he.matrixWorld.decompose(ne.position,ne.quaternion,ne.scale),ne.translateX(tt),ne.translateZ(se),ne.matrixWorld.compose(ne.position,ne.quaternion,ne.scale),ne.matrixWorldInverse.copy(ne.matrixWorld).invert(),Le[10]===-1)ne.projectionMatrix.copy(he.projectionMatrix),ne.projectionMatrixInverse.copy(he.projectionMatrixInverse);else{const q=je+se,C=_t+se,v=ee-tt,D=pe+(ge-tt),Z=lt*_t/C*q,oe=It*_t/C*q;ne.projectionMatrix.makePerspective(v,D,Z,oe,q,C),ne.projectionMatrixInverse.copy(ne.projectionMatrix).invert()}}function ue(ne,he){he===null?ne.matrixWorld.copy(ne.matrix):ne.matrixWorld.multiplyMatrices(he.matrixWorld,ne.matrix),ne.matrixWorldInverse.copy(ne.matrixWorld).invert()}this.updateCamera=function(ne){if(s===null)return;let he=ne.near,ve=ne.far;y.texture!==null&&(y.depthNear>0&&(he=y.depthNear),y.depthFar>0&&(ve=y.depthFar)),x.near=I.near=_.near=he,x.far=I.far=_.far=ve,(k!==x.near||O!==x.far)&&(s.updateRenderState({depthNear:x.near,depthFar:x.far}),k=x.near,O=x.far),_.layers.mask=ne.layers.mask|2,I.layers.mask=ne.layers.mask|4,x.layers.mask=_.layers.mask|I.layers.mask;const ge=ne.parent,Le=x.cameras;ue(x,ge);for(let $e=0;$e<Le.length;$e++)ue(Le[$e],ge);Le.length===2?X(x,_,I):x.projectionMatrix.copy(_.projectionMatrix),ye(ne,x,ge)};function ye(ne,he,ve){ve===null?ne.matrix.copy(he.matrixWorld):(ne.matrix.copy(ve.matrixWorld),ne.matrix.invert(),ne.matrix.multiply(he.matrixWorld)),ne.matrix.decompose(ne.position,ne.quaternion,ne.scale),ne.updateMatrixWorld(!0),ne.projectionMatrix.copy(he.projectionMatrix),ne.projectionMatrixInverse.copy(he.projectionMatrixInverse),ne.isPerspectiveCamera&&(ne.fov=mr*2*Math.atan(1/ne.projectionMatrix.elements[5]),ne.zoom=1)}this.getCamera=function(){return x},this.getFoveation=function(){if(!(u===null&&f===null))return l},this.setFoveation=function(ne){l=ne,u!==null&&(u.fixedFoveation=ne),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=ne)},this.hasDepthSensing=function(){return y.texture!==null},this.getDepthSensingMesh=function(){return y.getMesh(x)};let Pe=null;function Ye(ne,he){if(h=he.getViewerPose(c||r),g=he,h!==null){const ve=h.views;f!==null&&(e.setRenderTargetFramebuffer(S,f.framebuffer),e.setRenderTarget(S));let ge=!1;ve.length!==x.cameras.length&&(x.cameras.length=0,ge=!0);for(let $e=0;$e<ve.length;$e++){const je=ve[$e];let _t=null;if(f!==null)_t=f.getViewport(je);else{const It=d.getViewSubImage(u,je);_t=It.viewport,$e===0&&(e.setRenderTargetTextures(S,It.colorTexture,u.ignoreDepthValues?void 0:It.depthStencilTexture),e.setRenderTarget(S))}let lt=w[$e];lt===void 0&&(lt=new Cn,lt.layers.enable($e),lt.viewport=new Lt,w[$e]=lt),lt.matrix.fromArray(je.transform.matrix),lt.matrix.decompose(lt.position,lt.quaternion,lt.scale),lt.projectionMatrix.fromArray(je.projectionMatrix),lt.projectionMatrixInverse.copy(lt.projectionMatrix).invert(),lt.viewport.set(_t.x,_t.y,_t.width,_t.height),$e===0&&(x.matrix.copy(lt.matrix),x.matrix.decompose(x.position,x.quaternion,x.scale)),ge===!0&&x.cameras.push(lt)}const Le=s.enabledFeatures;if(Le&&Le.includes("depth-sensing")){const $e=d.getDepthInformation(ve[0]);$e&&$e.isValid&&$e.texture&&y.init(e,$e,s.renderState)}}for(let ve=0;ve<M.length;ve++){const ge=b[ve],Le=M[ve];ge!==null&&Le!==void 0&&Le.update(ge,he,c||r)}Pe&&Pe(ne,he),he.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:he}),g=null}const ft=new Of;ft.setAnimationLoop(Ye),this.setAnimationLoop=function(ne){Pe=ne},this.dispose=function(){}}}const vs=new Zt,hb=new Mt;function db(i,e){function t(p,m){p.matrixAutoUpdate===!0&&p.updateMatrix(),m.value.copy(p.matrix)}function n(p,m){m.color.getRGB(p.fogColor.value,Df(i)),m.isFog?(p.fogNear.value=m.near,p.fogFar.value=m.far):m.isFogExp2&&(p.fogDensity.value=m.density)}function s(p,m,S,M,b){m.isMeshBasicMaterial||m.isMeshLambertMaterial?a(p,m):m.isMeshToonMaterial?(a(p,m),d(p,m)):m.isMeshPhongMaterial?(a(p,m),h(p,m)):m.isMeshStandardMaterial?(a(p,m),u(p,m),m.isMeshPhysicalMaterial&&f(p,m,b)):m.isMeshMatcapMaterial?(a(p,m),g(p,m)):m.isMeshDepthMaterial?a(p,m):m.isMeshDistanceMaterial?(a(p,m),y(p,m)):m.isMeshNormalMaterial?a(p,m):m.isLineBasicMaterial?(r(p,m),m.isLineDashedMaterial&&o(p,m)):m.isPointsMaterial?l(p,m,S,M):m.isSpriteMaterial?c(p,m):m.isShadowMaterial?(p.color.value.copy(m.color),p.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function a(p,m){p.opacity.value=m.opacity,m.color&&p.diffuse.value.copy(m.color),m.emissive&&p.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(p.map.value=m.map,t(m.map,p.mapTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,t(m.alphaMap,p.alphaMapTransform)),m.bumpMap&&(p.bumpMap.value=m.bumpMap,t(m.bumpMap,p.bumpMapTransform),p.bumpScale.value=m.bumpScale,m.side===Sn&&(p.bumpScale.value*=-1)),m.normalMap&&(p.normalMap.value=m.normalMap,t(m.normalMap,p.normalMapTransform),p.normalScale.value.copy(m.normalScale),m.side===Sn&&p.normalScale.value.negate()),m.displacementMap&&(p.displacementMap.value=m.displacementMap,t(m.displacementMap,p.displacementMapTransform),p.displacementScale.value=m.displacementScale,p.displacementBias.value=m.displacementBias),m.emissiveMap&&(p.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,p.emissiveMapTransform)),m.specularMap&&(p.specularMap.value=m.specularMap,t(m.specularMap,p.specularMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest);const S=e.get(m),M=S.envMap,b=S.envMapRotation;M&&(p.envMap.value=M,vs.copy(b),vs.x*=-1,vs.y*=-1,vs.z*=-1,M.isCubeTexture&&M.isRenderTargetTexture===!1&&(vs.y*=-1,vs.z*=-1),p.envMapRotation.value.setFromMatrix4(hb.makeRotationFromEuler(vs)),p.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,p.reflectivity.value=m.reflectivity,p.ior.value=m.ior,p.refractionRatio.value=m.refractionRatio),m.lightMap&&(p.lightMap.value=m.lightMap,p.lightMapIntensity.value=m.lightMapIntensity,t(m.lightMap,p.lightMapTransform)),m.aoMap&&(p.aoMap.value=m.aoMap,p.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,p.aoMapTransform))}function r(p,m){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,m.map&&(p.map.value=m.map,t(m.map,p.mapTransform))}function o(p,m){p.dashSize.value=m.dashSize,p.totalSize.value=m.dashSize+m.gapSize,p.scale.value=m.scale}function l(p,m,S,M){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,p.size.value=m.size*S,p.scale.value=M*.5,m.map&&(p.map.value=m.map,t(m.map,p.uvTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,t(m.alphaMap,p.alphaMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest)}function c(p,m){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,p.rotation.value=m.rotation,m.map&&(p.map.value=m.map,t(m.map,p.mapTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,t(m.alphaMap,p.alphaMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest)}function h(p,m){p.specular.value.copy(m.specular),p.shininess.value=Math.max(m.shininess,1e-4)}function d(p,m){m.gradientMap&&(p.gradientMap.value=m.gradientMap)}function u(p,m){p.metalness.value=m.metalness,m.metalnessMap&&(p.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,p.metalnessMapTransform)),p.roughness.value=m.roughness,m.roughnessMap&&(p.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,p.roughnessMapTransform)),m.envMap&&(p.envMapIntensity.value=m.envMapIntensity)}function f(p,m,S){p.ior.value=m.ior,m.sheen>0&&(p.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),p.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(p.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,p.sheenColorMapTransform)),m.sheenRoughnessMap&&(p.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,p.sheenRoughnessMapTransform))),m.clearcoat>0&&(p.clearcoat.value=m.clearcoat,p.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(p.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,p.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(p.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===Sn&&p.clearcoatNormalScale.value.negate())),m.dispersion>0&&(p.dispersion.value=m.dispersion),m.iridescence>0&&(p.iridescence.value=m.iridescence,p.iridescenceIOR.value=m.iridescenceIOR,p.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(p.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,p.iridescenceMapTransform)),m.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),m.transmission>0&&(p.transmission.value=m.transmission,p.transmissionSamplerMap.value=S.texture,p.transmissionSamplerSize.value.set(S.width,S.height),m.transmissionMap&&(p.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,p.transmissionMapTransform)),p.thickness.value=m.thickness,m.thicknessMap&&(p.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=m.attenuationDistance,p.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(p.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(p.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=m.specularIntensity,p.specularColor.value.copy(m.specularColor),m.specularColorMap&&(p.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,p.specularColorMapTransform)),m.specularIntensityMap&&(p.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,p.specularIntensityMapTransform))}function g(p,m){m.matcap&&(p.matcap.value=m.matcap)}function y(p,m){const S=e.get(m).light;p.referencePosition.value.setFromMatrixPosition(S.matrixWorld),p.nearDistance.value=S.shadow.camera.near,p.farDistance.value=S.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function ub(i,e,t,n){let s={},a={},r=[];const o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(S,M){const b=M.program;n.uniformBlockBinding(S,b)}function c(S,M){let b=s[S.id];b===void 0&&(g(S),b=h(S),s[S.id]=b,S.addEventListener("dispose",p));const P=M.program;n.updateUBOMapping(S,P);const A=e.render.frame;a[S.id]!==A&&(u(S),a[S.id]=A)}function h(S){const M=d();S.__bindingPointIndex=M;const b=i.createBuffer(),P=S.__size,A=S.usage;return i.bindBuffer(i.UNIFORM_BUFFER,b),i.bufferData(i.UNIFORM_BUFFER,P,A),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,M,b),b}function d(){for(let S=0;S<o;S++)if(r.indexOf(S)===-1)return r.push(S),S;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(S){const M=s[S.id],b=S.uniforms,P=S.__cache;i.bindBuffer(i.UNIFORM_BUFFER,M);for(let A=0,_=b.length;A<_;A++){const I=Array.isArray(b[A])?b[A]:[b[A]];for(let w=0,x=I.length;w<x;w++){const k=I[w];if(f(k,A,w,P)===!0){const O=k.__offset,N=Array.isArray(k.value)?k.value:[k.value];let W=0;for(let $=0;$<N.length;$++){const V=N[$],J=y(V);typeof V=="number"||typeof V=="boolean"?(k.__data[0]=V,i.bufferSubData(i.UNIFORM_BUFFER,O+W,k.__data)):V.isMatrix3?(k.__data[0]=V.elements[0],k.__data[1]=V.elements[1],k.__data[2]=V.elements[2],k.__data[3]=0,k.__data[4]=V.elements[3],k.__data[5]=V.elements[4],k.__data[6]=V.elements[5],k.__data[7]=0,k.__data[8]=V.elements[6],k.__data[9]=V.elements[7],k.__data[10]=V.elements[8],k.__data[11]=0):(V.toArray(k.__data,W),W+=J.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,O,k.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(S,M,b,P){const A=S.value,_=M+"_"+b;if(P[_]===void 0)return typeof A=="number"||typeof A=="boolean"?P[_]=A:P[_]=A.clone(),!0;{const I=P[_];if(typeof A=="number"||typeof A=="boolean"){if(I!==A)return P[_]=A,!0}else if(I.equals(A)===!1)return I.copy(A),!0}return!1}function g(S){const M=S.uniforms;let b=0;const P=16;for(let _=0,I=M.length;_<I;_++){const w=Array.isArray(M[_])?M[_]:[M[_]];for(let x=0,k=w.length;x<k;x++){const O=w[x],N=Array.isArray(O.value)?O.value:[O.value];for(let W=0,$=N.length;W<$;W++){const V=N[W],J=y(V),X=b%P,ue=X%J.boundary,ye=X+ue;b+=ue,ye!==0&&P-ye<J.storage&&(b+=P-ye),O.__data=new Float32Array(J.storage/Float32Array.BYTES_PER_ELEMENT),O.__offset=b,b+=J.storage}}}const A=b%P;return A>0&&(b+=P-A),S.__size=b,S.__cache={},this}function y(S){const M={boundary:0,storage:0};return typeof S=="number"||typeof S=="boolean"?(M.boundary=4,M.storage=4):S.isVector2?(M.boundary=8,M.storage=8):S.isVector3||S.isColor?(M.boundary=16,M.storage=12):S.isVector4?(M.boundary=16,M.storage=16):S.isMatrix3?(M.boundary=48,M.storage=48):S.isMatrix4?(M.boundary=64,M.storage=64):S.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",S),M}function p(S){const M=S.target;M.removeEventListener("dispose",p);const b=r.indexOf(M.__bindingPointIndex);r.splice(b,1),i.deleteBuffer(s[M.id]),delete s[M.id],delete a[M.id]}function m(){for(const S in s)i.deleteBuffer(s[S]);r=[],s={},a={}}return{bind:l,update:c,dispose:m}}class Wf{constructor(e={}){const{canvas:t=tm(),context:n=null,depth:s=!0,stencil:a=!1,alpha:r=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reverseDepthBuffer:u=!1}=e;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=r;const g=new Uint32Array(4),y=new Int32Array(4);let p=null,m=null;const S=[],M=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=zt,this.toneMapping=rs,this.toneMappingExposure=1;const b=this;let P=!1,A=0,_=0,I=null,w=-1,x=null;const k=new Lt,O=new Lt;let N=null;const W=new He(0);let $=0,V=t.width,J=t.height,X=1,ue=null,ye=null;const Pe=new Lt(0,0,V,J),Ye=new Lt(0,0,V,J);let ft=!1;const ne=new xh;let he=!1,ve=!1;const ge=new Mt,Le=new Mt,$e=new E,je=new Lt,_t={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let lt=!1;function It(){return I===null?X:1}let B=n;function an(T,H){return t.getContext(T,H)}try{const T={alpha:!0,depth:s,stencil:a,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${rh}`),t.addEventListener("webglcontextlost",ae,!1),t.addEventListener("webglcontextrestored",_e,!1),t.addEventListener("webglcontextcreationerror",de,!1),B===null){const H="webgl2";if(B=an(H,T),B===null)throw an(H)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(T){throw console.error("THREE.WebGLRenderer: "+T.message),T}let ee,pe,se,tt,q,C,v,D,Z,oe,ie,Ie,be,Te,pt,fe,Re,We,Ge,Ae,ut,Xe,bt,F;function Se(){ee=new v1(B),ee.init(),Xe=new ib(B,ee),pe=new u1(B,ee,e,Xe),se=new eb(B,ee),pe.reverseDepthBuffer&&u&&se.buffers.depth.setReversed(!0),tt=new S1(B),q=new zv,C=new nb(B,ee,se,q,pe,Xe,tt),v=new p1(b),D=new y1(b),Z=new Rm(B),bt=new h1(B,Z),oe=new b1(B,Z,tt,bt),ie=new _1(B,oe,Z,tt),Ge=new M1(B,pe,C),fe=new f1(q),Ie=new Fv(b,v,D,ee,pe,bt,fe),be=new db(b,q),Te=new Hv,pt=new Yv(ee),We=new c1(b,v,D,se,ie,f,l),Re=new Jv(b,ie,pe),F=new ub(B,tt,pe,se),Ae=new d1(B,ee,tt),ut=new x1(B,ee,tt),tt.programs=Ie.programs,b.capabilities=pe,b.extensions=ee,b.properties=q,b.renderLists=Te,b.shadowMap=Re,b.state=se,b.info=tt}Se();const Q=new cb(b,B);this.xr=Q,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){const T=ee.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){const T=ee.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return X},this.setPixelRatio=function(T){T!==void 0&&(X=T,this.setSize(V,J,!1))},this.getSize=function(T){return T.set(V,J)},this.setSize=function(T,H,K=!0){if(Q.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}V=T,J=H,t.width=Math.floor(T*X),t.height=Math.floor(H*X),K===!0&&(t.style.width=T+"px",t.style.height=H+"px"),this.setViewport(0,0,T,H)},this.getDrawingBufferSize=function(T){return T.set(V*X,J*X).floor()},this.setDrawingBufferSize=function(T,H,K){V=T,J=H,X=K,t.width=Math.floor(T*K),t.height=Math.floor(H*K),this.setViewport(0,0,T,H)},this.getCurrentViewport=function(T){return T.copy(k)},this.getViewport=function(T){return T.copy(Pe)},this.setViewport=function(T,H,K,j){T.isVector4?Pe.set(T.x,T.y,T.z,T.w):Pe.set(T,H,K,j),se.viewport(k.copy(Pe).multiplyScalar(X).round())},this.getScissor=function(T){return T.copy(Ye)},this.setScissor=function(T,H,K,j){T.isVector4?Ye.set(T.x,T.y,T.z,T.w):Ye.set(T,H,K,j),se.scissor(O.copy(Ye).multiplyScalar(X).round())},this.getScissorTest=function(){return ft},this.setScissorTest=function(T){se.setScissorTest(ft=T)},this.setOpaqueSort=function(T){ue=T},this.setTransparentSort=function(T){ye=T},this.getClearColor=function(T){return T.copy(We.getClearColor())},this.setClearColor=function(){We.setClearColor.apply(We,arguments)},this.getClearAlpha=function(){return We.getClearAlpha()},this.setClearAlpha=function(){We.setClearAlpha.apply(We,arguments)},this.clear=function(T=!0,H=!0,K=!0){let j=0;if(T){let G=!1;if(I!==null){const me=I.texture.format;G=me===mh||me===ph||me===fh}if(G){const me=I.texture.type,we=me===li||me===Ns||me===pr||me===Aa||me===hh||me===dh,ke=We.getClearColor(),De=We.getClearAlpha(),Ze=ke.r,nt=ke.g,Ne=ke.b;we?(g[0]=Ze,g[1]=nt,g[2]=Ne,g[3]=De,B.clearBufferuiv(B.COLOR,0,g)):(y[0]=Ze,y[1]=nt,y[2]=Ne,y[3]=De,B.clearBufferiv(B.COLOR,0,y))}else j|=B.COLOR_BUFFER_BIT}H&&(j|=B.DEPTH_BUFFER_BIT),K&&(j|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),B.clear(j)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",ae,!1),t.removeEventListener("webglcontextrestored",_e,!1),t.removeEventListener("webglcontextcreationerror",de,!1),Te.dispose(),pt.dispose(),q.dispose(),v.dispose(),D.dispose(),ie.dispose(),bt.dispose(),F.dispose(),Ie.dispose(),Q.dispose(),Q.removeEventListener("sessionstart",Fh),Q.removeEventListener("sessionend",zh),us.stop()};function ae(T){T.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),P=!0}function _e(){console.log("THREE.WebGLRenderer: Context Restored."),P=!1;const T=tt.autoReset,H=Re.enabled,K=Re.autoUpdate,j=Re.needsUpdate,G=Re.type;Se(),tt.autoReset=T,Re.enabled=H,Re.autoUpdate=K,Re.needsUpdate=j,Re.type=G}function de(T){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function ze(T){const H=T.target;H.removeEventListener("dispose",ze),qt(H)}function qt(T){hn(T),q.remove(T)}function hn(T){const H=q.get(T).programs;H!==void 0&&(H.forEach(function(K){Ie.releaseProgram(K)}),T.isShaderMaterial&&Ie.releaseShaderCache(T))}this.renderBufferDirect=function(T,H,K,j,G,me){H===null&&(H=_t);const we=G.isMesh&&G.matrixWorld.determinant()<0,ke=jp(T,H,K,j,G);se.setMaterial(j,we);let De=K.index,Ze=1;if(j.wireframe===!0){if(De=oe.getWireframeAttribute(K),De===void 0)return;Ze=2}const nt=K.drawRange,Ne=K.attributes.position;let xt=nt.start*Ze,Nt=(nt.start+nt.count)*Ze;me!==null&&(xt=Math.max(xt,me.start*Ze),Nt=Math.min(Nt,(me.start+me.count)*Ze)),De!==null?(xt=Math.max(xt,0),Nt=Math.min(Nt,De.count)):Ne!=null&&(xt=Math.max(xt,0),Nt=Math.min(Nt,Ne.count));const Ot=Nt-xt;if(Ot<0||Ot===1/0)return;bt.setup(G,j,ke,K,De);let Mn,wt=Ae;if(De!==null&&(Mn=Z.get(De),wt=ut,wt.setIndex(Mn)),G.isMesh)j.wireframe===!0?(se.setLineWidth(j.wireframeLinewidth*It()),wt.setMode(B.LINES)):wt.setMode(B.TRIANGLES);else if(G.isLine){let Fe=j.linewidth;Fe===void 0&&(Fe=1),se.setLineWidth(Fe*It()),G.isLineSegments?wt.setMode(B.LINES):G.isLineLoop?wt.setMode(B.LINE_LOOP):wt.setMode(B.LINE_STRIP)}else G.isPoints?wt.setMode(B.POINTS):G.isSprite&&wt.setMode(B.TRIANGLES);if(G.isBatchedMesh)if(G._multiDrawInstances!==null)wt.renderMultiDrawInstances(G._multiDrawStarts,G._multiDrawCounts,G._multiDrawCount,G._multiDrawInstances);else if(ee.get("WEBGL_multi_draw"))wt.renderMultiDraw(G._multiDrawStarts,G._multiDrawCounts,G._multiDrawCount);else{const Fe=G._multiDrawStarts,Ei=G._multiDrawCounts,Et=G._multiDrawCount,ti=De?Z.get(De).bytesPerElement:1,Bs=q.get(j).currentProgram.getUniforms();for(let Ln=0;Ln<Et;Ln++)Bs.setValue(B,"_gl_DrawID",Ln),wt.render(Fe[Ln]/ti,Ei[Ln])}else if(G.isInstancedMesh)wt.renderInstances(xt,Ot,G.count);else if(K.isInstancedBufferGeometry){const Fe=K._maxInstanceCount!==void 0?K._maxInstanceCount:1/0,Ei=Math.min(K.instanceCount,Fe);wt.renderInstances(xt,Ot,Ei)}else wt.render(xt,Ot)};function At(T,H,K){T.transparent===!0&&T.side===Un&&T.forceSinglePass===!1?(T.side=Sn,T.needsUpdate=!0,kr(T,H,K),T.side=Fi,T.needsUpdate=!0,kr(T,H,K),T.side=Un):kr(T,H,K)}this.compile=function(T,H,K=null){K===null&&(K=T),m=pt.get(K),m.init(H),M.push(m),K.traverseVisible(function(G){G.isLight&&G.layers.test(H.layers)&&(m.pushLight(G),G.castShadow&&m.pushShadow(G))}),T!==K&&T.traverseVisible(function(G){G.isLight&&G.layers.test(H.layers)&&(m.pushLight(G),G.castShadow&&m.pushShadow(G))}),m.setupLights();const j=new Set;return T.traverse(function(G){if(!(G.isMesh||G.isPoints||G.isLine||G.isSprite))return;const me=G.material;if(me)if(Array.isArray(me))for(let we=0;we<me.length;we++){const ke=me[we];At(ke,K,G),j.add(ke)}else At(me,K,G),j.add(me)}),M.pop(),m=null,j},this.compileAsync=function(T,H,K=null){const j=this.compile(T,H,K);return new Promise(G=>{function me(){if(j.forEach(function(we){q.get(we).currentProgram.isReady()&&j.delete(we)}),j.size===0){G(T);return}setTimeout(me,10)}ee.get("KHR_parallel_shader_compile")!==null?me():setTimeout(me,10)})};let ei=null;function wi(T){ei&&ei(T)}function Fh(){us.stop()}function zh(){us.start()}const us=new Of;us.setAnimationLoop(wi),typeof self<"u"&&us.setContext(self),this.setAnimationLoop=function(T){ei=T,Q.setAnimationLoop(T),T===null?us.stop():us.start()},Q.addEventListener("sessionstart",Fh),Q.addEventListener("sessionend",zh),this.render=function(T,H){if(H!==void 0&&H.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),H.parent===null&&H.matrixWorldAutoUpdate===!0&&H.updateMatrixWorld(),Q.enabled===!0&&Q.isPresenting===!0&&(Q.cameraAutoUpdate===!0&&Q.updateCamera(H),H=Q.getCamera()),T.isScene===!0&&T.onBeforeRender(b,T,H,I),m=pt.get(T,M.length),m.init(H),M.push(m),Le.multiplyMatrices(H.projectionMatrix,H.matrixWorldInverse),ne.setFromProjectionMatrix(Le),ve=this.localClippingEnabled,he=fe.init(this.clippingPlanes,ve),p=Te.get(T,S.length),p.init(),S.push(p),Q.enabled===!0&&Q.isPresenting===!0){const me=b.xr.getDepthSensingMesh();me!==null&&ll(me,H,-1/0,b.sortObjects)}ll(T,H,0,b.sortObjects),p.finish(),b.sortObjects===!0&&p.sort(ue,ye),lt=Q.enabled===!1||Q.isPresenting===!1||Q.hasDepthSensing()===!1,lt&&We.addToRenderList(p,T),this.info.render.frame++,he===!0&&fe.beginShadows();const K=m.state.shadowsArray;Re.render(K,T,H),he===!0&&fe.endShadows(),this.info.autoReset===!0&&this.info.reset();const j=p.opaque,G=p.transmissive;if(m.setupLights(),H.isArrayCamera){const me=H.cameras;if(G.length>0)for(let we=0,ke=me.length;we<ke;we++){const De=me[we];Hh(j,G,T,De)}lt&&We.render(T);for(let we=0,ke=me.length;we<ke;we++){const De=me[we];Bh(p,T,De,De.viewport)}}else G.length>0&&Hh(j,G,T,H),lt&&We.render(T),Bh(p,T,H);I!==null&&(C.updateMultisampleRenderTarget(I),C.updateRenderTargetMipmap(I)),T.isScene===!0&&T.onAfterRender(b,T,H),bt.resetDefaultState(),w=-1,x=null,M.pop(),M.length>0?(m=M[M.length-1],he===!0&&fe.setGlobalState(b.clippingPlanes,m.state.camera)):m=null,S.pop(),S.length>0?p=S[S.length-1]:p=null};function ll(T,H,K,j){if(T.visible===!1)return;if(T.layers.test(H.layers)){if(T.isGroup)K=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(H);else if(T.isLight)m.pushLight(T),T.castShadow&&m.pushShadow(T);else if(T.isSprite){if(!T.frustumCulled||ne.intersectsSprite(T)){j&&je.setFromMatrixPosition(T.matrixWorld).applyMatrix4(Le);const we=ie.update(T),ke=T.material;ke.visible&&p.push(T,we,ke,K,je.z,null)}}else if((T.isMesh||T.isLine||T.isPoints)&&(!T.frustumCulled||ne.intersectsObject(T))){const we=ie.update(T),ke=T.material;if(j&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),je.copy(T.boundingSphere.center)):(we.boundingSphere===null&&we.computeBoundingSphere(),je.copy(we.boundingSphere.center)),je.applyMatrix4(T.matrixWorld).applyMatrix4(Le)),Array.isArray(ke)){const De=we.groups;for(let Ze=0,nt=De.length;Ze<nt;Ze++){const Ne=De[Ze],xt=ke[Ne.materialIndex];xt&&xt.visible&&p.push(T,we,xt,K,je.z,Ne)}}else ke.visible&&p.push(T,we,ke,K,je.z,null)}}const me=T.children;for(let we=0,ke=me.length;we<ke;we++)ll(me[we],H,K,j)}function Bh(T,H,K,j){const G=T.opaque,me=T.transmissive,we=T.transparent;m.setupLightsView(K),he===!0&&fe.setGlobalState(b.clippingPlanes,K),j&&se.viewport(k.copy(j)),G.length>0&&Ir(G,H,K),me.length>0&&Ir(me,H,K),we.length>0&&Ir(we,H,K),se.buffers.depth.setTest(!0),se.buffers.depth.setMask(!0),se.buffers.color.setMask(!0),se.setPolygonOffset(!1)}function Hh(T,H,K,j){if((K.isScene===!0?K.overrideMaterial:null)!==null)return;m.state.transmissionRenderTarget[j.id]===void 0&&(m.state.transmissionRenderTarget[j.id]=new zi(1,1,{generateMipmaps:!0,type:ee.has("EXT_color_buffer_half_float")||ee.has("EXT_color_buffer_float")?_r:li,minFilter:ss,samples:4,stencilBuffer:a,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:vt.workingColorSpace}));const me=m.state.transmissionRenderTarget[j.id],we=j.viewport||k;me.setSize(we.z,we.w);const ke=b.getRenderTarget();b.setRenderTarget(me),b.getClearColor(W),$=b.getClearAlpha(),$<1&&b.setClearColor(16777215,.5),b.clear(),lt&&We.render(K);const De=b.toneMapping;b.toneMapping=rs;const Ze=j.viewport;if(j.viewport!==void 0&&(j.viewport=void 0),m.setupLightsView(j),he===!0&&fe.setGlobalState(b.clippingPlanes,j),Ir(T,K,j),C.updateMultisampleRenderTarget(me),C.updateRenderTargetMipmap(me),ee.has("WEBGL_multisampled_render_to_texture")===!1){let nt=!1;for(let Ne=0,xt=H.length;Ne<xt;Ne++){const Nt=H[Ne],Ot=Nt.object,Mn=Nt.geometry,wt=Nt.material,Fe=Nt.group;if(wt.side===Un&&Ot.layers.test(j.layers)){const Ei=wt.side;wt.side=Sn,wt.needsUpdate=!0,Gh(Ot,K,j,Mn,wt,Fe),wt.side=Ei,wt.needsUpdate=!0,nt=!0}}nt===!0&&(C.updateMultisampleRenderTarget(me),C.updateRenderTargetMipmap(me))}b.setRenderTarget(ke),b.setClearColor(W,$),Ze!==void 0&&(j.viewport=Ze),b.toneMapping=De}function Ir(T,H,K){const j=H.isScene===!0?H.overrideMaterial:null;for(let G=0,me=T.length;G<me;G++){const we=T[G],ke=we.object,De=we.geometry,Ze=j===null?we.material:j,nt=we.group;ke.layers.test(K.layers)&&Gh(ke,H,K,De,Ze,nt)}}function Gh(T,H,K,j,G,me){T.onBeforeRender(b,H,K,j,G,me),T.modelViewMatrix.multiplyMatrices(K.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),G.onBeforeRender(b,H,K,j,T,me),G.transparent===!0&&G.side===Un&&G.forceSinglePass===!1?(G.side=Sn,G.needsUpdate=!0,b.renderBufferDirect(K,H,j,G,T,me),G.side=Fi,G.needsUpdate=!0,b.renderBufferDirect(K,H,j,G,T,me),G.side=Un):b.renderBufferDirect(K,H,j,G,T,me),T.onAfterRender(b,H,K,j,G,me)}function kr(T,H,K){H.isScene!==!0&&(H=_t);const j=q.get(T),G=m.state.lights,me=m.state.shadowsArray,we=G.state.version,ke=Ie.getParameters(T,G.state,me,H,K),De=Ie.getProgramCacheKey(ke);let Ze=j.programs;j.environment=T.isMeshStandardMaterial?H.environment:null,j.fog=H.fog,j.envMap=(T.isMeshStandardMaterial?D:v).get(T.envMap||j.environment),j.envMapRotation=j.environment!==null&&T.envMap===null?H.environmentRotation:T.envMapRotation,Ze===void 0&&(T.addEventListener("dispose",ze),Ze=new Map,j.programs=Ze);let nt=Ze.get(De);if(nt!==void 0){if(j.currentProgram===nt&&j.lightsStateVersion===we)return $h(T,ke),nt}else ke.uniforms=Ie.getUniforms(T),T.onBeforeCompile(ke,b),nt=Ie.acquireProgram(ke,De),Ze.set(De,nt),j.uniforms=ke.uniforms;const Ne=j.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(Ne.clippingPlanes=fe.uniform),$h(T,ke),j.needsLights=Jp(T),j.lightsStateVersion=we,j.needsLights&&(Ne.ambientLightColor.value=G.state.ambient,Ne.lightProbe.value=G.state.probe,Ne.directionalLights.value=G.state.directional,Ne.directionalLightShadows.value=G.state.directionalShadow,Ne.spotLights.value=G.state.spot,Ne.spotLightShadows.value=G.state.spotShadow,Ne.rectAreaLights.value=G.state.rectArea,Ne.ltc_1.value=G.state.rectAreaLTC1,Ne.ltc_2.value=G.state.rectAreaLTC2,Ne.pointLights.value=G.state.point,Ne.pointLightShadows.value=G.state.pointShadow,Ne.hemisphereLights.value=G.state.hemi,Ne.directionalShadowMap.value=G.state.directionalShadowMap,Ne.directionalShadowMatrix.value=G.state.directionalShadowMatrix,Ne.spotShadowMap.value=G.state.spotShadowMap,Ne.spotLightMatrix.value=G.state.spotLightMatrix,Ne.spotLightMap.value=G.state.spotLightMap,Ne.pointShadowMap.value=G.state.pointShadowMap,Ne.pointShadowMatrix.value=G.state.pointShadowMatrix),j.currentProgram=nt,j.uniformsList=null,nt}function Wh(T){if(T.uniformsList===null){const H=T.currentProgram.getUniforms();T.uniformsList=Ao.seqWithValue(H.seq,T.uniforms)}return T.uniformsList}function $h(T,H){const K=q.get(T);K.outputColorSpace=H.outputColorSpace,K.batching=H.batching,K.batchingColor=H.batchingColor,K.instancing=H.instancing,K.instancingColor=H.instancingColor,K.instancingMorph=H.instancingMorph,K.skinning=H.skinning,K.morphTargets=H.morphTargets,K.morphNormals=H.morphNormals,K.morphColors=H.morphColors,K.morphTargetsCount=H.morphTargetsCount,K.numClippingPlanes=H.numClippingPlanes,K.numIntersection=H.numClipIntersection,K.vertexAlphas=H.vertexAlphas,K.vertexTangents=H.vertexTangents,K.toneMapping=H.toneMapping}function jp(T,H,K,j,G){H.isScene!==!0&&(H=_t),C.resetTextureUnits();const me=H.fog,we=j.isMeshStandardMaterial?H.environment:null,ke=I===null?b.outputColorSpace:I.isXRRenderTarget===!0?I.texture.colorSpace:La,De=(j.isMeshStandardMaterial?D:v).get(j.envMap||we),Ze=j.vertexColors===!0&&!!K.attributes.color&&K.attributes.color.itemSize===4,nt=!!K.attributes.tangent&&(!!j.normalMap||j.anisotropy>0),Ne=!!K.morphAttributes.position,xt=!!K.morphAttributes.normal,Nt=!!K.morphAttributes.color;let Ot=rs;j.toneMapped&&(I===null||I.isXRRenderTarget===!0)&&(Ot=b.toneMapping);const Mn=K.morphAttributes.position||K.morphAttributes.normal||K.morphAttributes.color,wt=Mn!==void 0?Mn.length:0,Fe=q.get(j),Ei=m.state.lights;if(he===!0&&(ve===!0||T!==x)){const Wn=T===x&&j.id===w;fe.setState(j,T,Wn)}let Et=!1;j.version===Fe.__version?(Fe.needsLights&&Fe.lightsStateVersion!==Ei.state.version||Fe.outputColorSpace!==ke||G.isBatchedMesh&&Fe.batching===!1||!G.isBatchedMesh&&Fe.batching===!0||G.isBatchedMesh&&Fe.batchingColor===!0&&G.colorTexture===null||G.isBatchedMesh&&Fe.batchingColor===!1&&G.colorTexture!==null||G.isInstancedMesh&&Fe.instancing===!1||!G.isInstancedMesh&&Fe.instancing===!0||G.isSkinnedMesh&&Fe.skinning===!1||!G.isSkinnedMesh&&Fe.skinning===!0||G.isInstancedMesh&&Fe.instancingColor===!0&&G.instanceColor===null||G.isInstancedMesh&&Fe.instancingColor===!1&&G.instanceColor!==null||G.isInstancedMesh&&Fe.instancingMorph===!0&&G.morphTexture===null||G.isInstancedMesh&&Fe.instancingMorph===!1&&G.morphTexture!==null||Fe.envMap!==De||j.fog===!0&&Fe.fog!==me||Fe.numClippingPlanes!==void 0&&(Fe.numClippingPlanes!==fe.numPlanes||Fe.numIntersection!==fe.numIntersection)||Fe.vertexAlphas!==Ze||Fe.vertexTangents!==nt||Fe.morphTargets!==Ne||Fe.morphNormals!==xt||Fe.morphColors!==Nt||Fe.toneMapping!==Ot||Fe.morphTargetsCount!==wt)&&(Et=!0):(Et=!0,Fe.__version=j.version);let ti=Fe.currentProgram;Et===!0&&(ti=kr(j,H,G));let Bs=!1,Ln=!1,Oa=!1;const Ft=ti.getUniforms(),di=Fe.uniforms;if(se.useProgram(ti.program)&&(Bs=!0,Ln=!0,Oa=!0),j.id!==w&&(w=j.id,Ln=!0),Bs||x!==T){se.buffers.depth.getReversed()?(ge.copy(T.projectionMatrix),im(ge),sm(ge),Ft.setValue(B,"projectionMatrix",ge)):Ft.setValue(B,"projectionMatrix",T.projectionMatrix),Ft.setValue(B,"viewMatrix",T.matrixWorldInverse);const qi=Ft.map.cameraPosition;qi!==void 0&&qi.setValue(B,$e.setFromMatrixPosition(T.matrixWorld)),pe.logarithmicDepthBuffer&&Ft.setValue(B,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(j.isMeshPhongMaterial||j.isMeshToonMaterial||j.isMeshLambertMaterial||j.isMeshBasicMaterial||j.isMeshStandardMaterial||j.isShaderMaterial)&&Ft.setValue(B,"isOrthographic",T.isOrthographicCamera===!0),x!==T&&(x=T,Ln=!0,Oa=!0)}if(G.isSkinnedMesh){Ft.setOptional(B,G,"bindMatrix"),Ft.setOptional(B,G,"bindMatrixInverse");const Wn=G.skeleton;Wn&&(Wn.boneTexture===null&&Wn.computeBoneTexture(),Ft.setValue(B,"boneTexture",Wn.boneTexture,C))}G.isBatchedMesh&&(Ft.setOptional(B,G,"batchingTexture"),Ft.setValue(B,"batchingTexture",G._matricesTexture,C),Ft.setOptional(B,G,"batchingIdTexture"),Ft.setValue(B,"batchingIdTexture",G._indirectTexture,C),Ft.setOptional(B,G,"batchingColorTexture"),G._colorsTexture!==null&&Ft.setValue(B,"batchingColorTexture",G._colorsTexture,C));const Fa=K.morphAttributes;if((Fa.position!==void 0||Fa.normal!==void 0||Fa.color!==void 0)&&Ge.update(G,K,ti),(Ln||Fe.receiveShadow!==G.receiveShadow)&&(Fe.receiveShadow=G.receiveShadow,Ft.setValue(B,"receiveShadow",G.receiveShadow)),j.isMeshGouraudMaterial&&j.envMap!==null&&(di.envMap.value=De,di.flipEnvMap.value=De.isCubeTexture&&De.isRenderTargetTexture===!1?-1:1),j.isMeshStandardMaterial&&j.envMap===null&&H.environment!==null&&(di.envMapIntensity.value=H.environmentIntensity),Ln&&(Ft.setValue(B,"toneMappingExposure",b.toneMappingExposure),Fe.needsLights&&Zp(di,Oa),me&&j.fog===!0&&be.refreshFogUniforms(di,me),be.refreshMaterialUniforms(di,j,X,J,m.state.transmissionRenderTarget[T.id]),Ao.upload(B,Wh(Fe),di,C)),j.isShaderMaterial&&j.uniformsNeedUpdate===!0&&(Ao.upload(B,Wh(Fe),di,C),j.uniformsNeedUpdate=!1),j.isSpriteMaterial&&Ft.setValue(B,"center",G.center),Ft.setValue(B,"modelViewMatrix",G.modelViewMatrix),Ft.setValue(B,"normalMatrix",G.normalMatrix),Ft.setValue(B,"modelMatrix",G.matrixWorld),j.isShaderMaterial||j.isRawShaderMaterial){const Wn=j.uniformsGroups;for(let qi=0,Yi=Wn.length;qi<Yi;qi++){const Vh=Wn[qi];F.update(Vh,ti),F.bind(Vh,ti)}}return ti}function Zp(T,H){T.ambientLightColor.needsUpdate=H,T.lightProbe.needsUpdate=H,T.directionalLights.needsUpdate=H,T.directionalLightShadows.needsUpdate=H,T.pointLights.needsUpdate=H,T.pointLightShadows.needsUpdate=H,T.spotLights.needsUpdate=H,T.spotLightShadows.needsUpdate=H,T.rectAreaLights.needsUpdate=H,T.hemisphereLights.needsUpdate=H}function Jp(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return A},this.getActiveMipmapLevel=function(){return _},this.getRenderTarget=function(){return I},this.setRenderTargetTextures=function(T,H,K){q.get(T.texture).__webglTexture=H,q.get(T.depthTexture).__webglTexture=K;const j=q.get(T);j.__hasExternalTextures=!0,j.__autoAllocateDepthBuffer=K===void 0,j.__autoAllocateDepthBuffer||ee.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),j.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(T,H){const K=q.get(T);K.__webglFramebuffer=H,K.__useDefaultFramebuffer=H===void 0},this.setRenderTarget=function(T,H=0,K=0){I=T,A=H,_=K;let j=!0,G=null,me=!1,we=!1;if(T){const De=q.get(T);if(De.__useDefaultFramebuffer!==void 0)se.bindFramebuffer(B.FRAMEBUFFER,null),j=!1;else if(De.__webglFramebuffer===void 0)C.setupRenderTarget(T);else if(De.__hasExternalTextures)C.rebindTextures(T,q.get(T.texture).__webglTexture,q.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){const Ne=T.depthTexture;if(De.__boundDepthTexture!==Ne){if(Ne!==null&&q.has(Ne)&&(T.width!==Ne.image.width||T.height!==Ne.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");C.setupDepthRenderbuffer(T)}}const Ze=T.texture;(Ze.isData3DTexture||Ze.isDataArrayTexture||Ze.isCompressedArrayTexture)&&(we=!0);const nt=q.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(nt[H])?G=nt[H][K]:G=nt[H],me=!0):T.samples>0&&C.useMultisampledRTT(T)===!1?G=q.get(T).__webglMultisampledFramebuffer:Array.isArray(nt)?G=nt[K]:G=nt,k.copy(T.viewport),O.copy(T.scissor),N=T.scissorTest}else k.copy(Pe).multiplyScalar(X).floor(),O.copy(Ye).multiplyScalar(X).floor(),N=ft;if(se.bindFramebuffer(B.FRAMEBUFFER,G)&&j&&se.drawBuffers(T,G),se.viewport(k),se.scissor(O),se.setScissorTest(N),me){const De=q.get(T.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+H,De.__webglTexture,K)}else if(we){const De=q.get(T.texture),Ze=H||0;B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,De.__webglTexture,K||0,Ze)}w=-1},this.readRenderTargetPixels=function(T,H,K,j,G,me,we){if(!(T&&T.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ke=q.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&we!==void 0&&(ke=ke[we]),ke){se.bindFramebuffer(B.FRAMEBUFFER,ke);try{const De=T.texture,Ze=De.format,nt=De.type;if(!pe.textureFormatReadable(Ze)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!pe.textureTypeReadable(nt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}H>=0&&H<=T.width-j&&K>=0&&K<=T.height-G&&B.readPixels(H,K,j,G,Xe.convert(Ze),Xe.convert(nt),me)}finally{const De=I!==null?q.get(I).__webglFramebuffer:null;se.bindFramebuffer(B.FRAMEBUFFER,De)}}},this.readRenderTargetPixelsAsync=async function(T,H,K,j,G,me,we){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ke=q.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&we!==void 0&&(ke=ke[we]),ke){const De=T.texture,Ze=De.format,nt=De.type;if(!pe.textureFormatReadable(Ze))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!pe.textureTypeReadable(nt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(H>=0&&H<=T.width-j&&K>=0&&K<=T.height-G){se.bindFramebuffer(B.FRAMEBUFFER,ke);const Ne=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,Ne),B.bufferData(B.PIXEL_PACK_BUFFER,me.byteLength,B.STREAM_READ),B.readPixels(H,K,j,G,Xe.convert(Ze),Xe.convert(nt),0);const xt=I!==null?q.get(I).__webglFramebuffer:null;se.bindFramebuffer(B.FRAMEBUFFER,xt);const Nt=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await nm(B,Nt,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,Ne),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,me),B.deleteBuffer(Ne),B.deleteSync(Nt),me}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(T,H=null,K=0){T.isTexture!==!0&&(ir("WebGLRenderer: copyFramebufferToTexture function signature has changed."),H=arguments[0]||null,T=arguments[1]);const j=Math.pow(2,-K),G=Math.floor(T.image.width*j),me=Math.floor(T.image.height*j),we=H!==null?H.x:0,ke=H!==null?H.y:0;C.setTexture2D(T,0),B.copyTexSubImage2D(B.TEXTURE_2D,K,0,0,we,ke,G,me),se.unbindTexture()},this.copyTextureToTexture=function(T,H,K=null,j=null,G=0){T.isTexture!==!0&&(ir("WebGLRenderer: copyTextureToTexture function signature has changed."),j=arguments[0]||null,T=arguments[1],H=arguments[2],G=arguments[3]||0,K=null);let me,we,ke,De,Ze,nt,Ne,xt,Nt;const Ot=T.isCompressedTexture?T.mipmaps[G]:T.image;K!==null?(me=K.max.x-K.min.x,we=K.max.y-K.min.y,ke=K.isBox3?K.max.z-K.min.z:1,De=K.min.x,Ze=K.min.y,nt=K.isBox3?K.min.z:0):(me=Ot.width,we=Ot.height,ke=Ot.depth||1,De=0,Ze=0,nt=0),j!==null?(Ne=j.x,xt=j.y,Nt=j.z):(Ne=0,xt=0,Nt=0);const Mn=Xe.convert(H.format),wt=Xe.convert(H.type);let Fe;H.isData3DTexture?(C.setTexture3D(H,0),Fe=B.TEXTURE_3D):H.isDataArrayTexture||H.isCompressedArrayTexture?(C.setTexture2DArray(H,0),Fe=B.TEXTURE_2D_ARRAY):(C.setTexture2D(H,0),Fe=B.TEXTURE_2D),B.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,H.flipY),B.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,H.premultiplyAlpha),B.pixelStorei(B.UNPACK_ALIGNMENT,H.unpackAlignment);const Ei=B.getParameter(B.UNPACK_ROW_LENGTH),Et=B.getParameter(B.UNPACK_IMAGE_HEIGHT),ti=B.getParameter(B.UNPACK_SKIP_PIXELS),Bs=B.getParameter(B.UNPACK_SKIP_ROWS),Ln=B.getParameter(B.UNPACK_SKIP_IMAGES);B.pixelStorei(B.UNPACK_ROW_LENGTH,Ot.width),B.pixelStorei(B.UNPACK_IMAGE_HEIGHT,Ot.height),B.pixelStorei(B.UNPACK_SKIP_PIXELS,De),B.pixelStorei(B.UNPACK_SKIP_ROWS,Ze),B.pixelStorei(B.UNPACK_SKIP_IMAGES,nt);const Oa=T.isDataArrayTexture||T.isData3DTexture,Ft=H.isDataArrayTexture||H.isData3DTexture;if(T.isRenderTargetTexture||T.isDepthTexture){const di=q.get(T),Fa=q.get(H),Wn=q.get(di.__renderTarget),qi=q.get(Fa.__renderTarget);se.bindFramebuffer(B.READ_FRAMEBUFFER,Wn.__webglFramebuffer),se.bindFramebuffer(B.DRAW_FRAMEBUFFER,qi.__webglFramebuffer);for(let Yi=0;Yi<ke;Yi++)Oa&&B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,q.get(T).__webglTexture,G,nt+Yi),T.isDepthTexture?(Ft&&B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,q.get(H).__webglTexture,G,Nt+Yi),B.blitFramebuffer(De,Ze,me,we,Ne,xt,me,we,B.DEPTH_BUFFER_BIT,B.NEAREST)):Ft?B.copyTexSubImage3D(Fe,G,Ne,xt,Nt+Yi,De,Ze,me,we):B.copyTexSubImage2D(Fe,G,Ne,xt,Nt+Yi,De,Ze,me,we);se.bindFramebuffer(B.READ_FRAMEBUFFER,null),se.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else Ft?T.isDataTexture||T.isData3DTexture?B.texSubImage3D(Fe,G,Ne,xt,Nt,me,we,ke,Mn,wt,Ot.data):H.isCompressedArrayTexture?B.compressedTexSubImage3D(Fe,G,Ne,xt,Nt,me,we,ke,Mn,Ot.data):B.texSubImage3D(Fe,G,Ne,xt,Nt,me,we,ke,Mn,wt,Ot):T.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,G,Ne,xt,me,we,Mn,wt,Ot.data):T.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,G,Ne,xt,Ot.width,Ot.height,Mn,Ot.data):B.texSubImage2D(B.TEXTURE_2D,G,Ne,xt,me,we,Mn,wt,Ot);B.pixelStorei(B.UNPACK_ROW_LENGTH,Ei),B.pixelStorei(B.UNPACK_IMAGE_HEIGHT,Et),B.pixelStorei(B.UNPACK_SKIP_PIXELS,ti),B.pixelStorei(B.UNPACK_SKIP_ROWS,Bs),B.pixelStorei(B.UNPACK_SKIP_IMAGES,Ln),G===0&&H.generateMipmaps&&B.generateMipmap(Fe),se.unbindTexture()},this.copyTextureToTexture3D=function(T,H,K=null,j=null,G=0){return T.isTexture!==!0&&(ir("WebGLRenderer: copyTextureToTexture3D function signature has changed."),K=arguments[0]||null,j=arguments[1]||null,T=arguments[2],H=arguments[3],G=arguments[4]||0),ir('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(T,H,K,j,G)},this.initRenderTarget=function(T){q.get(T).__webglFramebuffer===void 0&&C.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?C.setTextureCube(T,0):T.isData3DTexture?C.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?C.setTexture2DArray(T,0):C.setTexture2D(T,0),se.unbindTexture()},this.resetState=function(){A=0,_=0,I=null,se.reset(),bt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ki}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorspace=vt._getDrawingBufferColorSpace(e),t.unpackColorSpace=vt._getUnpackColorSpace()}}class qo extends tn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Zt,this.environmentIntensity=1,this.environmentRotation=new Zt,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}class fb{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Bc,this.updateRanges=[],this.version=0,this.uuid=Di()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,a=this.stride;s<a;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Di()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Di()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const mn=new E;class Uo{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)mn.fromBufferAttribute(this,t),mn.applyMatrix4(e),this.setXYZ(t,mn.x,mn.y,mn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)mn.fromBufferAttribute(this,t),mn.applyNormalMatrix(e),this.setXYZ(t,mn.x,mn.y,mn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)mn.fromBufferAttribute(this,t),mn.transformDirection(e),this.setXYZ(t,mn.x,mn.y,mn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=ri(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Rt(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=Rt(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=Rt(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=Rt(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=Rt(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=ri(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=ri(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=ri(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=ri(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=Rt(t,this.array),n=Rt(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=Rt(t,this.array),n=Rt(n,this.array),s=Rt(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,a){return e=e*this.data.stride+this.offset,this.normalized&&(t=Rt(t,this.array),n=Rt(n,this.array),s=Rt(s,this.array),a=Rt(a,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=a,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let a=0;a<this.itemSize;a++)t.push(this.data.array[s+a])}return new Kt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new Uo(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let a=0;a<this.itemSize;a++)t.push(this.data.array[s+a])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class gr extends cs{static get type(){return"SpriteMaterial"}constructor(e){super(),this.isSpriteMaterial=!0,this.color=new He(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}let ta;const Wa=new E,na=new E,ia=new E,sa=new Je,$a=new Je,$f=new Mt,no=new E,Va=new E,io=new E,Wd=new Je,Ol=new Je,$d=new Je;class Oo extends tn{constructor(e=new gr){if(super(),this.isSprite=!0,this.type="Sprite",ta===void 0){ta=new cn;const t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new fb(t,5);ta.setIndex([0,1,2,0,2,3]),ta.setAttribute("position",new Uo(n,3,0,!1)),ta.setAttribute("uv",new Uo(n,2,3,!1))}this.geometry=ta,this.material=e,this.center=new Je(.5,.5)}raycast(e,t){e.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),na.setFromMatrixScale(this.matrixWorld),$f.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),ia.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&na.multiplyScalar(-ia.z);const n=this.material.rotation;let s,a;n!==0&&(a=Math.cos(n),s=Math.sin(n));const r=this.center;so(no.set(-.5,-.5,0),ia,r,na,s,a),so(Va.set(.5,-.5,0),ia,r,na,s,a),so(io.set(.5,.5,0),ia,r,na,s,a),Wd.set(0,0),Ol.set(1,0),$d.set(1,1);let o=e.ray.intersectTriangle(no,Va,io,!1,Wa);if(o===null&&(so(Va.set(-.5,.5,0),ia,r,na,s,a),Ol.set(0,1),o=e.ray.intersectTriangle(no,io,Va,!1,Wa),o===null))return;const l=e.ray.origin.distanceTo(Wa);l<e.near||l>e.far||t.push({distance:l,point:Wa.clone(),uv:Yn.getInterpolation(Wa,no,Va,io,Wd,Ol,$d,new Je),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}}function so(i,e,t,n,s,a){sa.subVectors(i,t).addScalar(.5).multiply(n),s!==void 0?($a.x=a*sa.x-s*sa.y,$a.y=s*sa.x+a*sa.y):$a.copy(sa),i.copy(e),i.x+=$a.x,i.y+=$a.y,i.applyMatrix4($f)}class pb extends pn{constructor(e=null,t=1,n=1,s,a,r,o,l,c=Bn,h=Bn,d,u){super(null,r,o,l,c,h,s,a,d,u),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Vd extends Kt{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const aa=new Mt,qd=new Mt,ao=[],Yd=new ls,mb=new Mt,qa=new Ue,Ya=new Us;class Vf extends Ue{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Vd(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,mb)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new ls),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,aa),Yd.copy(e.boundingBox).applyMatrix4(aa),this.boundingBox.union(Yd)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Us),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,aa),Ya.copy(e.boundingSphere).applyMatrix4(aa),this.boundingSphere.union(Ya)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,a=n.length+1,r=e*a+1;for(let o=0;o<n.length;o++)n[o]=s[r+o]}raycast(e,t){const n=this.matrixWorld,s=this.count;if(qa.geometry=this.geometry,qa.material=this.material,qa.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ya.copy(this.boundingSphere),Ya.applyMatrix4(n),e.ray.intersectsSphere(Ya)!==!1))for(let a=0;a<s;a++){this.getMatrixAt(a,aa),qd.multiplyMatrices(n,aa),qa.matrixWorld=qd,qa.raycast(e,ao);for(let r=0,o=ao.length;r<o;r++){const l=ao[r];l.instanceId=a,l.object=this,t.push(l)}ao.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Vd(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){const n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new pb(new Float32Array(s*this.count),s,this.count,uh,vi));const a=this.morphTexture.source.data.data;let r=0;for(let c=0;c<n.length;c++)r+=n[c];const o=this.geometry.morphTargetsRelative?1:1-r,l=s*e;a[l]=o,a.set(n,l+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}}class gb extends cs{static get type(){return"PointsMaterial"}constructor(e){super(),this.isPointsMaterial=!0,this.color=new He(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}const Xd=new Mt,Gc=new vh,ro=new Us,oo=new E;class yb extends tn{constructor(e=new cn,t=new gb){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){const n=this.geometry,s=this.matrixWorld,a=e.params.Points.threshold,r=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ro.copy(n.boundingSphere),ro.applyMatrix4(s),ro.radius+=a,e.ray.intersectsSphere(ro)===!1)return;Xd.copy(s).invert(),Gc.copy(e.ray).applyMatrix4(Xd);const o=a/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,d=n.attributes.position;if(c!==null){const u=Math.max(0,r.start),f=Math.min(c.count,r.start+r.count);for(let g=u,y=f;g<y;g++){const p=c.getX(g);oo.fromBufferAttribute(d,p),Kd(oo,p,l,s,e,t,this)}}else{const u=Math.max(0,r.start),f=Math.min(d.count,r.start+r.count);for(let g=u,y=f;g<y;g++)oo.fromBufferAttribute(d,g),Kd(oo,g,l,s,e,t,this)}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let a=0,r=s.length;a<r;a++){const o=s[a].name||String(a);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=a}}}}}function Kd(i,e,t,n,s,a,r){const o=Gc.distanceSqToPoint(i);if(o<t){const l=new E;Gc.closestPointToPoint(i,l),l.applyMatrix4(n);const c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;a.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:r})}}class _i extends pn{constructor(e,t,n,s,a,r,o,l,c){super(e,t,n,s,a,r,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class wr extends cn{constructor(e=1,t=1,n=1,s=32,a=1,r=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:a,openEnded:r,thetaStart:o,thetaLength:l};const c=this;s=Math.floor(s),a=Math.floor(a);const h=[],d=[],u=[],f=[];let g=0;const y=[],p=n/2;let m=0;S(),r===!1&&(e>0&&M(!0),t>0&&M(!1)),this.setIndex(h),this.setAttribute("position",new Yt(d,3)),this.setAttribute("normal",new Yt(u,3)),this.setAttribute("uv",new Yt(f,2));function S(){const b=new E,P=new E;let A=0;const _=(t-e)/n;for(let I=0;I<=a;I++){const w=[],x=I/a,k=x*(t-e)+e;for(let O=0;O<=s;O++){const N=O/s,W=N*l+o,$=Math.sin(W),V=Math.cos(W);P.x=k*$,P.y=-x*n+p,P.z=k*V,d.push(P.x,P.y,P.z),b.set($,_,V).normalize(),u.push(b.x,b.y,b.z),f.push(N,1-x),w.push(g++)}y.push(w)}for(let I=0;I<s;I++)for(let w=0;w<a;w++){const x=y[w][I],k=y[w+1][I],O=y[w+1][I+1],N=y[w][I+1];(e>0||w!==0)&&(h.push(x,k,N),A+=3),(t>0||w!==a-1)&&(h.push(k,O,N),A+=3)}c.addGroup(m,A,0),m+=A}function M(b){const P=g,A=new Je,_=new E;let I=0;const w=b===!0?e:t,x=b===!0?1:-1;for(let O=1;O<=s;O++)d.push(0,p*x,0),u.push(0,x,0),f.push(.5,.5),g++;const k=g;for(let O=0;O<=s;O++){const W=O/s*l+o,$=Math.cos(W),V=Math.sin(W);_.x=w*V,_.y=p*x,_.z=w*$,d.push(_.x,_.y,_.z),u.push(0,x,0),A.x=$*.5+.5,A.y=V*.5*x+.5,f.push(A.x,A.y),g++}for(let O=0;O<s;O++){const N=P+O,W=k+O;b===!0?h.push(W,W+1,N):h.push(W+1,W,N),I+=3}c.addGroup(m,I,b===!0?1:2),m+=I}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new wr(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Mh extends wr{constructor(e=1,t=1,n=32,s=1,a=!1,r=0,o=Math.PI*2){super(0,e,t,n,s,a,r,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:a,thetaStart:r,thetaLength:o}}static fromJSON(e){return new Mh(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Yo extends cn{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};const a=[],r=[];o(s),c(n),h(),this.setAttribute("position",new Yt(a,3)),this.setAttribute("normal",new Yt(a.slice(),3)),this.setAttribute("uv",new Yt(r,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(S){const M=new E,b=new E,P=new E;for(let A=0;A<t.length;A+=3)f(t[A+0],M),f(t[A+1],b),f(t[A+2],P),l(M,b,P,S)}function l(S,M,b,P){const A=P+1,_=[];for(let I=0;I<=A;I++){_[I]=[];const w=S.clone().lerp(b,I/A),x=M.clone().lerp(b,I/A),k=A-I;for(let O=0;O<=k;O++)O===0&&I===A?_[I][O]=w:_[I][O]=w.clone().lerp(x,O/k)}for(let I=0;I<A;I++)for(let w=0;w<2*(A-I)-1;w++){const x=Math.floor(w/2);w%2===0?(u(_[I][x+1]),u(_[I+1][x]),u(_[I][x])):(u(_[I][x+1]),u(_[I+1][x+1]),u(_[I+1][x]))}}function c(S){const M=new E;for(let b=0;b<a.length;b+=3)M.x=a[b+0],M.y=a[b+1],M.z=a[b+2],M.normalize().multiplyScalar(S),a[b+0]=M.x,a[b+1]=M.y,a[b+2]=M.z}function h(){const S=new E;for(let M=0;M<a.length;M+=3){S.x=a[M+0],S.y=a[M+1],S.z=a[M+2];const b=p(S)/2/Math.PI+.5,P=m(S)/Math.PI+.5;r.push(b,1-P)}g(),d()}function d(){for(let S=0;S<r.length;S+=6){const M=r[S+0],b=r[S+2],P=r[S+4],A=Math.max(M,b,P),_=Math.min(M,b,P);A>.9&&_<.1&&(M<.2&&(r[S+0]+=1),b<.2&&(r[S+2]+=1),P<.2&&(r[S+4]+=1))}}function u(S){a.push(S.x,S.y,S.z)}function f(S,M){const b=S*3;M.x=e[b+0],M.y=e[b+1],M.z=e[b+2]}function g(){const S=new E,M=new E,b=new E,P=new E,A=new Je,_=new Je,I=new Je;for(let w=0,x=0;w<a.length;w+=9,x+=6){S.set(a[w+0],a[w+1],a[w+2]),M.set(a[w+3],a[w+4],a[w+5]),b.set(a[w+6],a[w+7],a[w+8]),A.set(r[x+0],r[x+1]),_.set(r[x+2],r[x+3]),I.set(r[x+4],r[x+5]),P.copy(S).add(M).add(b).divideScalar(3);const k=p(P);y(A,x+0,S,k),y(_,x+2,M,k),y(I,x+4,b,k)}}function y(S,M,b,P){P<0&&S.x===1&&(r[M]=S.x-1),b.x===0&&b.z===0&&(r[M]=P/2/Math.PI+.5)}function p(S){return Math.atan2(S.z,-S.x)}function m(S){return Math.atan2(-S.y,Math.sqrt(S.x*S.x+S.z*S.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Yo(e.vertices,e.indices,e.radius,e.details)}}class Er extends Yo{constructor(e=1,t=0){const n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],a=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,a,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new Er(e.radius,e.detail)}}class _h extends Yo{constructor(e=1,t=0){const n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new _h(e.radius,e.detail)}}class wh extends cn{constructor(e=.5,t=1,n=32,s=1,a=0,r=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:s,thetaStart:a,thetaLength:r},n=Math.max(3,n),s=Math.max(1,s);const o=[],l=[],c=[],h=[];let d=e;const u=(t-e)/s,f=new E,g=new Je;for(let y=0;y<=s;y++){for(let p=0;p<=n;p++){const m=a+p/n*r;f.x=d*Math.cos(m),f.y=d*Math.sin(m),l.push(f.x,f.y,f.z),c.push(0,0,1),g.x=(f.x/t+1)/2,g.y=(f.y/t+1)/2,h.push(g.x,g.y)}d+=u}for(let y=0;y<s;y++){const p=y*(n+1);for(let m=0;m<n;m++){const S=m+p,M=S,b=S+n+1,P=S+n+2,A=S+1;o.push(M,b,A),o.push(b,P,A)}}this.setIndex(o),this.setAttribute("position",new Yt(l,3)),this.setAttribute("normal",new Yt(c,3)),this.setAttribute("uv",new Yt(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new wh(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}}class Os extends cn{constructor(e=1,t=32,n=16,s=0,a=Math.PI*2,r=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:a,thetaStart:r,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));const l=Math.min(r+o,Math.PI);let c=0;const h=[],d=new E,u=new E,f=[],g=[],y=[],p=[];for(let m=0;m<=n;m++){const S=[],M=m/n;let b=0;m===0&&r===0?b=.5/t:m===n&&l===Math.PI&&(b=-.5/t);for(let P=0;P<=t;P++){const A=P/t;d.x=-e*Math.cos(s+A*a)*Math.sin(r+M*o),d.y=e*Math.cos(r+M*o),d.z=e*Math.sin(s+A*a)*Math.sin(r+M*o),g.push(d.x,d.y,d.z),u.copy(d).normalize(),y.push(u.x,u.y,u.z),p.push(A+b,1-M),S.push(c++)}h.push(S)}for(let m=0;m<n;m++)for(let S=0;S<t;S++){const M=h[m][S+1],b=h[m][S],P=h[m+1][S],A=h[m+1][S+1];(m!==0||r>0)&&f.push(M,b,A),(m!==n-1||l<Math.PI)&&f.push(b,P,A)}this.setIndex(f),this.setAttribute("position",new Yt(g,3)),this.setAttribute("normal",new Yt(y,3)),this.setAttribute("uv",new Yt(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Os(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class Eh extends cn{constructor(e=1,t=.4,n=12,s=48,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:a},n=Math.floor(n),s=Math.floor(s);const r=[],o=[],l=[],c=[],h=new E,d=new E,u=new E;for(let f=0;f<=n;f++)for(let g=0;g<=s;g++){const y=g/s*a,p=f/n*Math.PI*2;d.x=(e+t*Math.cos(p))*Math.cos(y),d.y=(e+t*Math.cos(p))*Math.sin(y),d.z=t*Math.sin(p),o.push(d.x,d.y,d.z),h.x=e*Math.cos(y),h.y=e*Math.sin(y),u.subVectors(d,h).normalize(),l.push(u.x,u.y,u.z),c.push(g/s),c.push(f/n)}for(let f=1;f<=n;f++)for(let g=1;g<=s;g++){const y=(s+1)*f+g-1,p=(s+1)*(f-1)+g-1,m=(s+1)*(f-1)+g,S=(s+1)*f+g;r.push(y,p,S),r.push(p,m,S)}this.setIndex(r),this.setAttribute("position",new Yt(o,3)),this.setAttribute("normal",new Yt(l,3)),this.setAttribute("uv",new Yt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Eh(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}}class Pt extends cs{static get type(){return"MeshStandardMaterial"}constructor(e){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new He(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new He(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=gh,this.normalScale=new Je(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Zt,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Xo extends cs{static get type(){return"MeshLambertMaterial"}constructor(e){super(),this.isMeshLambertMaterial=!0,this.color=new He(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new He(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=gh,this.normalScale=new Je(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Zt,this.combine=oh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Ko extends tn{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new He(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}}class qf extends Ko{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(tn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new He(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}}const Fl=new Mt,jd=new E,Zd=new E;class Yf{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Je(512,512),this.map=null,this.mapPass=null,this.matrix=new Mt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new xh,this._frameExtents=new Je(1,1),this._viewportCount=1,this._viewports=[new Lt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,n=this.matrix;jd.setFromMatrixPosition(e.matrixWorld),t.position.copy(jd),Zd.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Zd),t.updateMatrixWorld(),Fl.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Fl),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Fl)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const Jd=new Mt,Xa=new E,zl=new E;class vb extends Yf{constructor(){super(new Cn(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new Je(4,2),this._viewportCount=6,this._viewports=[new Lt(2,1,1,1),new Lt(0,1,1,1),new Lt(3,1,1,1),new Lt(1,1,1,1),new Lt(3,0,1,1),new Lt(1,0,1,1)],this._cubeDirections=[new E(1,0,0),new E(-1,0,0),new E(0,0,1),new E(0,0,-1),new E(0,1,0),new E(0,-1,0)],this._cubeUps=[new E(0,1,0),new E(0,1,0),new E(0,1,0),new E(0,1,0),new E(0,0,1),new E(0,0,-1)]}updateMatrices(e,t=0){const n=this.camera,s=this.matrix,a=e.distance||n.far;a!==n.far&&(n.far=a,n.updateProjectionMatrix()),Xa.setFromMatrixPosition(e.matrixWorld),n.position.copy(Xa),zl.copy(n.position),zl.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(zl),n.updateMatrixWorld(),s.makeTranslation(-Xa.x,-Xa.y,-Xa.z),Jd.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Jd)}}class yr extends Ko{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new vb}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}}class bb extends Yf{constructor(){super(new $o(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class va extends Ko{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(tn.DEFAULT_UP),this.updateMatrix(),this.target=new tn,this.shadow=new bb}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}class xb extends Ko{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type="AmbientLight"}}const Qd=new Mt;class Sb{constructor(e,t,n=0,s=1/0){this.ray=new vh(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new bh,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Qd.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Qd),this}intersectObject(e,t=!0,n=[]){return Wc(e,this,n,t),n.sort(eu),n}intersectObjects(e,t=!0,n=[]){for(let s=0,a=e.length;s<a;s++)Wc(e[s],this,n,t);return n.sort(eu),n}}function eu(i,e){return i.distance-e.distance}function Wc(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){const a=i.children;for(let r=0,o=a.length;r<o;r++)Wc(a[r],e,t,!0)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:rh}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=rh);const le={playerRadius:.36,standHeight:1.82,crouchHeight:1.18,eyeStand:1.62,eyeCrouch:.98,eyeSlide:.82,slideHeight:1.02,stepHeight:.42,maxSlopeDeg:54,gravity:27.2,jumpVelocity:9.8,rampJumpBoost:3.1,doubleJumpVelocity:8.35,coyoteTime:.13,jumpBuffer:.15,jumpCutWindow:.16,jumpCutGravity:1.9,airControl:.78,airAccel:34,airWishCap:3.7,airDrag:.05,airCrouchGravity:1.28,airCrouchControl:1.32,airCrouchDrag:.025,walkSpeed:6.1,sprintSpeed:8.35,groundAccel:94,groundFriction:11,strafeSpeedScale:.93,backwardSpeedScale:.86,slideBoost:1.42,slideMaxSpeed:13.1,slideFriction:2.55,slideDuration:1.25,slideMinEntry:5.4,slideJumpCap:14.1,slideSteer:1.4,rampSlideAccel:16.5,bhopPreserve:1,bhopMinSpeed:6.2,sensBase:82e-5,pitchLimit:Math.PI/2-.02,bobFrequency:9.4,bobAmount:.026,eyeSmoothGround:26,eyeSmoothAir:70,maxHealth:100,meleeRange:3.1,grenadeThrowSpeed:16,grenadeFuse:2.6,grenadeRadius:6.2,grenadeDamage:95,fixedStep:1/128,maxFrameDelta:.1},Xf="rivals-web-save-v1",Bt=(i,e,t)=>i<e?e:i>t?t:i,jo=(i,e,t)=>i+(e-i)*t,bn=(i,e,t,n)=>e+(i-e)*Math.exp(-t*n);function vr(i,e,t){const n=Bt((t-i)/(e-i),0,1);return n*n*(3-2*n)}function tu(i){return Math.round(i).toLocaleString("en-US")}class Mb{constructor(e){this.target=e,window.addEventListener("keydown",this.handleKeyDown,{passive:!1}),window.addEventListener("keyup",this.handleKeyUp),window.addEventListener("blur",this.handleBlur),document.addEventListener("pointerlockchange",this.handlePointerLock),document.addEventListener("mousemove",this.handleMouseMove),document.addEventListener("mousedown",this.handleMouseDown),document.addEventListener("mouseup",this.handleMouseUp),document.addEventListener("contextmenu",this.handleContextMenu),document.addEventListener("wheel",this.handleWheel,{passive:!1})}down=new Set;pressed=new Set;mouseButtons=new Set;mousePressed=new Set;mouseReleased=new Set;wheelDelta=0;dx=0;dy=0;locked=!1;lockGraceUntil=0;enabled=!0;onLockChange=null;resetButtons(){this.mouseButtons.clear(),this.mousePressed.clear(),this.mouseReleased.clear(),this.dx=0,this.dy=0}requestLock(){document.pointerLockElement!==this.target&&this.target.requestPointerLock()}exitLock(){document.pointerLockElement===this.target&&document.exitPointerLock()}get isLocked(){return this.locked}handleKeyDown=e=>{(e.code==="Tab"||e.code==="Space")&&e.preventDefault(),!(e.code==="F3"||e.ctrlKey&&e.code==="KeyR")&&(this.down.has(e.code)||this.pressed.add(e.code),this.down.add(e.code))};handleKeyUp=e=>{this.down.delete(e.code)};handleBlur=()=>{this.down.clear(),this.pressed.clear(),this.mouseButtons.clear(),this.mousePressed.clear(),this.mouseReleased.clear()};handlePointerLock=()=>{this.locked=document.pointerLockElement===this.target,this.locked&&(this.lockGraceUntil=performance.now()+140),this.locked||(this.down.clear(),this.pressed.clear(),this.mouseButtons.clear(),this.mousePressed.clear(),this.mouseReleased.clear()),this.onLockChange?.(this.locked)};handleMouseMove=e=>{!this.locked||!this.enabled||performance.now()<this.lockGraceUntil||Math.abs(e.movementX)>320||Math.abs(e.movementY)>320||(this.dx+=e.movementX,this.dy+=e.movementY)};handleMouseDown=e=>{this.locked&&((e.button===0||e.button===2)&&e.preventDefault(),this.mouseButtons.has(e.button)||this.mousePressed.add(e.button),this.mouseButtons.add(e.button))};handleMouseUp=e=>{this.mouseButtons.has(e.button)&&this.mouseReleased.add(e.button),this.mouseButtons.delete(e.button)};handleContextMenu=e=>{e.preventDefault()};handleWheel=e=>{!this.locked||!this.enabled||(e.preventDefault(),this.wheelDelta+=Math.sign(e.deltaY))};has(e){return this.down.has(e)}hit(e){return this.pressed.has(e)}snapshot(){const e=this.enabled,t=e?(this.has("KeyW")?1:0)-(this.has("KeyS")?1:0):0,n=e?(this.has("KeyD")?1:0)-(this.has("KeyA")?1:0):0;let s=null;for(let a=0;a<4;a++)this.hit(`Digit${a+1}`)&&(s=a);return{forward:t,right:n,jump:e&&this.has("Space"),jumpPressed:e&&(this.hit("Space")||this.hit("KeyE")),crouch:e&&(this.has("KeyC")||this.has("ControlLeft")),crouchPressed:e&&(this.hit("KeyC")||this.hit("ControlLeft")),sprint:e&&this.has("ShiftLeft"),fire:e&&this.mouseButtons.has(0),firePressed:e&&this.mousePressed.has(0),fireReleased:e&&this.mouseReleased.has(0),aim:e&&this.mouseButtons.has(2),reloadPressed:e&&this.hit("KeyR"),quickMeleePressed:e&&this.hit("KeyF"),quickUtilityPressed:e&&this.hit("KeyG"),slotPressed:s,wheel:e?this.wheelDelta:0,mouseDX:e?this.dx:0,mouseDY:e?this.dy:0,interactPressed:e&&this.hit("KeyE"),emotePressed:e&&this.hit("KeyB"),clipPressed:e&&this.hit("KeyV")}}endFrame(){this.pressed.clear(),this.mousePressed.clear(),this.mouseReleased.clear(),this.wheelDelta=0,this.dx=0,this.dy=0}dispose(){window.removeEventListener("keydown",this.handleKeyDown),window.removeEventListener("keyup",this.handleKeyUp),window.removeEventListener("blur",this.handleBlur),document.removeEventListener("pointerlockchange",this.handlePointerLock),document.removeEventListener("mousemove",this.handleMouseMove),document.removeEventListener("mousedown",this.handleMouseDown),document.removeEventListener("mouseup",this.handleMouseUp),document.removeEventListener("contextmenu",this.handleContextMenu),document.removeEventListener("wheel",this.handleWheel)}}const _b={sensitivity:1,fov:100,adsSensitivity:.85,invertY:!1,showFps:!0,cameraShake:!0,viewmodelSway:!0,crosshairColor:"#ffffff",crosshairGap:5,crosshairThickness:2,crosshairDot:!0,crosshairOutline:!0,dynamicCrosshair:!0,autoSprint:!0,easySlide:!0,masterVolume:.85,sfxVolume:1,musicVolume:.55,showDamageNumbers:!0,damageFlash:!0,showBlood:!0,botsEnabled:!0,botCount:2,botDifficulty:1,loadout:{primary:"assault",secondary:"handgun",melee:"fists",utility:"grenade"},quality:"high",showScoreboardHints:!0},lo={settings:_b,mastery:{},elims:0,playtime:0,bestStreak:0,bestTTK:0,matches:0,kills:0,deaths:0,name:"Player",coins:250,tickets:30,keys:25,robux:750,caseCredits:0,xp:0,ownedSkins:["standard"],equippedSkin:"standard",equippedWeaponSkins:{},ownedWraps:[],equippedWrap:"",weaponPlaytime:{},masteryClaimed:{},contractClaimed:{},claimedTiers:[],dailyClaimed:"",loginStreak:0,shopDay:"",shopBought:[]};function ar(i){return typeof i=="object"&&i!==null&&!Array.isArray(i)}function Kf(i,e){if(!ar(i)||!ar(e))return e===void 0?i:e;const t={...i};for(const n of Object.keys(e)){const s=i[n],a=e[n];t[n]=ar(s)&&ar(a)?Kf(s,a):a}return t}function wb(){try{const i=localStorage.getItem(Xf);if(!i)return structuredClone(lo);const e=JSON.parse(i);if(!ar(e))return structuredClone(lo);const t=Kf(lo,e);return t.elims=Number.isFinite(t.elims)?t.elims:0,t.playtime=Number.isFinite(t.playtime)?t.playtime:0,t.bestTTK=Number.isFinite(t.bestTTK)?t.bestTTK:0,t.settings.fov=Math.min(120,Math.max(70,t.settings.fov)),t.settings.sensitivity=Math.min(4,Math.max(.1,t.settings.sensitivity)),t}catch{return structuredClone(lo)}}function hs(i){try{localStorage.setItem(Xf,JSON.stringify(i))}catch{}}let co=0;function Wi(i){co&&window.clearTimeout(co),co=window.setTimeout(()=>{co=0,hs(i())},400)}function Bl(i,e=!1){const t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),a={},r={},o=i[0].morphTargetsRelative,l=new cn;let c=0;for(let h=0;h<i.length;++h){const d=i[h];let u=0;if(t!==(d.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const f in d.attributes){if(!n.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+f+'" attribute exists among all geometries, or in none of them.'),null;a[f]===void 0&&(a[f]=[]),a[f].push(d.attributes[f]),u++}if(u!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==d.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const f in d.morphAttributes){if(!s.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;r[f]===void 0&&(r[f]=[]),r[f].push(d.morphAttributes[f])}if(e){let f;if(t)f=d.index.count;else if(d.attributes.position!==void 0)f=d.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,f,h),c+=f}}if(t){let h=0;const d=[];for(let u=0;u<i.length;++u){const f=i[u].index;for(let g=0;g<f.count;++g)d.push(f.getX(g)+h);h+=i[u].attributes.position.count}l.setIndex(d)}for(const h in a){const d=nu(a[h]);if(!d)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,d)}for(const h in r){const d=r[h][0].length;if(d===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let u=0;u<d;++u){const f=[];for(let y=0;y<r[h].length;++y)f.push(r[h][y][u]);const g=nu(f);if(!g)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(g)}}return l}function nu(i){let e,t,n,s=-1,a=0;for(let c=0;c<i.length;++c){const h=i[c];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=h.gpuType),s!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;a+=h.count*t}const r=new e(a),o=new Kt(r,t,n);let l=0;for(let c=0;c<i.length;++c){const h=i[c];if(h.isInterleavedBufferAttribute){const d=l/t;for(let u=0,f=h.count;u<f;u++)for(let g=0;g<t;g++){const y=h.getComponent(u,g);o.setComponent(u+d,g,y)}}else r.set(h.array,l);l+=h.count*t}return s!==void 0&&(o.gpuType=s),o}const iu=new Map;function Hn(i,e=i){const t=document.createElement("canvas");return t.width=i,t.height=e,t}function Gn(i,e=!0){const t=new _i(i);return t.colorSpace=zt,t.anisotropy=16,t.generateMipmaps=!0,t.minFilter=ss,t.magFilter=en,e&&(t.wrapS=jn,t.wrapT=jn),t.needsUpdate=!0,t}function Qn(i,e,t,n){const s=i.getImageData(0,0,e,t),a=s.data;for(let r=0;r<a.length;r+=4){const o=(Math.random()-.5)*n;a[r]=Math.max(0,Math.min(255,a[r]+o)),a[r+1]=Math.max(0,Math.min(255,a[r+1]+o)),a[r+2]=Math.max(0,Math.min(255,a[r+2]+o))}i.putImageData(s,0,0)}function Eb(i,e,t,n,s=.62){const r=Hn(256),o=r.getContext("2d");o.fillStyle=i,o.fillRect(0,0,256,256),Qn(o,256,256,9);const l=26,c=o.createLinearGradient(0,0,0,256);c.addColorStop(0,"rgba(0,0,0,0.055)"),c.addColorStop(l/256,"rgba(0,0,0,0)"),c.addColorStop(1-l/256,"rgba(0,0,0,0)"),c.addColorStop(1,"rgba(0,0,0,0.05)"),o.fillStyle=c,o.fillRect(0,0,256,256),o.strokeStyle=t,o.globalAlpha=.55,o.lineWidth=2,o.beginPath(),o.moveTo(3,253),o.lineTo(3,3),o.lineTo(253,3),o.stroke(),o.strokeStyle="rgba(0,0,0,0.10)",o.beginPath(),o.moveTo(253,3),o.lineTo(253,253),o.lineTo(3,253),o.stroke(),o.globalAlpha=1,o.strokeStyle=e,o.lineWidth=5,o.strokeRect(2.5,2.5,251,251),o.strokeStyle=t,o.globalAlpha=.4,o.lineWidth=2,o.strokeRect(7.5,7.5,241,241),o.globalAlpha=1,o.strokeStyle=n,o.globalAlpha=s,o.lineWidth=4;const h=16,d=(u,f)=>{o.beginPath(),o.moveTo(u-h,f),o.lineTo(u+h,f),o.moveTo(u,f-h),o.lineTo(u,f+h),o.stroke()};d(0,0),d(256,0),d(0,256),d(256,256),o.globalAlpha=1,o.globalAlpha=.08,o.fillStyle="#6d6d78";for(let u=0;u<12;u++){const f=1+Math.random()*3;o.beginPath(),o.arc(Math.random()*256,Math.random()*256,f,0,Math.PI*2),o.fill()}return o.globalAlpha=1,r}function Hl(i,e,t,n,s){return Gn(Eb(i,e,t,n,s))}function su(i=!1){const t=Hn(256),n=t.getContext("2d");n.fillStyle=i?"#d7d9e0":"#f5f5f8",n.fillRect(0,0,256,256),Qn(n,256,256,i?8:4);const s=n.createLinearGradient(0,0,0,256);s.addColorStop(0,"rgba(255,255,255,0.3)"),s.addColorStop(.5,"rgba(255,255,255,0)"),s.addColorStop(1,"rgba(96,102,122,0.04)"),n.fillStyle=s,n.fillRect(0,0,256,256),n.strokeStyle=i?"#7f8597":"#9ba2b4",n.lineWidth=3.7,n.strokeRect(1.6,1.6,256-3.2,256-3.2),n.strokeStyle="rgba(255,255,255,0.5)",n.lineWidth=1,n.strokeRect(4.5,4.5,247,247),n.strokeStyle=i?"#6f7488":"#6b7185",n.globalAlpha=.9,n.lineWidth=2.6;const a=(r,o)=>{n.beginPath(),n.moveTo(r-6,o-6),n.lineTo(r+6,o+6),n.moveTo(r-6,o+6),n.lineTo(r+6,o-6),n.stroke(),n.fillStyle=i?"#686d81":"#70768a",n.fillRect(r-2,o-2,4,4)};return a(0,0),a(256,0),a(0,256),a(256,256),n.globalAlpha=1,Gn(t)}function Tb(){const e=Hn(256),t=e.getContext("2d");t.fillStyle="#f3f4f7",t.fillRect(0,0,256,256),Qn(t,256,256,3);const n=t.createRadialGradient(256/2,256/2,256*.1,256/2,256/2,256*.72);n.addColorStop(0,"rgba(255,255,255,0.10)"),n.addColorStop(1,"rgba(92,99,116,0.07)"),t.fillStyle=n,t.fillRect(0,0,256,256),t.strokeStyle="rgba(112,120,138,0.20)",t.lineWidth=1.9,t.strokeRect(1,1,254,254),t.strokeStyle="rgba(112,118,134,0.38)",t.lineWidth=1.2;const s=256/2,a=256/2;return t.beginPath(),t.moveTo(s-3.5,a-3.5),t.lineTo(s+3.5,a+3.5),t.moveTo(s-3.5,a+3.5),t.lineTo(s+3.5,a-3.5),t.stroke(),t.fillStyle="rgba(98,104,120,0.4)",t.fillRect(s-1,a-1,2,2),Gn(e,!1)}function Ab(){const e=Hn(256),t=e.getContext("2d"),n=t.createLinearGradient(0,0,256,256);n.addColorStop(0,"#9aa0ab"),n.addColorStop(.5,"#b7bcc6"),n.addColorStop(1,"#8d939e"),t.fillStyle=n,t.fillRect(0,0,256,256),Qn(t,256,256,16);for(let s=0;s<220;s++){t.strokeStyle=`rgba(${Math.random()<.5?"255,255,255":"70,78,90"},${.02+Math.random()*.05})`,t.lineWidth=.6+Math.random();const a=Math.random()*256;t.beginPath(),t.moveTo(0,a),t.lineTo(256,a+(Math.random()-.5)*2),t.stroke()}return t.strokeStyle="rgba(40,46,56,0.35)",t.lineWidth=2,t.strokeRect(1,1,254,254),Gn(e)}function Rb(){const e=Hn(256),t=e.getContext("2d"),n=t.createLinearGradient(0,0,0,256);n.addColorStop(0,"#f3d995"),n.addColorStop(.32,"#e8c471"),n.addColorStop(.6,"#d9ad4f"),n.addColorStop(1,"#eccb80"),t.fillStyle=n,t.fillRect(0,0,256,256),Qn(t,256,256,10);for(let s=0;s<22;s++)t.fillStyle=`rgba(255,255,255,${.02+Math.random()*.05})`,t.fillRect(0,Math.random()*256,256,1+Math.random()*3);return t.globalAlpha=.22,t.fillStyle="#fff6d8",t.beginPath(),t.ellipse(256*.3,256*.18,256*.32,256*.06,-.35,0,Math.PI*2),t.fill(),t.globalAlpha=1,Gn(e)}function Cb(){const e=Hn(256),t=e.getContext("2d");t.fillStyle="#ffc21a",t.fillRect(0,0,256,256),t.save(),t.translate(256/2,256/2),t.rotate(-Math.PI/4),t.fillStyle="#23262d";for(let n=-256;n<256;n+=64)t.fillRect(n,-256,32,256*2);return t.restore(),t.strokeStyle="rgba(20,22,28,0.55)",t.lineWidth=8,t.strokeRect(0,0,256,256),Qn(t,256,256,12),Gn(e)}function Pb(){const e=Hn(128),t=e.getContext("2d"),n=t.createLinearGradient(0,0,0,128);return n.addColorStop(0,"#ffd257"),n.addColorStop(.48,"#ffc21a"),n.addColorStop(1,"#e6a300"),t.fillStyle=n,t.fillRect(0,0,128,128),Qn(t,128,128,8),Gn(e)}function Lb(){const e=Hn(256),t=e.getContext("2d");t.fillStyle="#d9463a",t.fillRect(0,0,256,256),Qn(t,256,256,12),t.strokeStyle="rgba(90,18,14,0.4)",t.lineWidth=4,t.strokeRect(2,2,252,252),t.fillStyle="rgba(255,255,255,0.10)";for(let n=0;n<6;n++)t.fillRect(0,n*44,256,4);return Gn(e)}function Ib(){const e=Hn(256),t=e.getContext("2d");return t.fillStyle="#b6b7c0",t.fillRect(0,0,256,256),Qn(t,256,256,10),t.fillStyle="rgba(90,92,104,0.28)",t.fillRect(0,256*.42,256,256*.16),t.fillStyle="rgba(255,255,255,0.4)",t.fillRect(0,256*.4,256,2),t.strokeStyle="rgba(70,72,84,0.3)",t.lineWidth=2,t.strokeRect(1,1,254,254),Gn(e)}function kb(){const e=Hn(256),t=e.getContext("2d");t.fillStyle="#d8d8de",t.fillRect(0,0,256,256),Qn(t,256,256,22);for(let n=0;n<60;n++)t.fillStyle=`rgba(80,82,92,${Math.random()*.05})`,t.beginPath(),t.arc(Math.random()*256,Math.random()*256,2+Math.random()*12,0,Math.PI*2),t.fill();return Gn(e)}function Db(){const e=Hn(256),t=e.getContext("2d");return t.fillStyle="rgba(200,232,255,0.55)",t.fillRect(0,0,256,256),t.globalAlpha=.5,t.fillStyle="#ffffff",t.beginPath(),t.moveTo(0,256*.72),t.lineTo(256*.55,0),t.lineTo(256*.78,0),t.lineTo(0,256*.95),t.closePath(),t.fill(),t.globalAlpha=1,t.strokeStyle="rgba(120,170,210,0.7)",t.lineWidth=4,t.strokeRect(2,2,252,252),Gn(e)}function Nb(){const e=Hn(256),t=e.getContext("2d"),n=t.createLinearGradient(0,0,256,256);return n.addColorStop(0,"#454b57"),n.addColorStop(.5,"#5b6270"),n.addColorStop(1,"#3b404a"),t.fillStyle=n,t.fillRect(0,0,256,256),Qn(t,256,256,14),t.strokeStyle="rgba(20,24,30,0.6)",t.lineWidth=3,t.strokeRect(1.5,1.5,253,253),Gn(e)}function Ub(){const e=Hn(256),t=e.getContext("2d");t.fillStyle="#b98a55",t.fillRect(0,0,256,256),Qn(t,256,256,18);for(let n=0;n<34;n++){t.strokeStyle=`rgba(96,60,30,${.05+Math.random()*.12})`,t.lineWidth=1+Math.random()*2;const s=Math.random()*256;t.beginPath();for(let a=0;a<=256;a+=8)t.lineTo(a,s+Math.sin(a/256*Math.PI*2+n)*4);t.stroke()}return Gn(e)}function jf(i){const e=iu.get(i);if(e)return e;let t;switch(i){case"tile":t=Hl("#e9e9ee","#b0b1bd","#ffffff","#a4a5b2");break;case"tileDark":t=Hl("#b3b4be","#8f909c","#e2e2e8","#7e8090",.6);break;case"paver":t=Tb();break;case"arena":t=su(!1);break;case"arenaDark":t=su(!0);break;case"trim":t=Ib();break;case"metal":t=Ab();break;case"glass":t=Db();break;case"gold":case"goldmetal":t=Rb();break;case"accent":t=Pb();break;case"pad":t=Cb();break;case"red":t=Lb();break;case"concrete":t=kb();break;case"darkmetal":t=Nb();break;case"wood":t=Ub();break;default:t=Hl("#e9e9ee","#b0b1bd","#ffffff","#a4a5b2")}return iu.set(i,t),t}function Ob(i,e={}){const t=jf(i),n=new Pt({map:t,color:16777215,roughness:e.roughness??.82,metalness:e.metalness??.03,transparent:e.transparent??!1,opacity:e.transparent?.4:1,side:Fi});return i==="gold"&&(n.metalness=.72,n.roughness=.3),i==="glass"&&(n.transparent=!0,n.opacity=.38,n.roughness=.06,n.metalness=.05,n.depthWrite=!1),i==="pad"&&(n.emissive=new He(16757760),n.emissiveIntensity=.18),i==="accent"&&(n.emissive=new He(16755456),n.emissiveIntensity=.12),i==="red"&&(n.emissive=new He(9051414),n.emissiveIntensity=.14),n}function Fb(i,e){const s=new zi(1024,512,{minFilter:en,magFilter:en,format:On,type:li,depthBuffer:!1,stencilBuffer:!1});s.texture.colorSpace=zt,s.texture.wrapS=jn,s.texture.wrapT=yi,s.texture.generateMipmaps=!1;const a=new qo,r=new Ue(new Pn(2,2),new ci({depthTest:!1,depthWrite:!1,uniforms:{uSun:{value:e.clone().normalize()}},vertexShader:`
        varying vec2 vSkyUv;
        void main() {
          vSkyUv = uv;
          gl_Position = vec4(position, 1.0);
        }
      `,fragmentShader:`
        precision highp float;
        varying vec2 vSkyUv;
        uniform vec3 uSun;

        #define PI 3.14159265359

        float hash13(vec3 p) {
          p = fract(p * 0.1031);
          p += dot(p, p.yzx + 33.33);
          return fract((p.x + p.y) * p.z);
        }

        float noise3(vec3 p) {
          vec3 i = floor(p);
          vec3 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float n000 = hash13(i + vec3(0.0, 0.0, 0.0));
          float n100 = hash13(i + vec3(1.0, 0.0, 0.0));
          float n010 = hash13(i + vec3(0.0, 1.0, 0.0));
          float n110 = hash13(i + vec3(1.0, 1.0, 0.0));
          float n001 = hash13(i + vec3(0.0, 0.0, 1.0));
          float n101 = hash13(i + vec3(1.0, 0.0, 1.0));
          float n011 = hash13(i + vec3(0.0, 1.0, 1.0));
          float n111 = hash13(i + vec3(1.0, 1.0, 1.0));
          return mix(
            mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
            mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
            f.z
          );
        }

        float fbm3(vec3 p) {
          float sum = 0.0;
          float amp = 0.5;
          for (int i = 0; i < 3; i++) {
            sum += amp * noise3(p);
            p = p * 2.03 + vec3(17.1, 9.2, 4.7);
            amp *= 0.5;
          }
          return sum;
        }

        float cloudLobe(vec3 p, vec3 c, vec3 r) {
          vec3 q = (p - c) / r;
          return smoothstep(1.0, 0.84, length(q));
        }

        // Cloud density: a dense sea below the floating Arena plus sparse
        // cumulus towers above it. The towers are a stack of overlapping lobes
        // so the silhouette has real cauliflower shelves, not one soft ball.
        float cloudDensity(vec3 p) {
          float h = p.y;
          float sea = smoothstep(-78.0, -56.0, h) * (1.0 - smoothstep(-31.0, -12.0, h));
          float tower = smoothstep(-8.0, 14.0, h) * (1.0 - smoothstep(88.0, 150.0, h));

          float column = fbm3(vec3(p.xz * 0.0038, 2.1));
          float towerMask = smoothstep(0.56, 0.74, column);

          // The hero cumulus is real instanced geometry now (cloudVolume.ts);
          // this bake only supplies sky and the far cloud-sea haze.
          float hero = 0.0;

          vec3 q = vec3(p.x * 0.016, p.y * 0.023, p.z * 0.016);
          q.xz += (vec2(
            fbm3(vec3(p.xz * 0.006, 8.0)),
            fbm3(vec3(p.zx * 0.006, 11.0))
          ) - 0.5) * 0.9;
          float baseNoise = fbm3(q);
          float detail = fbm3(q * 4.6 + vec3(4.1, 7.3, 9.7));
          float billow = smoothstep(0.43, 0.50, baseNoise + detail * 0.20 - 0.09);
          // Hard, repeated shelf bands carve the cauliflower edges instead of
          // leaving one soft plume after the volume march.
          float shelves = fbm3(vec3(p.x * 0.055, p.y * 0.095, p.z * 0.055) + vec3(2.0, 7.0, 1.0));
          float shelfBand = smoothstep(0.34, 0.52, shelves);

          float seaCol = smoothstep(0.34, 0.58, fbm3(vec3(p.xz * 0.006, 5.0)));
          float d = sea * (0.34 + 0.95 * seaCol) * (0.5 + 0.6 * billow);
          d += tower * towerMask * (0.04 + 0.12 * billow);
          float cauliflower = smoothstep(0.32, 0.56, fbm3(p * vec3(0.082, 0.10, 0.082) + vec3(5.3, 2.1, 8.7)));
          d += hero * (0.92 + 0.72 * billow) * (0.38 + 1.45 * cauliflower) * (0.46 + 0.9 * shelfBand);

          // Low, separate cloud towers around the Arena give the top-down
          // background actual billows instead of a uniform violet wash.
          float seaLobes =
            cloudLobe(p, vec3(-135.0, -44.0, -120.0), vec3(80.0, 26.0, 70.0)) +
            cloudLobe(p, vec3(120.0, -45.0, -145.0), vec3(90.0, 28.0, 75.0)) +
            cloudLobe(p, vec3(-170.0, -46.0, 40.0), vec3(95.0, 30.0, 80.0)) +
            cloudLobe(p, vec3(170.0, -46.0, 55.0), vec3(100.0, 30.0, 85.0)) +
            cloudLobe(p, vec3(-40.0, -47.0, -230.0), vec3(110.0, 26.0, 70.0)) +
            cloudLobe(p, vec3(60.0, -47.0, 220.0), vec3(120.0, 28.0, 80.0));
          d += seaLobes * (0.30 + 0.35 * billow);
          // Remove the low-density halo so the volume resolves to crisp
          // cumulus shelves at capture resolution instead of a soft plume.
          d = max(d - 0.028, 0.0) * 1.45;
          return d;
        }

        vec3 skyGradient(vec3 rd) {
          // Deep cobalt zenith, cyan-white horizon. The lower hemisphere is
          // haze and cloud sea, not empty blue.
          vec3 zenith = vec3(0.015, 0.10, 0.42);
          vec3 mid = vec3(0.06, 0.32, 0.68);
          vec3 horizon = vec3(0.50, 0.72, 0.94);
          float up = clamp(rd.y, 0.0, 1.0);
          vec3 col = mix(horizon, mid, smoothstep(0.0, 0.14, up));
          col = mix(col, zenith, smoothstep(0.18, 0.8, up));
          col = mix(vec3(0.70, 0.81, 0.91), col, smoothstep(-0.22, 0.015, rd.y));

          float sun = max(dot(rd, normalize(uSun)), 0.0);
          col += vec3(0.55, 0.38, 0.16) * pow(sun, 9.0) * 0.30;
          col += vec3(0.90, 0.82, 0.68) * pow(sun, 220.0) * 0.35;
          return col;
        }

        void main() {
          float phi = (vSkyUv.x - 0.5) * 2.0 * PI;
          float theta = (vSkyUv.y - 0.5) * PI;
          vec3 rd = normalize(vec3(
            cos(theta) * sin(phi),
            sin(theta),
            cos(theta) * cos(phi)
          ));

          vec3 ro = vec3(0.0, 26.0, 0.0);
          float t = 4.0;
          float transmittance = 1.0;
          vec3 scatter = vec3(0.0);
          vec3 sunDir = normalize(uSun);

          for (int i = 0; i < 28; i++) {
            vec3 p = ro + rd * t;
            float density = cloudDensity(p);

            if (density > 0.002) {
              // Cheap light march through the cloud toward the sun. This is
              // what gives the towers a bright crown and a blue-grey belly.
              float shadow = 0.0;
              float ls = 6.0;
              for (int j = 0; j < 2; j++) {
                shadow += cloudDensity(p + sunDir * ls) * ls;
                ls *= 3.6;
              }
              float sunT = exp(-shadow * 0.014);

              // Soft ground shadow on the cloud sea directly below the Arena.
              float under = smoothstep(34.0, 2.0, length(p.xz)) *
                            smoothstep(-8.0, -34.0, p.y);
              sunT *= 1.0 - under * 0.42;

              vec3 base = mix(vec3(0.22, 0.29, 0.46), vec3(1.0, 0.99, 0.97), smoothstep(0.10, 0.38, sunT));
              base += vec3(0.92, 0.66, 0.34) * pow(sunT, 5.0) * 0.16;

              float step = max(6.0, t * 0.065);
              float a = 1.0 - exp(-density * step * 0.11);
              scatter += transmittance * a * base;
              transmittance *= (1.0 - a);
            }

            t += max(6.0, t * 0.065);
            if (t > 3000.0 || transmittance < 0.02) break;
          }

          vec3 col = scatter + transmittance * skyGradient(rd);
          // The underside of the cloud deck is a deeper violet-grey. This is
          // what the top-down reference shows around the floating box, and it
          // separates the white map from the sea instead of a pale wash.
          col = mix(vec3(0.52, 0.53, 0.68), col, smoothstep(-0.82, -0.05, rd.y));
          // A thin atmospheric veil at the horizon ties the sea and sky
          // together and hides the finite edge of the volume.
          col = mix(col, vec3(0.71, 0.82, 0.92), smoothstep(0.06, -0.14, rd.y) * 0.24);
          // Match the reference's lavender-grey exposure; the sky is not tone-mapped.
          col *= vec3(0.78, 0.77, 0.88);
          gl_FragColor = vec4(col, 1.0);
        }
      `}));a.add(r);const o=new $o(-1,1,1,-1,-1,1),l=i.getRenderTarget(),c=new He;i.getClearColor(c);const h=i.getClearAlpha();i.setClearColor(0,1),i.setRenderTarget(s),i.render(a,o),i.setRenderTarget(l),i.setClearColor(c,h),r.geometry.dispose(),r.material.dispose();const d=new Ue(new Os(600,48,28),new fn({map:s.texture,side:Sn,depthWrite:!1,fog:!1,toneMapped:!1}));return d.name="Volumetric Sky",d.rotation.y=4.71,d.frustumCulled=!1,d.renderOrder=-10,d}function zb(i,e){const n=new zi(2048,2048,{minFilter:en,magFilter:en,format:On,type:li,depthBuffer:!1,stencilBuffer:!1});n.texture.colorSpace=zt,n.texture.wrapS=yi,n.texture.wrapT=yi,n.texture.generateMipmaps=!1;const s=new qo,a=new Ue(new Pn(2,2),new ci({depthTest:!1,depthWrite:!1,uniforms:{uSun:{value:e.clone().normalize()}},vertexShader:`
        varying vec2 vCloudUv;
        void main() {
          vCloudUv = uv;
          gl_Position = vec4(position, 1.0);
        }
      `,fragmentShader:`
        precision highp float;
        varying vec2 vCloudUv;
        uniform vec3 uSun;

        float hash12(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
        }

        float noise2(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x),
            mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }

        float fbm2(vec2 p) {
          float sum = 0.0;
          float amp = 0.5;
          for (int i = 0; i < 5; i++) {
            sum += amp * noise2(p);
            p = p * 2.03 + vec2(17.1, 9.2);
            amp *= 0.5;
          }
          return sum;
        }

        void main() {
          vec2 world = (vCloudUv - 0.5) * 900.0;
          vec2 p = world * 0.022;
          float broad = fbm2(p * 0.30 + vec2(3.1, 1.4));
          float banks = fbm2(p * 0.8 + vec2(1.7, 4.1));
          float detail = fbm2(p * 2.0 + vec2(8.4, 2.6));
          float mask = smoothstep(0.46, 0.58, broad * 0.50 + banks * 0.38 + detail * 0.12);
          // Authored cumulus banks around the Arena so the overhead view has
          // actual cloud masses at the frame edges, not a uniform deck.
          float lobed = 0.0;
          lobed = max(lobed, smoothstep(1.0, 0.64, length((world - vec2(-46.0, -58.0)) / 48.0)));
          lobed = max(lobed, smoothstep(1.0, 0.68, length((world - vec2(50.0, -52.0)) / 54.0)));
          lobed = max(lobed, smoothstep(1.0, 0.66, length((world - vec2(-58.0, 42.0)) / 52.0)));
          lobed = max(lobed, smoothstep(1.0, 0.68, length((world - vec2(56.0, 58.0)) / 50.0)));
          lobed = max(lobed, smoothstep(1.0, 0.7, length((world - vec2(-8.0, -92.0)) / 58.0)));
          lobed = max(lobed, smoothstep(1.0, 0.7, length((world - vec2(22.0, 88.0)) / 62.0)));
          mask = max(mask, lobed * 1.0);

          float dx = fbm2((p + vec2(0.035, 0.0)) * 1.2) - banks;
          float dz = fbm2((p + vec2(0.0, 0.035)) * 1.2) - banks;
          vec3 n = normalize(vec3(-dx * 8.0, 1.0, -dz * 8.0));
          vec3 sun = normalize(vec3(uSun.x, 0.62, uSun.z));
          float lit = 0.48 + 0.52 * max(dot(n, sun), 0.0);

          vec3 trough = vec3(0.035, 0.055, 0.12);
          vec3 cloud = mix(vec3(0.24, 0.31, 0.48), vec3(0.92, 0.93, 0.96), smoothstep(0.62, 0.98, lit));
          cloud += vec3(0.14, 0.08, 0.03) * pow(lit, 4.0);
          vec3 col = mix(trough, cloud, smoothstep(0.26, 0.44, mask));
          float haze = smoothstep(120.0, 800.0, length(world));
          col = mix(col, vec3(0.68, 0.73, 0.85), haze * 0.4);
          col *= vec3(0.54, 0.59, 0.76);
          gl_FragColor = vec4(col, 1.0);
        }
      `}));s.add(a);const r=new $o(-1,1,1,-1,-1,1),o=i.getRenderTarget(),l=new He;i.getClearColor(l);const c=i.getClearAlpha();i.setClearColor(0,1),i.setRenderTarget(n),i.render(s,r),i.setRenderTarget(o),i.setClearColor(l,c),a.geometry.dispose(),a.material.dispose();const h=new Ue(new Pn(1200,1200),new fn({map:n.texture,depthWrite:!0,fog:!1,toneMapped:!1}));return h.rotation.x=-Math.PI/2,h.position.y=-44,h.name="Cloud Sea",h.frustumCulled=!1,h.renderOrder=-9,h}function Bb(){const i=new Oe;i.name="Hero Cloud";const e=[],t=(f,g,y,p,m,S,M,b=0)=>{e.push({pos:[f,g,y],scale:[p,m,S],rot:b,shade:M})};t(0,-10,0,24,22,20,.42),t(-18,-2,2,22,14,17,.48,.4),t(18,-1,-2,24,15,18,.45,-.3);const n=8;for(let f=0;f<n;f++){const g=f/n*Math.PI*2+.2;t(Math.cos(g)*(28+f%2*4),5+f%3*3,Math.sin(g)*(18+f%2*3),19+f%3*3,12+f%2*3,16+f%2*2,.48,g)}[[18,26,15,17,12],[31,23,13,15,12],[43,19,12,14,11],[54,16,10,12,10],[64,13,8,11,9],[73,10,7,10,9]].forEach(([f,g,y,p,m],S)=>{const M=7-Math.floor(S/2);for(let b=0;b<M;b++){const P=b/M*Math.PI*2+S*.63+.1;t(Math.cos(P)*g,f+Math.sin(b*1.7+S)*3,Math.sin(P)*g*.68,y+(b+S)%3*2,p+(b+S)%2*2,m+(b+S)%3*2,.68+S*.045,P)}t(0,f+2,0,g*.72,p+2,g*.58,.72+S*.04,S)}),t(-18,82,-2,31,9,23,.9,.2),t(16,84,1,29,8,22,.95,-.2),t(0,78,0,27,12,21,.85,.1),t(-4,89,3,18,7,16,.98,.4),t(28,77,-3,20,8,18,.88,-.4);const a=new Er(1,2),r=new Xo({color:16777215,flatShading:!1}),o=new Vf(a,r,e.length);o.name="Hero Cloud Lobes",o.frustumCulled=!1;const l=new Mt,c=new Mi,h=new E,d=new E,u=new He;for(let f=0;f<e.length;f++){const g=e[f];h.set(...g.pos),d.set(...g.scale),c.setFromAxisAngle(new E(0,1,0),g.rot),l.compose(h,c,d),o.setMatrixAt(f,l);const y=Math.min(1,Math.max(0,g.shade));u.setRGB(.62+y*.38,.7+y*.3,.82+y*.18),o.setColorAt(f,u)}return o.instanceMatrix.needsUpdate=!0,o.instanceColor&&(o.instanceColor.needsUpdate=!0),i.add(o),i.scale.set(2.2,1.2,1.5),i.position.set(0,0,-190),i}function Hb(){const i=new Oe;i.name="Cloud Sea Volume";const e=[],t=(f,g,y,p,m,S,M=0)=>{e.push({pos:[f,-38+e.length%3*2,g],scale:[y,p,m],rot:M,shade:S})},n=11;for(let f=0;f<n;f++){const g=f/n*Math.PI*2+.17;t(Math.cos(g)*(82+f%3*12),Math.sin(g)*(104+f%2*14),31+f%3*8,10+f%2*2,25+f%3*6,.5+f%3*.12,g)}const s=10;for(let f=0;f<s;f++){const g=f/s*Math.PI*2+.6;t(Math.cos(g)*(165+f%3*24),Math.sin(g)*(185+f%2*26),48+f%3*14,13+f%2*3,38+f%3*10,.35+f%3*.14,-g)}const a=new Er(1,2),r=new Xo({color:10136776,flatShading:!1}),o=new Vf(a,r,e.length);o.name="Cloud Sea Mounds",o.frustumCulled=!1;const l=new Mt,c=new Mi,h=new E,d=new E,u=new He;for(let f=0;f<e.length;f++){const g=e[f];h.set(...g.pos),d.set(...g.scale),c.setFromAxisAngle(new E(0,1,0),g.rot),l.compose(h,c,d),o.setMatrixAt(f,l);const y=Math.min(1,Math.max(0,g.shade));u.setRGB(.1+y*.42,.14+y*.36,.22+y*.3),o.setColorAt(f,u)}return o.instanceMatrix.needsUpdate=!0,o.instanceColor&&(o.instanceColor.needsUpdate=!0),i.add(o),i}function Ka(i,e,t=1){return[i[0]+e[0]*t,i[1]+e[1]*t,i[2]+e[2]*t]}function ja(i,e,t,n,s){i.push(e,t,n,e,n,s)}function Gb(i,e,t,n=.002,s=.004,a=0){const r=[{n:[1,0,0],u:[0,0,-1],v:[0,1,0],dim:0,su:t,sv:e,bottom:!1},{n:[-1,0,0],u:[0,0,1],v:[0,1,0],dim:0,su:t,sv:e,bottom:!1},{n:[0,1,0],u:[1,0,0],v:[0,0,-1],dim:1,su:i,sv:t,bottom:!1},{n:[0,-1,0],u:[1,0,0],v:[0,0,1],dim:1,su:i,sv:t,bottom:!0},{n:[0,0,1],u:[1,0,0],v:[0,1,0],dim:2,su:i,sv:e,bottom:!1},{n:[0,0,-1],u:[-1,0,0],v:[0,1,0],dim:2,su:i,sv:e,bottom:!1}],o=[i/2,e/2,t/2],l=[];for(const g of r){if(g.bottom&&a<=.25)continue;const y=g.n,p=g.u,m=g.v,S=[y[0]*o[g.dim],y[1]*o[g.dim],y[2]*o[g.dim]],M=Math.max(1,Math.round(g.su/1)),b=Math.max(1,Math.round(g.sv/1)),P=g.su/M,A=g.sv/b;for(let _=0;_<M;_++)for(let I=0;I<b;I++){const w=-g.su/2+(_+.5)*P,x=-g.sv/2+(I+.5)*A,k=Ka(Ka(S,p,w),m,x),O=Math.max(.02,P-n),N=Math.max(.02,A-n),W=Math.min(.005,Math.min(O,N)*.02),$=O/2-W,V=N/2-W,J=(q,C,v)=>{const D=Ka(Ka(k,p,q),m,C);return v?Ka(D,y,s):D},X=J(-O/2,-N/2,!1),ue=J(O/2,-N/2,!1),ye=J(O/2,N/2,!1),Pe=J(-O/2,N/2,!1),Ye=J(-$,-V,!0),ft=J($,-V,!0),ne=J($,V,!0),he=J(-$,V,!0),ve=q=>.76+.24*Math.min(1,Math.max(0,(q[1]+e/2)/Math.max(.001,e))),ge=(ve(X)+ve(ye))*.5,Le=ge*.99,$e=ge*1,je=[[0,0],[1,0],[1,1],[0,1]],_t=[[-.02,-.02],[1.02,-.02],[1.02,1.02],[-.02,1.02]],lt={p:X,uv:_t[0],shade:Le},It={p:ue,uv:_t[1],shade:Le},B={p:ye,uv:_t[2],shade:Le},an={p:Pe,uv:_t[3],shade:Le},ee={p:Ye,uv:je[0],shade:$e},pe={p:ft,uv:je[1],shade:$e},se={p:ne,uv:je[2],shade:$e},tt={p:he,uv:je[3],shade:$e};ja(l,ee,pe,se,tt),ja(l,lt,It,pe,ee),ja(l,It,B,se,pe),ja(l,B,an,tt,se),ja(l,an,lt,ee,tt)}}const c=l.length,h=new Float32Array(c*3),d=new Float32Array(c*2),u=new Float32Array(c*3);for(let g=0;g<c;g++){const y=l[g];h[g*3]=y.p[0],h[g*3+1]=y.p[1],h[g*3+2]=y.p[2],d[g*2]=y.uv[0],d[g*2+1]=y.uv[1],u[g*3]=y.shade,u[g*3+1]=y.shade,u[g*3+2]=y.shade}const f=new cn;return f.setAttribute("position",new Kt(h,3)),f.setAttribute("uv",new Kt(d,2)),f.setAttribute("color",new Kt(u,3)),f.computeVertexNormals(),f}const Wb=.5,au=new Map;function Zf(i){const e=au.get(i);if(e)return e;const t=Ob(i,i==="arena"||i==="arenaDark"?{roughness:.7,metalness:.02}:void 0);return au.set(i,t),t}const ru=new Map;let Gl=null;function $b(){if(Gl)return Gl;const i=document.createElement("canvas");i.width=128,i.height=128;const e=i.getContext("2d");e.fillStyle="#f7f9fc",e.fillRect(0,0,128,128),e.strokeStyle="rgba(92,102,121,0.42)",e.lineWidth=1.5,e.strokeRect(.5,.5,127,127),e.strokeStyle="rgba(82,91,109,0.62)",e.lineWidth=1,e.beginPath(),e.moveTo(58,64),e.lineTo(70,64),e.moveTo(64,58),e.lineTo(64,70),e.stroke(),e.fillStyle="rgba(66,75,94,1)",e.fillRect(63,63,2,2);const t=new _i(i);return t.wrapS=jn,t.wrapT=jn,t.colorSpace=zt,t.anisotropy=4,Gl=t,t}function Vb(i){const e=ru.get(i);if(e)return e;const t=new Xo({color:15988475,vertexColors:!0});return t.map=$b(),i!=="arena"&&t.color.setHex(15265270),t.needsUpdate=!0,ru.set(i,t),t}let Wl=null;function qb(){if(Wl)return Wl;const i=document.createElement("canvas");i.width=64,i.height=64;const e=i.getContext("2d"),t=e.createRadialGradient(32,32,4,32,32,32);t.addColorStop(0,"rgba(28,40,62,0.62)"),t.addColorStop(.58,"rgba(38,52,76,0.34)"),t.addColorStop(1,"rgba(46,60,84,0)"),e.fillStyle=t,e.fillRect(0,0,64,64);const n=new _i(i);return n.colorSpace=zt,n.minFilter=en,n.magFilter=en,n.generateMipmaps=!1,Wl=n,n}function Yb(i,e){if(e.render===!1)return;const t=e.pos[1]-e.size[1]/2;if(t<-.05||t>.32||e.size[1]<.12||e.size[1]>5.2)return;const n=e.size[0]+1.3,s=e.size[2]+1.3;if(n*s>120)return;const a=new Pn(n,s);a.rotateX(-Math.PI/2),e.rot&&a.rotateY(e.rot[1]),a.translate(e.pos[0],.049,e.pos[2]),(i.ao??=[]).push(a)}function Xb(i,e){const[t,n,s]=e.size,a=Gb(t,n,s,.002,.004,e.pos[1]-n/2),r=new yt(Math.max(.01,t-.012),Math.max(.01,n-.012),Math.max(.01,s-.012)),o=i.bevelBatch??={modules:new Map,cores:[]},l=new Mi().setFromEuler(new Zt(e.rot?.[0]??0,e.rot?.[1]??0,e.rot?.[2]??0)),c=new Mt().compose(new E(e.pos[0],e.pos[1],e.pos[2]),l,new E(1,1,1));a.applyMatrix4(c),r.applyMatrix4(c);const h=o.modules.get(e.mat??"tile")??[];h.push(a),o.modules.set(e.mat??"tile",h),o.cores.push(r)}function Kb(i){const e=i.bevelBatch;if(e){for(const[t,n]of e.modules){const s=Bl(n,!1);if(!s)continue;const a=new Ue(s,Vb(t));i.group.add(a);for(const r of n)r.dispose()}if(e.cores.length){const t=Bl(e.cores,!1);if(t){const n=new Ue(t,Zf("arenaDark"));i.group.add(n)}for(const n of e.cores)n.dispose()}if(i.ao?.length){const t=Bl(i.ao,!1);if(t){const n=new Ue(t,new fn({map:qb(),transparent:!0,opacity:.72,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1}));n.name="Arena Contact AO",n.renderOrder=1,i.group.add(n)}for(const n of i.ao)n.dispose();i.ao=void 0}i.bevelBatch=void 0}}function jb(i,e,t=Wb){const n=i.attributes.uv,s=[[e[2],e[1]],[e[2],e[1]],[e[0],e[2]],[e[0],e[2]],[e[0],e[1]],[e[0],e[1]]];let a=0;for(const[r,o]of s)for(let l=0;l<4;l++)n.setXY(a,n.getX(a)*(r/t),n.getY(a)*(o/t)),a++;n.needsUpdate=!0}function et(i,e){if(i.boxes.push(e),e.render===!1)return e;if(Yb(i,e),e.bevel)return Xb(i,e),e;const t=new yt(e.size[0],e.size[1],e.size[2]);jb(t,e.size,e.uv);const n=new Ue(t,Zf(e.mat??"tile"));return n.position.set(e.pos[0],e.pos[1],e.pos[2]),e.rot&&n.rotation.set(e.rot[0],e.rot[1],e.rot[2]),n.matrixAutoUpdate=!1,n.updateMatrix(),i.group.add(n),e}function Jf(i){return{group:i,boxes:[],dummySpots:[],botSpawns:[]}}function bs(i,e,t,n,s,a,r,o="tile"){return et(i,{pos:[e,a-r/2,t],size:[n,r,s],mat:o})}function ra(i,e,t,n,s,a,r,o=0,l=.4,c="tile",h="neg"){const d=Math.atan2(r,a),u=Math.hypot(a,r),f=Math.cos(d),g=Math.sin(d);if(e==="z"){const S=h==="neg"?1:-1,M=o+r/2-l/2*f,b=n-S*(l/2)*g;return et(i,{pos:[t,M,b],size:[s,l,u],rot:[h==="neg"?d:-d,0,0],mat:c})}const y=h==="neg"?1:-1,p=o+r/2-l/2*f,m=t-y*(l/2)*g;return et(i,{pos:[m,p,n],size:[u,l,s],rot:[0,0,h==="neg"?-d:d],mat:c})}function Zb(i,e){const t=new E(46,42,-30).normalize(),n=t.clone().applyAxisAngle(new E(0,1,0),4.71);i.add(Fb(e,t)),i.add(zb(e,n)),i.add(Bb()),i.add(Hb())}function Jb(i){const e=new qf(14937855,15723508,.96);e.position.set(0,40,0),i.add(e),i.add(new xb(16777215,.16));const t=new va(16775408,2.45);t.position.set(30,42,46),t.target.position.set(0,0,0),t.castShadow=!1,i.add(t),i.add(t.target);const n=new va(14674687,.2);n.position.set(-34,22,30),i.add(n);const s=new va(16317439,.16);s.position.set(18,20,60),i.add(s),i.fog=null}function Qb(i,e){Jb(i),Zb(i,e)}function ex(i){const e=new Oe;e.name="Shooting Range",i.add(e);const t=Jf(e),n=32,s=11;bs(t,0,0,64,64,0,1),et(t,{pos:[0,s/2,-n-.5],size:[66,s,1],mat:"tile"}),et(t,{pos:[0,s/2,n+.5],size:[66,s,1],mat:"tile"}),et(t,{pos:[-n-.5,s/2,0],size:[1,s,66],mat:"tile"}),et(t,{pos:[n+.5,s/2,0],size:[1,s,66],mat:"tile"});for(const[o,l,c,h,d,u]of[[0,4.2,-n+.02,64,.18,.06],[0,4.2,n-.02,64,.18,.06],[-n+.02,4.2,0,.06,.18,64],[n-.02,4.2,0,.06,.18,64]])et(t,{pos:[o,l,c],size:[h,d,u],mat:"trim",collide:!1});bs(t,0,0,12,12,2,.9,"tile"),et(t,{pos:[0,.55,0],size:[10,1.1,10],mat:"tileDark"}),ra(t,"z",0,9.7,6.4,7,2,0,.4,"tile","neg"),ra(t,"z",0,-9.7,6.4,7,2,0,.4,"tile","pos"),et(t,{pos:[0,2.03,5.9],size:[11.4,.06,.16],mat:"accent",collide:!1}),et(t,{pos:[0,2.03,-5.9],size:[11.4,.06,.16],mat:"accent",collide:!1}),et(t,{pos:[-3.4,2.75,0],size:[1.6,1.5,4.2],mat:"tileDark"}),et(t,{pos:[3.4,2.6,1.2],size:[1.6,1.2,2.4],mat:"tileDark"}),et(t,{pos:[0,2.55,-3.6],size:[4.2,1.1,1.4],mat:"tileDark"}),ra(t,"z",23,11.2,7,6.4,2.4,0,.4),bs(t,23,7.4,7,2.4,2.4,2.4),ra(t,"z",23,3.8,7,6.4,2.4,2.4,.4),bs(t,23,0,7,2.2,4.8,4.8),ra(t,"z",23,-3.9,7,6.4,2.4,4.8,.4),bs(t,23,-7.5,7,2.4,7.2,7.2),bs(t,23,-15,6,13,7.2,.5,"tileDark"),et(t,{pos:[19.9,7.75,-15],size:[.3,1.1,13],mat:"trim"}),et(t,{pos:[26.1,7.75,-15],size:[.3,1.1,13],mat:"trim"}),et(t,{pos:[20.3,3.6,-20],size:[.4,7.2,.4],mat:"trim"}),et(t,{pos:[25.7,3.6,-20],size:[.4,7.2,.4],mat:"trim"}),et(t,{pos:[23,.06,-15],size:[6,.12,10],mat:"pad",collide:!1}),et(t,{pos:[-24.5,.6,0],size:[.6,1.2,26],mat:"tileDark"}),et(t,{pos:[-17.5,.6,0],size:[.6,1.2,26],mat:"tileDark"});for(let o=-3;o<=3;o++)et(t,{pos:[-21,.03,o*3.4],size:[5.6,.04,.16],mat:o===0?"accent":"trim",collide:!1});et(t,{pos:[-21,.03,0],size:[.12,.04,24],mat:"accent",collide:!1}),bs(t,-27,16,6,6,3.4,.5,"tileDark"),ra(t,"x",-23.8,16,5.6,5,3.4,0,.4,"tile","neg"),et(t,{pos:[-27,3.72,13.15],size:[6,.66,.3],mat:"trim"});const a=[[-8,13,2,2,"tileDark"],[-6.2,10.6,1.6,1.3,"tileDark"],[8,14,2.4,2.4,"tileDark"],[10.6,15.4,1.4,1,"tileDark"],[-12,-13,2,2,"tileDark"],[-9.6,-15,1.8,3.2,"tileDark"],[12,-14,2.2,1.6,"tileDark"],[6,-16,1.2,4.2,"trim"],[-15,4,1.2,5,"trim"],[15,5,1.2,5,"trim"],[16,-2,2.6,1.2,"tileDark"],[-4,18,3.4,.9,"tileDark"],[4,20,1.4,2.2,"tileDark"]];for(const[o,l,c,h,d]of a)et(t,{pos:[o,h/2,l],size:[c,h,c],mat:d});et(t,{pos:[-13,1.6,16],size:[6,3.2,.8],mat:"tile"}),et(t,{pos:[-15.6,1.6,13.6],size:[.8,3.2,5.6],mat:"tile"}),et(t,{pos:[13,1.4,8],size:[.9,2.8,8],mat:"tileDark"}),et(t,{pos:[13,4.4,8],size:[.9,1.2,8],mat:"tileDark"}),et(t,{pos:[13,3.1,8.9],size:[.9,1.4,2.2],mat:"tileDark"}),et(t,{pos:[13,3.1,7.1],size:[.9,1.4,2.2],mat:"tileDark"}),et(t,{pos:[-28,.04,28.5],size:[4,.08,4],mat:"pad",collide:!1}),et(t,{pos:[-25.6,1,28.5],size:[.2,2,.2],mat:"accent",collide:!1});for(const[o,l,c,h]of[[-2,27.2,52,.12],[-2,29.8,52,.12]])et(t,{pos:[o,.03,l],size:[c,.06,h],mat:"trim",collide:!1});const r=[-20,-12,-2,8,18];for(let o=0;o<r.length;o++){const l=r[o];et(t,{pos:[l,.5,28.5],size:[2.2,1,2.2],mat:o===4?"tileDark":"tile"}),et(t,{pos:[l,.04,28.5],size:[3,.08,3],mat:"pad",collide:!1}),et(t,{pos:[l,1,27.3],size:[.5,.5,.08],mat:o===4?"red":"accent",collide:!1}),t.dummySpots.push([l,1,28.5])}et(t,{pos:[22.5,2.6,28.5],size:[1,5.2,6],mat:"tileDark"});for(const[o,l,c,h]of[[0,18.1,8,.1],[0,25.9,8,.1],[-4,22,.1,7.8],[4,22,.1,7.8]])et(t,{pos:[o,.035,l],size:[c,.07,h],mat:"accent",collide:!1});et(t,{pos:[0,.5,26.6],size:[10,1,.6],mat:"tileDark"}),et(t,{pos:[0,.03,25],size:[9,.06,.12],mat:"accent",collide:!1});for(const[o,l]of[[-30.5,-30.5],[30.5,-30.5],[-30.5,30.5],[30.5,30.5]])et(t,{pos:[o,.06,l],size:[1.4,.12,1.4],mat:"red",collide:!1});return t.botSpawns.push([10,0,20],[-10,0,20],[18,0,4],[-20,0,4],[8,0,-18],[-8,0,-18]),{name:"Shooting Range",spawn:[0,0,22],boxes:t.boxes,dummySpots:t.dummySpots,botSpawns:t.botSpawns,group:e}}const Qf=15.2,ep=.72,tp=.85,tx=ep+tp/2,np=tx+.005,nx=.4,ba=[0,np,-15.6],xa=[0,np,Qf+nx],ix={min:[-12.4,0,-18.4],max:[12.4,9,18.4]};function sx(i){const e=new Oe;e.name="Arena",i.add(e);const t=Jf(e),n=13,s=19,a=1.8,r=.85,o=_=>et(t,{bevel:Math.min(_.size[0],_.size[1],_.size[2])>=.14,..._});o({pos:[0,-.35,0],size:[n*2,.7,s*2],mat:"arena"});const l=new fn({color:13094875}),c=new Ue(new Pn(n*2-.2,s*2-.2),l);c.rotation.x=-Math.PI/2,c.position.y=.004,e.add(c);const h=.06,d=jf("paver").clone();d.wrapS=jn,d.wrapT=jn,d.repeat.set(n*2,s*2),d.needsUpdate=!0;const u=new Xo({map:d,color:15331322}),f=new Ue(new Pn(n*2,s*2),u);f.rotation.x=-Math.PI/2,f.position.y=h,e.add(f),o({pos:[0,h/2,0],size:[n*2-.1,h,s*2-.1],mat:"arena",render:!1}),o({pos:[0,a/2,-s-r/2],size:[n*2+r*2,a,r],mat:"arena"}),o({pos:[0,a/2,s+r/2],size:[n*2+r*2,a,r],mat:"arena"}),o({pos:[-n-r/2,a/2,0],size:[r,a,s*2],mat:"arena"}),o({pos:[n+r/2,a/2,0],size:[r,a,s*2],mat:"arena"});for(const[_,I,w,x]of[[0,-s-r/2,n*2+r*2+.12,r+.12],[0,s+r/2,n*2+r*2+.12,r+.12],[-n-r/2,0,r+.12,s*2],[n+r/2,0,r+.12,s*2]])o({pos:[_,a+.04,I],size:[w,.08,x],mat:"arena",collide:!1});const g=4.6,y=2.6,p=.62,m=.24,S=.78;o({pos:[0,.03,0],size:[g+.4,.06,g+.4],mat:"arena"});for(const _ of[1,-1])o({pos:[_*(g/2-S/2),y/2,0],size:[S,y,g],mat:"arena"});o({pos:[0,y/2,0],size:[.6,y,g],mat:"arena"});const M=y+p/2;o({pos:[0,M,0],size:[2.2,p,2.2],mat:"arena"});for(const _ of[1,-1])o({pos:[_*1.7,M,0],size:[1.2,p,2.2],mat:"arena"}),o({pos:[0,M,_*1.7],size:[2.2,p,1.2],mat:"arena"});const b=y+p+m/2;o({pos:[0,b,0],size:[2.1,m,2.1],mat:"arena"});for(const _ of[1,-1])o({pos:[_*1.675,b,0],size:[1.25,m,2.1],mat:"arena"}),o({pos:[0,b,_*1.675],size:[2.1,m,1.25],mat:"arena"});const P=y+p+m;o({pos:[0,P+.6,0],size:[5.2,1.2,5.2],mat:"arena"}),o({pos:[0,P+1.55,0],size:[3.6,.7,3.6],mat:"arena"}),o({pos:[0,P+2.15,0],size:[2.4,.45,2.4],mat:"arena"});for(const _ of[1,-1])for(const I of[1,-1])o({pos:[_*2.65,1.7,I*2.65],size:[1.1,3.4,1.1],mat:"arena"});const A=(_,I,w,x,k,O=0)=>{const N=w*1.6,W=k*1.6,$=x*3.6+.22;o({pos:[_,.1,I],size:[N+.18,.2,W+.18],rot:[0,O,0],mat:"arena"}),o({pos:[_,.2+$/2,I],size:[N,$,W],rot:[0,O,0],mat:"arena"}),o({pos:[_,.2+$+.08,I],size:[N+.1,.16,W+.1],rot:[0,O,0],mat:"arena",collide:!1})};A(-8.9,-14.35,4.4,1.05,.5,.05),A(-8.9,-11.85,4.4,1.05,.5,.05),A(-10.85,-13.1,.5,1.05,2.2,.05),A(-6.95,-13.1,.5,1.05,2.2,.05),o({pos:[-8.9,.11,-13.1],size:[3.3,.18,2.1],mat:"arenaDark",collide:!1}),A(-7.8,-10.8,2.2,1.55,1.3,-.08),A(9.4,-10.6,5.4,1.2,1.5,-.5),A(11.6,-8.2,1.1,.8,2.6,.12),A(-8.6,11.9,4.8,1,1.4,.44),A(-11,8.4,1.1,.65,1.8,-.2),A(-10.3,10,.9,.85,2.2,.44),A(9.2,12.9,4.3,1.35,3,.14),A(11.05,15.2,1,.9,2.7,.54),A(-7.6,.8,3,1.8,4.8,-.12),A(-6,3.8,1.2,.9,2.4,.3),A(7.8,.5,2,1.5,4.6,.22),A(-4.7,-6.3,4.7,1.1,1.3,.5),A(-4.2,7.2,2,1.1,2,.1),A(4.8,-6,1.6,.9,2.6,-.2),A(5.6,-3.6,1.8,1.55,1.7,-.18),A(6.4,5.7,3.8,.8,1,-.72),A(-11.2,-1.4,1.2,1.05,4.1,.02),o({pos:[0,3.1,-17.1],size:[6.4,1.8,1],mat:"arena"});for(const _ of[1,-1])o({pos:[_*3.4,1.1,-17.1],size:[.9,2.2,1],mat:"arena"});for(const _ of[1,-1]){const I=_*Qf;o({pos:[0,.15,I],size:[7.6,.3,3.6],mat:"arena"}),o({pos:[0,ep,I+_*.15],size:[6.8,tp,2.9],mat:"arena"}),o({pos:[0,.375,I-_*1.92],size:[5.4,.75,1],mat:"arena"}),o({pos:[0,.9,I+_*1.65],size:[6.9,1.2,.35],mat:"arena"})}return t.botSpawns.push([...xa],[...ba]),Kb(t),{name:"Arena",spawn:[...ba],boxes:t.boxes,dummySpots:t.dummySpots,botSpawns:t.botSpawns,group:e}}new E(0,1,0);class ip{colliders=[];constructor(e){for(const t of e){if(t.collide===!1)continue;const n=new Mi;t.rot&&n.setFromEuler(new Zt(t.rot[0],t.rot[1],t.rot[2],"XYZ"));const s=new E(t.size[0]/2,t.size[1]/2,t.size[2]/2),a=new E(t.pos[0],t.pos[1],t.pos[2]),r=new E(1/0,1/0,1/0),o=new E(-1/0,-1/0,-1/0),l=new E;for(let c=0;c<8;c++)l.set(c&1?s.x:-s.x,c&2?s.y:-s.y,c&4?s.z:-s.z).applyQuaternion(n).add(a),r.min(l),o.max(l);this.colliders.push({center:a,half:s,quat:n,invQuat:n.clone().invert(),min:r,max:o,radius:Math.max(s.x,s.y,s.z)})}}raycast(e,t,n,s){let a=null;for(const r of this.colliders){if(!ox(e,t,n,r.min,r.max))continue;const o=Za.copy(e).sub(r.center).applyQuaternion(r.invQuat),l=ou.copy(t).applyQuaternion(r.invQuat);let c=0,h=n,d=-1,u=0;for(let p=0;p<3;p++){const m=p===0?o.x:p===1?o.y:o.z,S=p===0?l.x:p===1?l.y:l.z,M=p===0?r.half.x:p===1?r.half.y:r.half.z;if(Math.abs(S)<1e-9){if(m<-M||m>M){d=-1,c=1/0;break}continue}let b=(-M-m)/S,P=(M-m)/S,A=-1;if(b>P){const _=b;b=P,P=_,A=1}if(b>c&&(c=b,d=p,u=A*(S>0?1:-1),u=-Math.sign(S)),P<h&&(h=P),c>h){c=1/0;break}}if(d<0||c===1/0||c>n||a&&c>=a.dist)continue;const f=lu.set(0,0,0);d===0?f.x=u:d===1?f.y=u:f.z=u,f.applyQuaternion(r.quat).normalize();const g=new E().copy(t).multiplyScalar(c).add(e),y=s??{dist:0,point:new E,normal:new E,collider:r};y.dist=c,y.point.copy(g),y.normal.copy(f),y.collider=r,a=y}return a}overlaps(e,t,n){const s=e.y,a=s+t;for(const r of this.colliders){if(e.x+n<r.min.x||e.x-n>r.max.x||a<r.min.y||s>r.max.y||e.z+n<r.min.z||e.z-n>r.max.z)continue;const o=du(t,n);for(let l=0;l<o;l++)if(uu(e,t,n,l,o,Za),rx(Za,n,r))return!0}return!1}resolveCapsule(e,t,n,s=4){const a=new E,r=[];let o=null;const l=du(t,n),c=e.y,h=c+t;for(let d=0;d<s;d++){let u=!1;for(const f of this.colliders)if(!(e.x+n<f.min.x||e.x-n>f.max.x||h<f.min.y||c>f.max.y||e.z+n<f.min.z||e.z-n>f.max.z))for(let g=0;g<l;g++){uu(e,t,n,g,l,Za);const y=ou.copy(Za).sub(f.center).applyQuaternion(f.invQuat),p=Sa(y.x,-f.half.x,f.half.x),m=Sa(y.y,-f.half.y,f.half.y),S=Sa(y.z,-f.half.z,f.half.z),M=y.x-p,b=y.y-m,P=y.z-S,A=M*M+b*b+P*P;if(A>n*n)continue;let _=0,I=0,w=0,x=0;if(A>1e-10){const N=Math.sqrt(A);_=M/N,I=b/N,w=P/N,x=n-N}else{const N=f.half.x-Math.abs(y.x),W=f.half.y-Math.abs(y.y),$=f.half.z-Math.abs(y.z);N<W&&N<$?(_=y.x>=0?1:-1,x=N+n):W<$?(I=y.y>=0?1:-1,x=W+n):(w=y.z>=0?1:-1,x=$+n)}const k=lu.set(_,I,w).applyQuaternion(f.quat).multiplyScalar(x);e.add(k),a.add(k);const O=sp.copy(k).normalize();O.lengthSq()>.5&&(r.push(O.clone()),(!o||O.y>o.y)&&(o=O.clone())),u=!0}if(!u)break}return{push:a,normals:r,strongest:o}}groundHit(e,t,n){return cu.set(e.x,e.y+.08,e.z),hu.set(0,-1,0),this.raycast(cu,hu,n+.08,ax)}}const Za=new E,ou=new E,lu=new E,sp=new E,cu=new E,hu=new E,ax={dist:0,point:new E,normal:new E,collider:null},Sa=(i,e,t)=>i<e?e:i>t?t:i;function du(i,e){const t=Math.max(.001,i-e*2);return Math.max(2,Math.ceil(t/(e*.9))+1)}function uu(i,e,t,n,s,a){const r=i.y+t,o=i.y+e-t,l=s<=1?0:n/(s-1);return a.set(i.x,r+(o-r)*l,i.z)}function rx(i,e,t){const n=sp.copy(i).sub(t.center).applyQuaternion(t.invQuat),s=Sa(n.x,-t.half.x,t.half.x),a=Sa(n.y,-t.half.y,t.half.y),r=Sa(n.z,-t.half.z,t.half.z),o=n.x-s,l=n.y-a,c=n.z-r;return o*o+l*l+c*c<e*e}function ox(i,e,t,n,s){let a=0,r=t;for(let o=0;o<3;o++){const l=o===0?i.x:o===1?i.y:i.z,c=o===0?e.x:o===1?e.y:e.z,h=o===0?n.x:o===1?n.y:n.z,d=o===0?s.x:o===1?s.y:s.z;if(Math.abs(c)<1e-9){if(l<h||l>d)return!1;continue}let u=(h-l)/c,f=(d-l)/c;if(u>f){const g=u;u=f,f=g}if(u>a&&(a=u),f<r&&(r=f),a>r)return!1}return!0}class lx{constructor(e,t){this.world=e,this.spawn.copy(t),this.pos.copy(t),this.viewY=t.y,this.eyeCurrent=le.eyeStand}pos=new E;vel=new E;spawn=new E;yaw=0;respawnYaw=0;pitch=0;recoilPitch=0;recoilYaw=0;breathPitch=0;breathYaw=0;onGround=!1;wasOnGround=!1;groundNormal=new E(0,1,0);sliding=!1;crouching=!1;sprinting=!1;doubleJumpUsed=!1;airJumpsUsed=0;airCrouching=!1;health=le.maxHealth;alive=!0;speed=0;stepDistance=0;jumpBuffer=0;coyote=0;slideT=0;slideDir=new E(0,0,-1);landDip=0;landDipVel=0;fallVy=0;bobPhase=0;eyeCurrent=0;lastJumpPress=0;airTime=0;slideCooldown=0;sinceJump=10;jumpCutT=0;viewY=0;events={};setWorld(e,t){this.world=e,t&&this.spawn.copy(t)}get capsuleHeight(){return this.sliding?le.slideHeight:this.crouching||this.airCrouching?le.crouchHeight:le.standHeight}get eyeHeight(){return this.sliding?le.eyeSlide:this.crouching||this.airCrouching?le.eyeCrouch:le.eyeStand}allowSwapJump(){!this.onGround&&this.airJumpsUsed<2&&(this.doubleJumpUsed=!1)}eyePosition(e){let t=0,n=0;if(this.onGround&&!this.sliding){const a=this.bobPhase,r=Math.min(this.speed/le.sprintSpeed,1.2)*le.bobAmount;t=Math.abs(Math.sin(a))*r,n=Math.cos(a)*r*.6}const s=cx.set(Math.cos(this.yaw),0,-Math.sin(this.yaw));return e.set(this.pos.x,this.viewY,this.pos.z).addScaledVector(s,n).add(fu.set(0,this.eyeCurrent+t+this.landDip,0))}aimDirection(e){const t=Bt(this.pitch+this.recoilPitch+this.breathPitch,-le.pitchLimit,le.pitchLimit),n=this.yaw+this.recoilYaw+this.breathYaw,s=Math.cos(t);return e.set(-Math.sin(n)*s,Math.sin(t),-Math.cos(n)*s).normalize()}applyLook(e,t,n,s,a){const r=n*s;this.yaw-=e*r;const o=t*r*(a?-1:1);this.pitch=Bt(this.pitch-o,-le.pitchLimit,le.pitchLimit),this.yaw>Math.PI&&(this.yaw-=Math.PI*2),this.yaw<-Math.PI&&(this.yaw+=Math.PI*2)}addRecoil(e,t){this.recoilPitch+=e*Math.PI/180,this.recoilYaw+=t*Math.PI/180,this.recoilPitch=Bt(this.recoilPitch,-.4,.9),this.recoilYaw=Bt(this.recoilYaw,-.4,.4)}update(e,t,n){if(!this.alive)return;this.slideCooldown=Math.max(0,this.slideCooldown-e),this.sinceJump+=e,this.wasOnGround=this.onGround;const s=Math.sin(this.yaw),a=Math.cos(this.yaw);let r=-s*t.forward+a*t.right,o=-a*t.forward-s*t.right;const l=Math.hypot(r,o);l>1e-4&&(r/=l,o/=l);const c=l>1e-4;let h=1;t.forward<0?h=le.backwardSpeedScale:t.forward===0&&t.right!==0&&(h=le.strafeSpeedScale);const d=(t.sprint||n.autoSprint)&&!this.crouching&&!this.sliding&&t.forward>=0;this.sprinting=d&&c;const u=(this.sprinting?le.sprintSpeed:le.walkSpeed)*n.moveMult*h;if(this.speed=Math.hypot(this.vel.x,this.vel.z),t.crouchPressed&&this.onGround&&!this.sliding&&this.slideCooldown<=0&&(this.speed>=le.slideMinEntry*n.moveMult||n.easySlide&&this.speed>3?this.beginSlide():n.easySlide||(this.crouching=!0)),t.crouch&&!this.sliding&&(this.crouching=!0),this.airCrouching=!this.onGround&&!this.sliding&&t.crouch,!t.crouch&&this.crouching&&!this.sliding){const N=pu.copy(this.pos);N.y+=.04,this.world.overlaps(N,le.standHeight,le.playerRadius)||(this.crouching=!1)}if(this.sliding)if(this.slideT-=e,t.crouchPressed&&this.onGround&&this.slideT<le.slideDuration-.18)this.endSlide(),this.vel.y=Math.max(this.vel.y,le.jumpVelocity*.38),this.onGround=!1,this.sinceJump=0,this.jumpCutT=le.jumpCutWindow,this.events.onJump?.();else{const N=t.crouch||this.slideT>0;(!this.onGround||this.slideT<=0||this.speed<le.slideMinEntry*.72||!N)&&this.endSlide()}if(t.jumpPressed?(this.jumpBuffer=le.jumpBuffer,this.lastJumpPress=0):this.jumpBuffer=Math.max(0,this.jumpBuffer-e),this.coyote=this.onGround?le.coyoteTime:Math.max(0,this.coyote-e),t.jump&&this.onGround&&this.sinceJump>.16&&this.speed>le.bhopMinSpeed&&!this.sliding&&this.jumpBuffer<=0&&(this.jumpBuffer=1),this.jumpBuffer>0)if(this.sliding){this.endSlide();const N=Math.min(this.speed,le.slideJumpCap);N>.01&&(this.vel.x=this.vel.x/this.speed*N,this.vel.z=this.vel.z/this.speed*N),this.vel.y=le.jumpVelocity*1.02,this.jumpBuffer=0,this.onGround=!1,this.sinceJump=0,this.jumpCutT=le.jumpCutWindow,this.events.onJump?.()}else if(this.coyote>0){const N=this.groundNormal.y<.97?le.rampJumpBoost:0;this.vel.y=le.jumpVelocity+N,this.jumpBuffer=0,this.coyote=0,this.onGround=!1,this.sinceJump=0,this.jumpCutT=le.jumpCutWindow,this.events.onJump?.()}else n.doubleJump&&!this.doubleJumpUsed&&(this.vel.y=Math.max(this.vel.y,0)+le.doubleJumpVelocity,this.doubleJumpUsed=!0,this.airJumpsUsed+=1,this.jumpBuffer=0,this.events.onDoubleJump?.());if(this.onGround&&!this.sliding){const N=Math.max(this.speed,2.4)*le.groundFriction*e,W=Math.max(0,this.speed-N);if(this.speed>.001){const $=W/this.speed;this.vel.x*=$,this.vel.z*=$}this.speed=W,c&&this.accelerate(r,o,u,le.groundAccel,e)}else if(this.sliding){const N=le.slideFriction*e,W=Math.max(0,this.speed-N);if(this.speed>.001){const $=W/this.speed;this.vel.x*=$,this.vel.z*=$}if(this.speed=W,c&&this.accelerate(r,o,Math.max(this.speed,u*.7),le.groundAccel*le.slideSteer,e),this.groundNormal.y<.995){const $=this.groundNormal.x,V=this.groundNormal.z,J=Math.hypot($,V)||1,X=-$/J,ue=-V/J,ye=le.rampSlideAccel*e*(1-this.groundNormal.y);this.vel.x+=X*ye,this.vel.z+=ue*ye,this.speed=Math.hypot(this.vel.x,this.vel.z)}}else{const N=this.airCrouching;if(c){const V=le.airWishCap*(N?1.16:1),J=Math.min(V,le.sprintSpeed*n.moveMult),X=this.vel.x*r+this.vel.z*o,ue=J-X;if(ue>0){const ye=N?le.airCrouchControl:1,Pe=Math.min(le.airAccel*le.airControl*ye*e,ue);this.vel.x+=r*Pe,this.vel.z+=o*Pe}}const $=1-(N?le.airCrouchDrag:le.airDrag)*e;this.vel.x*=$,this.vel.z*=$}if(this.onGround)this.jumpCutT=0,this.airCrouching=!1,this.vel.y<0&&(this.vel.y=-2);else{const N=le.gravity*(this.airCrouching?le.airCrouchGravity:1);this.vel.y-=N*e,this.jumpCutT>0&&(this.jumpCutT=Math.max(0,this.jumpCutT-e),!t.jump&&this.vel.y>2&&(this.vel.y-=le.gravity*le.jumpCutGravity*e)),this.vel.y<-60&&(this.vel.y=-60),this.airTime+=e}const g=le.playerRadius,y=this.capsuleHeight,p=this.vel.y*e;if(this.pos.y+=p,p>0){const N=this.world.resolveCapsule(this.pos,y,g,2);let W=0;for(const $ of N.normals)$.y<-.4&&(W+=N.push.y);W<0&&(this.vel.y=Math.min(this.vel.y,0))}const m=this.pos.x,S=this.pos.z;this.pos.x+=this.vel.x*e,this.pos.z+=this.vel.z*e,this.world.resolveCapsule(this.pos,y,g,3),this.vel.y=Math.min(this.vel.y,30);const M=this.pos.x-m,b=this.pos.z-S,P=this.vel.x*e,A=this.vel.z*e,_=Math.hypot(P,A),I=Math.hypot(M,b);if(this.onGround&&_>.001&&I<_-.0015){const N=pu.copy(this.pos);if(N.y+=le.stepHeight,!this.world.overlaps(N,y,g)&&(N.x=m+P,N.z=S+A,!this.world.overlaps(N,y,g))){const W=this.world.groundHit(N,g,le.stepHeight+.12);W&&W.normal.y>.5&&(N.y=W.point.y+.002,this.pos.copy(N))}}const w=this.world.groundHit(this.pos,g,.34),x=w?w.normal.y>Math.cos(le.maxSlopeDeg*Math.PI/180):!1;if(w&&x&&this.vel.y<=.5){this.pos.y=w.point.y+.002,this.onGround=!0,this.groundNormal.copy(w.normal),this.vel.y<0&&(this.wasOnGround||(this.fallVy=-this.vel.y),this.vel.y=0),this.coyote=le.coyoteTime;const N=this.vel.x*w.normal.x+this.vel.z*w.normal.z;N<0&&w.normal.y<.999&&(this.vel.x-=w.normal.x*N,this.vel.z-=w.normal.z*N)}else this.onGround=!1;if(this.onGround&&!this.wasOnGround){const N=Bt(this.fallVy/16,0,1);if(this.fallVy=0,this.doubleJumpUsed=!1,this.airJumpsUsed=0,this.airTime=0,this.landDipVel-=1.6+N*2.6,N>.12&&this.events.onLand?.(N),this.speed>le.sprintSpeed*.95){const W=le.bhopPreserve;this.vel.x*=W,this.vel.z*=W}if(t.jump&&this.speed>le.bhopMinSpeed&&this.sinceJump>.16){const W=this.groundNormal.y<.97?le.rampJumpBoost:0;this.vel.y=le.jumpVelocity+W,this.onGround=!1,this.sinceJump=0,this.jumpBuffer=0,this.events.onJump?.()}else t.crouch&&!this.sliding&&this.slideCooldown<=0&&this.speed>le.sprintSpeed*.55&&this.beginSlide()}this.speed=Math.hypot(this.vel.x,this.vel.z),this.onGround&&(this.bobPhase+=e*le.bobFrequency*Bt(this.speed/le.sprintSpeed,.35,1.6),this.stepDistance+=this.speed*e,this.stepDistance>(this.sprinting?2.1:1.55)&&(this.stepDistance=0,this.events.onFootstep?.(this.speed))),this.sliding&&(this.slideCooldown=.08);const k=this.eyeHeight;this.eyeCurrent=bn(this.eyeCurrent,k,this.airCrouching?22:17,e),Math.abs(this.viewY-this.pos.y)>2.5?this.viewY=this.pos.y:this.viewY=bn(this.viewY,this.pos.y,this.onGround?le.eyeSmoothGround:le.eyeSmoothAir,e),this.landDipVel+=(-this.landDip*240-this.landDipVel*22)*e,this.landDip+=this.landDipVel*e,this.landDip=Bt(this.landDip,-.16,.05);const O=9.5;this.recoilPitch=bn(this.recoilPitch,0,O,e),this.recoilYaw=bn(this.recoilYaw,0,O*.9,e),this.pos.y<-18&&this.respawn()}accelerate(e,t,n,s,a){const r=this.vel.x*e+this.vel.z*t,o=n-r;if(o<=0)return;const l=Math.min(s*a,o);this.vel.x+=e*l,this.vel.z+=t*l}beginSlide(){this.sliding=!0,this.crouching=!0,this.slideT=le.slideDuration;const e=this.speed;if(e>.01){this.slideDir.set(this.vel.x/e,0,this.vel.z/e);const t=Math.min(e*le.slideBoost,le.slideMaxSpeed);this.vel.x=this.slideDir.x*t,this.vel.z=this.slideDir.z*t}this.speed=Math.hypot(this.vel.x,this.vel.z),this.events.onSlide?.(),this.eyeCurrent=Math.min(this.eyeCurrent,le.eyeSlide+.15)}endSlide(){this.sliding&&(this.sliding=!1,this.crouching=!1,this.slideT=0,this.events.onSlideEnd?.())}takeDamage(e){this.alive&&(this.health=Math.max(0,this.health-e),this.health<=0&&(this.alive=!1))}heal(e){this.health=Math.min(le.maxHealth,this.health+e),this.health>0&&(this.alive=!0)}respawn(e){this.pos.copy(e??this.spawn),this.viewY=this.pos.y,this.yaw=this.respawnYaw,this.vel.set(0,0,0),this.health=le.maxHealth,this.alive=!0,this.onGround=!1,this.sliding=!1,this.crouching=!1,this.doubleJumpUsed=!1,this.landDip=0,this.landDipVel=0,this.eyeCurrent=le.eyeStand,this.pitch=0,this.recoilPitch=0,this.recoilYaw=0,this.breathPitch=0,this.breathYaw=0,this.fallVy=0,this.airJumpsUsed=0,this.sinceJump=10,this.jumpBuffer=0,this.jumpCutT=0,this.airCrouching=!1;const t=this.world.groundHit(this.pos,le.playerRadius,2.5);t&&(this.pos.y=t.point.y+.002,this.onGround=!0,this.coyote=le.coyoteTime)}addImpulse(e){this.vel.add(e),this.onGround=!1,this.vel.y=Math.max(this.vel.y,2.4)}setPosition(e,t,n){this.pos.set(e,t,n),this.viewY=t,this.vel.set(0,0,0)}eye(e){return e.copy(this.pos).add(fu.set(0,this.eyeCurrent,0))}}const cx=new E,fu=new E,pu=new E,mu={standard:"STANDARD FRAME",compact:"COMPACT FRAME",long:"LONG FRAME",heavy:"HEAVY FRAME",split:"SPLIT FRAME",angular:"ANGULAR FRAME",skeletal:"SKELETAL FRAME",bullpup:"BULLPUP FRAME"},hx={irons:"IRON SIGHTS",holo:"HOLO SIGHT",scope:"TELESCOPIC SCOPE",carry:"CARRY RAIL",orb:"ORB SIGHT",launcher:"UNDERBARREL",none:"SHAVED TOP"},dx={brake:"MUZZLE BRAKE",suppressor:"SUPPRESSOR",prongs:"TRIPLE PRONGS",spike:"SPIKE MUZZLE",coil:"PLASMA COIL",blade:"BAYONET",none:"FLUSH MUZZLE"},gu={solid:"SOLID STOCK",skeletal:"SKELETAL STOCK",folded:"FOLDED STOCK",twin:"TWIN RAILS",fin:"FIN STOCK",ring:"RING STOCK",none:"STOCKLESS"},yu={canister:"SIDE CANISTER",rail:"SIDE RAIL",fins:"SIDE FINS",chain:"SIDE CHAIN",orb:"SIDE ORB",spikes:"SIDE SPIKES",mag:"EXTENDED MAG"},ux={none:"",diamond:"DIAMOND CHARM",ring:"RING CHARM",bolt:"BOLT CHARM",drop:"DROP CHARM"},fx={plain:"CLEAN EDGE",serrated:"SERRATED EDGE",energy:"ENERGY EDGE",hook:"HOOK POINT",cleaver:"CLEAVER BLADE",twin:"TWIN BLADE"},px={frag:"FRAG SHELL",canister:"CANISTER SHELL",orb:"ORB SHELL",disc:"DISC SHELL",cluster:"CLUSTER SHELL"},mx={light:"LIGHT RECOIL",balanced:"BALANCED RECOIL",heavy:"HEAVY RECOIL"};function gx(i){let e=2166136261;for(let t=0;t<i.length;t++)e^=i.charCodeAt(t),e=Math.imul(e,16777619);return e>>>0}const vu=new Map;function gn(i,e){return i[e%i.length]}function ap(i){return i==="handgun"||i==="revolver"?"pistol":i==="knife"?"melee":i==="fists"?"fists":i==="grenade"?"grenade":"rifle"}function Tr(i,e){const t=e??i.weapon??"assault",n=`${i.id}|${t}`,s=vu.get(n);if(s)return s;const a=gx(`${i.id}|${i.name}|${t}|${i.finish??""}`),r=ap(t),o=b=>(a>>>b)%997,c=gn(r==="pistol"?["standard","compact","split","angular","heavy","skeletal"]:r==="melee"?["standard","angular","skeletal","heavy","split"]:["standard","compact","long","heavy","split","angular","skeletal","bullpup"],o(0)),h=r==="pistol"?gn(["irons","holo","orb","scope","none"],o(4)):r==="rifle"?gn(["irons","holo","scope","carry","orb","launcher"],o(4)):"none",d=gn(r==="pistol"?["brake","suppressor","spike","coil","none"]:r==="melee"?["blade","spike","none"]:["brake","suppressor","prongs","spike","coil","blade"],o(8)),u=gn(r==="pistol"?["none","ring","fin","folded"]:r==="melee"?["solid","ring","skeletal","none"]:["solid","skeletal","folded","twin","fin","ring","none"],o(12)),f=gn(r==="grenade"?["canister","fins","chain","orb","spikes"]:["canister","rail","fins","chain","orb","spikes","mag"],o(16)),g=gn(["none","none","diamond","ring","bolt","drop"],o(20)),y=gn(["plain","serrated","energy","hook","cleaver","twin"],o(24)),p=gn(["frag","canister","orb","disc","cluster"],o(28)),m=gn(["light","balanced","heavy"],o(32)),S={seed:a,frame:c,top:h,front:d,stock:u,side:f,charm:g,edge:y,shell:p,motion:m,audioPitch:.88+o(36)%25/100,accent:o(40)%3,detailCount:3+o(44)%5,lengthJitter:.9+o(48)%23/100,tilt:(o(52)%15-7)*.012,traits:[]},M=[mx[m]];return r==="melee"?(M.unshift(fx[y]),M.push(gu[u])):r==="fists"?(M.unshift("GAUNTLET FRAME"),M.push(yu[f])):r==="grenade"?(M.unshift(px[p]),M.push(yu[f])):(M.unshift(hx[h]),M.push(dx[d]),M.length<4&&M.push(gu[u])),g!=="none"&&M.push(ux[g]),mu[c]&&r!=="fists"&&r!=="grenade"&&M.length<5&&M.push(mu[c]),S.traits=M.filter(Boolean),vu.set(n,S),S}function yx(i,e=3,t){return Tr(i,t).traits.slice(0,e)}function vx(i){return ap(i)}const L={gold:new Pt({color:14264110,metalness:.52,roughness:.3,emissive:1774084,emissiveIntensity:1,flatShading:!0}),goldLight:new Pt({color:15977058,metalness:.5,roughness:.22,emissive:2234116,emissiveIntensity:1,flatShading:!0}),goldDark:new Pt({color:10252312,metalness:.58,roughness:.4,emissive:1182722,emissiveIntensity:1,flatShading:!0}),gunmetal:new Pt({color:2829619,metalness:.6,roughness:.4,flatShading:!0}),gunmetalLight:new Pt({color:4408910,metalness:.6,roughness:.45,flatShading:!0}),ceramic:new Pt({color:15921386,metalness:.05,roughness:.58,flatShading:!0}),ceramicShade:new Pt({color:14078922,metalness:.05,roughness:.66,flatShading:!0}),black:new Pt({color:921362,metalness:.6,roughness:.62,flatShading:!0}),purple:new Pt({color:7153881,metalness:.42,roughness:.34,flatShading:!0}),purpleDark:new Pt({color:3477614,metalness:.5,roughness:.5,flatShading:!0}),violetGlow:new Pt({color:9133302,emissive:5972406,emissiveIntensity:1.35,metalness:.25,roughness:.2,flatShading:!0}),steel:new Pt({color:13225170,metalness:.98,roughness:.16,flatShading:!0}),olive:new Pt({color:5004596,metalness:.32,roughness:.62,flatShading:!0}),wood:new Pt({color:7031339,metalness:.15,roughness:.7,flatShading:!0}),brass:new Pt({color:13214247,metalness:.95,roughness:.3,flatShading:!0}),cyan:new Pt({color:2282478,emissive:947344,emissiveIntensity:1.1,metalness:.4,roughness:.3,flatShading:!0}),red:new Pt({color:14753096,emissive:8917815,emissiveIntensity:1.2,metalness:.4,roughness:.35,flatShading:!0}),glass:new Pt({color:10148095,emissive:3108766,emissiveIntensity:1.6,metalness:.2,roughness:.08,transparent:!0,opacity:.85}),lens:new fn({color:11068671})},bu=new Map;function Da(i,e){let t=bu.get(i);return t||(t=e(),bu.set(i,t)),t}function z(i,e,t){return Da(`b${i}_${e}_${t}`,()=>new yt(i,e,t))}function Ke(i,e,t,n=12){return Da(`c${i}_${e}_${t}_${n}`,()=>new wr(i,e,t,n))}function $t(i,e,t=4,n=8,s=Math.PI*2){return Da(`t${i}_${e}_${t}_${n}_${s.toFixed(3)}`,()=>new Eh(i,e,t,n,s))}function jt(i,e,t=4){return Da(`k${i}_${e}_${t}`,()=>new Mh(i,e,t))}function ds(i,e=10,t=8){return Da(`s${i}_${e}_${t}`,()=>new Os(i,e,t))}function Ar(i){return Da(`o${i}`,()=>new _h(i,0))}function R(i,e,t=[0,0,0],n=[0,0,0],s){const a=new Ue(i,e);return a.position.set(t[0],t[1],t[2]),a.rotation.set(n[0],n[1],n[2]),a.frustumCulled=!1,a.castShadow=!1,a.receiveShadow=!1,a.matrixAutoUpdate=!0,s&&s.add(a),a}function ln(i,e,t,n,s=.34){const a=new Oe;return a.name="vm-arms",a.position.set(t[0],t[1],t[2]),a.rotation.set(n[0],n[1],n[2]),R(z(.082,.088,s),L.ceramic,[0,-.04,s*.5+.045],[0,0,0],a),R(z(.086,.03,.035),L.ceramicShade,[0,-.005,.055],[0,0,0],a),R(z(.076,.085,.1),L.ceramic,[0,.01,-.02],[0,0,0],a),R(z(.03,.05,.05),L.ceramic,[e*.052,.015,-.045],[0,0,e*.3],a),i.add(a),a}function bx(){const e=document.createElement("canvas");e.width=e.height=64;const t=e.getContext("2d"),n=t.createRadialGradient(64/2,64/2,1,64/2,64/2,64/2);n.addColorStop(0,"rgba(255,255,255,1)"),n.addColorStop(.22,"rgba(255,235,170,0.98)"),n.addColorStop(.5,"rgba(255,170,60,0.55)"),n.addColorStop(1,"rgba(255,120,20,0)"),t.fillStyle=n,t.fillRect(0,0,64,64),t.globalCompositeOperation="lighter",t.strokeStyle="rgba(255,240,190,0.9)";for(let a=0;a<4;a++){t.beginPath(),t.lineWidth=a%2===0?3:1.5;const r=a*Math.PI/2+Math.PI/4;t.moveTo(64/2-Math.cos(r)*64*.48,64/2-Math.sin(r)*64*.48),t.lineTo(64/2+Math.cos(r)*64*.48,64/2+Math.sin(r)*64*.48),t.stroke()}const s=new _i(e);return s.colorSpace=zt,s}let $l=null;const Ro=new fn({color:16767370,transparent:!0,opacity:.95,blending:ns,depthWrite:!1,depthTest:!1,side:Un,toneMapped:!1}),xx=new Pn(1,1);function Fs(i,e,t=.2){$l||($l=bx()),Ro.map=$l,Ro.needsUpdate=!0;const n=new Oe;n.position.copy(e);for(let s=0;s<2;s++){const a=R(xx,Ro,[0,0,0],[0,0,s*Math.PI/2]);a.scale.setScalar(t),a.renderOrder=999,a.frustumCulled=!1,n.add(a)}return n.visible=!1,n.renderOrder=999,i.add(n),n}function Sx(){const i=new Oe;i.name="vm-assault",R(z(.098,.115,.3),L.gold,[0,.02,-.1],[0,0,0],i),R(z(.106,.045,.26),L.goldLight,[0,.085,-.12],[0,0,0],i),R(z(.052,.022,.3),L.goldDark,[0,.108,-.13],[0,0,0],i);for(let a=0;a<5;a++)R(z(.058,.012,.016),L.goldDark,[0,.122,-.02-a*.05],[0,0,0],i);R(z(.046,.03,.032),L.goldDark,[0,.135,-.01],[0,0,0],i),R(z(.008,.017,.03),L.black,[-.012,.148,-.01],[0,0,0],i),R(z(.008,.017,.03),L.black,[.012,.148,-.01],[0,0,0],i),R(z(.09,.095,.2),L.gold,[0,.035,-.32],[0,0,0],i),R(z(.05,.06,.16),L.goldLight,[0,.075,-.3],[0,0,0],i);for(let a=0;a<3;a++)R(z(.094,.012,.018),L.goldDark,[0,0,-.27-a*.045],[0,0,0],i);R(z(.062,.068,.12),L.gold,[0,.045,-.43],[.06,0,0],i),R(Ke(.019,.021,.2,12),L.goldLight,[0,.05,-.54],[Math.PI/2,0,0],i),R(Ke(.03,.033,.055,12),L.gold,[0,.05,-.65],[Math.PI/2,0,0],i),R(Ke(.026,.026,.012,12),L.black,[0,.05,-.678],[Math.PI/2,0,0],i);const e=R($t(.042,.011,4,8),L.goldLight,[0,.115,-.36],[0,0,0],i);e.rotation.z=Math.PI/8,R(z(.008,.058,.008),L.gold,[0,.115,-.36],[0,0,0],i),R(z(.03,.03,.02),L.goldDark,[0,.07,-.36],[0,0,0],i);const t=new Oe;t.position.set(0,-.055,-.115),R(z(.052,.12,.085),L.gold,[0,-.055,0],[0,0,0],t),R(z(.05,.1,.08),L.goldDark,[0,-.15,.022],[-.28,0,0],t),R(z(.058,.02,.095),L.goldLight,[0,-.2,.05],[-.28,0,0],t),i.add(t);const n={obj:t,base:t.position.clone()};R(z(.05,.145,.062),L.goldDark,[0,-.085,.035],[-.3,0,0],i),R(z(.054,.025,.07),L.goldLight,[0,-.155,.06],[-.3,0,0],i),R($t(.034,.006,4,10,Math.PI*1.25),L.gold,[0,-.055,-.028],[0,0,-.25],i),R(z(.009,.026,.009),L.gold,[0,-.05,-.045],[.3,0,0],i),R(z(.055,.105,.16),L.gold,[0,.002,.15],[.04,0,0],i),R(z(.06,.035,.05),L.goldLight,[0,.06,.1],[0,0,0],i),R(z(.058,.09,.035),L.goldDark,[0,-.01,.235],[0,0,0],i),R(z(.03,.03,.05),L.goldDark,[0,-.03,.1],[0,0,0],i),R(z(.012,.04,.07),L.black,[.05,.045,-.06],[0,0,0],i),R(z(.03,.014,.024),L.goldLight,[.055,.075,.01],[0,0,0],i),ln(i,1,[.035,-.125,.06],[.55,-.12,-.08],.33),ln(i,-1,[-.005,-.02,-.31],[.72,.22,.35],.3);const s=Fs(i,new E(0,.05,-.69),.22);return{group:i,isMelee:!1,canAds:!0,sight:new E(0,.138,-.06),muzzle:new E(0,.05,-.69),eject:new E(.055,.05,-.05),mag:n,flash:s}}function Mx(){const i=new Oe;i.name="vm-sniper",R(z(.085,.1,.36),L.gunmetal,[0,.015,-.1],[0,0,0],i),R(z(.07,.03,.34),L.gunmetalLight,[0,.07,-.11],[0,0,0],i),R(Ke(.019,.023,.46,12),L.gunmetal,[0,.045,-.5],[Math.PI/2,0,0],i),R(Ke(.03,.03,.07,12),L.black,[0,.045,-.75],[Math.PI/2,0,0],i);for(let s=0;s<3;s++)R(z(.065,.012,.018),L.gunmetalLight,[0,.045,-.71-s*.025],[0,0,0],i);R(z(.075,.07,.26),L.gunmetalLight,[0,.02,-.35],[0,0,0],i),R(z(.082,.018,.24),L.black,[0,-.012,-.35],[0,0,0],i),R(Ke(.008,.008,.22,6),L.gunmetal,[-.035,.005,-.44],[.5,0,.25],i),R(Ke(.008,.008,.22,6),L.gunmetal,[.035,.005,-.44],[.5,0,-.25],i),R(z(.036,.045,.045),L.black,[0,.115,-.16],[0,0,0],i),R(z(.036,.045,.045),L.black,[0,.115,-.29],[0,0,0],i),R(Ke(.048,.044,.24,14),L.gunmetal,[0,.165,-.22],[Math.PI/2,0,0],i),R(Ke(.056,.05,.05,14),L.black,[0,.165,-.09],[Math.PI/2,0,0],i),R(Ke(.058,.058,.02,14),L.gunmetalLight,[0,.165,-.345],[Math.PI/2,0,0],i),R(Ke(.05,.05,.006,16),L.lens,[0,.165,-.352],[Math.PI/2,0,0],i),R(Ke(.03,.03,.026,10),L.gunmetalLight,[0,.212,-.22],[0,0,0],i),R(Ke(.03,.03,.026,10),L.gunmetalLight,[0,.118,-.22],[0,0,0],i),R(z(.02,.012,.05),L.black,[.058,.19,-.2],[0,0,.3],i),R(Ke(.012,.012,.09,8),L.steel,[.06,.045,.04],[0,0,Math.PI/2],i),R(ds(.018,8,6),L.black,[.105,.045,.04],[0,0,0],i);const e=new Oe;e.position.set(0,-.05,-.12),R(z(.055,.09,.09),L.gunmetal,[0,-.03,0],[0,0,0],e),R(z(.058,.02,.095),L.black,[0,-.085,0],[0,0,0],e),i.add(e);const t={obj:e,base:e.position.clone()};R(z(.048,.13,.06),L.gunmetal,[0,-.075,.04],[-.28,0,0],i),R($t(.032,.006,4,10,Math.PI*1.2),L.gunmetal,[0,-.045,-.025],[0,0,-.2],i),R(z(.06,.12,.22),L.gunmetalLight,[0,0,.2],[.03,0,0],i),R(z(.062,.05,.09),L.black,[0,.075,.16],[0,0,0],i),R(z(.058,.12,.03),L.black,[0,-.02,.315],[0,0,0],i),R($t(.02,.005,4,8),L.gunmetal,[0,-.06,.22],[0,Math.PI/2,0],i),ln(i,1,[.03,-.115,.07],[.6,-.1,-.08],.33),ln(i,-1,[-.005,-.03,-.33],[.75,.2,.32],.3);const n=Fs(i,new E(0,.045,-.79),.24);return{group:i,isMelee:!1,canAds:!0,sight:new E(0,.165,-.09),muzzle:new E(0,.045,-.79),eject:new E(.058,.06,.02),mag:t,flash:n}}function _x(){const i=new Oe;i.name="vm-shotgun",R(z(.095,.105,.28),L.gunmetal,[0,.01,-.06],[0,0,0],i),R(z(.1,.03,.24),L.ceramic,[0,.075,-.08],[0,0,0],i),R(Ke(.028,.03,.5,12),L.gunmetal,[0,.045,-.38],[Math.PI/2,0,0],i),R(Ke(.032,.032,.035,12),L.black,[0,.045,-.625],[Math.PI/2,0,0],i),R(Ke(.021,.021,.42,10),L.gunmetalLight,[0,-.005,-.36],[Math.PI/2,0,0],i),R(Ke(.024,.024,.03,10),L.black,[0,-.005,-.575],[Math.PI/2,0,0],i),R(z(.085,.075,.16),L.black,[0,0,-.33],[0,0,0],i);for(let n=0;n<4;n++)R(z(.088,.008,.016),L.gunmetalLight,[0,0,-.27-n*.04],[0,0,0],i);R(ds(.009,6,5),L.brass,[0,.075,-.6],[0,0,0],i);for(let n=0;n<3;n++)R(Ke(.015,.015,.055,8),L.brass,[.055,0,-.1-n*.06],[Math.PI/2,0,0],i),R(Ke(.016,.016,.01,8),L.red,[.055,0,-.074-n*.06],[Math.PI/2,0,0],i);const e=new Oe;e.position.set(0,-.045,-.08),R(z(.05,.02,.08),L.steel,[0,0,0],[0,0,0],e),i.add(e),R(z(.05,.14,.065),L.wood,[0,-.075,.06],[-.3,0,0],i),R($t(.032,.007,4,10,Math.PI*1.2),L.gunmetal,[0,-.04,-.015],[0,0,-.2],i),R(z(.07,.11,.24),L.wood,[0,-.01,.22],[.08,0,0],i),R(z(.072,.04,.14),L.gunmetalLight,[0,.04,.24],[.08,0,0],i),R(z(.074,.13,.035),L.black,[0,-.035,.35],[0,0,0],i),ln(i,1,[.035,-.12,.08],[.6,-.1,-.08],.32),ln(i,-1,[-.01,-.025,-.34],[.7,.2,.3],.3);const t=Fs(i,new E(0,.045,-.65),.3);return{group:i,isMelee:!1,canAds:!0,sight:new E(0,.083,-.1),muzzle:new E(0,.045,-.65),eject:new E(.06,.03,-.02),flash:t}}function wx(){const i=new Oe;i.name="vm-burst",R(z(.092,.12,.32),L.ceramic,[0,.02,-.08],[0,0,0],i),R(z(.098,.035,.26),L.cyan,[0,.075,-.1],[0,0,0],i),R(z(.05,.035,.16),L.gunmetal,[0,.12,-.06],[0,0,0],i),R(z(.018,.045,.02),L.gunmetal,[0,.1,.01],[0,0,0],i),R(z(.018,.045,.02),L.gunmetal,[0,.1,-.13],[0,0,0],i),R(z(.07,.08,.18),L.gunmetal,[0,.03,-.3],[0,0,0],i),R(Ke(.017,.019,.2,10),L.gunmetalLight,[0,.04,-.48],[Math.PI/2,0,0],i),R(Ke(.028,.03,.05,10),L.cyan,[0,.04,-.575],[Math.PI/2,0,0],i);for(let s=0;s<3;s++)R(z(.074,.014,.016),L.black,[0,.055,-.26-s*.035],[0,0,0],i);R(z(.03,.045,.03),L.gunmetal,[0,.105,-.22],[0,0,0],i),R(z(.006,.02,.006),L.red,[0,.125,-.22],[0,0,0],i);const e=new Oe;e.position.set(0,-.05,-.105),R(z(.058,.15,.08),L.gunmetal,[0,-.06,0],[0,0,0],e),R(z(.06,.025,.085),L.cyan,[0,-.14,0],[0,0,0],e),i.add(e);const t={obj:e,base:e.position.clone()};R(z(.05,.135,.062),L.gunmetal,[0,-.08,.05],[-.3,0,0],i),R($t(.032,.006,4,10,Math.PI*1.2),L.gunmetal,[0,-.045,-.02],[0,0,-.2],i),R(z(.055,.1,.18),L.ceramic,[0,0,.17],[.03,0,0],i),R(z(.058,.035,.05),L.cyan,[0,.055,.13],[0,0,0],i),R(z(.056,.11,.03),L.gunmetal,[0,-.01,.26],[0,0,0],i),ln(i,1,[.035,-.125,.07],[.6,-.1,-.08],.33),ln(i,-1,[-.005,-.02,-.3],[.75,.2,.33],.3);const n=Fs(i,new E(0,.04,-.605),.22);return{group:i,isMelee:!1,canAds:!0,sight:new E(0,.135,-.2),muzzle:new E(0,.04,-.605),eject:new E(.055,.055,0),mag:t,flash:n}}function Ex(){const i=new Oe;i.name="vm-handgun",R(z(.042,.058,.2),L.ceramic,[0,.05,-.07],[0,0,0],i),R(z(.044,.024,.19),L.gunmetal,[0,.086,-.075],[0,0,0],i),R(z(.036,.03,.17),L.gunmetalLight,[0,.033,-.075],[0,0,0],i),R(Ke(.011,.011,.03,8),L.steel,[0,.05,-.175],[Math.PI/2,0,0],i),R(z(.008,.012,.008),L.black,[0,.102,-.155],[0,0,0],i),R(z(.03,.012,.01),L.black,[0,.102,.02],[0,0,0],i);for(let s=0;s<4;s++)R(z(.045,.03,.006),L.gunmetalLight,[0,.062,.01+s*.012],[0,0,0],i);R(z(.04,.135,.062),L.gunmetal,[0,-.055,.035],[-.22,0,0],i);for(let s=0;s<4;s++)R(z(.042,.008,.05),L.black,[0,-.03-s*.025,.042],[-.22,0,0],i);R(z(.044,.016,.07),L.cyan,[0,-.115,.055],[-.22,0,0],i),R($t(.026,.006,4,10,Math.PI*1.2),L.gunmetal,[0,-.01,-.02],[0,0,-.2],i);const e=new Oe;e.position.set(0,-.12,.05),R(z(.038,.02,.055),L.gunmetalLight,[0,0,0],[0,0,0],e),i.add(e);const t={obj:e,base:e.position.clone()};ln(i,1,[.02,-.11,.055],[.55,-.08,-.08],.32),ln(i,-1,[-.01,-.12,.02],[.7,.35,.35],.3);const n=Fs(i,new E(0,.05,-.19),.16);return{group:i,isMelee:!1,canAds:!0,sight:new E(0,.105,0),muzzle:new E(0,.05,-.19),eject:new E(.03,.07,-.02),mag:t,flash:n}}function Tx(){const i=new Oe;i.name="vm-revolver",R(z(.045,.07,.16),L.gunmetal,[0,.04,-.02],[0,0,0],i),R(z(.038,.045,.2),L.steel,[0,.055,-.2],[0,0,0],i),R(z(.024,.02,.19),L.gunmetalLight,[0,.03,-.2],[0,0,0],i),R(Ke(.012,.012,.015,8),L.black,[0,.065,-.305],[Math.PI/2,0,0],i),R(z(.01,.02,.012),L.goldLight,[0,.086,-.295],[0,0,0],i),R(Ke(.045,.045,.095,6),L.gunmetalLight,[0,.035,.015],[Math.PI/2,0,0],i);for(let t=0;t<6;t++){const n=t/6*Math.PI*2;R(Ke(.008,.008,.012,6),L.black,[Math.cos(n)*.032,.035+Math.sin(n)*.032,.058],[Math.PI/2,0,0],i)}R(z(.022,.04,.03),L.gunmetal,[0,.085,.1],[-.5,0,0],i),R(z(.042,.14,.065),L.wood,[0,-.055,.085],[-.32,0,0],i),R(z(.046,.02,.07),L.brass,[0,-.12,.105],[-.32,0,0],i),R($t(.026,.006,4,10,Math.PI*1.15),L.gunmetal,[0,-.01,.005],[0,0,-.2],i),R(z(.008,.03,.008),L.steel,[0,-.005,.01],[.25,0,0],i),ln(i,1,[.02,-.115,.095],[.55,-.08,-.08],.33),ln(i,-1,[-.015,-.13,.06],[.72,.35,.35],.3);const e=Fs(i,new E(0,.065,-.31),.18);return{group:i,isMelee:!1,canAds:!0,sight:new E(0,.088,-.28),muzzle:new E(0,.065,-.31),eject:new E(.03,.07,.02),flash:e}}function xu(){const i=new Oe;R(z(.13,.15,.36),L.ceramic,[0,-.02,.2],[.06,0,0],i),R(z(.135,.035,.05),L.ceramicShade,[0,.02,.02],[.06,0,0],i),R(z(.155,.17,.17),L.purple,[0,.03,-.06],[-.15,0,0],i),R(z(.16,.045,.15),L.purpleDark,[0,-.04,-.07],[-.15,0,0],i),R(z(.17,.03,.02),L.black,[0,.09,-.1],[-.15,0,0],i),R(z(.17,.03,.02),L.black,[0,.09,-.02],[-.15,0,0],i),R(z(.17,.03,.02),L.black,[0,.09,.06],[-.15,0,0],i),R(Ar(.035),L.violetGlow,[0,.055,-.145],[.2,0,0],i).scale.set(1,1.25,.55),R(z(.15,.06,.05),L.purpleDark,[0,.055,-.16],[-.15,0,0],i);const t=[];for(let n=0;n<3;n++){const s=R(jt(.018,.19,4),L.black,[-.05+n*.05,.13,-.18],[-.45,0,0],i);s.scale.set(1,1,.55),t.push(s),R(z(.018,.03,.03),L.purpleDark,[-.05+n*.05,.075,-.18],[0,0,0],i)}return R(jt(.014,.09,4),L.black,[.085,.09,-.06],[0,0,-.5],i),R(jt(.014,.09,4),L.black,[-.085,.09,-.06],[0,0,.5],i),{group:i,claws:t}}function Ax(){const i=new Oe;i.name="vm-fists";const e=xu();e.group.position.set(-.19,-.055,-.02),e.group.rotation.set(.05,.34,.08),i.add(e.group);const t=xu();return t.group.position.set(.19,-.055,-.02),t.group.rotation.set(.05,-.34,-.08),i.add(t.group),{group:i,isMelee:!0,canAds:!1,sight:new E(0,0,0),muzzle:new E(0,0,-.3),eject:new E(0,0,0),punchHands:[e.group,t.group],pose:{pos:new E(0,-.03,-.4),rot:new Zt(0,0,0,"YXZ")}}}function Rx(){const i=new Oe;i.name="vm-knife",R(z(.038,.05,.14),L.black,[0,0,0],[0,0,0],i),R(z(.045,.055,.02),L.gunmetalLight,[0,0,-.07],[0,0,0],i),R(z(.11,.016,.022),L.steel,[0,0,-.085],[0,0,0],i),R(z(.028,.008,.26),L.steel,[0,.004,-.22],[0,0,0],i),R(z(.03,.02,.2),L.ceramicShade,[0,.012,-.2],[0,0,0],i),R(jt(.014,.08,4),L.steel,[0,.004,-.38],[Math.PI/2,0,0],i);for(let e=0;e<5;e++)R(z(.006,.012,.012),L.gunmetal,[-.014,.012,-.12-e*.03],[0,0,0],i);return R(z(.042,.045,.03),L.gunmetal,[0,0,.075],[0,0,0],i),ln(i,1,[0,-.075,.05],[.5,-.05,-.05],.33),ln(i,-1,[-.11,-.12,-.08],[.7,.35,.4],.3),{group:i,isMelee:!0,canAds:!1,sight:new E(0,0,0),muzzle:new E(0,.004,-.4),eject:new E(0,0,0),pose:{pos:new E(.13,-.22,-.42),rot:new Zt(.1,.16,.02,"YXZ")}}}function Cx(){const i=new Oe;i.name="vm-grenade";const e=new Oe;e.position.set(0,.115,-.02),R(ds(.062,12,10),L.olive,[0,0,0],[0,0,0],e),R(Ke(.064,.064,.016,12),L.gunmetal,[0,.022,0],[0,0,0],e),R(Ke(.064,.064,.016,12),L.gunmetal,[0,-.022,0],[0,0,0],e),R(Ke(.03,.034,.03,10),L.gunmetalLight,[0,.065,0],[0,0,0],e),R(z(.018,.005,.09),L.steel,[.02,.075,-.03],[.1,0,0],e),R($t(.022,.004,4,10),L.brass,[.035,.08,.005],[Math.PI/2,0,0],e);for(let t=0;t<6;t++){const n=t/6*Math.PI*2;R(z(.012,.05,.012),L.gunmetal,[Math.cos(n)*.058,0,Math.sin(n)*.058],[0,0,0],e)}return i.add(e),ln(i,1,[0,-.02,.02],[.35,-.05,-.05],.34),ln(i,-1,[-.13,-.1,-.02],[.6,.4,.45],.3),{group:i,isMelee:!1,canAds:!1,sight:new E(0,0,0),muzzle:new E(0,.115,-.04),eject:new E(0,0,0),pose:{pos:new E(.16,-.24,-.42),rot:new Zt(.02,.2,.02,"YXZ")}}}function Px(){const i=new Oe;i.name="vm-energy";const e=n=>{const s=new Oe;s.position.x=n*.075,s.scale.setScalar(.76),s.rotation.z=-n*.05,R(z(.05,.062,.24),L.purple,[0,.055,-.06],[0,0,0],s),R(z(.052,.018,.225),L.violetGlow,[0,.092,-.06],[0,0,0],s),R(z(.03,.03,.05),L.purpleDark,[0,.032,-.19],[0,0,0],s),R(Ke(.014,.012,.035,8),L.cyan,[0,.06,-.205],[Math.PI/2,0,0],s),R(z(.006,.02,.2),L.cyan,[n*.027,.062,-.06],[0,0,0],s),R(z(.007,.004,.16),L.cyan,[n*.016,.103,-.08],[0,0,0],s),R(z(.012,.02,.05),L.purpleDark,[0,.115,0],[0,0,0],s),R(z(.045,.05,.014),L.purpleDark,[0,.052,.052],[0,0,0],s),R(z(.022,.012,.006),L.cyan,[0,.062,.06],[0,0,0],s),R($t(.018,.004,4,8,Math.PI*1.2),L.violetGlow,[0,.06,-.195],[Math.PI/2,0,0],s),R(z(.045,.14,.062),L.purpleDark,[0,-.06,.04],[-.22,0,0],s),R(z(.03,.055,.05),L.cyan,[0,-.045,.075],[-.22,0,0],s),R(z(.008,.014,.008),L.cyan,[0,.112,-.145],[0,0,0],s),R(z(.03,.012,.01),L.black,[0,.105,.03],[0,0,0],s),ln(s,n,[n*.02,-.11,.06],[.55,-n*.08,-n*.08],.32),i.add(s)};e(1),e(-1);const t=Fs(i,new E(.085,.06,-.225),.15);return{group:i,isMelee:!1,canAds:!0,sight:new E(0,.108,0),muzzle:new E(.085,.06,-.225),eject:new E(.085,.07,-.02),flash:t,pose:{pos:new E(.205,-.29,-.45),rot:new Zt(.06,.17,-.02,"YXZ")}}}const Lx={assault:{top:[0,.15,-.16],front:[0,.05,-.57],rear:[0,.01,.23],side:[.068,.03,-.13],body:[0,.02,-.1]},sniper:{top:[0,.215,-.2],front:[0,.045,-.59],rear:[0,.02,.29],side:[.064,.02,-.14],body:[0,.02,-.1]},shotgun:{top:[0,.1,-.11],front:[0,.045,-.53],rear:[0,0,.32],side:[.07,0,-.1],body:[0,.01,-.07]},burst:{top:[0,.145,-.08],front:[0,.04,-.5],rear:[0,0,.25],side:[.064,.02,-.1],body:[0,.02,-.08]},handgun:{top:[0,.105,-.01],front:[0,.05,-.18],rear:[0,.05,.07],side:[.048,.04,-.03],body:[0,.05,-.07]},revolver:{top:[0,.095,-.03],front:[0,.065,-.29],rear:[0,.07,.11],side:[.048,.04,.02],body:[0,.04,-.02]},energy:{top:[.075,.11,-.07],front:[.075,.06,-.215],rear:[.075,.05,.06],side:[.128,.06,-.05],body:[.075,.05,-.06]},fists:{top:[0,.12,-.06],front:[0,.06,-.17],rear:[0,.05,.14],side:[.09,.06,-.06],body:[0,.04,-.06]},knife:{top:[0,.04,-.15],front:[0,.01,-.31],rear:[0,0,.08],side:[.035,0,-.12],body:[0,0,-.12]},grenade:{top:[0,.15,-.02],front:[0,.06,.04],rear:[0,.1,.04],side:[.07,.11,-.02],body:[0,.11,-.02]}};function rr(i){if(i)for(const e of[...i.children])i.remove(e)}function hi(i){return[L.goldLight,L.steel,L.brass,L.cyan][i.accent%4]}function $i(i){return[L.gunmetal,L.purpleDark,L.black][i.accent%3]}function Zo(i,e,t,n=1){const s=hi(e),a=2+e.seed%3;for(let r=0;r<a;r++){const o=(e.seed>>>r*5+3)%7/7-.5,l=(e.seed>>>r*3+9)%5/5,c=(.007+(e.seed>>>r*6+1)%3*.003)*n;R(z(c,.009*n,.022*n),s,[t[0]+o*.06*n,t[1]+.035*n,t[2]+(.04-l*.11)*n],[0,0,o*.2],i)}}function Ix(i,e,t){const n=hi(e),s=$i(e);if(e.frame==="heavy")R(z(.035,.07,.2),n,[t.body[0]-.065,t.body[1]-.01,t.body[2]-.02],[0,0,.04],i),R(z(.035,.07,.2),n,[t.body[0]+.065,t.body[1]-.01,t.body[2]-.02],[0,0,-.04],i);else if(e.frame==="split")R(z(.018,.06,.08),n,[t.body[0]-.065,t.body[1]+.015,t.body[2]-.04],[0,0,.1],i),R(z(.018,.06,.08),s,[t.body[0]+.065,t.body[1]+.015,t.body[2]-.04],[0,0,-.1],i);else if(e.frame==="angular")R(jt(.055,.1,4),n,[t.body[0],t.body[1]+.02,t.body[2]-.03],[Math.PI/2,0,0],i).scale.set(1,1,.45);else if(e.frame==="skeletal")for(let a=-1;a<=1;a++)R(z(.012,.012,.23),n,[t.body[0]+a*.045,t.body[1]+.055,t.body[2]-.02],[0,0,0],i);else e.frame==="compact"?R(z(.04,.055,.08),s,[t.body[0]-.06,t.body[1],t.body[2]-.02],[0,0,.08],i):e.frame==="long"?R(z(.028,.022,.12),n,[t.body[0],t.body[1]+.07,t.body[2]-.05],[0,0,0],i):e.frame==="bullpup"&&R(z(.055,.07,.14),s,[0,t.body[1]-.01,t.body[2]+.12],[0,0,0],i)}function kx(i,e,t){if(e.top==="none")return;const n=hi(e),s=$i(e),[a,r,o]=t.top;switch(e.top){case"scope":R(Ke(.026,.03,.14,8),s,[a,r+.02,o],[Math.PI/2,0,0],i),R(Ke(.035,.032,.025,8),n,[a,r+.02,o-.09],[Math.PI/2,0,0],i),R(Ke(.018,.018,.006,8),L.lens,[a,r+.02,o-.105],[Math.PI/2,0,0],i),R(z(.012,.018,.035),s,[a-.025,r+.01,o],[0,0,0],i),R(z(.012,.018,.035),s,[a+.025,r+.01,o],[0,0,0],i);break;case"holo":R(z(.055,.02,.075),s,[a,r+.012,o],[0,0,0],i),R(z(.04,.025,.008),L.glass,[a,r+.033,o-.02],[0,0,0],i),R(z(.046,.006,.015),n,[a,r+.02,o+.035],[0,0,0],i);break;case"carry":R(z(.06,.014,.2),s,[a,r+.005,o],[0,0,0],i),R(z(.016,.035,.022),n,[a,r-.015,o-.075],[0,0,0],i),R(z(.016,.035,.022),n,[a,r-.015,o+.075],[0,0,0],i);break;case"orb":R(ds(.032,8,6),L.cyan,[a,r+.02,o],[0,0,0],i),R($t(.042,.006,4,10),n,[a,r+.02,o],[0,0,0],i),R(z(.012,.03,.012),s,[a,r-.01,o],[0,0,0],i);break;case"launcher":R(Ke(.025,.025,.13,8),s,[a,r-.09,o-.03],[Math.PI/2,0,0],i),R(Ke(.031,.031,.025,8),n,[a,r-.09,o-.1],[Math.PI/2,0,0],i),R(z(.02,.025,.045),n,[a,r-.065,o+.01],[0,0,0],i);break;default:R(z(.04,.012,.06),s,[a,r,o],[0,0,0],i);for(let l=-1;l<=1;l++)R(z(.008,.028,.008),n,[a+l*.022,r+.015,o-.01],[0,0,0],i)}}function Dx(i,e,t){if(e.front==="none")return;const n=hi(e),s=$i(e),[a,r,o]=t.front;switch(e.front){case"suppressor":R(Ke(.032,.036,.2,10),s,[a,r,o-.04],[Math.PI/2,0,0],i);for(let l=0;l<3;l++)R($t(.036,.005,4,8),n,[a,r,o-.08-l*.045],[Math.PI/2,0,0],i);break;case"brake":R(z(.07,.07,.07),n,[a,r,o-.02],[0,0,0],i);for(let l=0;l<3;l++)R(z(.076,.012,.012),L.black,[a,r,o-.028-l*.018],[0,0,0],i);break;case"prongs":R(Ke(.035,.042,.06,6),s,[a,r,o-.02],[Math.PI/2,0,0],i);for(let l=-1;l<=1;l++)R(jt(.012,.1,4),n,[a+l*.022,r,o-.09],[Math.PI/2,0,0],i);break;case"spike":R(jt(.044,.15,4),n,[a,r,o-.07],[Math.PI/2,0,0],i),R(Ke(.03,.04,.045,6),s,[a,r,o-.01],[Math.PI/2,0,0],i);break;case"coil":R(Ke(.04,.04,.09,10),s,[a,r,o-.02],[Math.PI/2,0,0],i);for(let l=0;l<3;l++)R($t(.044,.009,4,10),L.cyan,[a,r,o-.04-l*.025],[Math.PI/2,0,0],i);break;case"blade":R(z(.012,.075,.17),n,[a-.04,r+.015,o-.04],[.15,0,0],i),R(jt(.02,.1,3),L.steel,[a-.045,r+.02,o-.16],[Math.PI/2,0,0],i);break}}function Nx(i,e,t){if(e.stock==="none")return;const n=hi(e),s=$i(e),[a,r,o]=t.rear;switch(e.stock){case"solid":R(z(.06,.075,.14),n,[a,r,o+.04],[.02,0,0],i),R(z(.066,.025,.045),s,[a,r-.04,o+.1],[0,0,0],i);break;case"skeletal":for(let l=-1;l<=1;l+=2)R(z(.012,.012,.17),n,[a+l*.026,r+.015,o+.05],[.08,0,0],i);R(z(.06,.065,.022),s,[a,r,o+.14],[.08,0,0],i);break;case"folded":R(z(.045,.055,.11),s,[a+.025,r+.02,o+.03],[.15,.28,0],i),R($t(.022,.006,4,8),n,[a+.005,r,o],[0,Math.PI/2,0],i);break;case"twin":for(let l=-1;l<=1;l+=2)R(z(.014,.014,.18),n,[a+l*.03,r+.005,o+.06],[0,0,0],i);R(z(.05,.07,.035),s,[a,r,o+.14],[0,0,0],i);break;case"fin":R(jt(.05,.16,3),n,[a,r+.02,o+.09],[Math.PI/2,0,0],i).scale.set(.5,1,1);break;case"ring":R($t(.042,.008,4,12),n,[a,r+.01,o+.07],[0,Math.PI/2,0],i),R(z(.012,.05,.1),s,[a,r,o+.04],[0,0,0],i);break}}function Ux(i,e,t){const n=hi(e),s=$i(e),[a,r,o]=t.side;switch(e.side){case"canister":R(Ke(.026,.026,.11,8),L.cyan,[a,r-.03,o],[0,0,Math.PI/2],i),R(Ke(.03,.03,.018,8),n,[a+.045,r-.03,o],[0,0,Math.PI/2],i),R(z(.03,.02,.025),s,[a-.04,r-.03,o],[0,0,0],i);break;case"rail":R(z(.018,.012,.15),s,[a,r-.02,o],[0,0,0],i);for(let l=0;l<e.detailCount-2;l++)R(z(.02,.012,.012),n,[a,r-.02,o-.05+l*.025],[0,0,0],i);break;case"fins":for(let l=0;l<e.detailCount-2;l++)R(jt(.018,.07,3),n,[a+.02,r-.015,o-.05+l*.035],[0,0,-.45],i);break;case"chain":for(let l=0;l<3;l++)R($t(.018,.005,4,8),n,[a+.01,r-.035,o-.03+l*.03],[0,Math.PI/2,0],i);break;case"orb":R(ds(.027,8,6),L.cyan,[a+.015,r-.025,o],[0,0,0],i),R($t(.038,.006,4,8),n,[a+.015,r-.025,o],[0,Math.PI/2,0],i);break;case"spikes":for(let l=0;l<e.detailCount-2;l++)R(jt(.016,.06,4),n,[a+.025,r-.02,o-.05+l*.04],[0,0,-.9],i);break;case"mag":R(z(.038,.11,.07),n,[a+.02,r-.09,o+.02],[-.18,0,0],i),R(z(.042,.02,.076),s,[a+.02,r-.15,o+.03],[-.18,0,0],i);break}}function Ox(i,e,t){if(e.charm==="none")return;const n=hi(e),[s,a,r]=t.side,o=s+.01,l=a-.09,c=r-.01;switch(R(z(.005,.055,.005),n,[o,l+.03,c],[0,0,0],i),e.charm){case"diamond":R(Ar(.018),n,[o,l,c],[0,0,0],i);break;case"ring":R($t(.017,.004,4,8),n,[o,l,c],[0,Math.PI/2,0],i);break;case"bolt":R(jt(.012,.04,3),n,[o,l-.01,c],[0,0,.25],i);break;case"drop":R(ds(.015,6,5),L.cyan,[o,l,c],[0,0,0],i).scale.set(.8,1.4,.8);break}}function Fx(i,e,t,n){const s=hi(e),a=$i(e),r=n==="handgun"||n==="revolver"?.55:n==="energy"?.82:1,o=1+(e.lengthJitter-1)*.8,[l,c,h]=t.body,d=.1*r,u=(e.frame==="heavy"?.115:e.frame==="compact"?.075:.09)*r,f=(e.frame==="long"?.28:e.frame==="compact"?.17:.235)*r*o,g=d*.43,y=h-f*.18;if(e.frame==="heavy"){for(const p of[-1,1])R(z(.026*r,u,f),s,[l+p*g,c+.018,y],[0,0,p*.06],i),R(z(.018*r,.022,f*.8),a,[l+p*(g+.02*r),c+u*.55,y],[0,0,0],i);R(z(d*.84,.026,f*.9),a,[l,c+u*.85,y],[0,0,0],i)}else if(e.frame==="long"){R(z(d*.9,.018,f),a,[l,c+u*.85,y],[0,0,0],i),R(z(d*.8,.016,f*.76),s,[l,c+u*1.02,y-.01],[0,0,0],i);for(const p of[-1,1])R(z(.012,.05,f*.7),s,[l+p*g,c+.015,y],[0,0,0],i)}else if(e.frame==="compact")for(const p of[-1,1])R(z(.034*r,u*1.15,f*.72),a,[l+p*g,c+.015,y],[0,0,p*.2],i),R(z(.012,.012,f*.8),s,[l+p*g,c+u*.55,y],[0,0,0],i);else if(e.frame==="split"){for(const p of[-1,1])R(z(.016,u*.8,f),s,[l+p*g,c+.02,y],[0,0,0],i);R(z(d*.12,.018,f*.65),L.cyan,[l,c+u*.55,y],[0,0,0],i)}else if(e.frame==="angular")R(jt(.06*r,.2*r,4),s,[l,c+.04,y],[Math.PI/2,0,Math.PI/4],i).scale.set(1.1,1,.75),R(z(d*.8,.02,f*.7),a,[l,c+u*.8,y+.03],[.08,0,0],i);else if(e.frame==="skeletal"){for(const p of[-1,1])R(z(.012,.012,f*.9),s,[l+p*g,c+.015,y],[0,0,0],i),R(z(.012,.012,f*.9),s,[l+p*g,c+u*.65,y],[0,0,0],i);for(let p=0;p<3;p++)R(z(d*.55,.009,.012),s,[l,c+.008+p*.028,y-f*.25+p*.07],[0,0,0],i)}else if(e.frame==="bullpup")R(z(d*1.08,u*1.12,.11*r),a,[l,c+.02,h+.15*r],[0,0,0],i),R(z(d*.7,.014,.1*r),s,[l,c+u*.72,h+.15*r],[0,0,0],i);else{R(z(d*.94,.016,f*.6),s,[l,c+u*.7,y],[0,0,0],i);for(const p of[-1,1])R(z(.012,.04,.06),a,[l+p*g,c+.03,y-f*.2],[0,0,0],i)}for(let p=0;p<e.detailCount-2;p++)R(z(.009,.009,.026),s,[l-d*.3+p*.018,c+u*.72,y+f*.22],[0,0,0],i)}function zx(i,e,t){const n=Lx[t];Fx(i,e,n,t),Ix(i,e,n),kx(i,e,n),Dx(i,e,n),Nx(i,e,n),Ux(i,e,n),Ox(i,e,n),Zo(i,e,[n.body[0],n.body[1],n.body[2]+.02])}function Bx(i,e){const t=hi(e),n=$i(e);switch(e.edge){case"serrated":for(let s=0;s<6;s++)R(jt(.012,.045,3),t,[.015,.022,-.12-s*.035],[0,0,-.3],i);break;case"energy":R(z(.008,.025,.22),L.cyan,[.02,.025,-.21],[0,0,0],i),R(jt(.018,.08,3),L.cyan,[0,.015,-.39],[Math.PI/2,0,0],i);break;case"hook":R(jt(.025,.12,3),t,[.015,.03,-.36],[Math.PI/2,0,.45],i);break;case"cleaver":R(z(.055,.018,.2),n,[.02,.02,-.24],[0,0,0],i),R(z(.008,.04,.19),t,[.045,.03,-.24],[0,0,0],i);break;case"twin":R(z(.014,.01,.23),t,[-.035,.02,-.2],[0,.18,0],i);break;default:R(z(.006,.018,.2),t,[.02,.026,-.21],[0,0,0],i)}if(e.stock==="ring")R($t(.05,.008,4,12),t,[0,0,-.085],[0,Math.PI/2,0],i);else if(e.stock==="skeletal")for(let s=-1;s<=1;s+=2)R(z(.012,.07,.015),n,[s*.03,.04,-.085],[0,0,s*.25],i);else e.stock==="folded"&&R(jt(.014,.08,3),t,[.055,.01,-.07],[0,0,-.7],i);e.charm!=="none"&&(R(Ar(.016),L.cyan,[-.035,-.08,.07],[0,0,0],i),R(z(.004,.06,.004),t,[-.035,-.04,.07],[0,0,0],i));for(let s=0;s<e.detailCount-2;s++)R(z(.006,.012,.04),t,[0,.02,.02+s*.012],[0,0,0],i);Zo(i,e,[.015,.01,-.02],.75)}function Su(i,e,t){let n=i.children.find(r=>r.name==="skin-cosmetic");n||(n=new Oe,n.name="skin-cosmetic",i.add(n)),rr(n),n.scale.setScalar(1+(e.lengthJitter-1)*.5);const s=hi(e),a=$i(e);R(z(.15,.045,.045),s,[0,.055,-.17],[-.15,0,0],n);for(let r=0;r<e.detailCount-2;r++)R(jt(.016,.08,4),s,[-.05+r*.045,.13,-.18],[-.45,0,0],n);if(R($t(.066,.008,4,12),a,[0,.04,.08],[Math.PI/2,0,0],n),e.side==="fins"||e.side==="spikes")for(let r=0;r<3;r++)R(jt(.013,.07,3),s,[t*.085,.09,-.02+r*.04],[0,0,t*.8],n);else e.side==="orb"?R(ds(.025,8,6),L.cyan,[t*.09,.08,-.04],[0,0,0],n):e.side==="canister"&&R(Ke(.018,.018,.07,8),L.cyan,[t*.09,.06,.01],[0,0,Math.PI/2],n);e.charm!=="none"&&R(Ar(.016),L.cyan,[0,-.04,-.02],[0,0,0],n),Zo(n,e,[0,.08,-.17],.75)}function Hx(i,e){const t=hi(e),n=$i(e),s=0,a=.115,r=-.02;switch(e.shell){case"canister":R(Ke(.058,.062,.1,10),t,[s,a,r],[0,0,0],i),R($t(.063,.006,4,10),n,[s,a+.03,r],[Math.PI/2,0,0],i),R($t(.063,.006,4,10),n,[s,a-.03,r],[Math.PI/2,0,0],i);break;case"orb":R($t(.075,.01,4,12),L.cyan,[s,a,r],[0,Math.PI/2,0],i),R($t(.075,.01,4,12),t,[s,a,r],[Math.PI/2,0,0],i);break;case"disc":R(Ke(.085,.085,.025,12),t,[s,a-.015,r],[0,0,0],i),R(Ke(.06,.06,.035,12),n,[s,a+.02,r],[0,0,0],i);break;case"cluster":for(let o=0;o<4;o++){const l=o/4*Math.PI*2;R(ds(.027,6,5),t,[s+Math.cos(l)*.065,a+Math.sin(l)*.035,r+Math.sin(l)*.04],[0,0,0],i)}break;default:for(let o=0;o<e.detailCount-2;o++){const l=o/(e.detailCount-2)*Math.PI*2;R(z(.014,.045,.018),t,[s+Math.cos(l)*.062,a+Math.sin(l)*.03,r+Math.sin(l)*.05],[0,0,0],i)}}for(let o=0;o<e.detailCount-2;o++){const l=o/3*Math.PI*2;R(jt(.012,.06,4),t,[s+Math.cos(l)*.075,a-.01,r+Math.sin(l)*.075],[Math.PI/2,0,l],i)}e.charm!=="none"&&R(Ar(.02),L.cyan,[s,a+.1,r],[0,0,0],i),Zo(i,e,[s,a-.02,r],.9)}function $c(i,e,t){if(t.id==="standard"){rr(i.cosmetic);for(const a of i.punchHands??[])rr(a.children.find(r=>r.name==="skin-cosmetic"));return}if(!i.cosmetic)return;const n=Tr(t,e),s=1+(n.lengthJitter-1)*.6;if(i.cosmetic.scale.set(s,1+(n.lengthJitter-1)*.3,s),e==="fists"&&i.punchHands){rr(i.cosmetic),Su(i.punchHands[0],n,-1),Su(i.punchHands[1],n,1);return}i.cosmetic&&(rr(i.cosmetic),e==="knife"?Bx(i.cosmetic,n):e==="grenade"?Hx(i.cosmetic,n):zx(i.cosmetic,n,e))}function rp(i){let e;switch(i){case"assault":e=Sx();break;case"sniper":e=Mx();break;case"shotgun":e=_x();break;case"burst":e=wx();break;case"handgun":e=Ex();break;case"revolver":e=Tx();break;case"energy":e=Px();break;case"fists":e=Ax();break;case"knife":e=Rx();break;case"grenade":e=Cx();break}const t=new Oe;return t.name="skin-cosmetic",e.group.add(t),e.cosmetic=t,e}const Mu=new E(.335,-.275,-.47),_u=new Zt(.02,.155,-.03,"YXZ"),wu=-.4,Eu=1.2,Vl=new E(.05,-.055,.035),ql=new Zt(-.14,.2,-.28,"YXZ");function Gx(){const i=new Oe;i.name="viewmodel",i.userData.viewmodel=!0;const e=new yr(16773853,1.35,2.4,2);e.position.set(-.55,.62,.55),i.add(e);const t=new yr(10474751,.7,1.9,2);t.position.set(.7,.35,.2),i.add(t);const n=new Oe;n.scale.setScalar(Eu),i.add(n);const s=new Map;let a=null;const r=ee=>{let pe=s.get(ee);return pe||(pe=rp(ee),pe.group.visible=!1,a&&$c(pe,ee,a),s.set(ee,pe)),pe};let o="assault",l=r("assault");n.add(l.group),l.group.visible=!0;const c=l.pose?l.pose.pos.clone():Mu.clone(),h=l.pose?l.pose.rot.clone():_u.clone(),d=new E,u=new Zt,f=new E,g=new E;let y=0,p=0,m=0,S=0,M=0,b=0,P=0,A=wu,_=1,I=0,w=0,x=0,k=1,O=0,N=1,W=0,$=0,V=0,J=0,X=0,ue=0;function ye(){g.copy(l.sight).multiplyScalar(Eu),g.applyEuler(h),f.set(-g.x,-g.y,A)}function Pe(ee){if(ee===o)return;const pe=r(ee);l.flash&&(l.flash.visible=!1),n.remove(l.group),l.group.visible=!1,l=pe,n.add(l.group),l.group.visible=!0,o=ee,c.copy(l.pose?l.pose.pos:Mu),h.copy(l.pose?l.pose.rot:_u),A=wu,ye(),m=1,W=$=V=J=X=ue=0,P=0,l.flash&&(l.flash.visible=!1)}function Ye(ee=1){const pe=Math.max(.25,ee);if($+=.85*pe*_,J+=1.7*pe*_,ue+=(Math.random()*2-1)*2.6*pe*_,P=.05,l.flash){l.flash.visible=!0,l.flash.rotation.z=Math.random()*Math.PI;const se=.75+Math.random()*.55;l.flash.scale.setScalar(se*pe)}}function ft(){S=1,b=1-b}function ne(){M=1}function he(ee){l.group.visible=!ee}function ve(ee){N=ee}function ge(ee,pe){y+=ee;const se=l.isMelee,tt=l.canAds?pe.ads:0,C=(se?pe.sprint*.55:pe.sprint)*(1-tt),v=Math.abs(pe.speed),D=Math.min(v/8.35,1.35),Z=5.2+Math.min(v,15)*.92;pe.grounded&&v>.4&&(p+=ee*Z);const oe=(pe.grounded?1:.22)*D*(1-tt*.86)*(pe.sliding?.55:1),ie=Math.sin(p)*.0125*oe,Ie=Math.sin(p*2)*.0075*oe-Math.abs(Math.sin(p))*.004*oe,be=(1-tt*.7)*N,Te=Math.sin(y*1.15)*.0028*be,pt=Math.sin(y*1.6)*.0032*be,fe=Math.sin(y*.85)*.006*be;d.copy(c).lerp(f,tt),u.copy(h),d.x+=Vl.x*C,d.y+=Vl.y*C,d.z+=Vl.z*C;const We=-Math.max(-14,Math.min(14,pe.vy))*.0038;d.y+=Math.max(-.055,Math.min(.055,We)),pe.sliding&&(d.y-=.028,d.z+=.012);const Ge=pe.reloading?Math.max(0,Math.min(1,pe.reload)):0,Ae=pe.reloading?Math.sin(Math.min(1,Ge*1.12)*Math.PI):0,ut=pe.reloading?Math.sin(Ge*Math.PI*2)*.5:0;if(d.y-=Ae*.075,d.z+=Ae*.02,l.mag){const de=Math.max(0,Math.min(1,(Ge-.22)/.42)),ze=Math.sin(de*Math.PI);l.mag.obj.position.y=l.mag.base.y-ze*.14,l.mag.obj.position.z=l.mag.base.z+ze*.02,l.mag.obj.rotation.z=ze*.25}if(m>0){m=Math.max(0,m-ee/.22);const de=m*m;d.y-=de*.17,d.z+=de*.03}let Xe=0,bt=0;if(S>0){S=Math.max(0,S-ee/(.3/k));const de=1-S,ze=Math.sin(de*Math.PI)**.7;l.punchHands&&(b===0?bt=ze:Xe=ze),se||(d.z-=ze*.05,u.x-=ze*.06)}if(l.punchHands){const de=l.punchHands;de[0].position.z=-.02-Xe*.24,de[0].position.x=-.19+Xe*.05,de[0].rotation.x=.05+Xe*.55,de[1].position.z=-.02-bt*.24,de[1].position.x=.19-bt*.05,de[1].rotation.x=.05+bt*.55}if(M>0){M=Math.max(0,M-ee/.36);const de=1-M,ze=Math.sin(de*Math.PI);d.z-=ze*.16,d.y+=ze*.06,u.x-=ze*.5}const F=24;$+=(-210*W-F*$)*ee,W+=$*ee,J+=(-210*V-F*J)*ee,V+=J*ee,ue+=(-210*.75*X-F*.9*ue)*ee,X+=ue*ee,W=Math.max(-.02,Math.min(.16,W)),V=Math.max(-.06,Math.min(.42,V)),X=Math.max(-.09,Math.min(.09,X)),n.position.set(d.x+ie+Te,d.y+Ie+pt,d.z+W);const Se=u.x+V,Q=u.y+fe*.5,ae=u.z+fe+X+ut*.35+ql.z*C;if(n.rotation.set(Se,Q,ae,"YXZ"),C>.001&&(n.rotation.x+=ql.x*C,n.rotation.y+=ql.y*C),pe.reloading&&(n.rotation.x+=Math.sin(Ge*Math.PI)*.22,n.rotation.z+=Math.sin(Ge*Math.PI*2)*.12),P>0&&(P-=ee,l.flash)){const de=.8+Math.random()*.5;l.flash.scale.setScalar(de),P<=0&&(l.flash.visible=!1)}if(l.punchHands){const de=Math.max(Xe,bt);L.violetGlow.emissiveIntensity=1.35+de*2.6}const _e=.92+Math.sin(y*1.9+w)*.14;if(L.cyan.emissiveIntensity=1.1*_e,x>0){x=Math.max(0,x-ee/.42);const de=Math.sin((1-x)*Math.PI);n.rotation.z+=de*x*I,n.rotation.y+=de*x*.035}l.cosmetic&&l.cosmetic.children.length>0&&(l.cosmetic.rotation.x=O*1.4,l.cosmetic.rotation.y=O*2.2,l.cosmetic.rotation.z=O+Math.sin(y*.7+w)*.002)}function Le(ee){return ee.copy(l.muzzle),l.group.localToWorld(ee),ee}function $e(ee){return ee.copy(l.eject),l.group.localToWorld(ee),ee}function je(ee){const pe=Tr(ee,o),se=ee.id==="standard",tt=a?.id;a=ee,_=se?1:pe.motion==="heavy"?1.28:pe.motion==="light"?.86:1,I=se?0:pe.tilt*18,w=se?0:pe.seed%100,x=se?0:tt&&tt!==ee.id?1:0,k=se?1:pe.edge==="cleaver"?.78:pe.edge==="twin"?1.22:pe.edge==="energy"?1.1:1,O=se?0:pe.tilt,Ro.color.setHex(ee.palette.glow);for(const[D,Z]of s)$c(Z,D,ee);const q=ee.palette;L.gold.color.setHex(q.gold),L.goldLight.color.setHex(q.goldLight),L.goldDark.color.setHex(q.goldDark),L.ceramic.color.setHex(q.ceramic),L.ceramicShade.color.setHex(q.ceramicShade),L.steel.color.setHex(q.metal);for(const D of[L.violetGlow,L.cyan,L.red])D.color.setHex(q.glow),D.emissive.setHex(q.glow);const C=new He(q.ceramicShade),v=new He(329226);ee.id==="standard"?(L.black.color.setHex(921362),L.gunmetal.color.setHex(2829619),L.gunmetalLight.color.setHex(4408910),L.purple.color.setHex(7153881),L.purpleDark.color.setHex(3477614),L.olive.color.setHex(5004596),L.wood.color.setHex(7031339),L.brass.color.setHex(13214247),L.glass.color.setHex(10148095)):(L.black.color.copy(C).lerp(v,.62),L.gunmetal.color.copy(C),L.gunmetalLight.color.copy(C).lerp(new He(16777215),.14),L.purple.color.setHex(q.glow),L.purpleDark.color.setHex(q.goldDark),L.olive.color.copy(C).lerp(v,.28),L.wood.color.setHex(q.goldDark),L.brass.color.setHex(q.goldLight),L.glass.color.setHex(q.glow)),L.lens.color.setHex(q.glow),an(lt(ee))}function _t(ee){if(ee){L.ceramic.color.setHex(ee.body),L.ceramicShade.color.setHex(ee.accent),L.gunmetal.color.setHex(ee.body),L.gunmetalLight.color.setHex(ee.accent),L.gold.color.setHex(ee.accent),L.goldLight.color.setHex(ee.glow),L.goldDark.color.setHex(ee.body),L.steel.color.setHex(ee.accent),L.black.color.setHex(ee.accent).lerp(new He(329226),.55),L.brass.color.setHex(ee.glow),L.lens.color.setHex(ee.glow);for(const pe of[L.violetGlow,L.cyan,L.red])pe.color.setHex(ee.glow),pe.emissive.setHex(ee.glow);an(ee.pattern)}}function lt(ee){if(ee.finish)return ee.finish;switch(ee.collection){case"Cloudbreak":return"hex";case"Redline":return"chevron";case"Northwind":return"frost";case"Forgeline":return"ember";case"Nightfall":return"stars";default:return"none"}}const It=new Map;function B(ee){if(ee==="none")return null;const pe=It.get(ee);if(pe)return pe;const se=96,tt=document.createElement("canvas");tt.width=se,tt.height=se;const q=tt.getContext("2d");if(!q)return null;if(q.fillStyle="#ffffff",q.fillRect(0,0,se,se),q.strokeStyle="rgba(0, 0, 0, 0.16)",q.fillStyle="rgba(0, 0, 0, 0.18)",q.lineWidth=1.2,ee==="hex")for(let v=-se;v<se*2;v+=14)q.beginPath(),q.moveTo(v,0),q.lineTo(v+se,se),q.stroke(),q.beginPath(),q.moveTo(v,se),q.lineTo(v+se,0),q.stroke();else if(ee==="chevron")for(let v=-8;v<se+16;v+=18){q.beginPath();for(let D=0;D<=se;D+=12){const Z=v+(D/12%2===0?0:9);D===0?q.moveTo(D,Z):q.lineTo(D,Z)}q.stroke()}else if(ee==="frost")for(let v=4;v<se;v+=12)for(let D=4;D<se;D+=14){const Z=Math.sin(D*12.9898+v*78.233)*43758.5453%1;Math.abs(Z)<.35&&q.fillRect(D,v,1.5,1.5)}else if(ee==="ember")for(let v=0;v<5;v++){q.beginPath();let D=8+v*19;q.moveTo(D,0);for(let Z=12;Z<=se;Z+=14)D+=Math.sin(v*4.7+Z*.4)*7,q.lineTo(D,Z);q.stroke()}else if(ee==="stars")for(let v=6;v<se;v+=19)for(let D=7;D<se;D+=17){const Z=Math.sin(D*3.1+v*7.7)*43758.5453%1;Math.abs(Z)<.5&&(q.fillRect(D,v,1.5,1.5),q.fillRect(D-2,v+.5,5,.7))}else if(ee==="circuit"){q.lineWidth=1.4;for(let v=0;v<9;v++){const D=6+v*11;q.beginPath(),q.moveTo(0,D),q.lineTo(28,D),q.lineTo(38,D+8),q.lineTo(70,D+8),q.lineTo(80,D-4),q.lineTo(se,D-4),q.stroke(),q.fillRect(28,D-2,4,4),q.fillRect(70,D+6,4,4)}}else if(ee==="camo")for(let v=0;v<18;v++){const D=v*37%se,Z=v*53%se;q.beginPath(),q.ellipse(D,Z,9+v%4*3,5+v%3*2,v*.7,0,Math.PI*2),q.fill()}else if(ee==="flames"){q.lineWidth=2.2;for(let v=0;v<7;v++){q.beginPath();let D=v*15;q.moveTo(D,se);for(let Z=se;Z>0;Z-=8)D+=Math.sin(v*3.7+Z*.3)*6,q.lineTo(D,Z);q.stroke()}}else if(ee==="stripes"){q.lineWidth=5;for(let v=-se;v<se*2;v+=18)q.beginPath(),q.moveTo(v,0),q.lineTo(v+se,se),q.stroke()}else if(ee==="digital")for(let v=0;v<se;v+=8)for(let D=0;D<se;D+=8)(D*7+v*13)%29<9&&q.fillRect(D,v,6,6);else if(ee==="bubbles"){q.lineWidth=1.4;for(let v=0;v<28;v++){const D=v*41%se,Z=v*61%se;q.beginPath(),q.arc(D,Z,3+v%5*2,0,Math.PI*2),q.stroke()}}else if(ee==="arcade")for(let v=8;v<se;v+=14)for(let D=8;D<se;D+=14)q.fillRect(D,v,3,3),q.fillRect(D+5,v+6,2,2);else if(ee==="gold"){q.lineWidth=2;for(let v=0;v<7;v++){q.beginPath();for(let D=0;D<=se;D+=4){const Z=9+v*13+Math.sin(D*.19+v*1.4)*4;D===0?q.moveTo(D,Z):q.lineTo(D,Z)}q.stroke()}}else if(ee==="neon"){q.lineWidth=3;for(let v=0;v<4;v++)q.beginPath(),q.moveTo(0,14+v*23),q.lineTo(se,14+v*23),q.stroke();q.lineWidth=1;for(let v=0;v<4;v++)q.beginPath(),q.moveTo(0,17+v*23),q.lineTo(se,17+v*23),q.stroke()}else if(ee==="marble"){q.lineWidth=1.6;for(let v=0;v<10;v++){q.beginPath();for(let D=0;D<=se;D+=4){const Z=(v*10+Math.sin(D*.12+v)*10+D*.3)%se;D===0?q.moveTo(Z,D):q.lineTo(Z,D)}q.stroke()}}else if(ee==="cosmic"){for(let v=0;v<40;v++){const D=v*47%se,Z=v*71%se;q.fillRect(D,Z,1.5,1.5)}q.lineWidth=1;for(let v=0;v<4;v++)q.beginPath(),q.arc(se/2,se/2,10+v*10,0,Math.PI*2),q.stroke()}const C=new _i(tt);return C.wrapS=jn,C.wrapT=jn,C.repeat.set(2.5,1.6),C.colorSpace=zt,C.anisotropy=4,It.set(ee,C),C}function an(ee){const pe=B(ee);for(const se of[L.ceramic,L.ceramicShade,L.gunmetal,L.gunmetalLight,L.black])se.map!==pe&&(se.map=pe,se.needsUpdate=!0)}return ye(),{group:i,setWeapon:Pe,fire:Ye,melee:ft,throwGrenade:ne,update:ge,muzzle:Le,ejection:$e,setScope:he,setSwayScale:ve,setSkin:je,setWrap:_t}}function Wx(i,e,t){const n=rp(i);n.group.visible=!0,e.id!=="standard"&&$c(n,i,e);const s=[];n.group.traverse(P=>{P.name==="vm-arms"&&s.push(P)});for(const P of s)P.removeFromParent();if(!(!!t||e.id!=="standard"))return{group:n.group,dispose:()=>{}};const r=e.palette,o=t?t.body:r.ceramic,l=t?t.accent:r.ceramicShade,c=t?t.accent:r.gold,h=t?t.glow:r.goldLight,d=t?t.body:r.goldDark,u=t?t.accent:r.metal,f=t?t.glow:r.glow,g=new He(l),y=new He(329226),p=[L.ceramic,L.ceramicShade,L.gunmetal,L.gunmetalLight,L.black],m=[L.violetGlow,L.cyan,L.red],S=new Map,M=[],b=P=>{const A=S.get(P);if(A)return A;const _=P.clone();return _.color&&(P===L.ceramic||P===L.gunmetal?_.color.setHex(o):P===L.ceramicShade||P===L.gunmetalLight?_.color.setHex(l):P===L.gold?_.color.setHex(c):P===L.goldLight?_.color.setHex(h):P===L.goldDark?_.color.setHex(d):P===L.steel?_.color.setHex(u):P===L.black?_.color.copy(g).lerp(y,.55):P===L.purple?_.color.setHex(f):P===L.purpleDark?_.color.setHex(d):P===L.olive?_.color.copy(g).lerp(y,.28):P===L.wood?_.color.setHex(d):P===L.brass?_.color.setHex(h):(P===L.glass||P===L.lens||m.includes(P))&&_.color.setHex(f)),_.emissive&&m.includes(P)&&(_.emissive.setHex(f),_.emissiveIntensity=1.4),p.includes(P)&&_.map&&(_.map=null,_.needsUpdate=!0),S.set(P,_),M.push(_),_};return n.group.traverse(P=>{const A=P;A.isMesh&&(A.material=Array.isArray(A.material)?A.material.map(b):b(A.material))}),{group:n.group,dispose:()=>{for(const P of M)P.dispose()}}}const $x=900,Vx=420,qx=60,Yx=80,Xx=40,Kx=36,jx=8,Zx=4,Tu=new E(0,1,0),Jx=new E(0,0,1);function Jo(i,e){const t=document.createElement("canvas");t.width=i,t.height=e;const n=t.getContext("2d");if(!n)throw new Error("2D canvas context unavailable");return{c:t,g:n}}function Qo(i){const e=new _i(i);return e.colorSpace=zt,e.minFilter=en,e.magFilter=en,e.needsUpdate=!0,e}function Qx(i=64,e="rgba(255,255,255,1)",t="rgba(255,255,255,0)"){const{c:n,g:s}=Jo(i,i),a=s.createRadialGradient(i/2,i/2,0,i/2,i/2,i/2);return a.addColorStop(0,e),a.addColorStop(.45,e),a.addColorStop(1,t),s.fillStyle=a,s.fillRect(0,0,i,i),Qo(n)}function e2(i=128){const{c:e,g:t}=Jo(i,i),n=i/2,s=i/2,a=t.createRadialGradient(n,s,0,n,s,i/2);a.addColorStop(0,"rgba(255,255,240,1)"),a.addColorStop(.18,"rgba(255,238,190,0.95)"),a.addColorStop(.5,"rgba(255,190,90,0.28)"),a.addColorStop(1,"rgba(255,150,50,0)"),t.fillStyle=a,t.fillRect(0,0,i,i),t.translate(n,s);for(let r=0;r<4;r++){t.rotate(Math.PI/2);const o=t.createLinearGradient(0,0,n,0);o.addColorStop(0,"rgba(255,245,220,0.95)"),o.addColorStop(1,"rgba(255,200,110,0)"),t.fillStyle=o,t.beginPath(),t.moveTo(0,-i*.022),t.lineTo(n*.98,0),t.lineTo(0,i*.022),t.closePath(),t.fill()}return Qo(e)}function t2(i=96){const{c:e,g:t}=Jo(i,i),n=t.createRadialGradient(i/2,i/2,0,i/2,i/2,i/2);return n.addColorStop(0,"rgba(255,255,255,0.9)"),n.addColorStop(.4,"rgba(255,255,255,0.35)"),n.addColorStop(1,"rgba(255,255,255,0)"),t.fillStyle=n,t.fillRect(0,0,i,i),Qo(e)}const n2=`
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
`,i2=`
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
`;class Au{constructor(e,t,n=.12,s=30){this.capacity=e,this.zOrder=s,this.positions=new Float32Array(e*3),this.colors=new Float32Array(e*3),this.sizes=new Float32Array(e),this.alphas=new Float32Array(e);const a=new cn;this.posAttr=new Kt(this.positions,3).setUsage(Nr),this.colAttr=new Kt(this.colors,3).setUsage(Nr),this.sizeAttr=new Kt(this.sizes,1).setUsage(Nr),this.alphaAttr=new Kt(this.alphas,1).setUsage(Nr),a.setAttribute("position",this.posAttr),a.setAttribute("acolor",this.colAttr),a.setAttribute("asize",this.sizeAttr),a.setAttribute("aalpha",this.alphaAttr),a.boundingSphere=new Us(new E,1e5),this.material=new ci({vertexShader:n2,fragmentShader:i2,uniforms:{uSoft:{value:n}},transparent:!0,depthWrite:!1,blending:t}),this.points=new yb(a,this.material),this.points.frustumCulled=!1,this.points.renderOrder=s;for(let r=0;r<e;r++)this.parts.push({live:!1,pos:new E,vel:new E,life:0,max:1,s0:.1,s1:.1,a0:1,drag:0,gravity:0,c0:new He(1,1,1),c1:new He(1,1,1)})}points;parts=[];cursor=0;liveCount=0;posAttr;colAttr;sizeAttr;alphaAttr;positions;colors;sizes;alphas;material;spawn(e){const t=this.parts[this.cursor];this.cursor=(this.cursor+1)%this.capacity,t.live||this.liveCount++,t.live=!0,t.pos.copy(e.pos),t.vel.copy(e.vel),t.life=e.life,t.max=e.life,t.s0=e.size,t.s1=e.sizeEnd??e.size,t.a0=e.alpha??1,t.drag=e.drag??1.8,t.gravity=e.gravity??12,t.c0.set(e.color),t.c1.set(e.colorEnd??e.color)}update(e){if(this.liveCount===0)return;let t=0;const n=this.positions,s=this.colors,a=this.sizes,r=this.alphas;for(let o=0;o<this.capacity;o++){const l=this.parts[o],c=o*3;if(!l.live){r[o]=0;continue}if(l.life-=e,l.life<=0){l.live=!1,r[o]=0;continue}t++;const h=Math.max(0,1-l.drag*e);l.vel.multiplyScalar(h),l.vel.y-=l.gravity*e,l.pos.addScaledVector(l.vel,e);const d=1-l.life/l.max,u=Math.min(1,d/.08),f=Math.min(1,l.life/(l.max*.42)),g=l.a0*u*f,y=l.s0+(l.s1-l.s0)*Math.sqrt(d);n[c]=l.pos.x,n[c+1]=l.pos.y,n[c+2]=l.pos.z,s[c]=l.c0.r+(l.c1.r-l.c0.r)*d,s[c+1]=l.c0.g+(l.c1.g-l.c0.g)*d,s[c+2]=l.c0.b+(l.c1.b-l.c0.b)*d,a[o]=y,r[o]=g}this.liveCount=t,this.posAttr.needsUpdate=!0,this.colAttr.needsUpdate=!0,this.sizeAttr.needsUpdate=!0,this.alphaAttr.needsUpdate=!0}dispose(){this.points.geometry.dispose(),this.material.dispose()}}const Gt=new E,s2=new E,ho=new Mi;new He;class a2{constructor(e){this.scene=e,this.sparks=new Au($x,ns,.06,32),this.smoke=new Au(Vx,Ls,.02,31),this.starTex=e2(),this.smokeTex=t2(),this.decalTex=Qx(64,"rgba(255,255,255,0.95)","rgba(255,255,255,0)"),this.tracerGeo=new wr(1,1,1,6,1,!0),this.decalGeo=new Pn(1,1),this.chunkGeo=new yt(1,1,1),this.ringGeo=new wh(.82,1,48),this.shellGeo=new Os(1,20,14),this.shellMat=new fn({color:16758628,transparent:!0,opacity:0,blending:ns,depthWrite:!1,side:Un}),this.shellMesh=new Ue(this.shellGeo,this.shellMat),this.shellMesh.visible=!1,this.shellMesh.renderOrder=28,this.scene.add(this.shellMesh),this.chunkMats=[new Pt({color:14240575,roughness:.75}),new Pt({color:15921906,roughness:.7}),new Pt({color:3028032,roughness:.8})];for(let t=0;t<qx;t++){const n=new fn({color:16771504,transparent:!0,opacity:0,blending:ns,depthWrite:!1,side:Un}),s=new Ue(this.tracerGeo,n);s.visible=!1,s.frustumCulled=!1,s.renderOrder=26,this.scene.add(s),this.tracers.push({mesh:s,mat:n,life:0,max:1,width:.02})}for(let t=0;t<Yx;t++){const n=new fn({map:this.decalTex,transparent:!0,opacity:0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),s=new Ue(this.decalGeo,n);s.visible=!1,s.renderOrder=5,this.scene.add(s),this.decals.push({mesh:s,mat:n,life:0,max:12,baseOpacity:.5})}for(let t=0;t<Xx;t++){const{c:n,g:s}=Jo(256,128),a=Qo(n),r=new gr({map:a,transparent:!0,depthTest:!1,depthWrite:!1,opacity:0,sizeAttenuation:!0}),o=new Oo(r);o.visible=!1,o.renderOrder=100,o.scale.set(.62,.31,1),this.scene.add(o),this.numbers.push({sprite:o,canvas:n,ctx:s,tex:a,life:0,max:.85,spread:new E})}for(let t=0;t<jx;t++){const n=new gr({map:this.starTex,transparent:!0,depthTest:!0,depthWrite:!1,blending:ns,opacity:0,rotation:Math.random()*Math.PI*2}),s=new Oo(n);s.visible=!1,s.renderOrder=27,this.scene.add(s),this.flashes.push({sprite:s,mat:n,life:0,max:.05,scale:.5})}for(let t=0;t<Kx;t++){const n=new Ue(this.chunkGeo,this.chunkMats[t%this.chunkMats.length]);n.visible=!1,n.castShadow=!1,this.scene.add(n),this.chunks.push({mesh:n,vel:new E,spin:new E,life:0,max:1.4,size:.18})}for(let t=0;t<Zx;t++){const n=new fn({color:16767392,transparent:!0,opacity:0,blending:ns,depthWrite:!1,side:Un}),s=new Ue(this.ringGeo,n);s.rotation.x=-Math.PI/2,s.visible=!1,s.renderOrder=29,this.scene.add(s),this.rings.push({mesh:s,mat:n,life:0,max:.4,radius:3})}this.muzzleLight=new yr(16767392,0,14,2),this.muzzleLight.castShadow=!1,this.scene.add(this.muzzleLight),this.boomLight=new yr(16751172,0,42,2),this.boomLight.castShadow=!1,this.scene.add(this.boomLight)}sparks;smoke;tracers=[];decals=[];numbers=[];flashes=[];chunks=[];rings=[];muzzleLight;boomLight;tracerCursor=0;decalCursor=0;numberCursor=0;flashCursor=0;chunkCursor=0;ringCursor=0;starTex;smokeTex;decalTex;tracerGeo;decalGeo;chunkGeo;ringGeo;shellGeo;shellMat;shellMesh;shellLife=0;shellMax=.22;shellRadius=1;chunkMats;tracer(e,t,n=16771504,s=.022){Gt.subVectors(t,e);const a=Gt.length();if(a<.02)return;const r=this.tracers[this.tracerCursor];this.tracerCursor=(this.tracerCursor+1)%this.tracers.length,Gt.multiplyScalar(1/a),r.mesh.position.copy(e).addScaledVector(Gt,a*.5),ho.setFromUnitVectors(Tu,Gt),r.mesh.quaternion.copy(ho),r.mesh.scale.set(s,a,s),r.mesh.visible=!0,r.mat.color.set(n),r.mat.opacity=.95,r.life=.055,r.max=.055,r.width=s}muzzleFlash(e,t,n){const s=this.flashes[this.flashCursor];this.flashCursor=(this.flashCursor+1)%this.flashes.length,s.sprite.position.copy(e).addScaledVector(t,.05),s.sprite.scale.setScalar(n),s.sprite.material.rotation=Math.random()*Math.PI*2,s.mat.opacity=1,s.sprite.visible=!0,s.life=.05,s.max=.05,s.scale=n,this.muzzleLight.position.copy(e),this.muzzleLight.intensity=9*Math.min(2.4,n);for(let a=0;a<3;a++)Gt.set((Math.random()-.5)*.7,(Math.random()-.5)*.7,(Math.random()-.5)*.7).add(t),this.smoke.spawn({pos:e,vel:Gt.clone().multiplyScalar(.7+Math.random()),life:.28+Math.random()*.2,size:.06,sizeEnd:.24,color:13158600,alpha:.22,drag:2.6,gravity:-.6})}impact(e,t,n){const s=t.lengthSq()>1e-4?t:Tu,a=n==="metal"?14:n==="glass"?12:n==="flesh"?8:7;for(let l=0;l<a;l++){Gt.set(s.x+(Math.random()-.5)*1.1,s.y+(Math.random()-.5)*1.1+.25,s.z+(Math.random()-.5)*1.1).normalize();const c=2.2+Math.random()*(n==="metal"?9:5),h=n==="metal"?16765562:n==="glass"?12577279:n==="flesh"?13710636:13617600;this.sparks.spawn({pos:e,vel:Gt.clone().multiplyScalar(c),life:.18+Math.random()*.35,size:.035+Math.random()*.045,sizeEnd:.004,color:h,colorEnd:n==="metal"?16738816:7829367,alpha:1,drag:2.2,gravity:14})}if(n==="world"||n==="glass")for(let l=0;l<4;l++)Gt.copy(s).multiplyScalar(.6+Math.random()*.9),Gt.x+=(Math.random()-.5)*.7,Gt.z+=(Math.random()-.5)*.7,Gt.y+=Math.random()*.5,this.smoke.spawn({pos:e,vel:Gt,life:.4+Math.random()*.35,size:.12,sizeEnd:.5,color:n==="glass"?14216951:12565686,alpha:.35,drag:2.4,gravity:-.4});n==="flesh"&&this.blood(e,s);const r=this.decals[this.decalCursor];this.decalCursor=(this.decalCursor+1)%this.decals.length,r.mesh.position.copy(e).addScaledVector(s,.012),ho.setFromUnitVectors(Jx,s),r.mesh.quaternion.copy(ho);const o=n==="flesh"?.26:.2+Math.random()*.1;r.mesh.scale.setScalar(o),r.mesh.rotateZ(Math.random()*Math.PI*2),r.mat.color.set(n==="flesh"?8000528:n==="metal"?2762272:5656649),r.baseOpacity=n==="flesh"?.55:.4,r.mat.opacity=r.baseOpacity,r.life=10+Math.random()*4,r.max=r.life,r.mesh.visible=!0}bloodEnabled=!0;numbersEnabled=!0;setBloodEnabled(e){this.bloodEnabled=e}setNumbersEnabled(e){this.numbersEnabled=e}blood(e,t){if(this.bloodEnabled)for(let n=0;n<10;n++)Gt.set(t.x+(Math.random()-.5)*1.4,t.y+(Math.random()-.2)*1.4,t.z+(Math.random()-.5)*1.4).normalize(),this.smoke.spawn({pos:e,vel:Gt.clone().multiplyScalar(1.6+Math.random()*3.4),life:.32+Math.random()*.3,size:.06+Math.random()*.05,sizeEnd:.14,color:10360594,colorEnd:5443596,alpha:.85,drag:2.6,gravity:9})}explosion(e,t){this.shellMesh.position.copy(e),this.shellMesh.scale.setScalar(.4),this.shellMat.opacity=.85,this.shellMesh.visible=!0,this.shellLife=.22,this.shellMax=.22,this.shellRadius=t;for(let s=0;s<80;s++){Gt.set(Math.random()*2-1,Math.random()*2-1,Math.random()*2-1).normalize();const a=4+Math.random()*20;this.sparks.spawn({pos:e,vel:Gt.clone().multiplyScalar(a),life:.25+Math.random()*.6,size:.05+Math.random()*.09,sizeEnd:.005,color:16765066,colorEnd:16730624,alpha:1,drag:1.1,gravity:15})}for(let s=0;s<26;s++)Gt.set(Math.random()*2-1,Math.random()*1.6,Math.random()*2-1),this.smoke.spawn({pos:e,vel:Gt.multiplyScalar(1.6+Math.random()*3.2),life:.7+Math.random()*.8,size:.5,sizeEnd:2.8,color:7039074,colorEnd:3815477,alpha:.4,drag:1.6,gravity:-1.2});for(let s=0;s<12;s++)this.spawnChunk(e,6+Math.random()*9,.16+Math.random()*.2);const n=this.rings[this.ringCursor];this.ringCursor=(this.ringCursor+1)%this.rings.length,n.mesh.position.set(e.x,e.y+.06,e.z),n.mesh.scale.setScalar(.6),n.mat.opacity=.85,n.mesh.visible=!0,n.life=.45,n.max=.45,n.radius=t*1.5,this.boomLight.position.copy(e),this.boomLight.intensity=90}killBurst(e){for(let t=0;t<22;t++)Gt.set(Math.random()*2-1,Math.random()*1.8,Math.random()*2-1).normalize(),this.sparks.spawn({pos:e,vel:Gt.clone().multiplyScalar(2+Math.random()*7),life:.4+Math.random()*.5,size:.04+Math.random()*.07,sizeEnd:.006,color:16777215,colorEnd:16738922,alpha:1,drag:1.6,gravity:12});for(let t=0;t<10;t++)Gt.set(Math.random()*2-1,Math.random()*1.6,Math.random()*2-1),this.smoke.spawn({pos:e,vel:Gt.multiplyScalar(2.4),life:.5+Math.random()*.4,size:.25,sizeEnd:.9,color:11540504,colorEnd:4852234,alpha:.45,drag:2,gravity:2.5});for(let t=0;t<10;t++)this.spawnChunk(e,3+Math.random()*5,.1+Math.random()*.14)}damageNumber(e,t,n){if(!this.numbersEnabled)return;const s=this.numbers[this.numberCursor];this.numberCursor=(this.numberCursor+1)%this.numbers.length;const a=String(Math.max(1,Math.round(t))),r=s.ctx;r.clearRect(0,0,s.canvas.width,s.canvas.height),r.font=`900 ${n?100:82}px "Arial Black", "Arial Bold", Arial, sans-serif`,r.textAlign="center",r.textBaseline="middle",r.lineJoin="round",r.lineWidth=16,r.strokeStyle="rgba(0,0,0,0.75)",r.strokeText(a,128,66),r.fillStyle=n?"#ffd93d":"#ffffff",r.fillText(a,128,66),s.tex.needsUpdate=!0,s.sprite.position.copy(e),s.spread.set((Math.random()-.5)*.35,Math.random()*.2,(Math.random()-.5)*.35),s.sprite.scale.set(n?.86:.62,n?.43:.31,1),s.sprite.material.opacity=1,s.sprite.visible=!0,s.life=.85,s.max=.85}spawnChunk(e,t,n){const s=this.chunks[this.chunkCursor];this.chunkCursor=(this.chunkCursor+1)%this.chunks.length,s.mesh.position.copy(e).add(s2.set((Math.random()-.5)*.4,(Math.random()-.5)*.6,(Math.random()-.5)*.4)),s.mesh.scale.setScalar(n),s.mesh.rotation.set(Math.random()*6,Math.random()*6,Math.random()*6),s.vel.set(Math.random()*2-1,Math.random()*1.4+.2,Math.random()*2-1).normalize().multiplyScalar(t),s.spin.set((Math.random()-.5)*18,(Math.random()-.5)*18,(Math.random()-.5)*18),s.mesh.visible=!0,s.life=1.2+Math.random()*.6,s.max=s.life,s.size=n}update(e,t){const n=Math.min(e,.05);this.sparks.update(n),this.smoke.update(n);for(const s of this.tracers){if(s.life<=0)continue;s.life-=n;const a=Math.max(0,s.life/s.max);s.mat.opacity=.95*a,s.mesh.scale.x=s.width*(.35+a*.9),s.mesh.scale.z=s.width*(.35+a*.9),s.life<=0&&(s.mesh.visible=!1)}for(const s of this.decals){if(s.life<=0)continue;s.life-=n;const a=Math.max(0,Math.min(1,s.life/1.2));s.mat.opacity=s.baseOpacity*a,s.life<=0&&(s.mesh.visible=!1)}for(const s of this.numbers){if(s.life<=0)continue;s.life-=n;const a=Math.max(0,s.life/s.max);s.sprite.position.y+=n*1.15,s.sprite.position.x+=n*s.spread.x,s.sprite.position.z+=n*s.spread.z;const r=s.sprite.material;r.opacity=a>.6?1:a/.6,s.life<=0&&(s.sprite.visible=!1)}for(const s of this.flashes)s.life<=0||(s.life-=n,s.mat.opacity=Math.max(0,s.life/s.max),s.sprite.visible=s.life>0);for(const s of this.chunks){if(s.life<=0)continue;s.life-=n,s.vel.y-=22*n,s.vel.multiplyScalar(1-.6*n),s.mesh.position.addScaledVector(s.vel,n),s.mesh.rotation.x+=s.spin.x*n,s.mesh.rotation.y+=s.spin.y*n,s.mesh.rotation.z+=s.spin.z*n;const a=Math.max(0,s.life/.4);s.mesh.scale.setScalar(s.size*Math.min(1,a)),s.life<=0&&(s.mesh.visible=!1)}for(const s of this.rings){if(s.life<=0)continue;s.life-=n;const a=1-s.life/s.max,r=.5+a*s.radius;s.mesh.scale.setScalar(r),s.mat.opacity=.85*(1-a)*(1-a),s.life<=0&&(s.mesh.visible=!1)}if(this.shellLife>0){this.shellLife-=n;const s=1-this.shellLife/this.shellMax;this.shellMesh.scale.setScalar(.4+s*this.shellRadius),this.shellMat.opacity=.85*(1-s)*(1-s),this.shellLife<=0&&(this.shellMesh.visible=!1)}this.muzzleLight.intensity>.02?this.muzzleLight.intensity*=Math.exp(-n*55):this.muzzleLight.intensity=0,this.boomLight.intensity>.02?this.boomLight.intensity*=Math.exp(-n*9):this.boomLight.intensity=0}dispose(){this.scene.remove(this.shellMesh,this.muzzleLight,this.boomLight),this.shellGeo.dispose(),this.shellMat.dispose(),this.sparks.dispose(),this.smoke.dispose(),this.starTex.dispose(),this.smokeTex.dispose(),this.decalTex.dispose(),this.tracerGeo.dispose(),this.decalGeo.dispose(),this.chunkGeo.dispose(),this.ringGeo.dispose(),this.chunkMats.forEach(e=>e.dispose());for(const e of this.tracers)this.scene.remove(e.mesh),e.mat.dispose();for(const e of this.decals)this.scene.remove(e.mesh),e.mat.dispose();for(const e of this.numbers)this.scene.remove(e.sprite),e.tex.dispose(),e.sprite.material.dispose();for(const e of this.flashes)this.scene.remove(e.sprite),e.mat.dispose();for(const e of this.chunks)this.scene.remove(e.mesh);for(const e of this.rings)this.scene.remove(e.mesh),e.mat.dispose()}}function r2(i){return new a2(i)}const o2=56,l2=130,c2=14;function h2(i,e=1.5,t=3.2){const n=i.sampleRate,s=Math.floor(n*e),a=i.createBuffer(2,s,n);for(let r=0;r<2;r++){const o=a.getChannelData(r);for(let l=0;l<s;l++){const c=l/s,h=Math.pow(1-c,t)*(1-.35*Math.sin(c*40+r));o[l]=(Math.random()*2-1)*h}}return a}function d2(i,e=2){const t=i.sampleRate,n=Math.floor(t*e),s=i.createBuffer(1,n,t),a=s.getChannelData(0);let r=0,o=0,l=0;for(let c=0;c<n;c++){const h=Math.random()*2-1;r=.99765*r+h*.099046,o=.963*o+h*.2965164,l=.57*l+h*1.0526913,a[c]=(r+o+l+h*.1848)*.22}return s}class u2{busRef=null;masterVol=.8;sfxVol=1;musicVol=.5;voices=0;shotTimes=[];lastFootstep=0;shotPitch=1;ambientWanted=!1;ambientNodes=null;unlock(){this.busRef||(this.busRef=this.init(),this.applyVolumes());const e=this.busRef?.ctx;e&&e.state!=="running"&&e.resume(),this.ambientWanted&&(this.ambientNodes=this.startAmbient())}init(){const e=window,t=e.AudioContext??e.webkitAudioContext;if(!t)return null;let n;try{n=new t}catch{return null}const s=n.createGain();s.gain.value=this.masterVol;const a=n.createDynamicsCompressor();a.threshold.value=-14,a.knee.value=22,a.ratio.value=7,a.attack.value=.0025,a.release.value=.16;const r=n.createGain();r.gain.value=this.sfxVol;const o=n.createGain();o.gain.value=this.musicVol;const l=n.createConvolver();l.buffer=h2(n);const c=n.createGain();return c.gain.value=.25,r.connect(a),o.connect(a),c.connect(l),l.connect(a),a.connect(s),s.connect(n.destination),{ctx:n,master:s,sfx:r,music:o,comp:a,reverb:l,reverbSend:c,noise:d2(n)}}applyVolumes(){const e=this.busRef;if(!e)return;const t=e.ctx.currentTime;e.master.gain.setTargetAtTime(this.masterVol,t,.03),e.sfx.gain.setTargetAtTime(this.sfxVol,t,.03),e.music.gain.setTargetAtTime(this.musicVol,t,.03)}setMasterVolume(e){this.masterVol=Math.min(1,Math.max(0,e)),this.applyVolumes()}setSfxVolume(e){this.sfxVol=Math.min(1,Math.max(0,e)),this.applyVolumes()}setMusicVolume(e){this.musicVol=Math.min(1,Math.max(0,e)),this.applyVolumes()}ready(){const e=this.busRef;return!e||e.ctx.state!=="running"||this.voices>=o2?null:e}countVoice(e){this.voices++,e.onended=()=>{this.voices=Math.max(0,this.voices-1)}}connectOut(e,t,n,s){let a=t;if(n&&n!==0&&typeof e.ctx.createStereoPanner=="function"){const r=e.ctx.createStereoPanner();r.pan.value=Math.max(-1,Math.min(1,n)),a.connect(r),a=r}if(a.connect(e.sfx),s>0){const r=e.ctx.createGain();r.gain.value=s,a.connect(r),r.connect(e.reverbSend)}}noiseHit(e){const t=this.ready();if(!t)return;const n=t.ctx,s=n.currentTime+(e.delay??0),a=n.createBufferSource();a.buffer=t.noise,a.loop=!0;const r=n.createBiquadFilter();r.type=e.type??"lowpass",r.frequency.setValueAtTime(Math.max(20,e.freq*this.shotPitch),s),e.freqEnd!==void 0&&r.frequency.exponentialRampToValueAtTime(Math.max(20,e.freqEnd*this.shotPitch),s+e.dur),r.Q.value=e.q??.8;const o=n.createGain(),l=Math.max(4e-4,e.gain),c=e.attack??.002;o.gain.setValueAtTime(1e-4,s),o.gain.exponentialRampToValueAtTime(l,s+c),o.gain.exponentialRampToValueAtTime(1e-4,s+e.dur),a.connect(r),r.connect(o),this.connectOut(t,o,e.pan,e.reverb??.14),a.start(s,Math.random()*Math.max(.01,t.noise.duration-e.dur-.1),e.dur+.05),a.stop(s+e.dur+.06),this.countVoice(a)}toneHit(e){const t=this.ready();if(!t)return;const n=t.ctx,s=n.currentTime+(e.delay??0),a=n.createOscillator();a.type=e.type??"sine",a.frequency.setValueAtTime(Math.max(20,e.freq*this.shotPitch),s),e.freqEnd!==void 0&&a.frequency.exponentialRampToValueAtTime(Math.max(20,e.freqEnd*this.shotPitch),s+e.dur);const r=n.createGain(),o=Math.max(4e-4,e.gain),l=e.attack??.003;r.gain.setValueAtTime(1e-4,s),r.gain.exponentialRampToValueAtTime(o,s+l),r.gain.exponentialRampToValueAtTime(1e-4,s+e.dur),a.connect(r),this.connectOut(t,r,e.pan,e.reverb??.1),a.start(s),a.stop(s+e.dur+.02),this.countVoice(a)}click(e,t,n,s=0){this.noiseHit({freq:e,type:"bandpass",q:2.2,dur:t,gain:n,delay:s,attack:.001}),this.toneHit({freq:e*1.6,dur:t*1.4,gain:n*.35,type:"triangle",delay:s})}shot(e,t=1){if(!this.ready())return;const s=performance.now();if(this.shotTimes=this.shotTimes.filter(r=>s-r<l2),this.shotTimes.length>=c2)return;this.shotTimes.push(s);const a=this.shotPitch;switch(this.shotPitch=Math.max(.7,Math.min(1.35,t)),e){case"assault":this.noiseHit({freq:2600,freqEnd:700,type:"bandpass",q:.7,dur:.11,gain:.5,reverb:.2}),this.noiseHit({freq:5200,freqEnd:1800,type:"highpass",dur:.03,gain:.16,reverb:.05}),this.toneHit({freq:128,freqEnd:48,dur:.14,gain:.62,reverb:.16}),this.click(3400,.018,.12);break;case"burst":this.noiseHit({freq:3200,freqEnd:1100,type:"bandpass",q:.9,dur:.085,gain:.44,reverb:.16}),this.toneHit({freq:180,freqEnd:70,dur:.1,gain:.45,reverb:.12}),this.click(4200,.014,.1);break;case"handgun":this.noiseHit({freq:3400,freqEnd:1200,type:"bandpass",q:.8,dur:.07,gain:.4,reverb:.12}),this.toneHit({freq:210,freqEnd:90,dur:.08,gain:.4,reverb:.1}),this.click(4600,.012,.08);break;case"energy":this.toneHit({freq:1600,freqEnd:420,dur:.08,gain:.22,type:"square",reverb:.2}),this.noiseHit({freq:4200,freqEnd:1800,type:"bandpass",q:1.2,dur:.05,gain:.28,reverb:.1}),this.toneHit({freq:280,freqEnd:120,dur:.06,gain:.2,reverb:.1});break;case"revolver":this.noiseHit({freq:2200,freqEnd:600,type:"bandpass",q:.6,dur:.16,gain:.6,reverb:.3}),this.toneHit({freq:150,freqEnd:52,dur:.24,gain:.62,reverb:.26}),this.toneHit({freq:1380,freqEnd:900,dur:.18,gain:.05,type:"triangle",reverb:.3});break;case"shotgun":this.noiseHit({freq:1400,freqEnd:180,type:"lowpass",q:1.1,dur:.3,gain:.72,reverb:.35}),this.noiseHit({freq:4200,freqEnd:900,type:"bandpass",dur:.12,gain:.28,reverb:.2}),this.toneHit({freq:84,freqEnd:32,dur:.34,gain:.68,reverb:.3});break;case"sniper":this.noiseHit({freq:6e3,freqEnd:900,type:"bandpass",q:.5,dur:.09,gain:.8,reverb:.4}),this.noiseHit({freq:1200,freqEnd:260,type:"lowpass",dur:.7,gain:.32,reverb:.55}),this.toneHit({freq:95,freqEnd:30,dur:.55,gain:.75,reverb:.45}),this.click(5200,.02,.16);break;case"fists":case"knife":this.meleeSwing(t);break;case"grenade":this.noiseHit({freq:900,freqEnd:2400,type:"bandpass",q:.6,dur:.22,gain:.2,attack:.03,reverb:.1});break;default:this.noiseHit({freq:2400,freqEnd:800,dur:.08,gain:.4}),this.toneHit({freq:150,freqEnd:60,dur:.1,gain:.4})}this.shotPitch=a}dryFire(){this.click(2600,.03,.16),this.toneHit({freq:320,freqEnd:180,dur:.05,gain:.08,type:"square",reverb:.05})}reload(e,t=1){const n=e==="shotgun"||e==="sniper"||e==="revolver",s=n?1.3:.9;this.shotPitch=Math.max(.7,Math.min(1.35,t)),this.click(1800,.03,.13,.02),this.noiseHit({freq:900,freqEnd:500,type:"bandpass",dur:.12,gain:.12,delay:.06,reverb:.08}),this.click(2600,.025,.11,s*.44),this.noiseHit({freq:1400,freqEnd:700,type:"bandpass",dur:.16,gain:.1,delay:s*.5,reverb:.1}),n&&this.click(1200,.04,.12,s*.72),this.shotPitch=1}reloadDone(e,t=1){const n=e==="shotgun"||e==="sniper"||e==="revolver";this.shotPitch=Math.max(.7,Math.min(1.35,t)),this.click(n?2200:3200,.028,.18),this.click(n?1500:2400,.02,.12,.07),this.toneHit({freq:n?220:320,freqEnd:120,dur:.06,gain:.08,type:"triangle"}),this.shotPitch=1}equip(e,t=1){const n=e!=="fists";this.shotPitch=Math.max(.7,Math.min(1.35,t)),this.noiseHit({freq:1200,freqEnd:500,type:"bandpass",dur:.09,gain:.1,reverb:.06}),n&&this.click(2200,.02,.1),this.shotPitch=1}hitmarker(e){const t=e?2350:1680;this.toneHit({freq:t,freqEnd:t*.86,dur:.05,gain:e?.22:.16,type:"triangle",reverb:.04}),this.noiseHit({freq:e?5200:4200,type:"bandpass",q:3,dur:.02,gain:.1})}hitmarkerKill(){this.toneHit({freq:950,dur:.09,gain:.2,type:"triangle",reverb:.2}),this.toneHit({freq:1420,dur:.14,gain:.18,type:"triangle",delay:.075,reverb:.25}),this.noiseHit({freq:6e3,type:"highpass",dur:.05,gain:.08,delay:.075})}footstep(e){const t=this.ready();if(!t)return;const n=t.ctx.currentTime;if(n-this.lastFootstep<.19)return;this.lastFootstep=n;const s=Math.max(0,Math.min(1.6,e/8.5));s<.15||(this.noiseHit({freq:1100+Math.random()*500,freqEnd:380,type:"lowpass",q:.9,dur:.055,gain:.035+s*.055,pan:(Math.random()-.5)*.5,reverb:.05}),this.toneHit({freq:110,freqEnd:70,dur:.05,gain:.02+s*.03}))}jump(){this.noiseHit({freq:700,freqEnd:2e3,type:"bandpass",q:.7,dur:.16,gain:.1,attack:.02,reverb:.05})}doubleJump(){this.noiseHit({freq:1200,freqEnd:3200,type:"bandpass",q:.8,dur:.2,gain:.14,attack:.02,reverb:.12}),this.toneHit({freq:520,freqEnd:900,dur:.12,gain:.06,type:"sine"})}land(e){const t=Math.max(0,Math.min(1,e));this.noiseHit({freq:700,freqEnd:180,type:"lowpass",dur:.11,gain:.08+t*.22,reverb:.08}),this.toneHit({freq:105,freqEnd:48,dur:.14,gain:.1+t*.35})}slide(){this.noiseHit({freq:1e3,freqEnd:320,type:"bandpass",q:.75,dur:.42,gain:.15,attack:.012,reverb:.08}),this.noiseHit({freq:260,type:"lowpass",dur:.36,gain:.07,attack:.02})}whizz(){this.noiseHit({freq:4200,freqEnd:900,type:"bandpass",q:4,dur:.13,gain:.13,attack:.01,pan:(Math.random()-.5)*1.4,reverb:.06})}explosion(e=1){this.shotPitch=Math.max(.7,Math.min(1.35,e)),this.noiseHit({freq:900,freqEnd:90,type:"lowpass",q:.9,dur:.85,gain:.85,reverb:.5}),this.toneHit({freq:68,freqEnd:24,dur:.8,gain:.9,reverb:.4}),this.noiseHit({freq:3200,freqEnd:500,type:"bandpass",dur:.25,gain:.2,delay:.02,reverb:.3});for(let t=0;t<4;t++)this.click(1400+Math.random()*1800,.03,.07,.15+Math.random()*.45);this.shotPitch=1}meleeSwing(e=1){this.shotPitch=Math.max(.7,Math.min(1.35,e)),this.noiseHit({freq:1400,freqEnd:380,type:"bandpass",q:1.2,dur:.18,gain:.18,attack:.02,reverb:.05}),this.shotPitch=1}meleeHit(e,t=1){this.shotPitch=Math.max(.7,Math.min(1.35,t)),this.toneHit({freq:150,freqEnd:58,dur:.16,gain:e?.5:.36,reverb:.08}),this.noiseHit({freq:1800,freqEnd:500,type:"lowpass",dur:.1,gain:e?.32:.22,reverb:.06}),e&&this.click(3200,.03,.16),this.shotPitch=1}scope(e){this.click(e?2800:2e3,.025,.08),this.toneHit({freq:e?640:420,freqEnd:e?880:300,dur:.06,gain:.04,type:"sine"})}grenadeBounce(e=1){this.shotPitch=Math.max(.7,Math.min(1.35,e)),this.toneHit({freq:720,freqEnd:480,dur:.09,gain:.08,type:"triangle",reverb:.2}),this.noiseHit({freq:2400,type:"bandpass",dur:.03,gain:.06}),this.shotPitch=1}uiClick(){this.toneHit({freq:1250,freqEnd:900,dur:.035,gain:.07,type:"triangle"}),this.noiseHit({freq:5200,type:"highpass",dur:.012,gain:.03})}uiHover(){this.toneHit({freq:760,freqEnd:820,dur:.025,gain:.025,type:"sine"})}countdownTick(){this.toneHit({freq:880,dur:.11,gain:.1,type:"triangle",reverb:.15}),this.toneHit({freq:1760,dur:.06,gain:.03,type:"sine"})}damageTaken(){this.toneHit({freq:120,freqEnd:52,dur:.22,gain:.35,reverb:.1}),this.noiseHit({freq:900,freqEnd:200,type:"lowpass",dur:.16,gain:.18}),this.toneHit({freq:60,dur:.16,gain:.18,delay:.16,type:"sine"})}respawn(){this.toneHit({freq:420,freqEnd:620,dur:.28,gain:.09,type:"sine",reverb:.3}),this.toneHit({freq:630,freqEnd:940,dur:.32,gain:.06,type:"sine",delay:.06,reverb:.35}),this.noiseHit({freq:600,freqEnd:2600,type:"bandpass",dur:.35,gain:.05,attack:.1,reverb:.3})}ambient(e){if(this.ambientWanted=e,e){!this.ambientNodes&&this.busRef&&this.busRef.ctx.state==="running"&&(this.ambientNodes=this.startAmbient());return}const t=this.ambientNodes;if(this.ambientNodes=null,!t)return;const n=t.gain.context.currentTime;t.gain.gain.cancelScheduledValues(n),t.gain.gain.setTargetAtTime(1e-4,n,.25);try{t.src.stop(n+1.2)}catch{}}startAmbient(){const e=this.busRef;if(!e||e.ctx.state!=="running")return null;const t=e.ctx,n=t.createBufferSource();n.buffer=e.noise,n.loop=!0;const s=t.createBiquadFilter();s.type="lowpass",s.frequency.value=380,s.Q.value=.35;const a=t.createGain();a.gain.value=1e-4,a.gain.setTargetAtTime(.032,t.currentTime,.8),n.connect(s),s.connect(a),a.connect(e.sfx),n.start();const r=t.createOscillator();r.type="sine",r.frequency.value=.06;const o=t.createGain();return o.gain.value=140,r.connect(o),o.connect(s.frequency),r.start(),{src:n,gain:a,filter:s}}}function f2(){return new u2}const Ru=.3,Cu=1.4,uo=1.57,p2=.21,m2=1.74,Pu=.34,Lu=26.5,Ja=1.1,Iu=2.5,g2=4,fo=["Slidez","BhopGod","NadeJump","FistsOnly","WallGlide","QuickScope","CrouchSpam"],ku=[{torso:15790580,limb:15790580,leg:2764345,head:16053752,accent:16762941,eye:1579810},{torso:2759494,limb:1774121,leg:1183004,head:7027414,accent:10181887,eye:16051455},{torso:2363412,limb:1706766,leg:1115913,head:12593963,accent:16729413,eye:16771818},{torso:993836,limb:794658,leg:529943,head:2079428,accent:6746357,eye:401442}];function y2(i,e){const t=document.createElement("canvas");t.width=t.height=i;const n=t.getContext("2d");n&&e(n,i);const s=new _i(t);return s.colorSpace=zt,s.anisotropy=4,s}function Vc(i,e,t,n,s,a){const r=Math.min(a,n/2,s/2);i.beginPath(),i.moveTo(e+r,t),i.lineTo(e+n-r,t),i.quadraticCurveTo(e+n,t,e+n,t+r),i.lineTo(e+n,t+s-r),i.quadraticCurveTo(e+n,t+s,e+n-r,t+s),i.lineTo(e+r,t+s),i.quadraticCurveTo(e,t+s,e,t+s-r),i.lineTo(e,t+r),i.quadraticCurveTo(e,t,e+r,t),i.closePath()}const or=i=>`#${i.toString(16).padStart(6,"0")}`;function v2(i){return y2(128,e=>{e.fillStyle=or(i.head),e.fillRect(0,0,128,128);const t=e.createLinearGradient(0,0,0,128);t.addColorStop(0,"rgba(255,255,255,0.22)"),t.addColorStop(.65,"rgba(255,255,255,0)"),t.addColorStop(1,"rgba(0,0,0,0.16)"),e.fillStyle=t,e.fillRect(0,0,128,128),e.fillStyle=or(i.eye),Vc(e,27,45,23,27,9),e.fill(),Vc(e,78,45,23,27,9),e.fill(),e.fillStyle="rgba(255,255,255,0.85)",e.fillRect(33,51,6,6),e.fillRect(84,51,6,6),e.strokeStyle=or(i.eye),e.lineWidth=5,e.lineCap="round",e.beginPath(),e.arc(64,88,17,.18*Math.PI,.82*Math.PI),e.stroke(),e.fillStyle=or(i.accent),e.globalAlpha=.9,e.fillRect(0,18,128,9),e.globalAlpha=1})}function b2(i,e){const t=document.createElement("canvas");t.width=256,t.height=64;const n=t.getContext("2d");n&&(n.clearRect(0,0,256,64),n.font='bold 38px "Trebuchet MS", Arial, sans-serif',n.textAlign="center",n.textBaseline="middle",n.lineWidth=9,n.strokeStyle="rgba(6,9,14,0.92)",n.strokeText(i,128,26),n.fillStyle="#ffffff",n.fillText(i,128,26),n.fillStyle=or(e),Vc(n,86,49,84,6,3),n.fill());const s=new _i(t);return s.colorSpace=zt,s.anisotropy=4,s}function _n(i,e,t,n){const s=new Ue(new yt(i,e,t),n);return s.castShadow=!1,s.receiveShadow=!0,s}function qc(i,e,t,n,s,a,r,o,l,c){const h=i-r,d=e-o,u=t-l,f=h*n+d*s+u*a,g=h*h+d*d+u*u-c*c,y=f*f-g;if(y<0)return-1;const p=Math.sqrt(y),m=-f-p;if(m>=0)return m;const S=-f+p;return S>=0?S:-1}function x2(i,e,t,n,s,a,r,o,l,c,h,d=!0){let u=1/0;const f=n*n+a*a;if(f>1e-8){const y=i-r,p=t-o,m=y*n+p*a,S=y*y+p*p-h*h,M=m*m-f*S;if(M>=0){const b=Math.sqrt(M),P=(-m-b)/f;if(P>=0){const _=e+s*P;_>=l&&_<=c&&(u=Math.min(u,P))}const A=(-m+b)/f;if(A>=0){const _=e+s*A;_>=l&&_<=c&&(u=Math.min(u,A))}}}const g=qc(i,e,t,n,s,a,r,l,o,h);if(g>=0&&(u=Math.min(u,g)),d){const y=qc(i,e,t,n,s,a,r,c,o,h);y>=0&&(u=Math.min(u,y))}return u===1/0?-1:u}class S2{bots=[];onPlayerHit=null;onBotShot=null;onBotKilled=null;scene;units=[];byId=new Map;spawns=[];enabled=!0;nameplatesHidden=!1;difficulty=1;count;ground=()=>0;worldRay=()=>null;boundsMin=new E(-24,-1,-24);boundsMax=new E(24,12,24);lastPlayerPos=new E;_v1=new E;_v2=new E;_v3=new E;_v4=new E;_aim=new E;_dir=new E;_t1=new E;_t2=new E;_up=new E(0,1,0);constructor(e,t,n={}){this.scene=e,this.difficulty=kt.clamp(n.difficulty??1,0,3),this.count=kt.clamp(n.count??Math.min(Math.max(t.length,2),4),0,6);for(const r of t)this.spawns.push(new E(r[0],r[1],r[2]));if(this.spawns.length===0)for(let r=0;r<4;r++)this.spawns.push(new E(Math.cos(r*1.7)*12,0,Math.sin(r*1.7)*12));const s=new E(1/0,1/0,1/0),a=new E(-1/0,-1/0,-1/0);for(const r of this.spawns)s.min(r),a.max(r);this.boundsMin.set(s.x-10,-1,s.z-10),this.boundsMax.set(a.x+10,14,a.z+10);for(let r=0;r<this.count;r++)this.createUnit(r);if(this.units.length>0)for(let r=0;r<this.units.length;r++){const o=this.spawns[r%this.spawns.length];this.placeAtSpawn(this.units[r],o,!1)}}createUnit(e){const t=ku[e%ku.length],n=v2(t),s=new Oe;s.name=`bot-${e}`;const a=new Oe;s.add(a);const r=[],o=(he,ve=.55,ge=.05)=>{const Le=new Pt({color:he,roughness:ve,metalness:ge});return r.push(Le),Le},l=o(t.torso,.62),c=o(t.limb,.66),h=o(t.leg,.7),d=o(t.head,.6),u=o(t.accent,.35,.45),f=_n(.56,.68,.32,l);f.position.y=1.06,a.add(f);const g=_n(.5,.07,.34,u);g.position.set(0,1.2,.01),f.add(g);const y=_n(.58,.07,.34,u);y.position.set(0,.75,0),f.parent?.add(y);const p=new Oe;p.position.set(0,1.4,0),a.add(p);const m=new Pt({map:n,roughness:.58});r.push(m);const S=new Ue(new yt(.34,.34,.34),[d,d,d,d,m,d]);S.position.y=.17,S.castShadow=!1,S.receiveShadow=!0,p.add(S);const b=_n(.36,.07,.36,u);b.position.y=.325,p.add(b);const P=he=>{const ve=new Oe;ve.position.set(he*.38,1.36,0);const ge=_n(.2,.56,.2,c);ge.position.y=-.28,ve.add(ge);const Le=_n(.22,.16,.22,u);return Le.position.y=-.64,ve.add(Le),a.add(ve),ve},A=P(1),_=P(-1),I=he=>{const ve=new Oe;ve.position.set(he*.15,.72,0);const ge=_n(.22,.72,.24,h);ge.position.y=-.36,ve.add(ge);const Le=_n(.24,.12,.32,u);return Le.position.set(0,-.7,.04),ve.add(Le),a.add(ve),ve},w=I(1),x=I(-1),k=new Pt({color:2303534,roughness:.45,metalness:.55}),O=new Oe,N=_n(.08,.11,.5,k);N.position.z=-.18;const W=_n(.045,.045,.42,k);W.position.z=-.55;const $=_n(.07,.1,.22,k);$.position.z=.14;const V=_n(.06,.16,.08,k);V.position.set(0,-.11,.02);const J=_n(.06,.2,.12,k);J.position.set(0,-.14,-.16);const X=_n(.035,.05,.16,u);X.position.set(0,.075,-.2),O.add(N,W,$,V,J,X),O.position.set(0,-.5,-.06),O.rotation.x=-.05,A.add(O);const ue=new fn({color:16773288,transparent:!0,opacity:0}),ye=new Ue(new Os(.09,6,5),ue);ye.position.set(0,0,-.78),O.add(ye);const Pe=new gr({map:b2(fo[e%fo.length],t.accent),transparent:!0,depthWrite:!1}),Ye=new Oo(Pe);Ye.scale.set(1.95,.49,1),Ye.position.set(0,2.16,0),s.add(Ye),this.scene.add(s);const ft={id:e+1,pos:new E,vel:new E,hp:100,maxHp:100,alive:!0,name:fo[e%fo.length],bodyCenterY:.84,headY:uo,radius:Pu,height:m2,hitFlash:0,moving:!1,deadT:0,aggro:!1,faceYaw:0},ne={e:ft,group:s,bodyRoot:a,torso:f,headGroup:p,head:S,armL:_,armR:A,legL:x,legR:w,muzzle:ye,mats:r,nameSprite:Ye,nameMat:Pe,scheme:t,state:"roam",spawn:this.spawns[e%this.spawns.length].clone(),waypoint:new E,waypointTimer:0,hasTarget:!1,reactT:0,fireT:.6+Math.random()*.8,burstT:0,burstLeft:0,strafeDir:Math.random()<.5?-1:1,strafeT:1+Math.random(),jumpT:1.5+Math.random()*2.5,dashT:0,dashCd:2.5+Math.random()*3,dashDir:new E,vy:0,grounded:!0,canSee:!1,seenAgo:99,hurtT:0,respawnT:0,phase:Math.random()*Math.PI*2,squash:0,muzzleT:0,faceYaw:0,aimPitch:0,stuckT:0,retreatT:0,spawnDrop:!1,avoidT:0,avoidX:0,avoidZ:0};this.units.push(ne),this.bots.push(ft),this.byId.set(ft.id,ne),this.pickWaypoint(ne)}placeAtSpawn(e,t,n){const s=this.ground(t.x,t.z,t.y+6)??t.y;e.e.pos.set(t.x,n?s+2.6:s,t.z),e.e.vel.set(0,0,0),e.e.hp=e.e.maxHp,e.e.alive=!0,e.e.deadT=0,e.e.hitFlash=0,e.e.aggro=!1,e.group.visible=this.enabled,e.faceYaw=t.x>0?-Math.PI/2:Math.PI/2,e.e.faceYaw=e.faceYaw,e.group.rotation.set(0,e.faceYaw,0),e.group.scale.set(1,1,1),e.bodyRoot.position.set(0,0,0),e.bodyRoot.rotation.set(0,0,0),e.bodyRoot.scale.set(1,1,1),e.vy=0,e.grounded=!n,e.spawnDrop=n,e.state="roam",e.fireT=.5+Math.random()*.7,e.reactT=0,e.burstLeft=0,e.dashT=0,e.hurtT=0,e.retreatT=0,e.avoidT=0,e.avoidX=0,e.avoidZ=0,e.seenAgo=99,e.hasTarget=!1,e.squash=0,e.nameSprite.visible=!this.nameplatesHidden,e.aimPitch=0;for(const a of e.mats)a.opacity=1,a.transparent=!1,a.emissive.setHex(16777215),a.emissiveIntensity=0;e.nameMat.opacity=1,e.muzzle.material.opacity=0,this.pickWaypoint(e)}respawn(e,t){let n=this.spawns[0],s=-1;for(const o of this.spawns){const l=t?o.distanceToSquared(t):Math.random();l>s&&(s=l,n=o)}const a=1.2,r=this._v1.copy(n).add(this._v2.set((Math.random()-.5)*a,0,(Math.random()-.5)*a));this.placeAtSpawn(e,r,!0)}pickWaypoint(e){const t=this.lastPlayerPos,n=t.lengthSq()>.01;for(let s=0;s<8;s++){const a=n&&(s<2||Math.random()<.6);let r,o;if(a){const c=Math.random()*Math.PI*2,h=5+Math.random()*7;r=kt.clamp(t.x+Math.cos(c)*h,this.boundsMin.x,this.boundsMax.x),o=kt.clamp(t.z+Math.sin(c)*h,this.boundsMin.z,this.boundsMax.z)}else r=kt.lerp(this.boundsMin.x,this.boundsMax.x,Math.random()),o=kt.lerp(this.boundsMin.z,this.boundsMax.z,Math.random());const l=this.ground(r,o,this.boundsMax.y);if(l!==null){e.waypoint.set(r,l,o),e.waypointTimer=3+Math.random()*2.5,e.avoidT=0;return}}e.waypoint.set(e.e.pos.x,e.e.pos.y,e.e.pos.z),e.waypointTimer=2,e.avoidT=0}setEnabled(e){this.enabled=e;for(const t of this.units)t.group.visible=e&&(t.e.alive||t.e.deadT<Ja),e&&!t.e.alive&&t.e.deadT>Ja+t.respawnT&&this.respawn(t,null)}setNameplatesVisible(e){this.nameplatesHidden=!e;for(const t of this.units)t.nameSprite.visible=e}setCount(e){const t=kt.clamp(Math.round(e),0,6);if(t!==this.count){for(;this.units.length>t;){const n=this.units.pop();if(!n)break;this.scene.remove(n.group),this.byId.delete(n.e.id);const s=this.bots.indexOf(n.e);s>=0&&this.bots.splice(s,1);for(const a of n.mats)a.dispose();n.nameMat.map?.dispose(),n.nameMat.dispose()}for(;this.units.length<t;){const n=this.units.length;this.createUnit(n);const s=this.units[this.units.length-1];this.placeAtSpawn(s,this.spawns[n%this.spawns.length],!0)}this.count=t}}setDifficulty(e){this.difficulty=kt.clamp(e,0,3)}setGroundSampler(e){this.ground=e}setWorldRaycast(e){this.worldRay=e}reset(){for(let e=0;e<this.units.length;e++){const t=this.units[e];this.placeAtSpawn(t,this.spawns[e%this.spawns.length],!1)}}setSpawns(e,t){if(this.spawns=e.map(n=>new E(n[0],n[1],n[2])),this.spawns.length===0&&this.spawns.push(new E(0,0,0)),t)this.boundsMin.set(t.min[0],t.min[1],t.min[2]),this.boundsMax.set(t.max[0],t.max[1],t.max[2]);else{const n=new E(1/0,1/0,1/0),s=new E(-1/0,-1/0,-1/0);for(const a of this.spawns)n.min(a),s.max(a);this.boundsMin.set(n.x-10,-1,n.z-10),this.boundsMax.set(s.x+10,14,s.z+10)}for(let n=0;n<this.units.length;n++)this.units[n].spawn.copy(this.spawns[n%this.spawns.length])}placeBot(e,t,n=0){const s=this.units[e];s&&(this.placeAtSpawn(s,t,!1),s.faceYaw=n,s.e.faceYaw=n,s.group.rotation.y=n,s.state="engage",s.hasTarget=!0,s.seenAgo=0,s.e.aggro=!0)}raycast(e,t,n){let s=null;const a=this._dir.copy(t).normalize(),r=e.x,o=e.y,l=e.z,c=a.x,h=a.y,d=a.z;for(const u of this.units){if(!u.e.alive)continue;const f=u.e.pos,g=x2(r,o,l,c,h,d,f.x,f.z,f.y+Ru,f.y+Cu,Pu,!1),y=qc(r,o,l,c,h,d,f.x,f.y+uo,f.z,p2);let p=-1,m=!1;if(y>=0&&(g<0||y<=g+.01)?(p=y,m=!0):g>=0&&(p=g,m=!1),!(p<0||p>n)&&(!s||p<s.dist)){const S=new E(r+c*p,o+h*p,l+d*p),M=new E(S.x-f.x,m?S.y-(f.y+uo):0,S.z-f.z);M.lengthSq()<1e-6&&M.set(-c,-h,-d),M.normalize(),s={bot:u.e,point:S,normal:M,dist:p,head:m}}}return s}damage(e,t,n){const s=this.byId.get(e.id);return!s||!s.e.alive||t<=0?!1:(s.e.hp-=t,s.e.hitFlash=1,s.hurtT=.35,s.squash=Math.min(1,s.squash+.5),s.e.aggro=!0,s.state==="roam"&&(s.state="engage",s.reactT=.12),s.e.hp<=0?(s.e.hp=0,s.e.alive=!1,s.e.deadT=0,s.state="dead",s.respawnT=Iu+Math.random()*(g2-Iu),s.nameSprite.visible=!1,s.e.vel.set(0,0,0),this.onBotKilled?.(s.e,n),!0):!1)}update(e,t,n,s=1.15){if(!this.enabled)return;const a=Math.min(e,.05);this.lastPlayerPos.copy(t);for(const r of this.units){const o=r.e;r.hurtT>0&&(r.hurtT=Math.max(0,r.hurtT-a)),o.hitFlash>0&&(o.hitFlash=Math.max(0,o.hitFlash-a*6)),r.muzzleT>0&&(r.muzzleT-=a,r.muzzle.material.opacity=r.muzzleT>0?.95:0),r.squash>0&&(r.squash=Math.max(0,r.squash-a*3.2));const l=o.hitFlash;for(const c of r.mats)c.emissiveIntensity=l*.9,l>.02?c.emissive.setHex(16734794):c.emissive.setHex(16777215);if(!o.alive){this.updateDeath(r,a);continue}this.updateCombat(r,a,t,n,s),this.updateMovement(r,a,t),this.updateAnimation(r,a,t)}}updateDeath(e,t){const n=e.e;n.deadT+=t;const s=Math.min(1,n.deadT/Ja),a=M2(Math.min(1,n.deadT/.45));e.bodyRoot.rotation.z=a*(e.e.id%2===0?1.45:-1.45),e.bodyRoot.rotation.x=a*.25,e.bodyRoot.position.y=-a*.15+Math.sin(n.deadT*18)*.01*(1-s),e.bodyRoot.scale.y=1-a*.04;const r=.6;if(n.deadT>r){const o=Math.max(0,1-(n.deadT-r)/(Ja-r));for(const l of e.mats)l.transparent=!0,l.opacity=o}n.deadT>Ja+e.respawnT&&(e.group.visible=!1,this.respawn(e,this.lastPlayerPos))}updateCombat(e,t,n,s,a){const r=e.e,o=this.difficulty;e.canSee=s&&this.hasLineOfSight(e,n,a),e.canSee?e.seenAgo=0:e.seenAgo+=t;const l=n.x-r.pos.x,c=n.z-r.pos.z,h=Math.hypot(l,c);s&&e.canSee&&h<42?(e.state!=="retreat"&&(e.state="engage"),r.aggro=!0):e.seenAgo>2.8&&e.state!=="retreat"&&(e.state="roam",r.aggro=!1),r.hp<30&&e.hurtT>0&&e.retreatT<=0&&h<30&&(e.state="retreat",e.retreatT=1.5,e.reactT=.25),e.retreatT>0&&(e.retreatT-=t,e.retreatT<=0&&(e.state=e.canSee?"engage":"roam")),e.canSee&&!e.hasTarget?(e.hasTarget=!0,e.reactT=kt.lerp(.62,.2,o/3)*(.85+Math.random()*.3)):!e.canSee&&e.seenAgo>.5&&(e.hasTarget=!1),e.reactT>0&&(e.reactT-=t);const d=n.y+1.2-(r.pos.y+1.35);e.aimPitch=Math.atan2(d,Math.max(.001,h)),e.fireT-=t,e.burstLeft>0&&(e.burstT-=t,e.burstT<=0&&(e.canSee?(e.burstT=.13,e.burstLeft--,this.botShoot(e,n,a)):e.burstLeft=0));const u=Math.sin(e.faceYaw),f=Math.cos(e.faceYaw),g=h>.1?(u*l+f*c)/h:1;if(s&&e.canSee&&e.reactT<=0&&e.fireT<=0&&e.burstLeft<=0&&h<38&&e.state!=="retreat"&&g>.45){const y=kt.lerp(.95,.3,o/3);e.fireT=y*(.82+Math.random()*.36);const p=o>=2?2+Math.floor(Math.random()*2):1;e.burstLeft=p,e.burstT=.02}}hasLineOfSight(e,t,n){const s=this._v1.set(e.e.pos.x,e.e.pos.y+1.52,e.e.pos.z),a=this._v2.set(t.x,t.y+n,t.z),r=this._v3.copy(a).sub(s),o=r.length();if(o<.001)return!0;r.divideScalar(o);const l=this.worldRay(s,r,o);return l===null||l>=o-.35}botShoot(e,t,n){e.e;const s=this.difficulty,a=this._v1.set(0,0,0);e.muzzle.getWorldPosition(a);const r=kt.lerp(.085,.017,s/3),o=this._v2.set(t.x,t.y+n,t.z),l=this._v3.copy(o).sub(a).normalize();this._t1.copy(this._up).cross(l),this._t1.lengthSq()<1e-5&&this._t1.set(1,0,0),this._t1.normalize(),this._t2.copy(l).cross(this._t1).normalize();const c=(Math.random()+Math.random()+Math.random()-1.5)*1.15,h=(Math.random()+Math.random()+Math.random()-1.5)*1.15;l.addScaledVector(this._t1,c*r).addScaledVector(this._t2,h*r).normalize();const d=70,u=this.worldRay(a,l,d),f=this._aim.copy(a).addScaledVector(l,u??d);let g=!1;if(u===null||u>.2){const y=this._v4.copy(o).sub(a),p=y.dot(l);p>0&&y.addScaledVector(l,-p).length()<.42&&p<d&&(u===null||p<u)&&(g=!0)}if(g){const y=1-kt.clamp((a.distanceTo(o)-18)/34,0,.45),p=(8+s*2.4+Math.random()*2)*y;this.onPlayerHit?.(p,a.clone())}this.onBotShot?.(a.clone(),f.clone()),e.muzzleT=.055,e.muzzle.material.opacity=.95,e.squash=Math.min(1,e.squash+.18)}updateMovement(e,t,n){const s=e.e,a=this.difficulty,r=n.x-s.pos.x,o=n.z-s.pos.z,l=Math.hypot(r,o);let c=0,h=0,d=kt.lerp(3.1,4.9,a/3);if(e.waypointTimer-=t,e.strafeT-=t,e.jumpT-=t,e.dashCd-=t,e.dashT>0&&(e.dashT-=t),e.state==="engage"||e.state==="retreat"){const A=r/Math.max(.001,l),_=o/Math.max(.001,l),I=e.state==="retreat"?24:13;e.strafeT<=0&&(e.strafeDir=Math.random()<.5?-1:1,e.strafeT=1.1+Math.random()*1.6),e.state==="retreat"||l<I-5?(c=-A,h=-_):l>I+6?(c=A,h=_):(c=-_*e.strafeDir+A*.12,h=A*e.strafeDir+_*.12),e.dashCd<=0&&e.grounded&&Math.random()<t*.9&&(e.dashCd=3.2+Math.random()*2.6,e.dashT=.33,e.strafeDir*=-1,e.dashDir.set(-_*e.strafeDir,0,A*e.strafeDir).normalize(),e.squash=Math.min(1,e.squash+.4)),e.jumpT<=0&&e.grounded&&(e.jumpT=2.2+Math.random()*2.6,e.vy=6.4,s.vel.y=e.vy,e.grounded=!1),e.dashT>0&&(c=e.dashDir.x,h=e.dashDir.z,d=Math.max(d,9.2))}else{const A=e.waypoint.x-s.pos.x,_=e.waypoint.z-s.pos.z,I=Math.hypot(A,_);(I<.9||e.waypointTimer<=0)&&this.pickWaypoint(e),I>.001&&(c=A/I,h=_/I),d*=.72,l<6&&s.aggro&&(c=-r/Math.max(.001,l),h=-o/Math.max(.001,l))}s.pos.x<this.boundsMin.x&&(c+=.9),s.pos.x>this.boundsMax.x&&(c-=.9),s.pos.z<this.boundsMin.z&&(h+=.9),s.pos.z>this.boundsMax.z&&(h-=.9);const u=Math.hypot(c,h);if(u>.001&&(c/=u,h/=u),u>.001){const A=this._v1.set(s.pos.x,s.pos.y+1.05,s.pos.z),_=this._v2.set(c,0,h),I=this.worldRay(A,_,1.15);if(I!==null&&I<.9){const w=-h,x=c;_.set(w,0,x);const k=this.worldRay(A,_,1.2);_.set(-w,0,-x);const O=this.worldRay(A,_,1.2),N=k===null||k>1.05,W=O===null||O>1.05;if(!N&&!W&&(e.avoidT=0),e.avoidT>0&&(N||W)){const $=e.avoidX,V=e.avoidZ;_.set($,0,V);const J=this.worldRay(A,_,1.2);J===null||J>.65?(c=$,h=V):e.avoidT=0}if(e.avoidT<=0){if(N&&W){const $=e.waypoint.x-s.pos.x,V=e.waypoint.z-s.pos.z,J=w*$+x*V,X=-w*$-x*V,ue=J>X||J===X&&e.strafeDir>0;c=ue?w:-w,h=ue?x:-x}else N?(c=w,h=x):W?(c=-w,h=-x):(c=0,h=0,e.grounded&&(e.vy=6.9,e.grounded=!1));(c!==0||h!==0)&&(e.avoidX=c,e.avoidZ=h,e.avoidT=.75)}}else e.avoidT>0&&(e.avoidT=Math.max(0,e.avoidT-t))}else e.avoidT>0&&(e.avoidT=Math.max(0,e.avoidT-t));const f=c*d,g=h*d,y=e.state==="roam"?10:16;s.vel.x=kt.damp(s.vel.x,f,y,t),s.vel.z=kt.damp(s.vel.z,g,y,t);const p=s.pos.x+s.vel.x*t,m=s.pos.z+s.vel.z*t,S=this.ground(p,m,s.pos.y+.62);S===null?(s.vel.x*=.2,s.vel.z*=.2):S<=s.pos.y+.62?(s.pos.x=p,s.pos.z=m):(e.grounded&&S<=s.pos.y+1.6&&(e.vy=7.4,e.grounded=!1),s.vel.x*=.1,s.vel.z*=.1,e.stuckT+=t,e.stuckT>.3&&(e.stuckT=0,this.pickWaypoint(e)));const M=this.ground(s.pos.x,s.pos.z,s.pos.y+.35)??s.pos.y;e.spawnDrop?(e.vy-=Lu*t,s.pos.y+=e.vy*t,s.pos.y<=M&&(s.pos.y=M,e.vy=0,e.spawnDrop=!1,e.grounded=!0,e.squash=1)):e.grounded?s.pos.y>M+.12?e.grounded=!1:(s.pos.y=M,e.vy=0):(e.vy-=Lu*t,s.pos.y+=e.vy*t,s.pos.y<=M&&(s.pos.y=M,e.vy<-7&&(e.squash=1),e.vy=0,e.grounded=!0)),s.vel.y=e.vy,s.headY=s.pos.y+uo,s.bodyCenterY=s.pos.y+(Ru+Cu)*.5,s.moving=Math.hypot(s.vel.x,s.vel.z)>.35,e.group.position.copy(s.pos);let b=s.vel.x,P=s.vel.z;if((e.state==="engage"||e.state==="retreat")&&(b=r,P=o),Math.hypot(b,P)>.05){let _=Math.atan2(b,P)-e.faceYaw;for(;_>Math.PI;)_-=Math.PI*2;for(;_<-Math.PI;)_+=Math.PI*2;e.faceYaw+=_*Math.min(1,t*10),e.e.faceYaw=e.faceYaw,e.group.rotation.y=e.faceYaw}}updateAnimation(e,t,n){const s=e.e,a=Math.hypot(s.vel.x,s.vel.z),r=kt.clamp(a/5.2,0,1);e.phase+=t*(4.2+a*1.35);const o=Math.sin(e.phase)*r*.95,l=e.state==="engage"||e.state==="retreat";if(l?(e.armR.rotation.x=kt.lerp(e.armR.rotation.x,-1.32-e.aimPitch*.6,Math.min(1,t*12)),e.armL.rotation.x=kt.lerp(e.armL.rotation.x,-1.22-e.aimPitch*.6,Math.min(1,t*12)),e.armR.rotation.z=kt.lerp(e.armR.rotation.z,-.08,Math.min(1,t*10)),e.armL.rotation.z=kt.lerp(e.armL.rotation.z,.2,Math.min(1,t*10))):(e.armR.rotation.x=o,e.armL.rotation.x=-o,e.armR.rotation.z=kt.lerp(e.armR.rotation.z,-.06,Math.min(1,t*8)),e.armL.rotation.z=kt.lerp(e.armL.rotation.z,.06,Math.min(1,t*8))),e.legR.rotation.x=-o*(l?.55:1),e.legL.rotation.x=o*(l?.55:1),l){const u=this._v1.copy(n).sub(s.pos);let g=Math.atan2(u.x,u.z)-e.faceYaw;for(;g>Math.PI;)g-=Math.PI*2;for(;g<-Math.PI;)g+=Math.PI*2;e.headGroup.rotation.y=kt.damp(e.headGroup.rotation.y,kt.clamp(g,-.7,.7),10,t)}else e.headGroup.rotation.y=kt.damp(e.headGroup.rotation.y,Math.sin(e.phase*.23)*.25,4,t);const c=1+Math.sin(e.phase*.5)*.012*(1-r),h=1-e.squash*.16;e.bodyRoot.scale.set(1+e.squash*.08,c*h,1+e.squash*.08),e.bodyRoot.position.y=Math.abs(Math.sin(e.phase))*.035*r;const d=e.dashT>0?-.32:r*-.06;e.bodyRoot.rotation.x=kt.damp(e.bodyRoot.rotation.x,d,10,t),e.nameSprite.position.y=2.16}}function M2(i){const e=1-i;return 1-e*e*e}function _2(i,e,t){return new S2(i,e,t)}const ui=i=>i,Tt={assault:ui({id:"assault",name:"Assault Rifle",slot:"primary",keys:0,tier:"Standard",damage:12,damageFar:3,falloffStart:14,falloffEnd:56,pellets:1,critMult:1.25,fireDelay:.1,burst:1,burstDelay:0,magSize:20,reserve:100,reloadTime:1.56,spread:.01745,adsSpread:.0032,adsFov:70,moveMult:.9,auto:!0,ranged:!0,recoil:.62,recoilYaw:.22,recovery:9.5,doubleJump:!1,scoped:!1,description:"Balanced at all ranges. The workhorse of every loadout."}),sniper:ui({id:"sniper",name:"Sniper",slot:"primary",keys:75,tier:"Standard",damage:50,damageFar:50,falloffStart:400,falloffEnd:400,pellets:1,critMult:3,fireDelay:1.5,burst:1,burstDelay:0,magSize:4,reserve:12,reloadTime:1.8,spread:.09,adsSpread:6e-4,adsFov:16,moveMult:.8,auto:!1,ranged:!0,recoil:5.4,recoilYaw:.5,recovery:5.5,doubleJump:!1,scoped:!0,description:"Devastating long-range rifle. A critical hit eliminates instantly."}),shotgun:ui({id:"shotgun",name:"Shotgun",slot:"primary",keys:20,tier:"Standard",damage:8,damageFar:2.5,falloffStart:3,falloffEnd:15,pellets:10,critMult:1.5,fireDelay:.7,burst:1,burstDelay:0,magSize:7,reserve:35,reloadTime:2.6,spread:.075,adsSpread:.06,adsFov:78,moveMult:1,auto:!1,ranged:!0,recoil:3.6,recoilYaw:.9,recovery:6.5,doubleJump:!1,scoped:!1,description:"Ten pellets. Deadly up close, useless across the arena."}),burst:ui({id:"burst",name:"Burst Rifle",slot:"primary",keys:25,tier:"Standard",damage:18,damageFar:5,falloffStart:21,falloffEnd:56,pellets:1,critMult:1.39,fireDelay:.6,burst:3,burstDelay:.07,magSize:12,reserve:60,reloadTime:1.6,spread:.006,adsSpread:.0016,adsFov:66,moveMult:.9,auto:!1,ranged:!0,recoil:1.5,recoilYaw:.4,recovery:8,doubleJump:!1,scoped:!1,description:"Three-round bursts built for hit-and-run duels."}),handgun:ui({id:"handgun",name:"Handgun",slot:"secondary",keys:0,tier:"Standard",damage:12,damageFar:3,falloffStart:14,falloffEnd:56,pellets:1,critMult:1.25,fireDelay:.13,burst:1,burstDelay:0,magSize:13,reserve:91,reloadTime:1.06,spread:.014,adsSpread:.004,adsFov:74,moveMult:1,auto:!1,ranged:!0,recoil:.75,recoilYaw:.3,recovery:10,doubleJump:!1,scoped:!1,description:"Free backup pistol. Fast reload, respectable chip damage."}),revolver:ui({id:"revolver",name:"Revolver",slot:"secondary",keys:25,tier:"Standard",damage:30,damageFar:8,falloffStart:21,falloffEnd:56,pellets:1,critMult:1.33,fireDelay:.4,burst:1,burstDelay:0,magSize:6,reserve:36,reloadTime:1.8,spread:.006,adsSpread:.0018,adsFov:80,moveMult:.95,auto:!1,ranged:!0,recoil:2.2,recoilYaw:.5,recovery:7,doubleJump:!1,scoped:!1,description:"Six accurate, heavy-hitting shots."}),energy:ui({id:"energy",name:"Energy Pistols",slot:"secondary",keys:40,tier:"Standard",damage:12,damageFar:4,falloffStart:16,falloffEnd:52,pellets:1,critMult:1.3,fireDelay:.11,burst:1,burstDelay:0,magSize:20,reserve:120,reloadTime:1.35,spread:.011,adsSpread:.003,adsFov:74,moveMult:1,auto:!0,ranged:!0,recoil:.5,recoilYaw:.28,recovery:10.5,doubleJump:!1,scoped:!1,description:"Twin particle pistols. Fast, accurate chip damage."}),fists:ui({id:"fists",name:"Fists",slot:"melee",keys:0,tier:"Standard",damage:30,damageFar:30,falloffStart:4,falloffEnd:4,pellets:1,critMult:1.5,fireDelay:.35,burst:1,burstDelay:0,magSize:1/0,reserve:1/0,reloadTime:0,spread:0,adsSpread:0,adsFov:100,moveMult:1.05,auto:!1,ranged:!1,recoil:0,recoilYaw:0,recovery:12,doubleJump:!0,scoped:!1,meleeRange:3.2,description:"Free melee with a double jump. Pure movement tech."}),knife:ui({id:"knife",name:"Knife",slot:"melee",keys:20,tier:"Standard",damage:40,damageFar:40,falloffStart:4,falloffEnd:4,pellets:1,critMult:1,fireDelay:.6,burst:1,burstDelay:0,magSize:1/0,reserve:1/0,reloadTime:0,spread:0,adsSpread:0,adsFov:100,moveMult:1.1,auto:!1,ranged:!1,recoil:0,recoilYaw:0,recovery:12,doubleJump:!1,scoped:!1,meleeRange:3.4,description:"Fastest movement bonus in the game. Backstabs hit for 150."}),grenade:ui({id:"grenade",name:"Grenade",slot:"utility",keys:0,tier:"Standard",damage:95,damageFar:25,falloffStart:1.5,falloffEnd:6.2,pellets:1,critMult:1,fireDelay:1.1,burst:1,burstDelay:0,magSize:1,reserve:3,reloadTime:2.2,spread:0,adsSpread:0,adsFov:100,moveMult:1,auto:!1,ranged:!1,recoil:0,recoilYaw:0,recovery:12,doubleJump:!1,scoped:!1,description:"Cooked throwable. Self-knockback lets you grenade-jump."})},wn=["primary","secondary","melee","utility"],w2=["1","2","3","4"],E2=["assault","sniper","shotgun","burst"],T2=["handgun","revolver","energy"],A2=["fists","knife"],R2=["grenade"],el=Object.keys(Tt);function Du(i,e){if(e<=i.falloffStart)return i.damage;if(e>=i.falloffEnd)return i.damageFar;const t=(e-i.falloffStart)/(i.falloffEnd-i.falloffStart);return i.damage+(i.damageFar-i.damage)*t}class C2{constructor(e,t){this.deps=e,this.loadout={...t},this.slotIndex=0,this.equipped=this.loadout[wn[0]];for(const a of wn){const r=this.loadout[a],o=Tt[r];this.ammo.set(r,{ammo:o.magSize,reserve:o.reserve})}const n=new Er(.09,0),s=new Pt({color:3751980,roughness:.55,metalness:.3,emissive:1317392});this.grenadeMesh=new Ue(n,s),this.grenadeMesh.castShadow=!1,this.grenadeMesh.visible=!1,e.scene.add(this.grenadeMesh),e.viewmodel.setWeapon(this.equipped)}loadout;ammo=new Map;slotIndex=0;equipped;equipT=0;cooldown=0;reloadT=0;reloading=!1;adsT=0;scoped=!1;hitmarkerT=0;hitmarkerCrit=!1;bloom=0;sinceShot=99;recoilShot=0;burstLeft=0;burstTimer=0;quickReturnT=0;quickReturnSlot=0;shotsFired=0;shotsHit=0;damageDealt=0;bestTTK=0;firstHitAt=new Map;elapsed=0;grenades=[];grenadeMesh;onKill=null;onDamage=null;onShake=null;onFire=null;onShot=null;onGrenadeExplode=null;onAction=null;get weapon(){return Tt[this.equipped]}get isAiming(){return this.adsT>.35&&this.weapon.ranged}get scopeActive(){return this.scoped}get adsAmount(){return this.adsT}get currentSpread(){const e=this.weapon;if(!e.ranged)return 0;const t=e.spread+(e.adsSpread-e.spread)*this.adsT,n=this.deps.player,s=n.sliding?.012:n.onGround?Bt(n.speed/le.sprintSpeed,0,1)*.0085:.021;return t+this.bloom+s*(1-this.adsT*.65)}setWorld(e){this.deps.world=e}snapshot(){const e=this.weapon,t=this.ammo.get(e.id),n=wn.map((s,a)=>{const r=Tt[this.loadout[s]],o=this.ammo.get(r.id),l=Number.isFinite(r.magSize)?`${o.ammo}`:"∞";return{weapon:r,key:w2[a],ammoText:l,active:s===e.slot&&this.quickReturnT<=0}});return{weapon:e,ammo:t.ammo,reserve:t.reserve,reloading:this.reloading,reloadT:this.reloading?1-this.reloadT/Math.max(.001,e.reloadTime):0,ads:this.adsT,scoped:this.scoped,spread:this.currentSpread,slots:n,hitmarker:this.hitmarkerT,hitmarkerCrit:this.hitmarkerCrit,shots:this.shotsFired,hits:this.shotsHit,damage:this.damageDealt,bestTTK:this.bestTTK}}resetStats(){this.shotsFired=0,this.shotsHit=0,this.damageDealt=0,this.bestTTK=0,this.firstHitAt.clear()}refillAll(){for(const e of wn){const t=this.loadout[e],n=Tt[t];this.ammo.set(t,{ammo:n.magSize,reserve:n.reserve})}this.reloading=!1,this.reloadT=0}setLoadout(e,t){this.loadout[e]=t;const n=Tt[t];this.ammo.set(t,{ammo:n.magSize,reserve:n.reserve}),this.quickReturnT=0,this.slotIndex=wn.indexOf(e),this.equipped=t,this.equipT=0,this.reloading=!1,this.adsT=0,this.scoped=!1,this.burstLeft=0,this.deps.viewmodel.setWeapon(t),this.deps.viewmodel.setScope(!1)}switchTo(e){return e=Bt(e,0,wn.length-1),e===this.slotIndex&&this.quickReturnT<=0?!1:(this.quickReturnT=0,this.slotIndex=e,this.equip(Tt[this.loadout[wn[e]]]),!0)}equip(e){this.reloading=!1,this.reloadT=0,this.burstLeft=0,this.burstTimer=0,this.cooldown=Math.max(this.cooldown,.02),e.id!==this.equipped&&(this.equipped=e.id,this.equipT=e.slot==="melee"?.22:.65,this.adsT=0,this.scoped=!1,this.deps.viewmodel.setWeapon(e.id),this.deps.viewmodel.setScope(!1),this.deps.audio.equip(e.id,this.deps.skinPitch?.(e.id)),e.doubleJump&&this.deps.player.allowSwapJump()),this.slotIndex=wn.indexOf(e.slot)}quickMelee(){const e=this.loadout.melee,t=Tt[e];this.quickReturnT<=0&&(this.quickReturnSlot=this.slotIndex),this.quickReturnT=.62,this.equipped=e,this.slotIndex=wn.indexOf("melee"),this.adsT=0,this.reloading=!1,this.burstLeft=0,this.deps.viewmodel.setWeapon(e),this.deps.viewmodel.melee(),this.deps.audio.equip(e,this.deps.skinPitch?.(e)),this.deps.audio.meleeSwing(this.deps.skinPitch?.(e)),t.doubleJump&&this.deps.player.allowSwapJump(),this.performMelee(t)}quickUtility(){const e=this.loadout.utility,t=Tt[e];this.quickReturnT<=0&&(this.quickReturnSlot=this.slotIndex),this.quickReturnT=.8,this.equipped=e,this.slotIndex=wn.indexOf("utility"),this.adsT=0,this.reloading=!1,this.burstLeft=0,this.deps.viewmodel.setWeapon(e),this.deps.viewmodel.throwGrenade(),this.deps.audio.equip(e,this.deps.skinPitch?.(e)),this.throwGrenade(t)}update(e,t,n=1){if(this.elapsed+=e,this.equipT=Math.max(0,this.equipT-e),this.cooldown=Math.max(0,this.cooldown-e),this.hitmarkerT=Math.max(0,this.hitmarkerT-e),this.sinceShot+=e,this.bloom=bn(this.bloom,0,9,e),this.bloom<2e-4&&(this.bloom=0),this.sinceShot>.32&&(this.recoilShot=0),t.quickMeleePressed&&this.quickReturnT<=0&&this.quickMelee(),t.quickUtilityPressed&&this.quickReturnT<=0&&this.quickUtility(),this.quickReturnT>0&&(this.quickReturnT-=e,this.quickReturnT<=0)){this.quickReturnT=0;const l=Tt[this.loadout[wn[this.quickReturnSlot]]];this.equipped=l.id,this.slotIndex=this.quickReturnSlot,this.deps.viewmodel.setWeapon(l.id)}if(t.slotPressed!==null&&this.switchTo(t.slotPressed),t.wheel!==0){const l=(this.slotIndex+(t.wheel>0?1:-1)+wn.length)%wn.length;this.switchTo(l)}const s=this.weapon,a=t.aim&&s.ranged&&this.equipT<=0&&!this.reloading,r=a?s.scoped?14:11.5:s.scoped?11:8.5;this.adsT=bn(this.adsT,a?1:0,r,e),this.adsT<.002&&(this.adsT=0);const o=this.scoped;if(this.scoped=s.scoped&&this.adsT>.82,this.scoped!==o&&(this.deps.viewmodel.setScope(this.scoped),this.deps.viewmodel.update(e,this.viewstate()),this.deps.audio.scope(this.scoped)),this.reloading?(this.reloadT-=e,this.reloadT<=0&&this.finishReload(s)):t.reloadPressed&&this.startReload(s),this.quickReturnT<=0&&this.equipT<=0)if(s.slot==="utility")t.firePressed&&(this.deps.viewmodel.throwGrenade(),this.throwGrenade(s));else if(s.ranged){const l=t.firePressed,c=s.auto&&t.fire;this.burstLeft>0?(this.burstTimer-=e,this.burstTimer<=0&&(this.burstLeft--,this.burstTimer=s.burstDelay,this.fireHitscan(s,t))):(l||c)&&this.cooldown<=0&&(this.reloading||(this.getAmmo(s.id).ammo<=0?(this.deps.audio.dryFire(),this.startReload(s),this.cooldown=.25):this.fireHitscan(s,t)))}else t.firePressed&&this.cooldown<=0&&(this.deps.viewmodel.melee(),this.deps.audio.meleeSwing(this.deps.skinPitch?.(s.id)),this.performMelee(s));this.updateGrenades(e),this.deps.viewmodel.update(e,this.viewstate())}viewstate(){const e=this.deps.player;return{speed:e.speed,grounded:e.onGround,sliding:e.sliding,ads:this.adsT,sprint:e.sprinting&&e.speed>le.sprintSpeed*.6?1:0,reload:this.reloading?1-this.reloadT/Math.max(.001,this.weapon.reloadTime):0,reloading:this.reloading,time:this.elapsed,vy:e.vel.y}}getAmmo(e){let t=this.ammo.get(e);if(!t){const n=Tt[e];t={ammo:n.magSize,reserve:n.reserve},this.ammo.set(e,t)}return t}startReload(e){if(!e.ranged||this.reloading||this.equipT>0)return;const t=this.getAmmo(e.id);t.ammo>=e.magSize||t.reserve<=0||(this.reloading=!0,this.reloadT=e.reloadTime,this.adsT=Math.min(this.adsT,.2),this.scoped=!1,this.deps.viewmodel.setScope(!1),this.deps.audio.reload(e.id,this.deps.skinPitch?.(e.id)))}finishReload(e){const t=this.getAmmo(e.id),n=e.magSize-t.ammo,s=Math.min(n,t.reserve);t.ammo+=s,t.reserve-=s,this.reloading=!1,this.reloadT=0,this.deps.audio.reloadDone(e.id,this.deps.skinPitch?.(e.id))}fireHitscan(e,t){const n=this.getAmmo(e.id);n.ammo=Math.max(0,n.ammo-1),this.cooldown=e.fireDelay,e.burst>1&&this.burstLeft===0&&(this.burstLeft=e.burst-1,this.burstTimer=e.burstDelay),this.deps.viewmodel.fire(1),this.deps.audio.shot(e.id,this.deps.skinPitch?.(e.id));const s=this.deps.player,a=s.eye(oa),r=s.aimDirection(la),o=this.currentSpread;this.onShot?.(a,r,e);const l=this.deps.viewmodel.muzzle(xs);l.distanceToSquared(a)<.04&&l.copy(a);const h=e.id==="shotgun"?e.pellets:1;this.shotsFired+=h;let d=!1,u=!1,f=!1,g=0,y=!1;for(let P=0;P<h;P++){const A=L2.copy(r);if(o>0){const k=o*Math.sqrt(Math.random()),O=Math.random()*Math.PI*2,N=Math.abs(A.y)>.95?Nu.set(0,0,1):Nu.set(0,1,0),W=I2.crossVectors(A,N).normalize(),$=k2.crossVectors(W,A).normalize();A.addScaledVector(W,Math.cos(O)*k).addScaledVector($,Math.sin(O)*k).normalize()}const _=this.deps.bots.raycast(a,A,220),I=this.deps.remote?.raycast(a,A,220)??null,w=this.deps.world.raycast(a,A,220);let x=160;if(w&&(x=w.dist),I&&I.dist<=x&&(!_||I.dist<_.dist)){x=I.dist,d=!0,u=u||I.head,y=y||I.head;const k=Du(e,I.dist),O=Math.max(1,k*(I.head?e.critMult:1));this.shotsHit+=1,this.damageDealt+=O,g+=O,this.deps.effects.blood(I.point,A),this.deps.effects.damageNumber(I.point,Math.round(O),I.head),this.onDamage?.(Math.round(O),I.head)}else if(_&&_.dist<=x){x=_.dist,d=!0,u=u||_.head;const k=Du(e,_.dist),O=Math.max(1,k*(_.head?e.critMult:1));this.shotsHit+=1,this.damageDealt+=O,this.deps.effects.blood(_.point,A),this.deps.effects.damageNumber(_.point,Math.round(O),_.head);const N=this.deps.bots.damage(_.bot,O,_.head);this.onDamage?.(Math.round(O),_.head);const W=this.firstHitAt.get(_.bot.id);if((W===void 0||this.elapsed-W>4)&&this.firstHitAt.set(_.bot.id,this.elapsed),N){f=!0;const $=this.firstHitAt.get(_.bot.id);if($!==void 0){const V=this.elapsed-$;V>.02&&V<3.5&&(this.bestTTK===0||V<this.bestTTK)&&(this.bestTTK=V)}this.firstHitAt.delete(_.bot.id),this.deps.effects.killBurst(_.point),this.onKill?.(_.bot,_.head,e)}}else w&&this.deps.effects.impact(w.point,w.normal,"world");this.deps.effects.tracer(l,D2.copy(a).addScaledVector(A,x),16773560,.016)}const p=P2[e.id];p&&(this.bloom=Math.min(p[1],this.bloom+p[0])),this.sinceShot=0;const m=1-this.adsT*.5,S=this.recoilShot%Yl.length;this.recoilShot++;const M=e.recoil*Yl[S].v*(e.id==="shotgun"?.7:1)*m,b=e.recoilYaw*Yl[S].h*m;s.addRecoil(M,b),this.onShake?.(e.recoil*.04*m),this.deps.effects.muzzleFlash(l,r,e.pellets>1?1.5:1),g>0&&this.deps.onRemoteHit?.(g,y),d&&(this.hitmarkerT=.2,this.hitmarkerCrit=u,this.deps.audio.hitmarker(u),f&&(this.hitmarkerT=.34,this.deps.audio.hitmarkerKill())),this.onFire?.()}performMelee(e){this.cooldown=e.fireDelay,this.onAction?.("melee");const t=this.deps.player,n=t.eye(oa),s=t.aimDirection(la),a=(e.meleeRange??le.meleeRange)+.4;let r=null,o=1/0,l=!1;for(const M of this.deps.bots.bots){if(!M.alive)continue;const b=xs.set(M.pos.x,M.pos.y+1,M.pos.z).sub(n),P=b.length();if(P>a+M.radius)continue;const A=b.clone().normalize().dot(s);A<.55||P<o&&(o=P,r=M,l=A>.92&&Math.abs(b.y)>.45)}let c=!1,h=!1;const d=this.deps.remote;if(!r&&d?.alive){const M=xs.set(d.position.x,d.position.y+1,d.position.z).sub(n);if(M.length()<=a+.5){const P=M.clone().normalize().dot(s);P>=.55&&(c=!0,h=P>.92&&Math.abs(M.y)>.45)}}if(c&&d){let M=!1;if(e.id==="knife"){const I=Math.sin(d.faceYaw),w=Math.cos(d.faceYaw),x=this.deps.player.pos.x-d.position.x,k=this.deps.player.pos.z-d.position.z,O=Math.hypot(x,k)||1;M=(I*x+w*k)/O<-.35}const b=h&&e.id!=="knife",P=M||b,A=e.damage*(M?3.75:b?e.critMult:1),_=xs.set(d.position.x,d.position.y+(h?1.55:1),d.position.z);this.damageDealt+=A,this.deps.effects.blood(_,s),this.deps.effects.damageNumber(_,Math.round(A),P),this.hitmarkerT=.22,this.hitmarkerCrit=P,this.deps.audio.meleeHit(P,this.deps.skinPitch?.(e.id)),this.onDamage?.(Math.round(A),P),this.deps.onRemoteHit?.(A,P);return}if(!r)return;let u=!1;if(e.id==="knife"){const M=Math.sin(r.faceYaw),b=Math.cos(r.faceYaw),P=this.deps.player.pos.x-r.pos.x,A=this.deps.player.pos.z-r.pos.z,_=Math.hypot(P,A)||1;u=(M*P+b*A)/_<-.35}const f=l&&e.id!=="knife",g=u||f,p=e.damage*(u?3.75:f?e.critMult:1);this.damageDealt+=p;const m=xs.set(r.pos.x,r.pos.y+(l?1.55:1),r.pos.z);this.deps.effects.blood(m,s),this.deps.effects.damageNumber(m,Math.round(p),g);const S=this.deps.bots.damage(r,p,g);this.hitmarkerT=.22,this.hitmarkerCrit=g,this.deps.audio.meleeHit(g,this.deps.skinPitch?.(e.id)),this.onDamage?.(Math.round(p),g),S&&(this.deps.effects.killBurst(m),this.deps.audio.hitmarkerKill(),this.onKill?.(r,l,e))}throwGrenade(e){const t=this.deps.player,n=t.eye(oa),s=t.aimDirection(la),a=this.grenadeMesh,r=a.clone();r.visible=!0,r.material=a.material.clone(),this.deps.scene.add(r);const o=xs.copy(n).addScaledVector(s,.42);r.position.copy(o);const l=s.clone().multiplyScalar(le.grenadeThrowSpeed);l.y+=2.4,l.addScaledVector(t.vel,.45),this.grenades.push({mesh:r,vel:l,pos:o.clone(),fuse:le.grenadeFuse,bounces:0,alive:!0,weapon:e}),this.deps.audio.meleeSwing(this.deps.skinPitch?.(e.id)),this.onAction?.("grenade"),this.onFire?.(),this.cooldown=Math.max(this.cooldown,.6),this.getAmmo(e.id).ammo=Math.max(0,this.getAmmo(e.id).ammo-1),this.getAmmo(e.id).ammo<=0&&this.startReload(e)}updateGrenades(e){for(const t of this.grenades){if(!t.alive)continue;t.fuse-=e;const n=2;for(let s=0;s<n;s++){const a=e/n;t.vel.y-=le.gravity*.85*a;const r=oa.copy(t.vel).multiplyScalar(a),o=r.length();if(o>1e-4){const l=la.copy(r).normalize(),c=this.deps.world.raycast(t.pos,l,o+.1);if(c){t.pos.copy(c.point).addScaledVector(c.normal,.06);const h=t.vel.dot(c.normal);t.vel.addScaledVector(c.normal,-1.35*h).multiplyScalar(.62),Math.abs(h)>1.4&&(this.deps.audio.grenadeBounce(this.deps.skinPitch?.(t.weapon.id)),this.deps.effects.impact(c.point,c.normal,"metal")),t.bounces++}else t.pos.add(r)}}t.mesh.position.copy(t.pos),t.mesh.rotation.x+=e*7,t.mesh.rotation.z+=e*5,t.fuse<=0&&(this.detonate(t),t.alive=!1,this.deps.scene.remove(t.mesh),t.mesh.material.dispose())}this.grenades=this.grenades.filter(t=>t.alive)}detonate(e){const t=e.pos,n=le.grenadeRadius;this.deps.effects.explosion(t,n),this.deps.audio.explosion(this.deps.skinPitch?.(e.weapon.id)),this.onShake?.(.9),this.onGrenadeExplode?.(t.clone());for(const l of this.deps.bots.bots){if(!l.alive)continue;const h=oa.set(l.pos.x,l.pos.y+1,l.pos.z).sub(t).length();if(h>n)continue;const d=1-Bt(h/n,0,1),u=le.grenadeDamage*(.35+.65*d),f=this.deps.bots.damage(l,u,!1);this.damageDealt+=u,this.deps.effects.damageNumber(la.set(l.pos.x,l.pos.y+1.3,l.pos.z),Math.round(u),!1),this.onDamage?.(Math.round(u),!1),f&&this.onKill?.(l,!1,e.weapon)}const s=this.deps.remote?.explode(t,n,le.grenadeDamage)??0;s>0&&this.deps.remote&&(this.deps.effects.damageNumber(la.set(this.deps.remote.position.x,this.deps.remote.position.y+1.3,this.deps.remote.position.z),Math.round(s),!1),this.onDamage?.(Math.round(s),!1),this.deps.onRemoteHit?.(s,!1));const a=this.deps.player,r=oa.set(a.pos.x,a.pos.y+.9,a.pos.z).sub(t),o=r.length();if(o<n*1.15){const l=1-Bt(o/(n*1.15),0,1);r.y=0,r.lengthSq()>1e-4&&r.normalize(),a.addImpulse(xs.set(r.x*8*l,15.5*l,r.z*8*l)),this.onShake?.(.6*l)}}respawnReset(){this.refillAll(),this.reloading=!1,this.adsT=0,this.scoped=!1,this.deps.viewmodel.setScope(!1),this.equipped=Tt[this.loadout[wn[0]]].id,this.slotIndex=0,this.quickReturnT=0,this.deps.viewmodel.setWeapon(this.equipped);for(const e of this.grenades)this.deps.scene.remove(e.mesh),e.mesh.material.dispose();this.grenades.length=0}dispose(){this.respawnReset(),this.deps.scene.remove(this.grenadeMesh),this.grenadeMesh.geometry.dispose(),this.grenadeMesh.material.dispose()}}const P2={assault:[.0026,.0155],burst:[.0032,.017],handgun:[.0038,.019],energy:[.0022,.015],revolver:[.008,.02],sniper:[.02,.02],shotgun:[0,0]},Yl=[{v:1,h:0},{v:1.02,h:.55},{v:1.05,h:-.35},{v:1.08,h:.8},{v:1.1,h:-.65},{v:1.12,h:.35},{v:1.15,h:-.9},{v:1.18,h:.5},{v:1.2,h:-.25},{v:1.22,h:.7}],oa=new E,la=new E,xs=new E,L2=new E,Nu=new E,I2=new E,k2=new E,D2=new E,Yc={assault:"M3 20h22l5-7h9l4 7h12v5H41l-6 9h-9l5-9H24l-3 3H9l2-3H3z M45 13h3v5h-3z M18 29h6v5h-6z",sniper:"M2 21h20l4-5h8l2 5h16v4H34l-5 8h-8l4-8H14l-2 3H4l2-3H2z M35 12h14l2 4H35z M49 14h3v4h-3z M51 20h2v9h-2z",shotgun:"M2 21h26l3-6h10l2 6h13v5H41l-4 7h-8l3-7H18l-2 3H5l2-3H2z M22 27h12v4H22z M37 28h5v6h-5z",burst:"M4 21h19l4-6h9l2 6h15v4H37l-5 8h-8l4-8H21l-2 3H7l2-3H4z M45 15h2v6h-2z M23 27h6v6h-6z",handgun:"M16 15h26l2 7H34l-3 4h-3l1 15h-8l-3-15h-4l1-6h1z M42 18h4v4h-4z",revolver:"M14 16h28l2 7H35l-4 5h-4l1 14h-7l-3-14h-3l1-6h-2z M34 23h6v6h-6z M44 19h3v5h-3z",energy:"M6 14h18l2 6h8l2-3h10l2 6h8l2 4H44l-3 4h-5l1 12h-7l-2-12h-2l-2 9H16l-2-9h-2l1-6H6z M52 14h6v5h-6z M30 8h6v5h-6z",fists:"M18 20h8v-6h7v3h7v-3h7v9h-3v13H31V25h-5v11H16V24h-2v-4z M18 12h8v6h-8z M44 12h6v8h-6z",knife:"M46 8l6 2-2 20-6 6-5-4 2-18z M36 30l5 5-6 12-5-2 4-13z M33 39l6 6-3 7-7-1 2-9z",grenade:"M27 10h10l2 4-2 4h4v6H23v-6h4l-2-4z M24 26h16l4 14-4 8H24l-4-8z M30 6h4v5h-4z M40 11h8v4h-8z"};function N2(i,e){const t=e?29:32,n=e?8:5,s=.55;switch(i.top){case"scope":return`
        <rect x="${t}" y="${n}" width="15" height="6" rx="2" opacity=".95"/>
        <rect x="${t+2}" y="${n-2}" width="3" height="2" opacity=".65"/>
        <rect x="${t+10}" y="${n-2}" width="3" height="2" opacity=".65"/>
        <circle cx="${t+14}" cy="${n+3}" r="2.2" fill="#fff" opacity=".55"/>
        <circle cx="${t+14}" cy="${n+3}" r="1.1" fill="currentColor" opacity=".9"/>`;case"holo":return`
        <rect x="${t+2}" y="${n+1}" width="10" height="6" rx="1.5" opacity=".9"/>
        <rect x="${t+4}" y="${n+2}" width="6" height="3" rx=".7" fill="#fff" opacity="${s}"/>
        <rect x="${t+6}" y="${n+7}" width="2" height="4" opacity=".8"/>`;case"carry":return`
        <path d="M${t+1} ${n+1}h14v3h-3v3h-2V4h-4v3h-2V4h-3z" opacity=".9"/>
        <rect x="${t+3}" y="${n+4}" width="2" height="4" opacity=".55"/>
        <rect x="${t+11}" y="${n+4}" width="2" height="4" opacity=".55"/>`;case"orb":return`
        <circle cx="${t+7}" cy="${n+4}" r="3.5" opacity=".9"/>
        <circle cx="${t+7}" cy="${n+4}" r="1.5" fill="#fff" opacity="${s}"/>
        <path d="M${t+7} ${n+8}v4" stroke="currentColor" stroke-width="1.4" opacity=".7"/>`;case"launcher":return`
        <rect x="${t+1}" y="${n+1}" width="12" height="5" rx="2" opacity=".9"/>
        <circle cx="${t+3}" cy="${n+3.5}" r="1.5" opacity=".7"/>
        <circle cx="${t+11}" cy="${n+3.5}" r="1.5" opacity=".7"/>
        <path d="M${t+4} ${n+6}v4M${t+10} ${n+6}v4" stroke="currentColor" stroke-width="1.2"/>`;case"irons":return`
        <rect x="${t+2}" y="${n+2}" width="2" height="5" opacity=".9"/>
        <rect x="${t+11}" y="${n+2}" width="2" height="5" opacity=".9"/>
        <rect x="${t+2}" y="${n+1}" width="7" height="1.5" opacity=".6"/>`;default:return""}}function U2(i,e){const t=e?49:56,n=e?20:15;switch(i.front){case"suppressor":return`
        <rect x="${t}" y="${n}" width="12" height="8" rx="3.5" opacity=".95"/>
        <rect x="${t+3}" y="${n+2}" width="1.5" height="4" opacity=".4"/>
        <rect x="${t+6}" y="${n+2}" width="1.5" height="4" opacity=".4"/>
        <rect x="${t+9}" y="${n+2}" width="1.5" height="4" opacity=".4"/>`;case"brake":return`
        <rect x="${t}" y="${n}" width="8" height="9" rx="1.5" opacity=".95"/>
        <rect x="${t+2}" y="${n+2}" width="4" height="1.5" fill="#0a0d12" opacity=".8"/>
        <rect x="${t+2}" y="${n+5.5}" width="4" height="1.5" fill="#0a0d12" opacity=".8"/>
        <path d="M${t+8} ${n+2}h3v2h-3zM${t+8} ${n+5.5}h3v2h-3z" opacity=".8"/>`;case"prongs":return`
        <path d="M${t} ${n}h8v3l-4 2-4-2z" opacity=".95"/>
        <path d="M${t+1} ${n+3}l3 7 2-7zM${t+7} ${n+3}l3 7 2-7z" opacity=".7"/>`;case"spike":return`
        <path d="M${t} ${n+1}h5l8 3.5-8 3.5h-5z" opacity=".95"/>
        <path d="M${t+2} ${n+3}h3v3H${t+2}z" fill="#0a0d12" opacity=".55"/>`;case"coil":return`
        <rect x="${t}" y="${n+1}" width="8" height="7" rx="2" opacity=".9"/>
        <circle cx="${t+3}" cy="${n+4.5}" r="3" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".8"/>
        <circle cx="${t+7}" cy="${n+4.5}" r="3" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".55"/>
        <circle cx="${t+10}" cy="${n+4.5}" r="1.6" fill="#fff" opacity=".55"/>`;case"blade":return`
        <path d="M${t} ${n+1}h5l7 2-7 5h-5z" opacity=".95"/>
        <path d="M${t+4} ${n+4}l10-4-3 8z" fill="#fff" opacity=".28"/>`;default:return""}}function O2(i,e){const t=e?9:2,n=e?27:17;switch(i.stock){case"solid":return`<path d="M${t+12} ${n}h-8l-3 4v7l3 4h8z" opacity=".9"/><rect x="${t+3}" y="${n+4}" width="5" height="7" fill="#0a0d12" opacity=".28"/>`;case"skeletal":return`
        <path d="M${t+12} ${n}h-7v3l-5 2v7l5 2v3h7z" opacity=".55"/>
        <path d="M${t+7} ${n+1}v13M${t+10} ${n+1}v13" stroke="currentColor" stroke-width="1.6"/>
        <rect x="${t+1}" y="${n+6}" width="3" height="4" opacity=".9"/>`;case"folded":return`
        <path d="M${t+12} ${n+1}l-7 2-2 5 6-1 3 3z" opacity=".9"/>
        <path d="M${t+6} ${n+3}l-3 3 1 2 3-2z" opacity=".55"/>`;case"twin":return`
        <rect x="${t+3}" y="${n+1}" width="9" height="2" opacity=".9"/>
        <rect x="${t+3}" y="${n+6}" width="9" height="2" opacity=".9"/>
        <rect x="${t+2}" y="${n+9}" width="3" height="5" opacity=".7"/>
        <rect x="${t+10}" y="${n+9}" width="2" height="5" opacity=".7"/>`;case"fin":return`
        <path d="M${t+12} ${n+1}h-7l-4 6 4 7h7z" opacity=".85"/>
        <path d="M${t+5} ${n+3}l-5 5 5 5z" opacity=".5"/>`;case"ring":return`
        <path d="M${t+12} ${n+1}h-6l-4 4v5l4 4h6" fill="none" stroke="currentColor" stroke-width="2" opacity=".9"/>
        <circle cx="${t+3}" cy="${n+7}" r="4" fill="none" stroke="currentColor" stroke-width="1.4" opacity=".6"/>`;default:return""}}function F2(i){switch(i.side){case"canister":return`
        <rect x="31" y="24" width="11" height="7" rx="3" opacity=".9"/>
        <rect x="33" y="26" width="1.4" height="3" opacity=".45"/>
        <rect x="37" y="26" width="1.4" height="3" opacity=".45"/>
        <path d="M42 26h4v3h-4z" opacity=".7"/>`;case"rail":return'<rect x="29" y="26" width="16" height="2" opacity=".9"/><rect x="32" y="29" width="4" height="3" opacity=".55"/><rect x="39" y="29" width="4" height="3" opacity=".55"/>';case"fins":return'<path d="M31 31l4-6 2 6zM37 31l4-6 2 6zM43 31l4-6 2 6z" opacity=".85"/>';case"chain":return'<circle cx="32" cy="30" r="2.6" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="38" cy="32" r="2.6" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="44" cy="30" r="2.6" fill="none" stroke="currentColor" stroke-width="1.3"/>';case"orb":return'<circle cx="38" cy="29" r="4" opacity=".9"/><circle cx="38" cy="29" r="1.6" fill="#fff" opacity=".6"/><path d="M33 29h2M41 29h2" stroke="currentColor" stroke-width="1.2"/>';case"spikes":return'<path d="M31 31l3-6 2 6zM37 31l3-6 2 6zM43 31l3-6 2 6z" opacity=".8"/>';case"mag":return'<path d="M33 25h8v8l-2 6h-5l-1-6z" opacity=".9"/><rect x="35" y="28" width="4" height="1.5" opacity=".4"/><rect x="35" y="31" width="4" height="1.5" opacity=".4"/>'}}function z2(i){if(i.charm==="none")return"";const e=43,t=34,n=`<path d="M${e} ${t}v5" stroke="currentColor" stroke-width="1" opacity=".65"/>`;switch(i.charm){case"diamond":return`${n}<path d="M${e} ${t+5}l4 3-4 5-4-5z" opacity=".9"/><path d="M${e} ${t+7}l2 1-2 2-2-2z" fill="#fff" opacity=".45"/>`;case"ring":return`${n}<circle cx="${e}" cy="${t+8}" r="4" fill="none" stroke="currentColor" stroke-width="2" opacity=".9"/>`;case"bolt":return`${n}<path d="M${e+2} ${t+5}l-5 6h4l-1 5 5-7h-4z" opacity=".9"/>`;case"drop":return`${n}<path d="M${e} ${t+5}c4 3 5 6 0 9-5-3-4-6 0-9z" opacity=".9"/><circle cx="${e}" cy="${t+9}" r="1.3" fill="#fff" opacity=".5"/>`;default:return""}}function B2(i){const e=i.detailCount;switch(i.frame){case"heavy":return`<path d="M22 18h17l4 7-4 9H22l-4-9z" opacity=".28"/><path d="M20 20h21v3H20z" opacity=".65"/><rect x="27" y="30" width="${e}" height="2" opacity=".55"/>`;case"split":return'<path d="M23 16h7v17h-7zM38 16h7v17h-7z" opacity=".23"/><path d="M30 19h8v2h-8zM30 24h8v2h-8z" opacity=".7"/>';case"angular":return'<path d="M23 18l9-4 10 4 3 8-6 7H26l-6-7z" opacity=".2"/><path d="M25 31l14-8 4 5-12 7z" opacity=".45"/>';case"skeletal":return'<path d="M24 18h16v3H24zM24 25h16v2H24zM24 31h16v2H24z" opacity=".55"/><path d="M27 18v15M37 18v15" stroke="currentColor" stroke-width="1.1" opacity=".45"/>';case"compact":return'<rect x="22" y="20" width="7" height="11" rx="2" opacity=".3"/><path d="M29 20h14v2H29z" opacity=".55"/>';case"long":return'<path d="M40 18h10v3H40zM44 23h7v2h-7z" opacity=".65"/><circle cx="48" cy="27" r="2" opacity=".5"/>';case"bullpup":return'<path d="M12 18h15v8H12z" opacity=".35"/><path d="M12 21h15v2H12z" opacity=".7"/>';default:return""}}function H2(i){const e=i.detailCount;let t="";switch(i.edge){case"serrated":t=`${Array.from({length:5},(o,l)=>`<path d="M${45-l*2.5} ${12+l*4}l4 2-4 2z" opacity=".85"/>`).join("")}`;break;case"energy":t='<path d="M46 9l5 2-2 19-5 4z" opacity=".38"/><path d="M49 12l2 1-1 16-2 2z" fill="#fff" opacity=".55"/><circle cx="52" cy="20" r="1.3" fill="#fff" opacity=".8"/>';break;case"hook":t='<path d="M48 8l7 3-4 5-5-2z" opacity=".9"/><path d="M52 10c6 2 5 8-1 9" fill="none" stroke="currentColor" stroke-width="2.2" opacity=".85"/>';break;case"cleaver":t='<path d="M46 9h11l-2 22-8 3z" opacity=".55"/><path d="M48 12h7l-1 16-6 2z" fill="#fff" opacity=".18"/>';break;case"twin":t='<path d="M45 8l5 2-2 20-5 4z" opacity=".9"/><path d="M39 28l4 3-5 12-4-2z" opacity=".55"/>';break;default:t='<path d="M46 9l5 2-2 20-5 4z" opacity=".72"/><path d="M48 12l2 1-1 15-2 2z" fill="#fff" opacity=".25"/>'}let n="";i.stock==="ring"?n='<circle cx="35" cy="33" r="5" fill="none" stroke="currentColor" stroke-width="2" opacity=".8"/>':i.stock==="skeletal"?n='<path d="M29 32l12-3M29 35l12-3" stroke="currentColor" stroke-width="1.5" opacity=".65"/>':i.stock==="folded"?n='<path d="M29 33h12l-2 4H29z" opacity=".7"/>':i.stock!=="none"&&(n='<path d="M28 32h14v3H28z" opacity=".65"/>');const s=Array.from({length:3+i.seed%4},(o,l)=>`<path d="M18 ${30-l*3}l8-3" stroke="currentColor" stroke-width="1.6" opacity=".55"/>`).join(""),a=i.charm==="none"?"":'<circle cx="15" cy="35" r="2.8" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".8"/>';return`<g transform="scale(${(.9+(i.lengthJitter-.9)*1.4).toFixed(3)} 1)" transform-origin="32 28">${t}${n}</g>${s}${a}${Array.from({length:e-2},(o,l)=>`<circle cx="${30+l*4}" cy="${43-l*2}" r="1.4" opacity=".65"/>`).join("")}${tl(i)}`}function G2(i){const e=i.detailCount,t=s=>Array.from({length:e-2},(a,r)=>`<path d="M${s+r*3} 20l2-6 2 6z" opacity=".85"/>`).join(""),n=i.edge==="energy"?'<path d="M18 23h28" stroke="currentColor" stroke-width="2" opacity=".8"/>':i.edge==="serrated"?'<path d="M18 23l3 3 3-3 3 3 3-3 3 3 3-3 3 3 3-3 3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.3" opacity=".8"/>':i.edge==="hook"?'<path d="M47 24c6 0 5 6-1 5" fill="none" stroke="currentColor" stroke-width="2" opacity=".8"/>':"";return`
    <path d="M18 19h7v5h-7zM39 19h7v5h-7z" opacity=".65"/>
    ${t(19)}${t(40)}
    <circle cx="29" cy="16" r="3" opacity=".8"/><circle cx="45" cy="16" r="3" opacity=".8"/>
    <path d="M16 27h6M42 27h6" stroke="currentColor" stroke-width="2" opacity=".65"/>
    ${n}
    ${i.side==="chain"?'<path d="M17 32l4 2 3-2 3 2M41 32l3 2 3-2" fill="none" stroke="currentColor" stroke-width="1.3" opacity=".7"/>':""}
    ${i.side==="fins"?'<path d="M14 24l-4 3 4 3zM50 24l4 3-4 3z" opacity=".65"/>':""}
    ${i.charm!=="none"?'<circle cx="32" cy="34" r="2" fill="none" stroke="currentColor" stroke-width="1.4" opacity=".75"/>':""}
    ${tl(i)}`}function tl(i){const e=2+i.seed%3;return Array.from({length:e},(t,n)=>{const s=12+(i.seed>>>n*5+2)%37,a=14+(i.seed>>>n*7+4)%24,r=2+(i.seed>>>n*3+1)%5;return`<rect x="${s}" y="${a}" width="${r}" height="1.2" opacity=".5"/>`}).join("")}function W2(i){const e=i.detailCount,t=Array.from({length:e-2},(r,o)=>`<path d="M${25+o*5} 36l2 6h3l-2-6z" opacity=".72"/>`).join("");let n="";switch(i.shell){case"canister":n='<rect x="25" y="18" width="19" height="22" rx="5" opacity=".5"/><rect x="25" y="24" width="19" height="3" opacity=".8"/><rect x="25" y="31" width="19" height="3" opacity=".8"/>';break;case"orb":n='<circle cx="34" cy="28" r="12" fill="none" stroke="currentColor" stroke-width="2" opacity=".7"/><circle cx="34" cy="28" r="7" fill="none" stroke="currentColor" stroke-width="1" opacity=".5"/>';break;case"disc":n='<path d="M23 24h22l-4 12H27z" opacity=".55"/><path d="M27 27h14v2H27z" opacity=".8"/>';break;case"cluster":n='<circle cx="28" cy="27" r="5" opacity=".65"/><circle cx="40" cy="27" r="5" opacity=".65"/><circle cx="34" cy="36" r="5" opacity=".65"/>';break;default:n='<path d="M24 24h20v4H24zM24 31h20v4H24z" opacity=".55"/>'}let s="";switch(i.side){case"chain":s='<circle cx="19" cy="34" r="2.5" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="24" cy="37" r="2.5" fill="none" stroke="currentColor" stroke-width="1.3"/>';break;case"fins":s='<path d="M22 26l-5 3 5 3zM46 26l5 3-5 3z" opacity=".7"/>';break;case"orb":s='<circle cx="34" cy="12" r="3.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M34 15v3" stroke="currentColor" stroke-width="1.4"/>';break;case"spikes":s='<path d="M20 22l-4-2M48 22l4-2M22 40l-4 2M46 40l4 2" stroke="currentColor" stroke-width="1.8" opacity=".8"/>';break;default:s='<rect x="22" y="19" width="5" height="2" opacity=".75"/><rect x="41" y="19" width="5" height="2" opacity=".75"/>'}const a=i.charm==="none"?"":'<path d="M34 10v5" stroke="currentColor" stroke-width="1.4"/><circle cx="34" cy="18" r="2.6" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".8"/>';return`${n}${t}${s}${a}${tl(i)}`}function $2(i,e){const t=vx(e);if(t==="melee")return H2(i);if(t==="fists")return G2(i);if(t==="grenade")return W2(i);const n=t==="pistol",s=i.lengthJitter.toFixed(3);return`<g transform="rotate(${(i.tilt*5).toFixed(3)} 32 28) scale(${s} 1)">${B2(i)}${N2(i,n)}${U2(i,n)}${O2(i,n)}${F2(i)}${z2(i)}${tl(i)}</g>`}function fa(i,e=92,t){const n=t??i.weapon??"assault",s=Tr(i,n);return i.id==="standard"?`<svg class="wicon skin-wicon" width="${e}" height="${e}" viewBox="0 0 64 56" fill="currentColor" aria-hidden="true"><path d="${Yc[n]}" opacity=".92"/></svg>`:`<svg class="wicon skin-wicon" width="${e}" height="${e}" viewBox="0 0 64 56" fill="currentColor" aria-hidden="true">
    <path d="${Yc[n]}" opacity=".92"/>
    <g class="skin-hardware" opacity=".86">${$2(s,n)}</g>
  </svg>`}function Rn(i,e=34){return`<svg class="wicon" width="${e}" height="${e}" viewBox="0 0 64 56" fill="currentColor" aria-hidden="true"><path d="${Yc[i]}"/></svg>`}const V2=(i=22)=>`
<svg width="${i}" height="${i}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
  <path d="M12 2C7.3 2 3.5 5.6 3.5 10.2c0 2.7 1.3 5.1 3.4 6.7V21c0 .6.4 1 1 1h1.7l.6-2.4h3.6l.6 2.4h1.7c.6 0 1-.4 1-1v-4.1c2.1-1.6 3.4-4 3.4-6.7C20.5 5.6 16.7 2 12 2zm-3.2 10.6a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4zm6.4 0a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4z"/>
</svg>`,q2=(i=20)=>`
<svg width="${i}" height="${i}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
  <path d="M19.4 13a7.6 7.6 0 0 0 .1-1 7.6 7.6 0 0 0-.1-1l2.1-1.6a.5.5 0 0 0 .1-.6l-2-3.4a.5.5 0 0 0-.6-.2l-2.5 1a7.4 7.4 0 0 0-1.7-1l-.4-2.6a.5.5 0 0 0-.5-.4h-4a.5.5 0 0 0-.5.4l-.4 2.6a7.4 7.4 0 0 0-1.7 1l-2.5-1a.5.5 0 0 0-.6.2l-2 3.4a.5.5 0 0 0 .1.6L4.5 11a7.6 7.6 0 0 0 0 2l-2.1 1.6a.5.5 0 0 0-.1.6l2 3.4c.1.2.4.3.6.2l2.5-1a7.4 7.4 0 0 0 1.7 1l.4 2.6c0 .2.2.4.5.4h4c.3 0 .5-.2.5-.4l.4-2.6a7.4 7.4 0 0 0 1.7-1l2.5 1c.2.1.5 0 .6-.2l2-3.4a.5.5 0 0 0-.1-.6L19.4 13zM12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7z"/>
</svg>`,Y2=(i=16)=>`
<svg width="${i}" height="${i}" viewBox="0 0 24 24" fill="currentColor"><path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 1-2z"/></svg>`,X2=(i=16)=>`
<svg width="${i}" height="${i}" viewBox="0 0 24 24" fill="currentColor"><path d="M12 15a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v7a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V22h2v-3.1A7 7 0 0 0 19 12h-2z"/></svg>`,K2=()=>`
<svg width="18" height="14" viewBox="0 0 18 14" fill="currentColor" aria-hidden="true">
  <rect x="0" y="9" width="3" height="5" rx="1"/><rect x="5" y="6" width="3" height="8" rx="1"/>
  <rect x="10" y="3" width="3" height="11" rx="1"/><rect x="15" y="0" width="3" height="14" rx="1"/>
</svg>`,Uu=()=>`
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
</svg>`;class j2{root;hud;$;slotEls=[];slotSignature="";lastHealth=-1;lastWeaponName="";lastAmmo="";lastRank="";lastScoped=!1;crosshairArms=[];crosshairSquare;scopeEl;hitEl;killToastTimer=0;dmgDirTimer=0;fpsAccum=0;fpsFrames=0;displayedFps=60;lowHealth=!1;netPing=null;constructor(e){this.root=e,this.hud=document.createElement("div"),this.hud.className="hud",this.hud.innerHTML=`
      <div class="hud-top">
        <div class="top-left">
          <div class="ico-pill">
            <button class="ico-btn" data-hint="Chat (not available in this build)" aria-disabled="true" tabindex="-1">${Y2(16)}</button>
            <button class="ico-btn mic" data-hint="Voice chat (not available in this build)" aria-disabled="true" tabindex="-1">${X2(16)}</button>
          </div>
        </div>

        <div class="top-center">
          <div class="elim-badge" title="Session eliminations">
            <div class="elim-skull">${V2(24)}<span class="elim-best" id="elimBest">212</span></div>
            <div class="elim-count" id="elimCount">0</div>
          </div>
          <div class="inf-badge" title="Endless training">∞</div>
          <div class="duel-score" id="duelScore">
            <div class="ds-team you"><span>YOU</span><b id="dsYou">0</b></div>
            <div class="ds-target"><span>FIRST TO</span><b id="dsTarget">5</b><i class="ds-timer" id="dsTimer">1:30</i></div>
            <div class="ds-team"><span id="dsThemLabel">BOT</span><b id="dsThem">0</b></div>
          </div>
        </div>

        <div class="top-right">
          <div class="server-info">
            <div class="region" id="region">ARENA</div>
            <div class="perf">
              <span id="fpsText">60fps</span>
              <span class="sep">·</span>
              <span id="pingText">8ms</span>
              <span class="signal">${K2()}</span>
            </div>
          </div>
          <button class="ico-btn gear" id="gearBtn" aria-label="Settings">${q2(19)}</button>
        </div>
      </div>

      <div class="mastery" id="mastery">
        <div class="mastery-head">
          <div class="weapon-diamond" id="masteryIcon">${Rn("assault",30)}</div>
          <div class="mastery-name" id="masteryName">Assault Rifle</div>
        </div>
        <div class="mastery-row">
          <div class="row-glyph">${Rn("assault",18)}</div>
          <div class="row-main">
            <div class="row-labels">
              <span class="row-label">Eliminations</span>
              <span class="row-value" id="masteryElims">0 / 10,000</span>
            </div>
            <div class="bar gold"><i id="masteryElimBar"></i></div>
          </div>
          <div class="rank-gem" id="rankGem">${Uu()}<span class="rank-name">Bronze</span></div>
        </div>
        <div class="mastery-row time-row">
          <div class="row-glyph">${Rn("assault",18)}</div>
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
        <div class="scope-chevrons"></div>
        <div class="scope-zoom">6×</div>
        <div class="scope-range">50<br />100<br />150</div>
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

      <div class="dmg-dir" id="dmgDir"><span></span></div>
      <div class="cine-bars" id="cineBars"><i></i><i></i></div>
      <div class="cine-card" id="cineCard">
        <span class="cine-kicker" id="cineKicker">CINEMATIC</span>
        <h2 id="cineTitle"></h2>
        <p id="cineSub"></p>
      </div>
      <div class="session-stats" id="sessionStats">
        <span>ACCURACY <b id="statAcc">—</b></span>
        <span>BEST TTK <b id="statTtk">—</b></span>
        <span>STREAK <b id="statStreak">0</b></span>
      </div>
    `,e.appendChild(this.hud),this.$=t=>{const n=this.hud.querySelector(t);if(!n)throw new Error(`HUD element missing: ${t}`);return n},this.crosshairArms=Array.from(this.hud.querySelectorAll(".ch-arm")),this.crosshairSquare=this.hud.querySelector(".ch-square"),this.scopeEl=this.$("#scope"),this.hitEl=this.$("#hitmarker")}setMeta(e,t){this.$("#region").textContent=e,this.$("#elimBest").textContent=String(t)}setDuelMode(e){this.hud.classList.toggle("duel-mode",e)}setDuelScore(e,t){this.$("#dsYou").textContent=String(e),this.$("#dsThem").textContent=String(t)}setDuelTarget(e){this.$("#dsTarget").textContent=String(e)}lastDuelTimer="";setDuelTimer(e){const t=Math.max(0,Math.ceil(e)),n=Math.floor(t/60),s=t%60,a=`${n}:${String(s).padStart(2,"0")}`;a!==this.lastDuelTimer&&(this.lastDuelTimer=a,this.$("#dsTimer").textContent=a)}setDuelOpponent(e){const t=this.$("#dsThemLabel");t.textContent=e.toUpperCase().slice(0,10)}setPing(e){this.netPing=e}setStyleSettings(e){this.hud.style.setProperty("--ch-color",e.color),this.hud.style.setProperty("--ch-gap",`${e.gap}px`),this.hud.style.setProperty("--ch-thickness",`${e.thickness}px`),this.hud.classList.toggle("no-dot",!e.dot),this.hud.classList.toggle("no-outline",!e.outline),this.hud.classList.toggle("dynamic-crosshair",e.dynamic),this.hud.classList.toggle("hide-fps",!e.showFps),this.hud.classList.toggle("hide-hints",!e.showHints)}show(e){this.hud.classList.toggle("hidden",!e)}setGameplayVisible(e){this.hud.classList.toggle("cine-only",!e)}update(e){if(e.health!==this.lastHealth){this.lastHealth=e.health;const d=Math.max(0,Math.min(1,e.health/e.maxHealth))*100;this.$("#healthFill").style.width=`${d}%`,this.$("#healthText").textContent=String(Math.ceil(e.health));const u=this.$("#healthBar");u.classList.toggle("low",d<=30),u.classList.toggle("mid",d>30&&d<=60),u.classList.toggle("critical",d<=12)}const t=this.$("#elimCount");t.textContent!==String(e.eliminationsSession)&&(t.textContent=String(e.eliminationsSession));const n=e.weapon;n.name!==this.lastWeaponName&&(this.lastWeaponName=n.name,this.$("#masteryName").textContent=n.name,this.$("#masteryIcon").innerHTML=Rn(n.id,30),this.$("#weaponTitle").textContent=n.name,this.hud.querySelectorAll(".row-glyph")[0].innerHTML=Rn(n.id,18),this.hud.querySelectorAll(".row-glyph")[1].innerHTML=Rn(n.id,18));const s=Math.round(e.elims);this.$("#masteryElims").textContent=`${tu(s)} / ${tu(e.masteryTarget)}`,this.$("#masteryElimBar").style.width=`${Math.min(100,s/e.masteryTarget*100)}%`,this.$("#masteryTime").textContent=`${Ou(e.playtime)} / ${Ou(e.playtimeTarget)}`,this.$("#masteryTimeBar").style.width=`${Math.min(100,e.playtime/e.playtimeTarget*100)}%`,e.rank!==this.lastRank&&(this.lastRank=e.rank,this.$("#rankGem").innerHTML=`${Uu()}<span class="rank-name">${e.rank}</span>`,this.$("#rankGem").className=`rank-gem rank-${e.rank.toLowerCase()}`);const a=e.slots.map(d=>`${d.weapon.id}${d.active?"*":""}`).join("|");if(a!==this.slotSignature){this.slotSignature=a;const d=this.$("#slots");d.innerHTML=e.slots.map(u=>`
        <div class="slot ${u.active?"active":""}" data-weapon="${u.weapon.id}">
          <div class="slot-icon">${Rn(u.weapon.id,38)}</div>
          <div class="slot-meta">
            <span class="slot-name">${u.weapon.name}</span>
            <span class="slot-ammo">${u.ammoText}</span>
          </div>
          <span class="slot-key">${u.key}</span>
        </div>`).join(""),this.slotEls=Array.from(d.querySelectorAll(".slot"))}if(e.slots.length){const d=e.slots.map(u=>u.ammoText).join("/");d!==this.lastAmmo&&(this.lastAmmo=d,e.slots.forEach((u,f)=>{const g=this.slotEls[f]?.querySelector(".slot-ammo");g&&(g.textContent=u.ammoText)}))}this.$("#reloadHint").classList.toggle("show",e.reloading),e.reloading&&(this.$("#reloadBar").style.width=`${Math.min(1,e.reloadT)*100}%`);const r=window.innerHeight/2/Math.tan((window.__fov??100)*Math.PI/360),o=Math.min(48,e.spread*r),l=this.hud.classList.contains("dynamic-crosshair");this.hud.style.setProperty("--ch-spread",`${l?o:0}px`),this.hud.classList.toggle("sprinting",!1);const c=Math.min(1,e.hitmarker*7);this.hitEl.style.opacity=String(c),this.hitEl.classList.toggle("crit",e.hitmarkerCrit),this.hitEl.style.transform=`translate(-50%, -50%) scale(${1.15-Math.min(.15,e.hitmarker*.5)})`,e.scoped!==this.lastScoped&&(this.lastScoped=e.scoped,this.scopeEl.classList.toggle("show",e.scoped),this.hud.classList.toggle("scoped",e.scoped)),this.fpsAccum+=window.__frameDt??.016,this.fpsFrames++,this.fpsAccum>.4&&(this.displayedFps=Math.round(this.fpsFrames/this.fpsAccum),this.fpsAccum=0,this.fpsFrames=0,this.$("#fpsText").textContent=`${this.displayedFps}fps`,this.$("#pingText").textContent=this.netPing!==null?`${Math.max(1,Math.round(this.netPing))}ms`:`${8+Math.round(Math.random()*4)}ms`);const h=this.$("#statAcc");h.textContent=e.accuracy>0?`${Math.round(e.accuracy*100)}%`:"—",this.$("#statTtk").textContent=e.bestTTK>0?`${e.bestTTK.toFixed(2)}s`:"—",this.$("#statStreak").textContent=String(e.streak)}showCinematic(e,t="",n="",s="CINEMATIC"){this.$("#cineBars").classList.toggle("on",e),this.$("#cineCard").classList.toggle("on",e&&!!t),t&&(this.$("#cineTitle").textContent=t),n&&(this.$("#cineSub").textContent=n),this.$("#cineKicker").textContent=s}setCinematicText(e,t=""){this.$("#cineTitle").textContent=e,t&&(this.$("#cineSub").textContent=t)}damageDirection(e){const t=this.$("#dmgDir");t.style.transform=`rotate(${e}rad)`,t.style.opacity="1",window.clearTimeout(this.dmgDirTimer),this.dmgDirTimer=window.setTimeout(()=>{t.style.opacity="0"},620)}setPrompt(e){const t=this.$("#centerPrompt");t.textContent=e??"",t.classList.toggle("show",!!e)}toast(e,t=!1){const n=this.$("#toast");n.querySelector("span").textContent=e,n.classList.remove("show","crit"),n.offsetWidth,n.classList.add("show"),n.classList.toggle("crit",t),this.killToastTimer=window.setTimeout(()=>n.classList.remove("show"),1200)}killfeed(e,t=!1){const n=this.$("#killfeed"),s=document.createElement("div");for(s.className=`kill-row${t?" crit":""}`,s.innerHTML=e,n.appendChild(s);n.children.length>5;)n.removeChild(n.firstElementChild);window.setTimeout(()=>{s.classList.add("fade"),window.setTimeout(()=>s.remove(),400)},3600)}damageFlash(e){const t=this.$("#damageVignette");t.style.opacity=String(Math.min(.85,e)),setTimeout(()=>{t.style.opacity="0"},90)}hitFlash(){const e=this.$("#hitFlash");e.classList.remove("show"),e.offsetWidth,e.classList.add("show")}destroy(){window.clearTimeout(this.killToastTimer),this.hud.remove()}}function Ou(i){const e=Math.max(0,Math.floor(i)),t=Math.floor(e/86400),n=Math.floor(e%86400/3600),s=Math.floor(e%3600/60);return t>0?`${t}d ${n}h ${s}m`:n>0?`${n}h ${s}m`:`${s}m`}const op=[{caseNo:1,name:"AK-47",weapon:"Assault Rifle",rarity:"Rare"},{caseNo:1,name:"The Shred",weapon:"Battle Axe",rarity:"Legendary"},{caseNo:1,name:"Compound Bow",weapon:"Bow",rarity:"Common"},{caseNo:1,name:"Electro Burst",weapon:"Burst Rifle",rarity:"Legendary"},{caseNo:1,name:"Blobsaw",weapon:"Chainsaw",rarity:"Rare"},{caseNo:1,name:"Pixel Crossbow",weapon:"Crossbow",rarity:"Legendary"},{caseNo:1,name:"Aces",weapon:"Daggers",rarity:"Rare"},{caseNo:1,name:"Plasma Distortion",weapon:"Distortion",rarity:"Rare"},{caseNo:1,name:"Hacker Pistols",weapon:"Energy Pistols",rarity:"Rare"},{caseNo:1,name:"Hacker Rifle",weapon:"Energy Rifle",rarity:"Rare"},{caseNo:1,name:"Singularity",weapon:"Exogun",rarity:"Legendary"},{caseNo:1,name:"Disco Ball",weapon:"Flashbang",rarity:"Legendary"},{caseNo:1,name:"Firework Gun",weapon:"Flare Gun",rarity:"Legendary"},{caseNo:1,name:"Pixel Flamethrower",weapon:"Flamethrower",rarity:"Legendary"},{caseNo:1,name:"Boxing Gloves",weapon:"Fists",rarity:"Rare"},{caseNo:1,name:"Temporal Ray",weapon:"Freeze Ray",rarity:"Legendary"},{caseNo:1,name:"Arcade Claw",weapon:"Grappler",rarity:"Legendary"},{caseNo:1,name:"Whoopee Cushion",weapon:"Grenade",rarity:"Legendary"},{caseNo:1,name:"Swashbuckler",weapon:"Grenade Launcher",rarity:"Legendary"},{caseNo:1,name:"Hyper Gunblade",weapon:"Gunblade",rarity:"Legendary"},{caseNo:1,name:"Blaster",weapon:"Handgun",rarity:"Rare"},{caseNo:1,name:"Trampoline",weapon:"Jump Pad",rarity:"Common"},{caseNo:1,name:"Saber",weapon:"Katana",rarity:"Legendary"},{caseNo:1,name:"Chancla",weapon:"Knife",rarity:"Common"},{caseNo:1,name:"Starforge Maul",weapon:"Maul",rarity:"Rare"},{caseNo:1,name:"Sandwich",weapon:"Medkit",rarity:"Legendary"},{caseNo:1,name:"Lasergun 3000",weapon:"Minigun",rarity:"Legendary"},{caseNo:1,name:"Coffee",weapon:"Molotov",rarity:"Common"},{caseNo:1,name:"Slime Gun",weapon:"Paintball Gun",rarity:"Rare"},{caseNo:1,name:"Starforge Permafrost",weapon:"Permafrost",rarity:"Rare"},{caseNo:1,name:"Nuke Launcher",weapon:"RPG",rarity:"Legendary"},{caseNo:1,name:"Desert Eagle",weapon:"Revolver",rarity:"Rare"},{caseNo:1,name:"Door",weapon:"Riot Shield",rarity:"Common"},{caseNo:1,name:"Advanced Satchel",weapon:"Satchel",rarity:"Rare"},{caseNo:1,name:"Scythe of Death",weapon:"Scythe",rarity:"Rare"},{caseNo:1,name:"Balloon Shotgun",weapon:"Shotgun",rarity:"Legendary"},{caseNo:1,name:"Not So Shorty",weapon:"Shorty",rarity:"Common"},{caseNo:1,name:"Stick",weapon:"Slingshot",rarity:"Common"},{caseNo:1,name:"Pixel Sniper",weapon:"Sniper",rarity:"Legendary"},{caseNo:1,name:"Emoji Cloud",weapon:"Smoke Grenade",rarity:"Legendary"},{caseNo:1,name:"Thunderpike",weapon:"Spear",rarity:"Rare"},{caseNo:1,name:"Lovely Spray",weapon:"Spray",rarity:"Common"},{caseNo:1,name:"Don't Press",weapon:"Subspace Tripmine",rarity:"Legendary"},{caseNo:1,name:"Plastic Shovel",weapon:"Trowel",rarity:"Rare"},{caseNo:1,name:"Water Uzi",weapon:"Uzi",rarity:"Rare"},{caseNo:1,name:"Trumpet",weapon:"War Horn",rarity:"Rare"},{caseNo:1,name:"Glitter Warper",weapon:"Warper",rarity:"Rare"},{caseNo:1,name:"Cyber Warpstone",weapon:"Warpstone",rarity:"Common"},{caseNo:1,name:"Plasma Wildcat",weapon:"Wildcat",rarity:"Rare"},{caseNo:2,name:"Augmented Rifle",weapon:"Assault Rifle",rarity:"Legendary"},{caseNo:2,name:"Ban Axe",weapon:"Battle Axe",rarity:"Common"},{caseNo:2,name:"Raven Bow",weapon:"Bow",rarity:"Rare"},{caseNo:2,name:"Aqua Burst",weapon:"Burst Rifle",rarity:"Rare"},{caseNo:2,name:"Handsaws",weapon:"Chainsaw",rarity:"Legendary"},{caseNo:2,name:"Harpoon Crossbow",weapon:"Crossbow",rarity:"Rare"},{caseNo:2,name:"Paper Planes",weapon:"Daggers",rarity:"Common"},{caseNo:2,name:"Magma Distortion",weapon:"Distortion",rarity:"Rare"},{caseNo:2,name:"Void Pistols",weapon:"Energy Pistols",rarity:"Legendary"},{caseNo:2,name:"Hydro Rifle",weapon:"Energy Rifle",rarity:"Rare"},{caseNo:2,name:"Raygun",weapon:"Exogun",rarity:"Rare"},{caseNo:2,name:"Camera",weapon:"Flashbang",rarity:"Legendary"},{caseNo:2,name:"Dynamite Gun",weapon:"Flare Gun",rarity:"Rare"},{caseNo:2,name:"Lamethrower",weapon:"Flamethrower",rarity:"Common"},{caseNo:2,name:"Brass Knuckles",weapon:"Fists",rarity:"Common"},{caseNo:2,name:"Bubble Ray",weapon:"Freeze Ray",rarity:"Rare"},{caseNo:2,name:"Fishing Rod",weapon:"Grappler",rarity:"Legendary"},{caseNo:2,name:"Water Balloon",weapon:"Grenade",rarity:"Rare"},{caseNo:2,name:"Uranium Launcher",weapon:"Grenade Launcher",rarity:"Rare"},{caseNo:2,name:"Crude Gunblade",weapon:"Gunblade",rarity:"Common"},{caseNo:2,name:"Hand Gun",weapon:"Handgun",rarity:"Legendary"},{caseNo:2,name:"Bounce House",weapon:"Jump Pad",rarity:"Rare"},{caseNo:2,name:"Lightning Bolt",weapon:"Katana",rarity:"Rare"},{caseNo:2,name:"Karambit",weapon:"Knife",rarity:"Legendary"},{caseNo:2,name:"Clown Hammer",weapon:"Maul",rarity:"Rare"},{caseNo:2,name:"Laptop",weapon:"Medkit",rarity:"Legendary"},{caseNo:2,name:"Pixel Minigun",weapon:"Minigun",rarity:"Legendary"},{caseNo:2,name:"Torch",weapon:"Molotov",rarity:"Common"},{caseNo:2,name:"Boba Gun",weapon:"Paintball Gun",rarity:"Legendary"},{caseNo:2,name:"Temporal Permafrost",weapon:"Permafrost",rarity:"Legendary"},{caseNo:2,name:"Sheriff",weapon:"Revolver",rarity:"Legendary"},{caseNo:2,name:"Energy Shield",weapon:"Riot Shield",rarity:"Rare"},{caseNo:2,name:"Spaceship Launcher",weapon:"RPG",rarity:"Legendary"},{caseNo:2,name:"Notebook Satchel",weapon:"Satchel",rarity:"Common"},{caseNo:2,name:"Anchor",weapon:"Scythe",rarity:"Rare"},{caseNo:2,name:"Hyper Shotgun",weapon:"Shotgun",rarity:"Legendary"},{caseNo:2,name:"Lovely Shorty",weapon:"Shorty",rarity:"Common"},{caseNo:2,name:"Goal Post",weapon:"Slingshot",rarity:"Common"},{caseNo:2,name:"Hyper Sniper",weapon:"Sniper",rarity:"Legendary"},{caseNo:2,name:"Balance",weapon:"Smoke Grenade",rarity:"Common"},{caseNo:2,name:"Fork",weapon:"Spear",rarity:"Common"},{caseNo:2,name:"Nail Gun",weapon:"Spray",rarity:"Common"},{caseNo:2,name:"Spring",weapon:"Subspace Tripmine",rarity:"Rare"},{caseNo:2,name:"Garden Shovel",weapon:"Trowel",rarity:"Rare"},{caseNo:2,name:"Electro Uzi",weapon:"Uzi",rarity:"Legendary"},{caseNo:2,name:"Megaphone",weapon:"War Horn",rarity:"Common"},{caseNo:2,name:"Arcane Warper",weapon:"Warper",rarity:"Legendary"},{caseNo:2,name:"Teleport Disc",weapon:"Warpstone",rarity:"Legendary"},{caseNo:3,name:"Drum Gun",weapon:"Assault Rifle",rarity:"Legendary"},{caseNo:3,name:"Cerulean Axe",weapon:"Battle Axe",rarity:"Rare"},{caseNo:3,name:"Dream Bow",weapon:"Bow",rarity:"Rare"},{caseNo:3,name:"Bullpup Burst",weapon:"Burst Rifle",rarity:"Legendary"},{caseNo:3,name:"Mega Drill",weapon:"Chainsaw",rarity:"Legendary"},{caseNo:3,name:"Violin Crossbow",weapon:"Crossbow",rarity:"Rare"},{caseNo:3,name:"Shurikens",weapon:"Daggers",rarity:"Common"},{caseNo:3,name:"Cyber Distortion",weapon:"Distortion",rarity:"Common"},{caseNo:3,name:"Hydro Pistols",weapon:"Energy Pistols",rarity:"Rare"},{caseNo:3,name:"Void Rifle",weapon:"Energy Rifle",rarity:"Legendary"},{caseNo:3,name:"Repulsor",weapon:"Exogun",rarity:"Legendary"},{caseNo:3,name:"Lightbulb",weapon:"Flashbang",rarity:"Common"},{caseNo:3,name:"Banana Flare",weapon:"Flare Gun",rarity:"Legendary"},{caseNo:3,name:"Glitterthrower",weapon:"Flamethrower",rarity:"Rare"},{caseNo:3,name:"Fists Of Hurt",weapon:"Fists",rarity:"Rare"},{caseNo:3,name:"Gum Ray",weapon:"Freeze Ray",rarity:"Rare"},{caseNo:3,name:"Genie Lamp",weapon:"Grappler",rarity:"Legendary"},{caseNo:3,name:"Dynamite",weapon:"Grenade",rarity:"Common"},{caseNo:3,name:"Gearnade Launcher",weapon:"Grenade Launcher",rarity:"Rare"},{caseNo:3,name:"Gunsaw",weapon:"Gunblade",rarity:"Legendary"},{caseNo:3,name:"Gumball Handgun",weapon:"Handgun",rarity:"Common"},{caseNo:3,name:"Shady Chicken Sandwich",weapon:"Jump Pad",rarity:"Rare"},{caseNo:3,name:"Stellar Katana",weapon:"Katana",rarity:"Rare"},{caseNo:3,name:"Balisong",weapon:"Knife",rarity:"Legendary"},{caseNo:3,name:"Excalibur",weapon:"Maul",rarity:"Common"},{caseNo:3,name:"Lava Lamp",weapon:"Molotov",rarity:"Rare"},{caseNo:3,name:"Medkitty",weapon:"Medkit",rarity:"Legendary"},{caseNo:3,name:"Fighter Jet",weapon:"Minigun",rarity:"Legendary"},{caseNo:3,name:"Ketchup Gun",weapon:"Paintball Gun",rarity:"Common"},{caseNo:3,name:"Permafrost.rbxm",weapon:"Permafrost",rarity:"Rare"},{caseNo:3,name:"Peppergun",weapon:"Revolver",rarity:"Legendary"},{caseNo:3,name:"Masterpiece",weapon:"Riot Shield",rarity:"Rare"},{caseNo:3,name:"Squid Launcher",weapon:"RPG",rarity:"Rare"},{caseNo:3,name:"Bag O' Money",weapon:"Satchel",rarity:"Common"},{caseNo:3,name:"Sakura Scythe",weapon:"Scythe",rarity:"Rare"},{caseNo:3,name:"Cactus Shotgun",weapon:"Shotgun",rarity:"Common"},{caseNo:3,name:"Balloon Shorty",weapon:"Shorty",rarity:"Legendary"},{caseNo:3,name:"Harp",weapon:"Slingshot",rarity:"Legendary"},{caseNo:3,name:"Event Horizon",weapon:"Sniper",rarity:"Legendary"},{caseNo:3,name:"Hourglass",weapon:"Smoke Grenade",rarity:"Rare"},{caseNo:3,name:"Plunger",weapon:"Spear",rarity:"Rare"},{caseNo:3,name:"Spray Bottle",weapon:"Spray",rarity:"Legendary"},{caseNo:3,name:"DIY Tripmine",weapon:"Subspace Tripmine",rarity:"Common"},{caseNo:3,name:"Paintbrush",weapon:"Trowel",rarity:"Rare"},{caseNo:3,name:"Money Gun",weapon:"Uzi",rarity:"Legendary"},{caseNo:3,name:"Air Horn",weapon:"War Horn",rarity:"Rare"},{caseNo:3,name:"Hotel Bell",weapon:"Warper",rarity:"Legendary"},{caseNo:3,name:"Electropunk Warpstone",weapon:"Warpstone",rarity:"Rare"}],Th=[{name:"Beige",rarity:"Common",source:"Earned from a Grenade contract"},{name:"Blue",rarity:"Common",source:"Earned from an Assault Rifle contract"},{name:"Bluesteel",rarity:"Common",source:"Earned from a Riot Shield contract"},{name:"Blush",rarity:"Common",source:"Earned from a Sniper contract"},{name:"Brown",rarity:"Common",source:"Earned from a Smoke Grenade contract"},{name:"Cartoony Paint",rarity:"Common",source:"Earned from the Season Pass during Season 3"},{name:"Cheese",rarity:"Common",source:"Earned from a Satchel contract"},{name:"Cool",rarity:"Common",source:"Earned from a Freeze Ray contract"},{name:"Copper",rarity:"Common",source:"Unboxed from the Wrap Box 2"},{name:"Creamsicle",rarity:"Common",source:"Unboxed from the Tropical Chest"},{name:"Crimson",rarity:"Common",source:"Earned from a Katana contract"},{name:"Confetti Cake",rarity:"Common",source:"Earned from the 2nd RIVALS Birthday Party"},{name:"Cursed",rarity:"Common",source:"Unboxed from the Haunted Chest"},{name:"Frigid",rarity:"Common",source:"Unboxed from the Jolly Chest"},{name:"Glorious",rarity:"Common",source:"Purchased from the Ranked Shop"},{name:"Green",rarity:"Common",source:"Earned from a Flare Gun contract"},{name:"Gunmetal",rarity:"Common",source:"Earned from a Gunblade contract"},{name:"Haunted",rarity:"Common",source:"Unboxed from the Haunted Chest"},{name:"Highlighter",rarity:"Common",source:"Earned from a Knife contract"},{name:"Holochrome",rarity:"Common",source:"Earned from a Holodome contract"},{name:"Hot Cocoa",rarity:"Common",source:"Earned from the Season Pass during Season 2"},{name:"Jean",rarity:"Common",source:"Unboxed from the Wrap Box"},{name:"Lapis",rarity:"Common",source:"Earned from the Season Pass during Season 1"},{name:"Lavish Crystal",rarity:"Common",source:"Unboxed from the Wrap Box 3"},{name:"Lemon",rarity:"Common",source:"Earned from an Uzi contract"},{name:"Lemonade",rarity:"Common",source:"Unboxed from the Tropical Chest"},{name:"Lumber",rarity:"Common",source:"Earned from a Crossbow contract"},{name:"Machine",rarity:"Common",source:"Unboxed from the Wrap Box 2"},{name:"MaGGenta",rarity:"Common",source:"Earned from a Battle Axe contract"},{name:"Maroon",rarity:"Common",source:"Earned from a Flashbang contract"},{name:"Mesa",rarity:"Common",source:"Earned from a Ranked Contract in Season 3"},{name:"Midnight",rarity:"Common",source:"Unboxed from the Jolly Chest"},{name:"Mint",rarity:"Common",source:"Earned from a Revolver contract"},{name:"Mustard",rarity:"Common",source:"Unboxed from the Wrap Box"},{name:"Navy",rarity:"Common",source:"Earned from a Scythe contract"},{name:"Noir",rarity:"Common",source:"Unboxed from the Wrap Box 3"},{name:"Normal",rarity:"Common",source:"Unboxed from the Wrap Box 3"},{name:"Olive",rarity:"Common",source:"Earned from a Chainsaw contract"},{name:"Olo",rarity:"Common",source:"Earned from a Jump Pad contract"},{name:"Orange",rarity:"Common",source:"Earned from a Burst Rifle contract"},{name:"Ornate",rarity:"Common",source:"Earned from a War Horn contract"},{name:"Pink",rarity:"Common",source:"Earned from a Molotov contract"},{name:"Pink Lemonade",rarity:"Common",source:"Earned from the Season Pass during Season 1"},{name:"Playful",rarity:"Common",source:"Earned from the Season Pass during Season 1"},{name:"Purple",rarity:"Common",source:"Earned from a Shotgun contract"},{name:"Red",rarity:"Common",source:"Earned from a Bow contract"},{name:"Red Carpet",rarity:"Common",source:"Earned from the Season Pass during Season 3"},{name:"Rust",rarity:"Common",source:"Unboxed from the Wrap Box 3"},{name:"Salmon",rarity:"Common",source:"Earned from a Fists contract"},{name:"Sky",rarity:"Common",source:"Earned from a Shorty contract"},{name:"Sleet",rarity:"Common",source:"Earned from the Season Pass during Season 2"},{name:"Slush",rarity:"Common",source:"Unboxed from the Jolly Chest"},{name:"Spiral",rarity:"Common",source:"Earned from a Ranked Contract in Season 1"},{name:"Stained",rarity:"Common",source:"Earned from a Spray contract"},{name:"Tawny",rarity:"Common",source:"Unboxed from the Wrap Box 3"},{name:"Teal",rarity:"Common",source:"Earned from an RPG contract"},{name:"Titanium",rarity:"Common",source:"Unboxed from the Wrap Box 2"},{name:"Toxin",rarity:"Common",source:"Earned from a Wildcat weapon contract"},{name:"Tungsten",rarity:"Common",source:"Unboxed from the Wrap Box 2"},{name:"Tusky",rarity:"Common",source:"Earned from a Ranked Contract in Season 2"},{name:"Venom",rarity:"Common",source:"Earned from a Daggers contract"},{name:"Vexed",rarity:"Common",source:"Unboxed from the Haunted Chest"},{name:"Violet",rarity:"Common",source:"Unboxed from the Wrap Box"},{name:"Waffle Cone",rarity:"Common",source:"Unboxed from the Tropical Chest"},{name:"Water Blaster",rarity:"Common",source:"Unboxed from the Tropical Chest"},{name:"Yellow",rarity:"Common",source:"Earned from a Handgun contract"},{name:"Zombie",rarity:"Common",source:"Earned by escaping the Zombie Tower alive"},{name:"Ancient",rarity:"Rare",source:"Unboxed from the Wrap Box 2"},{name:"Antimatter",rarity:"Rare",source:"Unboxed from the Wrap Box 3"},{name:"Arbiter",rarity:"Rare",source:"Unboxed from the Wrap Box 3"},{name:"Arctic Camo",rarity:"Rare",source:"Earned from a Burst Rifle contract"},{name:"Black",rarity:"Rare",source:"Earned by reaching Level 99 on a weapon"},{name:"Black Granite",rarity:"Rare",source:"Unboxed from the Wrap Box 2"},{name:"Bliss",rarity:"Rare",source:"Earned from a Warpstone contract"},{name:"Blush Wrapping",rarity:"Rare",source:"Unboxed from the Festive Wrap Box"},{name:"Brain",rarity:"Rare",source:"Earned from a Grenade contract"},{name:"Bunsen",rarity:"Rare",source:"Unboxed from the Wrap Box"},{name:"Cactus",rarity:"Rare",source:"Earned from the Season Pass during Season 3"},{name:"Caned Wrapping",rarity:"Rare",source:"Unboxed from the Festive Wrap Box"},{name:"Carbon Wrapping",rarity:"Rare",source:"Unboxed from the Festive Wrap Box"},{name:"Carmine",rarity:"Rare",source:"Earned from a Battle Axe contract"},{name:"Carpet",rarity:"Rare",source:"Earned from a Flashbang contract"},{name:"Cashmere Wrapping",rarity:"Rare",source:"Unboxed from the Festive Wrap Box"},{name:"Celtic",rarity:"Rare",source:"Earned from a Gunblade contract"},{name:"Cerulean",rarity:"Rare",source:"Unboxed from the Wrap Box 2"},{name:"Chilled Wrapping",rarity:"Rare",source:"Unboxed from the Festive Wrap Box 2"},{name:"Chrome Webs",rarity:"Rare",source:"Unboxed from the Haunted Chest"},{name:"Circuit",rarity:"Rare",source:"Earned from a Chainsaw contract"},{name:"Clamshell",rarity:"Rare",source:"Unboxed from the Wrap Box 2"},{name:"Clouds",rarity:"Rare",source:"Earned from a Katana contract"},{name:"Cold Metal",rarity:"Rare",source:"Earned from a Maul contract"},{name:"Cool Crochet",rarity:"Rare",source:"Unboxed from the Wrap Box 2"},{name:"Cork",rarity:"Rare",source:"Unboxed from the Wrap Box 2"},{name:"Creme Wrapping",rarity:"Rare",source:"Unboxed from the Festive Wrap Box"},{name:"Crimson Art",rarity:"Rare",source:"Unboxed from the Wrap Box 3"},{name:"Crossed",rarity:"Rare",source:"Earned from a Freeze Ray contract"},{name:"Dawn",rarity:"Rare",source:"Earned from a Jump Pad contract"},{name:"Desert Camo",rarity:"Rare",source:"Earned from an Assault Rifle contract"},{name:"Digital Camo",rarity:"Rare",source:"Earned from a Handgun contract"},{name:"Dunes",rarity:"Rare",source:"Unboxed from the Wrap Box"},{name:"Dusky Wrapping",rarity:"Rare",source:"Unboxed from the Festive Wrap Box 2"},{name:"Eco",rarity:"Rare",source:"Earned from an Energy Pistols contract"},{name:"Evergreen Wrapping",rarity:"Rare",source:"Unboxed from the Festive Wrap Box 2"},{name:"Experience",rarity:"Rare",source:"Earned every 10 career Levels"},{name:"Facility",rarity:"Rare",source:"Earned from the Season Pass during Season 1"},{name:"Fiery",rarity:"Rare",source:"Earned from a Daggers contract"},{name:"Fire",rarity:"Rare",source:"Earned by winning 10 duels in a row"},{name:"Forest Camo",rarity:"Rare",source:"Earned from a Bow contract"},{name:"Forest Wrapping",rarity:"Rare",source:"Unboxed from the Festive Wrap Box"},{name:"Fortune Wrapping",rarity:"Rare",source:"Unboxed from the Festive Wrap Box 2"},{name:"Frosted",rarity:"Rare",source:"Earned from a Scythe contract"},{name:"Frosty Wrapping",rarity:"Rare",source:"Unboxed from the Festive Wrap Box"},{name:"Galvanized",rarity:"Rare",source:"Earned from a Spear contract"},{name:"Glisten",rarity:"Rare",source:"Unboxed from the Wrap Box"},{name:"Glossy",rarity:"Rare",source:"Unboxed from the Wrap Box"},{name:"Gold",rarity:"Rare",source:"Earned from weapon contracts"},{name:"Grass",rarity:"Rare",source:"Unboxed from the Wrap Box 2"},{name:"Green Goo",rarity:"Rare",source:"Unboxed from the Haunted Chest"},{name:"Hammered Copper",rarity:"Rare",source:"Unboxed from the Wrap Box 2"},{name:"Holly Wrapping",rarity:"Rare",source:"Unboxed from the Festive Wrap Box 2"},{name:"Honeycomb",rarity:"Rare",source:"Earned from a Smoke Grenade contract"},{name:"Hypnotic",rarity:"Rare",source:"Unboxed from the Wrap Box 2"},{name:"Igneous",rarity:"Rare",source:"Earned from a Spray contract"},{name:"Indigo Wrapping",rarity:"Rare",source:"Unboxed from the Festive Wrap Box 2"},{name:"Inlets",rarity:"Rare",source:"Earned from a Trowel contract"},{name:"Jolly Wrapping",rarity:"Rare",source:"Unboxed from the Jolly Chest"},{name:"Leafy Grass",rarity:"Rare",source:"Unboxed from the Wrap Box 2"},{name:"Lighthouse",rarity:"Rare",source:"Unboxed from the Tropical Chest"},{name:"Liquid Chrome",rarity:"Rare",source:"Unboxed from the Wrap Box 2"},{name:"Lovely Leopard",rarity:"Rare",source:"Unboxed from the Wrap Box 3"},{name:"Luxury Wrapping",rarity:"Rare",source:"Unboxed from the Festive Wrap Box 2"},{name:"Mahogany",rarity:"Rare",source:"Unboxed from the Wrap Box 2"},{name:"Neapolitan",rarity:"Rare",source:"Unboxed from the Tropical Chest"},{name:"Mainframe",rarity:"Rare",source:"Earned from a Molotov contract"},{name:"Maize",rarity:"Rare",source:"Earned from a Flamethrower contract"},{name:"Medium stone grey",rarity:"Rare",source:"Earned from a Paintball Gun contract"},{name:"Merlot Wrapping",rarity:"Rare",source:"Unboxed from the Festive Wrap Box 2"},{name:"Mintbread",rarity:"Rare",source:"Earned from the Season Pass during Season 2"},{name:"Minty Wrapping",rarity:"Rare",source:"Unboxed from the Festive Wrap Box"},{name:"Mocha Wrapping",rarity:"Rare",source:"Unboxed from the Festive Wrap Box"},{name:"Model",rarity:"Rare",source:"Unboxed from the Wrap Box 3"},{name:"Money",rarity:"Rare",source:"Earned from a Satchel contract"},{name:"Mousse Wrapping",rarity:"Rare",source:"Unboxed from the Festive Wrap Box 2"},{name:"Neapolitean",rarity:"Rare",source:"Unboxed from the Tropical Chest"},{name:"Neo",rarity:"Rare",source:"Unboxed from the Wrap Box 2"},{name:"Nova",rarity:"Rare",source:"5% chance to be obtained from a Daily Task"},{name:"Obsidian",rarity:"Rare",source:"Unboxed from the Wrap Box"},{name:"Ocean Camo",rarity:"Rare",source:"Earned from an Uzi contract"},{name:"OranGG",rarity:"Rare",source:"Earned from a Medkit contract"},{name:"Patriot",rarity:"Rare",source:"Earned from a Sniper contract"},{name:"PB & J",rarity:"Rare",source:"Earned from a Flare Gun contract"},{name:"Pearly Wrapping",rarity:"Rare",source:"Unboxed from the Festive Wrap Box 2"},{name:"Peppermint Wrapping",rarity:"Rare",source:"Unboxed from the Festive Wrap Box"},{name:"Periwinkle Wrapping",rarity:"Rare",source:"Unboxed from the Festive Wrap Box 2"},{name:"Pink Crochet",rarity:"Rare",source:"Unboxed from the Wrap Box 2"},{name:"Pink Glitter",rarity:"Rare",source:"Unboxed from the Wrap Box 2"},{name:"Plasma",rarity:"Rare",source:"Unboxed from the Wrap Box 3"},{name:"Polar Wrapping",rarity:"Rare",source:"Unboxed from the Festive Wrap Box 2"},{name:"Portal",rarity:"Rare",source:"Earned from a Riot Shield contract"},{name:"Purple Goo",rarity:"Rare",source:"Unboxed from the Haunted Chest"},{name:"Purpleize",rarity:"Rare",source:"Unboxed from the Wrap Box 3"},{name:"Rafflesia",rarity:"Rare",source:"Earned from a Wildcat contract"},{name:"Rage",rarity:"Rare",source:"Unboxed from the Wrap Box"},{name:"Regal",rarity:"Rare",source:"Unboxed from the Wrap Box 3"},{name:"Regal Wrapping",rarity:"Rare",source:"Unboxed from the Festive Wrap Box 2"},{name:"Reptile",rarity:"Rare",source:"Earned from a Shotgun contract"},{name:"Rug",rarity:"Rare",source:"Earned from a Fists contract"},{name:"Ruined Pillars",rarity:"Rare",source:"Earned from the Season Pass during Season 3"},{name:"Rustic",rarity:"Rare",source:"Unboxed from the Wrap Box 2"},{name:"Scales",rarity:"Rare",source:"Unboxed from the Wrap Box"},{name:"Sentinel",rarity:"Rare",source:"Unboxed from the Wrap Box 3"},{name:"Shore",rarity:"Rare",source:"Unboxed from the Tropical Chest"},{name:"Snowfall",rarity:"Rare",source:"Unboxed from the Jolly Chest"},{name:"Spartan",rarity:"Rare",source:"Earned from a Minigun contract"},{name:"Spellslinger",rarity:"Rare",source:"Earned from a Crossbow contract"},{name:"Steel",rarity:"Rare",source:"Earned from a Shorty contract"},{name:"Storm",rarity:"Rare",source:"Unboxed from the Wrap Box"},{name:"Street Camo",rarity:"Rare",source:"Earned from a Revolver contract"},{name:"Strobe",rarity:"Rare",source:"Unboxed from the Wrap Box 3"},{name:"Studded",rarity:"Rare",source:"Unboxed from the Wrap Box 2"},{name:"Studs",rarity:"Rare",source:"Earned from a Slingshot contract"},{name:"Surge",rarity:"Rare",source:"Earned from a Grenade Launcher contract"},{name:"Swirls",rarity:"Rare",source:"Earned from an RPG contract"},{name:"Tealur",rarity:"Rare",source:"Unboxed from the Wrap Box 3"},{name:"Tempest",rarity:"Rare",source:"Unboxed from the Wrap Box 2"},{name:"Termination",rarity:"Rare",source:"Earned from an Energy Rifle contract"},{name:"TIX",rarity:"Rare",source:"Unboxed from the Wrap Box 3"},{name:"Toy",rarity:"Rare",source:"Unboxed from the Wrap Box"},{name:"Trophy",rarity:"Rare",source:"Earned by winning 25 duels"},{name:"Ugly Sweater",rarity:"Rare",source:"Unboxed from the Jolly Chest"},{name:"Universal",rarity:"Rare",source:"Earned from a Subspace Tripmine contract"},{name:"Urban Camo",rarity:"Rare",source:"Earned from a Knife contract"},{name:"Vigor",rarity:"Rare",source:"Earned from the Season Pass during Season 1"},{name:"Vile",rarity:"Rare",source:"Earned from an Exogun contract"},{name:"Voltaic",rarity:"Rare",source:"Earned from a War Horn contract"},{name:"Waste",rarity:"Rare",source:"Unboxed from the Wrap Box 3"},{name:"Well Done",rarity:"Rare",source:"Unboxed from the Wrap Box"},{name:"Werewolf Fur",rarity:"Rare",source:"Unboxed from the Haunted Chest"},{name:"White",rarity:"Rare",source:"Earned by reaching Level 50 on a weapon"},{name:"Winter Solstice",rarity:"Rare",source:"Earned from the Season Pass during Season 2"},{name:"Winter Wrapping",rarity:"Rare",source:"Unboxed from the Festive Wrap Box"},{name:"Yang",rarity:"Rare",source:"Unboxed from the Wrap Box 2"},{name:"Yin",rarity:"Rare",source:"Unboxed from the Wrap Box 2"},{name:".dll",rarity:"Legendary",source:"Included in the Energy Bundle"},{name:".exe",rarity:"Legendary",source:"Earned from an Energy Rifle contract"},{name:"2025 Wrapping",rarity:"Legendary",source:"Unboxed from the Festive Wrap Box"},{name:"2026 Wrapping",rarity:"Legendary",source:"Unboxed from the Festive Wrap Box 2"},{name:"A5",rarity:"Legendary",source:"Unboxed from the Wrap Box"},{name:"Amber",rarity:"Legendary",source:"Unboxed from the Wrap Box"},{name:"Arabesque",rarity:"Legendary",source:"Unboxed from the Wrap Box"},{name:"Arena",rarity:"Legendary",source:"Purchased from the Shop (Update 10+)"},{name:"Aurora",rarity:"Legendary",source:"Unboxed from the Jolly Chest"},{name:"Aurum",rarity:"Legendary",source:"Included in the Medkit Bundle"},{name:"Beach",rarity:"Legendary",source:"Used to be purchased from the Shop (Update 3-4)"},{name:"Bee",rarity:"Legendary",source:"Earned from a Distortion contract"},{name:"Birthday Wrapping",rarity:"Legendary",source:"Purchased from the Shop during the RIVALS Birthday Party"},{name:"Black Damascus",rarity:"Legendary",source:"Used to be purchased from the Shop (Update 5-6)"},{name:"Black Glass",rarity:"Legendary",source:"Purchased from the Ranked Shop"},{name:"Black Opal",rarity:"Legendary",source:"Earned from a Subspace Tripmine contract"},{name:"Blaze",rarity:"Legendary",source:"Earned by winning 100 duels in a row"},{name:"Bombastic",rarity:"Legendary",source:"Unboxed from the Wrap Box 3"},{name:"Bright",rarity:"Legendary",source:"Unboxed from the Wrap Box"},{name:"Bubbles",rarity:"Legendary",source:"Earned by gifting other players"},{name:"Candlelight",rarity:"Legendary",source:"Earned from the Season Pass during Season 2"},{name:"Candy Apple",rarity:"Legendary",source:"Unboxed from the Wrap Box 3"},{name:"Carbon Fiber",rarity:"Legendary",source:"Unboxed from the Wrap Box 2"},{name:"Cardboard",rarity:"Legendary",source:"Included in the RPG Bundle"},{name:"Cardinal",rarity:"Legendary",source:"Unboxed from the Wrap Box 2"},{name:"Chrome",rarity:"Legendary",source:"Unboxed from the Wrap Box"},{name:"Classic",rarity:"Legendary",source:"Included in the Classic Bundle"},{name:"Clovers",rarity:"Legendary",source:"Included in the Lucky Bundle"},{name:"Crystallized",rarity:"Legendary",source:"Included in Crystal Bundles"},{name:"Damascus",rarity:"Legendary",source:"Used to be purchased from the Shop (Update 5-6)"},{name:"Dark",rarity:"Legendary",source:"Unboxed from the Wrap Box"},{name:"Dark Arena",rarity:"Legendary",source:"Unboxed from the Wrap Box 3"},{name:"Devourer",rarity:"Legendary",source:"Earned from a Warpstone contract"},{name:"Diamond",rarity:"Legendary",source:"Earned from weapon contracts"},{name:"Disco",rarity:"Legendary",source:"Included in the Standard Weapons Bundle"},{name:"Empress",rarity:"Legendary",source:"Used to be purchased from the Shop (Update 7-9)"},{name:"Encrypt",rarity:"Legendary",source:"Unboxed from the Wrap Box 2"},{name:"Fame Stars",rarity:"Legendary",source:"Earned from the Season Pass during Season 3"},{name:"Fire Horse",rarity:"Legendary",source:"Used to be purchased from the Shop (Update 18)"},{name:"Fish Scales",rarity:"Legendary",source:"Unboxed from the Tropical Chest"},{name:"Frankenstein",rarity:"Legendary",source:"Unboxed from the Haunted Chest"},{name:"Frostbite",rarity:"Legendary",source:"Used to be purchased from the Shop (Update 17)"},{name:"Geometric",rarity:"Legendary",source:"Included in the Pixel Bundle"},{name:"Gingerbread",rarity:"Legendary",source:"Unboxed from the Jolly Chest"},{name:"Glass",rarity:"Legendary",source:"Earned from a Grenade Launcher contract"},{name:"Green Sparkle",rarity:"Legendary",source:"Unboxed from the Wrap Box 3"},{name:"Greenflame",rarity:"Legendary",source:"Included in Candy Bundles"},{name:"Groove",rarity:"Legendary",source:"Used to be purchased from the Shop (Update 1-2)"},{name:"Hallow",rarity:"Legendary",source:"Purchased from the Shop during the 2024 Spooky Event"},{name:"Heirloom",rarity:"Legendary",source:"Earned from purchasing 10 UGC items"},{name:"Hesper",rarity:"Legendary",source:"Earned from a Slingshot contract"},{name:"Heatwave",rarity:"Legendary",source:"Purchased from the Shop (Update 21)"},{name:"Hologram",rarity:"Legendary",source:"Unboxed from the Wrap Box 2"},{name:"Hologram Arena",rarity:"Legendary",source:"Used to be purchased from the Shop (Update 15-16)"},{name:"Honey",rarity:"Legendary",source:"Used to be purchased from the Shop (Update 15-16)"},{name:"Hyperdrive",rarity:"Legendary",source:"Unboxed from the Wrap Box 2"},{name:"Indigo Sparkle",rarity:"Legendary",source:"Unboxed from the Wrap Box 3"},{name:"Insidious",rarity:"Legendary",source:"Unboxed from the Wrap Box"},{name:"Insignia",rarity:"Legendary",source:"Unboxed from the Wrap Box 2"},{name:"Iridescent",rarity:"Legendary",source:"Unboxed from the Wrap Box"},{name:"Ladybug",rarity:"Legendary",source:"Purchased from the Shop (Update 19)"},{name:"Lightning",rarity:"Legendary",source:"Unboxed from the Wrap Box"},{name:"Liquid Gold",rarity:"Legendary",source:"Unboxed from the Wrap Box 2"},{name:"Lucid Halftone",rarity:"Legendary",source:"Purchased from the Shop (Update 20)"},{name:"Lucre",rarity:"Legendary",source:"Used to be included in Key Bundles"},{name:"Luxe",rarity:"Legendary",source:"Earned from a Permafrost contract"},{name:"Luxurious",rarity:"Legendary",source:"Included in Key Bundles"},{name:"Magma",rarity:"Legendary",source:"Included in the Heavy Duty Bundle"},{name:"Magnetite",rarity:"Legendary",source:"Earned from the Season Pass during Season 1"},{name:"Malachite",rarity:"Legendary",source:"Unboxed from the Wrap Box"},{name:"Malevolent",rarity:"Legendary",source:"Earned from a Minigun contract"},{name:"Mesh",rarity:"Legendary",source:"Unboxed from the Wrap Box 3"},{name:"Messis",rarity:"Legendary",source:"Used to be purchased from the Shop (Update 12-13)"},{name:"Mint Choco Chip",rarity:"Legendary",source:"Earned from a Warper contract"},{name:"Mischief",rarity:"Legendary",source:"Unboxed from the Wrap Box"},{name:"Moonstone",rarity:"Legendary",source:"Unboxed from the Wrap Box"},{name:"Mossy Stone",rarity:"Legendary",source:"Earned from a Spear contract"},{name:"Mummy",rarity:"Legendary",source:"Unboxed from the Haunted Chest"},{name:"Nebula",rarity:"Legendary",source:"Included in the Exogun Bundle"},{name:"Necromancer",rarity:"Legendary",source:"Purchased from the Shop during the 2025 Spooky Event"},{name:"Omnisand",rarity:"Legendary",source:"Earned from a Paintball Gun contract"},{name:"Ornamented",rarity:"Legendary",source:"Used to be purchased from the Shop (Update 17)"},{name:"Overseer",rarity:"Legendary",source:"Purchased from the Shop (since update 22)"},{name:"Paint",rarity:"Legendary",source:"Included in the Starter Bundle"},{name:"Peppermint",rarity:"Legendary",source:"Unboxed from the Jolly Chest"},{name:"Pearlescent",rarity:"Legendary",source:"Included in Pearl Bundles"},{name:"Peril",rarity:"Legendary",source:"Earned from the Season Pass during Season 1"},{name:"Pixel Blight",rarity:"Legendary",source:"Used to be purchased from the Shop (Update 7-9)"},{name:"Plaid Pajama",rarity:"Legendary",source:"Earned from a Maul contract"},{name:"Plastic",rarity:"Legendary",source:"Unboxed from the Wrap Box"},{name:"Popsicle",rarity:"Legendary",source:"Unboxed from the Tropical Chest"},{name:"Popcorn",rarity:"Legendary",source:"Earned from the Season Pass during Season 3"},{name:"Quartz",rarity:"Legendary",source:"Earned from a Grappler contract"},{name:"Quasar",rarity:"Legendary",source:"Earned from an Exogun contract"},{name:"Red Rubber",rarity:"Legendary",source:"Included in the Balloon Bundle"},{name:"Resolute",rarity:"Legendary",source:"Unboxed from the Wrap Box 2"},{name:"Rift",rarity:"Legendary",source:"Unboxed from the Wrap Box 3"},{name:"RIVALS Wrapping",rarity:"Legendary",source:"Purchased from the Shop during the RIVALS Birthday Party"},{name:"Scorched",rarity:"Legendary",source:"Earned from a Flamethrower contract"},{name:"Sea Glass",rarity:"Legendary",source:"Purchased from the Shop during the 2026 Summer Event"},{name:"Scourge",rarity:"Legendary",source:"Unboxed from the Haunted Chest"},{name:"Serenity",rarity:"Legendary",source:"Used to be purchased from the Shop (Update 18)"},{name:"Shadow Halftone",rarity:"Legendary",source:"Used to be purchased from the Shop (Update 20)"},{name:"Shadow Ink",rarity:"Legendary",source:"Used to be purchased from the Shop (Update 14)"},{name:"Simulation",rarity:"Legendary",source:"Used to be purchased from the Shop (Update 10-11)"},{name:"Slime",rarity:"Legendary",source:"Earned from a Trowel contract"},{name:"Spectral",rarity:"Legendary",source:"Unboxed from the Wrap Box 3"},{name:"Splattered",rarity:"Legendary",source:"Purchased from the Shop"},{name:"Starblaze",rarity:"Legendary",source:"Unboxed from the Wrap Box 2"},{name:"Starfall",rarity:"Legendary",source:"Unboxed from the Wrap Box 2"},{name:"Stocking Fur",rarity:"Legendary",source:"Purchased from the Shop during the 2025 Festive Event"},{name:"Sunset",rarity:"Legendary",source:"Earned from an Energy Pistols contract"},{name:"Sunset Sparkle",rarity:"Legendary",source:"Used to be purchased from the Shop (Update 12-13)"},{name:"Synthwave",rarity:"Legendary",source:"Purchased from the Shop (Update 21)"},{name:"Supernova",rarity:"Legendary",source:"1% chance to be obtained from a Daily Task"},{name:"Thunderburst",rarity:"Legendary",source:"Unboxed from the Wrap Box 2"},{name:"Tiger",rarity:"Legendary",source:"Unboxed from the Wrap Box 2"},{name:"Triplaser",rarity:"Legendary",source:"Used to be purchased from the Shop (Update 14)"},{name:"Water",rarity:"Legendary",source:"Earned from a Medkit contract"},{name:"Watermelon",rarity:"Legendary",source:"Used to be purchased from the Shop (Update 3-4)"},{name:"Wealth",rarity:"Legendary",source:"Used to be included in Key Bundles"},{name:"Webbed",rarity:"Legendary",source:"Unboxed from the Wrap Box"},{name:"Wintergreen",rarity:"Legendary",source:"Purchased from the Shop during the 2024 Festive Event"},{name:"Wintry",rarity:"Legendary",source:"Earned from the Season Pass during Season 2"},{name:"Woven",rarity:"Legendary",source:"Purchased from the Shop (Update 19)"},{name:"Aegis",rarity:"Mythical",source:"Earned from a Distortion contract"},{name:"Bat Flock",rarity:"Mythical",source:"Earned from buying the Bat Bundle"},{name:"Blizzard",rarity:"Mythical",source:"Earned from a Permafrost contract"},{name:"Borealis",rarity:"Mythical",source:"Earned from the Season Pass during Season 2"},{name:"Celestial",rarity:"Mythical",source:"Earned from the Prize Wheel"},{name:"Crime Scene",rarity:"Mythical",source:"Included in the Bundle from Season 3"},{name:"Dark Matter",rarity:"Mythical",source:"Earned from weapon contracts"},{name:"Dutchman",rarity:"Mythical",source:"Included in the Pirate Bundle"},{name:"Encroached",rarity:"Mythical",source:"Included in the Bundle from Season 1"},{name:"Festive Lights",rarity:"Mythical",source:"Unboxed from the Jolly Chest"},{name:"Fracture",rarity:"Mythical",source:"Earned from a Warper contract"},{name:"Heartfelt",rarity:"Mythical",source:"Included in the Lovely Bundle"},{name:"Ice Queen",rarity:"Mythical",source:"Included in the Bundle from Season 2"},{name:"Neon Lights",rarity:"Mythical",source:"Unboxed from the Wrap Box 3"},{name:"Orichalcum",rarity:"Mythical",source:"Earned from a weapon contract"},{name:"Paparazzi",rarity:"Mythical",source:"Earned from the Season Pass during Season 3"},{name:"Polaris",rarity:"Mythical",source:"Included in the 2025 Festive Flash Sale"},{name:"Solar",rarity:"Mythical",source:"Unboxed from the Wrap Box 1"},{name:"Soulscourge",rarity:"Mythical",source:"Unboxed from the Haunted Chest"},{name:"Speed",rarity:"Mythical",source:"Unboxed from the Wrap Box 2"},{name:"The Heights",rarity:"Mythical",source:"Included in the Nostalgia Bundle"},{name:"Tidal",rarity:"Mythical",source:"Unboxed from the Tropical Chest"},{name:"TV Error",rarity:"Mythical",source:"Included in the Prop Bundle"},{name:"lustrous",rarity:"Mythical",source:"earned from the season pass during [https://robloxrivals.fandom.com/wiki/Season_Pass#Season_4 season 4]"}],ht=(i,e,t,n,s,a,r)=>({gold:i,goldLight:e,goldDark:t,ceramic:n,ceramicShade:s,metal:a,glow:r}),dt=i=>{const[e,t,n,s,a,r,o,l,c,h]=i;return{id:e,name:t,collection:a,rarity:s,price:0,currency:"tickets",tagline:r,gradient:o,palette:c,weapon:n,finish:l,source:h??"CASE DROP"}},nl=[dt(["ak47","AK-47","assault","Rare","Skin Case","Battered wood furniture, stamped receiver, cold blue steel.",["#b7643a","#201711"],"circuit",ht(13593142,15770479,7220499,7027232,2692620,4863016,16757867)]),dt(["aug","Augmented Rifle","assault","Legendary","Skin Case 2","Bullpup shell with a teal targeting lattice and carbon spine.",["#6fffe0","#0b3a3d"],"circuit",ht(2867120,10485745,680551,1192507,465183,4285547,734e4)]),dt(["drumgun","Drum Gun","assault","Legendary","Skin Case 3","Tommy-gun silhouette, brass drum, lacquered walnut and gold.",["#ffc86b","#4a220d"],"gold",ht(15115068,16769185,8210964,4924432,1903878,9136706,16760159)]),dt(["hypersniper","Hyper Sniper","sniper","Legendary","Skin Case 2","Neon rangefinder, white chassis, charged violet rail.",["#b697ff","#24114f"],"neon",ht(8607231,13878015,4136860,15921151,12236243,9341360,11966463)]),dt(["pixelsniper","Pixel Sniper","sniper","Legendary","Skin Case","Blocky pixel scope and mint tracer rounds.",["#7dffb1","#0d3029"],"digital",ht(3003517,10551248,617285,1322280,464403,3694419,8257457)]),dt(["eventhorizon","Event Horizon","sniper","Legendary","Skin Case 3","A collapsing star in a black chrome barrel.",["#ff8bd8","#21062d"],"cosmic",ht(13585065,16757480,7146576,1444642,525325,5913449,16747480)]),dt(["balloonshotgun","Balloon Shotgun","shotgun","Legendary","Skin Case","A party-store cannon: rubber red shells and helium-blue trim.",["#ff5f8d","#40112a"],"bubbles",ht(14826866,16752570,8066873,16767463,12352146,10514822,16736141)]),dt(["hypershotgun","Hyper Shotgun","shotgun","Legendary","Skin Case 2","White-hot venting and an angular plasma muzzle.",["#ffb35c","#41160a"],"flames",ht(16744236,16764810,9187848,2759726,1182231,7229048,16757596)]),dt(["cactus","Cactus Shotgun","shotgun","Common","Skin Case 3","Desert-green armour with bone-coloured spines.",["#b6e06b","#304b1a"],"camo",ht(8367678,14087567,4022556,3491626,1647380,5596223,11985003)]),dt(["electroburst","Electro Burst","burst","Legendary","Skin Case","Arc-blue capacitors and a receiver that hums in three-shot bursts.",["#6db4ff","#101f54"],"circuit",ht(2915583,10471679,867742,1058377,463396,4087174,7189759)]),dt(["aquaburst","Aqua Burst","burst","Rare","Skin Case 2","Sea-glass blue body and pale foam accents.",["#65e4e8","#133a46"],"bubbles",ht(2867143,10223605,747893,13498103,8831176,8832458,6677736)]),dt(["bullpupburst","Bullpup Burst","burst","Legendary","Skin Case 3","Compact bullpup conversion in hazard yellow and graphite.",["#ffe66a","#3e350c"],"stripes",ht(14727988,16773281,7954444,3026213,1315598,6183747,16770666)]),dt(["blaster","Blaster","handgun","Rare","Skin Case","Retro-future ray pistol with a candy-red heat sink.",["#ff6b6b","#4b1120"],"arcade",ht(14891862,16752806,7607595,16117233,12496568,10390680,16739179)]),dt(["gumball","Gumball Handgun","handgun","Common","Skin Case 3","A dispenser-coloured plinker with a clear candy magazine.",["#ff9ed2","#3d1734"],"bubbles",ht(14970796,16761570,8072538,16773370,13674685,11570593,16752338)]),dt(["moneygun","Money Gun","handgun","Legendary","Skin Case 3","Cash-green lacquer, banknote scrollwork and real gold hardware.",["#8fff9a","#153a19"],"gold",ht(5228906,12124097,1993521,1653793,596493,5008719,9437082)]),dt(["deserteagle","Desert Eagle","revolver","Rare","Skin Case","Brushed gold slide, black compensator, impossible presence.",["#ffd36b","#3d2a06"],"gold",ht(14066991,16771491,7688716,2104344,854536,7232317,16765803)]),dt(["peppergun","Peppergun","revolver","Legendary","Skin Case 3","Pepper-red pepperbox with a stainless six-shot cylinder.",["#ff7261","#42120e"],"camo",ht(14633272,16752783,8068628,15262425,11248538,10260871,16740961)]),dt(["sheriff","Sheriff","revolver","Legendary","Skin Case 2","Frontier nickel, star badge inset, walnut grip.",["#f4e5c2","#3e2b16"],"marble",ht(13284232,16774877,7427382,5978912,2364682,8151106,16766346)]),dt(["hackerpistols","Hacker Pistols","energy","Rare","Skin Case","Green terminal glow and a shell full of exposed cable routing.",["#6dff8a","#0d3318"],"digital",ht(3396700,10878904,945706,1254682,462859,3759427,7208842)]),dt(["electrouzi","Electro Uzi","energy","Legendary","Skin Case 2","Arc-welded micro-SMG with a live blue capacitor window.",["#63d7ff","#0c2c52"],"circuit",ht(2664928,10217727,744586,1058872,463129,4153464,6543359)]),dt(["voidpistols","Void Pistols","energy","Legendary","Skin Case 2","Two black-hole muzzles ringed in violet event light.",["#c799ff","#1f0a39"],"cosmic",ht(9195488,14468351,4332673,1445668,525582,5194081,13081087)]),dt(["singularity","Singularity","energy","Legendary","Skin Case","A miniature accretion disc suspended in a graphite frame.",["#ffb36b","#25130a"],"cosmic",ht(14976824,16765601,8208142,2169370,788744,6179394,16757611)]),dt(["boxinggloves","Boxing Gloves","fists","Rare","Skin Case","Oversized championship leather with white laces.",["#ff5e5e","#3d0e15"],"stripes",ht(14039110,16751518,7608098,16050148,12298149,10915468,16735838)]),dt(["brassknuckles","Brass Knuckles","fists","Common","Skin Case 2","Polished brass over bare knuckle steel.",["#f2cd70","#3d2e0b"],"gold",ht(13017406,16770721,7098380,1907480,789001,7628878,15912304)]),dt(["fistsofhurt","Fists Of Hurt","fists","Rare","Skin Case 3","Black hand wraps, red stitching, pure bad intentions.",["#ff6b52","#290d08"],"camo",ht(14240565,16753035,7215630,1840920,657160,5981768,16739154)]),dt(["chancla","Chancla","knife","Common","Skin Case","The legendary flying sandal. Rubber sole, woven strap.",["#d7b98b","#3b2a18"],"stripes",ht(11570008,15059356,6177830,9399106,5059872,7493693,14137739)]),dt(["aces","Aces","knife","Rare","Skin Case","Card-sharp daggers with redback pips and a black edge.",["#ff5f76","#2b0a13"],"arcade",ht(14039640,16751276,7476266,15985117,12036506,10917512,16736118)]),dt(["balisong","Balisong","knife","Legendary","Skin Case 3","Butterfly knife in mirror steel with an iridescent pivot.",["#c7e3ff","#24334d"],"marble",ht(10337243,15792383,5072516,15134197,11187650,14082540,13100031)]),dt(["karambit","Karambit","knife","Legendary","Skin Case 2","Curved talon blade, carbon-weave handle, coral inlay.",["#ff8874","#371116"],"camo",ht(14243651,16757410,7742746,2106922,790546,5397601,16746612)]),dt(["saber","Saber","knife","Legendary","Skin Case","Arena-clean cutlass with a gold guard and blue plasma fuller.",["#7dd3ff","#111f45"],"neon",ht(4169440,12118527,1398663,15068664,11385032,12175061,8246271)]),dt(["whoopee","Whoopee Cushion","grenade","Legendary","Skin Case","Rubber gag grenade. Yes, it makes the sound.",["#f5e56e","#3b3713"],"bubbles",ht(14074685,16774561,7563796,14140514,9404987,9997134,16115054)]),dt(["discoball","Disco Ball","grenade","Legendary","Skin Case","Mirrored facets that spray light on detonation.",["#d6a8ff","#24103b"],"arcade",ht(11364576,15256831,6105228,14212840,10266037,13095132,14067967)]),dt(["fireworkgun","Firework Gun","grenade","Legendary","Skin Case","A pocket fireworks show with a gold-launch casing.",["#ff8c5c","#3c0e1a"],"flames",ht(14703157,16757903,8331536,1909555,724503,4871016,16747612)]),dt(["lightbulb","Lightbulb","grenade","Common","Skin Case 3","A filament-filled flash in a glass shell.",["#fff3a6","#4d3e12"],"neon",ht(15784026,16777154,9204760,16774847,12759667,11774072,16774054)]),dt(["camera","Camera","grenade","Legendary","Skin Case 2","Flashbang rigged from a vintage camera body.",["#d7dde8","#242936"],"digital",ht(11450566,16777215,5661041,2435894,1053724,6384506,14147048)])],Z2={"Assault Rifle":"assault","Burst Rifle":"burst",Sniper:"sniper",Bow:"sniper",Crossbow:"sniper",Slingshot:"sniper",Shotgun:"shotgun",Shorty:"shotgun",Handgun:"handgun",Exogun:"handgun","Freeze Ray":"handgun","Flare Gun":"handgun",Revolver:"revolver","Energy Pistols":"energy","Energy Rifle":"energy",Distortion:"energy",Minigun:"energy",Flamethrower:"energy","Paintball Gun":"energy",Uzi:"energy",Grappler:"energy",Warper:"energy",Wildcat:"energy",Fists:"fists","Battle Axe":"knife",Chainsaw:"knife",Daggers:"knife",Katana:"knife",Knife:"knife",Maul:"knife",Scythe:"knife",Spear:"knife",Gunblade:"knife",Trowel:"knife",Grenade:"grenade",Flashbang:"grenade","Smoke Grenade":"grenade",Molotov:"grenade","Grenade Launcher":"grenade",RPG:"grenade",Satchel:"grenade","Subspace Tripmine":"grenade","Jump Pad":"grenade",Medkit:"grenade","Riot Shield":"grenade","War Horn":"grenade",Warpstone:"grenade",Spray:"grenade",Permafrost:"handgun"},Fu={Common:["none","stripes","camo","bubbles"],Rare:["camo","stripes","digital","circuit","bubbles","hex"],Legendary:["gold","neon","marble","cosmic","circuit","flames","arcade","digital","hex"]},zu=["Cold-forged","Hand-lacquered","Factory-fresh","Battle-worn","Custom-shop","Tournament-grade","Black-market","Museum-piece","Prototype","Arena-issue"],Kn=i=>i.toLowerCase().replace(/[^a-z0-9]/g,"");function Fo(i){let e=2166136261;for(let t=0;t<i.length;t++)e^=i.charCodeAt(t),e=Math.imul(e,16777619);return e>>>0}function mi(i,e,t){const n=(i%360+360)%360,s=Math.max(0,Math.min(100,e))/100,a=Math.max(0,Math.min(100,t))/100,r=(1-Math.abs(2*a-1))*s,o=r*(1-Math.abs(n/60%2-1)),l=a-r/2;let c=0,h=0,d=0;return n<60?[c,h,d]=[r,o,0]:n<120?[c,h,d]=[o,r,0]:n<180?[c,h,d]=[0,r,o]:n<240?[c,h,d]=[0,o,r]:n<300?[c,h,d]=[o,0,r]:[c,h,d]=[r,0,o],(Math.round((c+l)*255)<<16|Math.round((h+l)*255)<<8|Math.round((d+l)*255))>>>0}function lp(i,e,t){const n=`${i}${Kn(e).slice(0,40)||"finish"}`;let s=n,a=2;for(;t.has(s);)s=`${n}${a++}`;return t.add(s),s}const J2=new Set(nl.map(i=>i.id)),cp=new Map,Bu=new Map(nl.map(i=>[Kn(i.name),i]));function Q2(i){const e=Fo(`${i.caseNo}:${i.name}`),t=e%360,n=Fu[i.rarity][e%Fu[i.rarity].length],s=zu[(e>>>9)%zu.length],a=i.caseNo===1?"Skin Case":`Skin Case ${i.caseNo}`;return dt([lp("",i.name,J2),i.name,Z2[i.weapon]??"assault",i.rarity,a,`${s} ${n==="none"?"satin":n} finish. RIVALS ${i.weapon} skin, rebuilt for the Arena.`,[`hsl(${t} 82% 62%)`,`hsl(${(t+38)%360} 66% 11%)`],n,ht(mi(t,68,54),mi(t,85,74),mi(t,61,27),mi((t+24)%360,58,66),mi((t+24)%360,46,38),mi((t+205)%360,25,42),mi((t+58)%360,92,64)),"CASE DROP"])}for(const i of op){const e=`${i.caseNo}|${Kn(i.name)}`;let t=Bu.get(Kn(i.name));t||(t=Q2(i),Bu.set(Kn(i.name),t),nl.push(t)),cp.set(e,t)}function Xl(i){return op.filter(e=>e.caseNo===i).map(e=>{const t=cp.get(`${i}|${Kn(e.name)}`);if(!t)throw new Error(`Missing case skin: case ${i} / ${e.name}`);return{skinId:t.id,rarity:e.rarity}})}const eS={assault:"Glorious Assault Rifle",sniper:"Glorious Sniper",shotgun:"Glorious Shotgun",burst:"Glorious Burst Rifle",handgun:"Glorious Handgun",revolver:"Glorious Revolver",energy:"Glorious Energy Pistols",fists:"Glorious Fists",knife:"Glorious Knife",grenade:"Glorious Grenade"},tS=el.map(i=>dt([`glorious_${i}`,eS[i],i,"Legendary","Glorious","The end of the contract: white marble, gold seams and a live arena crest.",["#ffe29a","#6b4a0b"],"gold",ht(15120703,16773565,9067538,16052452,13222061,14208954,16765803),"WEAPON MASTERY"])),Wt=(i,e,t,n,s,a,r,o,l="WRAP BOX")=>({id:i,name:e,rarity:t,pattern:n,body:s,accent:a,glow:r,gradient:o,source:l}),Vi=[Wt("beige","Beige","Common","none",12102288,8352089,14207924,["#d8cbb4","#827258"],"GRENADE CONTRACT"),Wt("blue","Blue","Common","none",4159940,1916530,8372735,["#7fc1ff","#1d3e72"],"CONTRACT"),Wt("classic","Classic","Common","stripes",15196885,12562054,16767370,["#fff4dc","#a88d58"],"DAILY SHOP"),Wt("carbon","Carbon Fiber","Rare","camo",2435890,5068899,9414072,["#5c6a76","#151a1f"],"WRAP BOX 2"),Wt("chrome","Chrome","Rare","marble",15265267,10135736,16777215,["#ffffff","#7f8c9b"],"WRAP BOX"),Wt("damascus","Damascus","Rare","marble",5002853,9148843,13162732,["#a8b8ca","#2f3742"],"WRAP BOX"),Wt("blackdamascus","Black Damascus","Rare","marble",1843238,4937058,10465478,["#66727f","#090b0e"],"DAILY SHOP"),Wt("geometric","Geometric","Rare","digital",2572395,5934793,9361663,["#7bc2ff","#10233f"],"PIXEL BUNDLE"),Wt("groove","Groove","Rare","arcade",7220073,14047925,16753125,["#ff8bdd","#391535"],"DAILY SHOP"),Wt("sea","Sea Glass","Rare","bubbles",6930354,3112312,12582128,["#b7fff3","#256b66"],"EVENT"),Wt("sleet","Sleet","Rare","frost",10401999,5270148,14808575,["#e8f8ff","#4f6b86"],"WRAP BOX"),Wt("cardinal","Cardinal","Rare","stripes",10362411,13653083,16754085,["#ff7a82","#4b0a10"],"WRAP BOX 2"),Wt("encrypt","Encrypt","Rare","digital",2050616,5358732,9306048,["#7cffc0","#0e2a20"],"WRAP BOX 2"),Wt("amber","Amber","Legendary","gold",13072414,16761948,16770728,["#ffd37a","#6b3a07"],"WRAP BOX"),Wt("arabesque","Arabesque","Legendary","marble",2640990,13150042,16770979,["#ffe8b0","#173340"],"WRAP BOX"),Wt("a5","A5","Legendary","digital",3485007,11115504,14735359,["#c9bcff","#1b162d"],"WRAP BOX"),Wt("empress","Empress","Legendary","gold",7020344,16762975,16771760,["#ffd985","#3a0b1b"],"SHOP"),Wt("glass","Glass","Legendary","frost",12183794,7321801,15269375,["#e3ffff","#5c9ba9"],"CONTRACT"),Wt("greenflame","Greenflame","Legendary","flames",1980962,6815611,12779448,["#8aff9c","#0d1c10"],"CANDY BUNDLE"),Wt("greensparkle","Green Sparkle","Legendary","stars",2178346,8191896,14745572,["#b6ffc5","#102116"],"WRAP BOX 3"),Wt("gold","Gold","Legendary","gold",12092958,16768112,16773304,["#ffe79c","#6b4c08"],"2,000 ELIMINATIONS"),Wt("diamond","Diamond","Legendary","stars",10479615,5417433,15793919,["#eaffff","#35738f"],"5,000 ELIMINATIONS"),Wt("darkmatter","Dark Matter","Mythical","cosmic",1511457,7751352,14268671,["#b184ff","#08040d"],"40,000 ELIMINATIONS"),Wt("splattered","Splattered","Mythical","camo",2759212,16731019,16753095,["#ff6b9e","#1a0b17"],"250 KEYS")],nS={Common:["none","stripes","camo","bubbles"],Rare:["camo","stripes","digital","circuit","bubbles","hex","marble"],Legendary:["gold","neon","marble","cosmic","flames","arcade","digital","frost"],Mythical:["cosmic","stars","gold","flames","hex"]},iS=new Set(Vi.map(i=>i.id)),sS=new Set(Vi.map(i=>Kn(i.name))),aS=new Map(Th.map(i=>[Kn(i.name),i.rarity]));for(const i of Vi){const e=aS.get(Kn(i.name));e&&(i.rarity=e)}function rS(i){const e=i.toLowerCase();if(e.includes("wrap box")){const t=i.match(/Wrap Box\s*(\d+)?/i);return t?.[1]?`WRAP BOX ${t[1]}`:"WRAP BOX 1"}return e.includes("contract")?"WEAPON CONTRACT":e.includes("season pass")?"SEASON PASS":e.includes("bundle")?"BUNDLE":e.includes("shop")?"DAILY SHOP":"RIVALS EVENT"}function oS(i){const e=Fo(i.name),t=e%360,n=nS[i.rarity],s=n[(e>>>7)%n.length],a=i.rarity==="Common"?36:i.rarity==="Rare"?55:i.rarity==="Legendary"?72:82,r=i.rarity==="Mythical"?55:i.rarity==="Legendary"?48:42;return{id:lp("wrap_",i.name,iS),name:i.name,rarity:i.rarity,pattern:s,body:mi(t,a,34),accent:mi((t+45)%360,Math.min(90,a+18),r),glow:mi((t+70)%360,88,65),gradient:[`hsl(${t} ${Math.min(95,a+20)}% ${r+12}%)`,`hsl(${(t+38)%360} ${a}% 10%)`],source:rS(i.source)}}for(const i of Th)sS.has(Kn(i.name))||Vi.push(oS(i));const br=new Map(Vi.map(i=>[i.id,i]));function Na(i){return i?br.get(i):void 0}const da=[{id:"case1",name:"SKIN CASE",short:"CASE 1",tagline:"The original 49-skin permanent case. Every RIVALS Skin Case finish, rebuilt for the Arena loadout.",priceRobux:249,priceTickets:10,accent:"#ffc531",gradient:["#f2c35c","#5b3a08"],pool:Xl(1)},{id:"case2",name:"SKIN CASE 2",short:"CASE 2",tagline:"The second 48-skin permanent pool: Augmented Rifle, Void Pistols, Hyper Sniper, Hyper Shotgun and more.",priceRobux:249,priceTickets:10,accent:"#7df9ff",gradient:["#7df9ff","#103b55"],pool:Xl(2)},{id:"case3",name:"SKIN CASE 3",short:"CASE 3",tagline:"The third 48-skin permanent pool: Event Horizon, Money Gun, Balisong, Peppergun and more.",priceRobux:249,priceTickets:10,accent:"#c084fc",gradient:["#c084fc","#2a1048"],pool:Xl(3)}],ur=724,Xc=5,lS=new Map(Vi.map(i=>[Kn(i.name),i.id]));function Kl(i){const e=Th.filter(n=>i===1&&n.source==="Unboxed from the Wrap Box"||n.source===`Unboxed from the Wrap Box ${i}`).map(n=>lS.get(Kn(n.name))).filter(n=>!!n),t={Common:0,Rare:0,Legendary:0,Mythical:0};for(const n of e){const s=Na(n);s&&t[s.rarity]++}return{id:`box${i}`,name:`WRAP BOX ${i}`,short:`BOX ${i}`,keys:Xc,pool:e,chance:e.length>0?100/e.length:0,counts:t,accent:["#64d2ff","#c084fc","#ff6b8a"][i-1],gradient:[["#64d2ff","#1e3a5f"],["#c084fc","#3b1e5f"],["#ff6b8a","#5f1e2e"]][i-1]}}const pa=[Kl(1),Kl(2),Kl(3)],cS=new Map(pa.map(i=>[i.id,i]));function hp(i){return i?cS.get(i):void 0}const hS=new Map(da.map(i=>[i.id,i]));function Co(i){return i?hS.get(i):void 0}const dp=[{rarity:"Common",chance:60},{rarity:"Rare",chance:30},{rarity:"Legendary",chance:10}];function dS(){return dp.reduce((i,e)=>({...i,[e.rarity]:e.chance}),{Common:0,Rare:0,Legendary:0})}function uS(i,e=Math.random){let t=e()*100,n="Legendary";for(const r of dp){if(t<r.chance){n=r.rarity;break}t-=r.chance}const s=i.pool.filter(r=>r.rarity===n),a=s.length>0?s:i.pool;return a[Math.min(a.length-1,Math.floor(e()*a.length))].skinId}function up(i="box1",e=Math.random){const t=hp(i)??pa[0],n=t.pool[Math.min(t.pool.length-1,Math.floor(e()*t.pool.length))];return Na(n)??Vi[0]}const zo=8,ca=[...Vi].sort((i,e)=>Fo(`${i.id}|shop`)%100003-Fo(`${e.id}|shop`)%100003||i.id.localeCompare(e.id));function Kc(i){return i==="Mythical"?16:i==="Legendary"?8:i==="Rare"?4:2}function jc(i,e=zo){const[t,n,s]=i.split("-").map(Number),r=((Number.isFinite(t)&&Number.isFinite(n)&&Number.isFinite(s)?Math.floor(Date.UTC(t,n-1,s)/864e5):0)*zo%ca.length+ca.length)%ca.length;return Array.from({length:Math.min(e,ca.length)},(o,l)=>ca[(r+l)%ca.length])}const Zc=10,ma=[0,140,320,560,900,1340,1900,2600,3500,4700],fp={assault:"carbon",sniper:"sleet",shotgun:"cardinal",burst:"encrypt",handgun:"chrome",revolver:"damascus",energy:"geometric",fists:"amber",knife:"blackdamascus",grenade:"greenflame"},pp={assault:"gold",sniper:"diamond",shotgun:"empress",burst:"a5",handgun:"glass",revolver:"arabesque",energy:"greensparkle",fists:"darkmatter",knife:"splattered",grenade:"greenflame"},fS=new Set(["fists","knife"]),pS=fp,mS=pp,gS=Object.fromEntries(el.map(i=>{const e=fS.has(i),t=br.get(pS[i]),n=br.get(mS[i]),s=a=>e?Math.max(1,Math.round(a/2)):a;return[i,[{id:"p5m",track:"playtime",threshold:300,label:"5 MINUTES PLAYED",rewardLabel:"1 KEY",kind:"keys",amount:1},{id:"p20m",track:"playtime",threshold:1200,label:"20 MINUTES PLAYED",rewardLabel:"CHARM CAPSULE · +2 KEYS",kind:"keys",amount:2},{id:"p1h",track:"playtime",threshold:3600,label:"1 HOUR PLAYED",rewardLabel:t?.name.toUpperCase()??"WEAPON WRAP",kind:"wrap",amount:1,wrapId:t?.id},{id:"p6h",track:"playtime",threshold:21600,label:"6 HOURS PLAYED",rewardLabel:"CHARM CAPSULE · +3 KEYS",kind:"keys",amount:3},{id:"p12h",track:"playtime",threshold:43200,label:"12 HOURS PLAYED",rewardLabel:"WRAP BOX 1",kind:"wrapbox",amount:1,boxId:"box1"},{id:"p24h",track:"playtime",threshold:86400,label:"24 HOURS PLAYED",rewardLabel:n?.name.toUpperCase()??"SECOND WRAP",kind:"wrap",amount:1,wrapId:n?.id},{id:"p48h",track:"playtime",threshold:172800,label:"48 HOURS PLAYED",rewardLabel:"WRAP BOX 2",kind:"wrapbox",amount:1,boxId:"box2"},{id:"p72h",track:"playtime",threshold:259200,label:"72 HOURS PLAYED",rewardLabel:"CHIBI CHARM · +10 KEYS",kind:"keys",amount:10},{id:"k5",track:"elims",threshold:s(5),label:`${s(5)} ELIMINATIONS`,rewardLabel:"1 KEY",kind:"keys",amount:1},{id:"k20",track:"elims",threshold:s(20),label:`${s(20)} ELIMINATIONS`,rewardLabel:"CHARM CAPSULE · +2 KEYS",kind:"keys",amount:2},{id:"k100",track:"elims",threshold:s(100),label:`${s(100)} ELIMINATIONS`,rewardLabel:"CHARM CAPSULE · +3 KEYS",kind:"keys",amount:3},{id:"k250",track:"elims",threshold:s(250),label:`${s(250)} ELIMINATIONS`,rewardLabel:"WRAP BOX 1",kind:"wrapbox",amount:1,boxId:"box1"},{id:"k2k",track:"elims",threshold:s(2e3),label:`${s(2e3).toLocaleString()} ELIMINATIONS`,rewardLabel:"GOLD WRAP",kind:"wrap",amount:1,wrapId:"gold"},{id:"k10k",track:"elims",threshold:s(1e4),label:`${s(1e4).toLocaleString()} ELIMINATIONS`,rewardLabel:"DIAMOND WRAP",kind:"wrap",amount:1,wrapId:"diamond"},{id:"k20k",track:"elims",threshold:s(2e4),label:`${s(2e4).toLocaleString()} ELIMINATIONS`,rewardLabel:"MIDAS TOUCH · +15 KEYS",kind:"keys",amount:15},{id:"k30k",track:"elims",threshold:s(3e4),label:`${s(3e4).toLocaleString()} ELIMINATIONS`,rewardLabel:"DIAMOND HANDS · +20 KEYS",kind:"keys",amount:20},{id:"k40k",track:"elims",threshold:s(4e4),label:`${s(4e4).toLocaleString()} ELIMINATIONS`,rewardLabel:"DARK MATTER WRAP",kind:"wrap",amount:1,wrapId:"darkmatter"}]]}));function mp(i){return gS[i]??[]}function yS(i,e){return mp(i).find(t=>t.id===e)}const fi=(i,e,t,n,s)=>({level:i,label:e,kind:t,amount:n,id:s}),gp=Object.fromEntries(el.map(i=>{const e=br.get(fp[i]),t=br.get(pp[i]);return[i,[fi(1,"5 MINUTES PLAYED · 1 KEY","keys",1),fi(2,"5 ELIMINATIONS · 1 KEY","keys",1),fi(3,"20 MINUTES PLAYED · 2 KEYS","keys",2),fi(4,"20 ELIMINATIONS · 25 R$","robux",25),fi(5,`1 HOUR PLAYED · ${e?.name.toUpperCase()??"WRAP"}`,"wrap",1,e?.id),fi(6,"100 ELIMINATIONS · 3 KEYS","keys",3),fi(7,"12 HOURS PLAYED · 2 KEYS","keys",2),fi(8,`24 HOURS PLAYED · ${t?.name.toUpperCase()??"RARE WRAP"}`,"wrap",1,t?.id),fi(9,"250 ELIMINATIONS · 5 KEYS","keys",5),fi(10,`72 HOURS PLAYED · GLORIOUS ${i.toUpperCase()}`,"skin",1,`glorious_${i}`)]]}));function yp(i,e){const t=Number.isFinite(i)?Math.max(0,i):0,n=Number.isFinite(e)?Math.max(0,e):0;return Math.floor(t*25+n/60)}function vp(i){let e=1;for(let t=0;t<ma.length;t++)i>=ma[t]&&(e=t+1);return Math.min(Zc,e)}function vS(i,e){const t=yp(i,e),n=vp(t),s=ma[n-1]??0,a=ma[n]??ma[ma.length-1],r=Math.max(0,t-s),o=n>=Zc?Math.max(1,r):Math.max(1,a-s);return{level:n,points:t,into:r,need:o,fraction:n>=Zc?1:Math.min(1,r/o)}}const En=(i,e,t,n,s,a,r)=>({gold:i,goldLight:e,goldDark:t,ceramic:n,ceramicShade:s,metal:a,glow:r}),bp=[{id:"standard",name:"Standard Issue",collection:"Arena I",rarity:"Standard",price:0,currency:"coins",tagline:"The white-and-gold loadout every recruit starts with.",gradient:["#f3ca62","#8a6213"],palette:En(14264110,15977058,10252312,15921386,14078922,13225170,9133302)},{id:"ion",name:"Ion Prime",collection:"Cloudbreak",rarity:"Epic",price:0,currency:"tickets",tagline:"Charged cyan plating with a reactor-blue core.",gradient:["#7df9ff","#0b5d8a"],passOnly:!0,palette:En(2078671,9106687,682630,14678527,11132906,10480119,2282478)},{id:"toxic",name:"Toxic Wave",collection:"Cloudbreak",rarity:"Epic",price:0,currency:"tickets",tagline:"Hazard lime over gunmetal. Do not lick the magazine.",gradient:["#c9ff4d","#2f4f0b"],passOnly:!0,palette:En(8827685,14221168,4876812,1844246,1185805,7305813,10741301)},{id:"aurora",name:"Aurora Shift",collection:"Cloudbreak",rarity:"Legendary",price:0,currency:"tickets",tagline:"Polar light caught in the plating: teal into violet.",gradient:["#5eead4","#7c3aed"],passOnly:!0,palette:En(3003583,10875880,1138265,2759242,1576748,9141449,9133302)},{id:"obsidian",name:"Obsidian Prime",collection:"Cloudbreak",rarity:"Legendary",price:0,currency:"tickets",tagline:"Blacked-out bodywork with molten gold seams. Tier 20.",gradient:["#f6d365","#1a1408"],passOnly:!0,palette:En(14725692,16769162,8016912,1316380,658192,4935514,16762161)},{id:"crimson",name:"Crimson Protocol",collection:"Redline",rarity:"Epic",price:130,currency:"tickets",tagline:"Arena red with a blacked-out receiver and hot seams.",gradient:["#ff5a5a","#5b0b0b"],palette:En(12853045,16739197,7999262,2363669,1181449,7033176,15680580)},{id:"void",name:"Voidlight",collection:"Redline",rarity:"Legendary",price:210,currency:"tickets",tagline:"Violet energy bleeding out of a matte-black shell.",gradient:["#a78bfa","#2b0b52"],palette:En(8141549,12891645,3871608,1773609,788244,5523566,9133302)},{id:"frost",name:"Frostline",collection:"Northwind",rarity:"Rare",price:70,currency:"tickets",tagline:"Ice-white ceramic with pale blue frosted steel.",gradient:["#dbeafe","#5b8fb9"],palette:En(10406376,15267583,6129312,16055295,12901610,13625074,6333946)},{id:"chrome",name:"Chromeheart",collection:"Northwind",rarity:"Epic",price:150,currency:"tickets",tagline:"Mirror-polished metal and white lacquer. Pure flex.",gradient:["#f8fafc","#64748b"],palette:En(12108492,16777215,7108484,16251387,14147043,15922680,10859715)},{id:"molten",name:"Molten Core",collection:"Forgeline",rarity:"Legendary",price:230,currency:"tickets",tagline:"Cooled slag armour with live orange cracks.",gradient:["#ff9d3f","#4a1503"],palette:En(12736282,16757084,7351560,2365974,1182730,7231304,16347926)},{id:"midnight",name:"Midnight Ops",collection:"Nightfall",rarity:"Rare",price:1600,currency:"coins",tagline:"Flat navy, dead-quiet steel, no reflections to give you away.",gradient:["#334155","#0b1120"],palette:En(5139087,8232128,2504783,1712688,856860,4017249,3718648)},{id:"ronin",name:"Neon Ronin",collection:"Nightfall",rarity:"Epic",price:2400,currency:"coins",tagline:"Magenta neon on lacquered black. Loud in every sense.",gradient:["#f472b6","#3b0764"],palette:En(14362487,16748231,7346766,1642528,722447,5981273,15485081)},{id:"starfall",name:"Starfall",collection:"Nightfall",rarity:"Epic",price:2600,currency:"coins",tagline:"Indigo anodised body with a cold silver starline.",gradient:["#818cf8","#1e1b4b"],palette:En(5195493,10859772,3025542,1316398,592407,7370900,6514417)},{id:"cloud",name:"Cloudbreaker",collection:"Arena I",rarity:"Rare",price:1400,currency:"coins",tagline:"Sky-white body with the arena sunset in the trim.",gradient:["#fef3c7","#7cc4f2"],palette:En(14721852,16769697,10119702,16186367,13624561,13229288,16762161)}],As=[...bp,...nl,...tS],Hu=new Map(As.map(i=>[i.id,i])),xp="standard";function Dt(i){return i&&Hu.get(i)||Hu.get(xp)}function Tn(i){switch(i){case"Legendary":return"#ffc531";case"Mythical":return"#ff6b8a";case"Common":return"#cbd5e1";case"Epic":return"#c084fc";case"Rare":return"#64d2ff";default:return"#cbd5e1"}}const An=20,ts=400,bS={5:"ion",10:"toxic",15:"aurora",20:"obsidian"};function xS(){const i=[];for(let e=1;e<=An;e++){const t=bS[e];if(t){const a=Dt(t);i.push({tier:e,kind:"skin",amount:1,skinId:t,label:a.name});continue}const n=e%2===0,s=n?20+e*2:140+e*15;i.push({tier:e,kind:n?"tickets":"coins",amount:s,label:n?`${s} SKIN TICKETS`:`${s} COINS`})}return i}const lr=xS();function Ah(i){const e=Number.isFinite(i)?Math.max(0,i):0;return Math.min(An,Math.floor(e/ts)+1)}function Gu(i){const e=Number.isFinite(i)?Math.max(0,i):0,t=Math.min(e,An*ts),n=Ah(t),s=t>=An*ts,a=s?ts:t%ts;return{tier:n,into:a,need:ts,fraction:s?1:a/ts,total:t}}function Jc(i){return lr.find(e=>e.tier===i)}const SS=18,Rh=150,Sp=55;function Ui(i=new Date){const e=i.getFullYear(),t=String(i.getMonth()+1).padStart(2,"0"),n=String(i.getDate()).padStart(2,"0");return`${e}-${t}-${n}`}function MS(i=new Date){const e=new Date(i.getFullYear(),i.getMonth(),i.getDate()+1,0,0,0,0);return Math.max(0,e.getTime()-i.getTime())}function _S(i){const e=Math.max(0,Math.floor(i/1e3)),t=Math.floor(e/3600),n=Math.floor(e%3600/60),s=e%60;return`${String(t).padStart(2,"0")}:${String(n).padStart(2,"0")}:${String(s).padStart(2,"0")}`}function wS(i){let e=2166136261;for(let t=0;t<i.length;t++)e^=i.charCodeAt(t),e=Math.imul(e,16777619);return e>>>0}function ES(i){let e=i>>>0;return()=>{e=e+1831565813>>>0;let t=e;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}}const Mp=4,TS=bp.filter(i=>!i.passOnly&&i.id!==xp).map(i=>i.id);function _p(i){const e=ES(wS(`rivals-shop:${i}`)),t=[...TS],n=[];for(;n.length<Mp&&t.length>0;){const s=Math.floor(e()*t.length);n.push(t.splice(s,1)[0])}return n}const Wu={tickets:30,coins:150};function wp(i,e,t){const n=new Date(`${i}T12:00:00`);n.setDate(n.getDate()-1);const s=e===Ui(n),a=Number.isFinite(t)?Math.max(0,Math.floor(t)):0,r=s?Math.min(7,a+1):1;return{tickets:Wu.tickets+(r-1)*10,coins:Wu.coins+(r-1)*50,streak:r}}function Jt(i){return Number.isFinite(i)?i>=1e6?`${(i/1e6).toFixed(1)}M`:i>=1e4?`${(i/1e3).toFixed(1)}K`:Math.floor(i).toLocaleString("en-US"):"0"}class AS{renderer;scene=new qo;camera=new Cn(30,1.4,.01,40);turntable=new Oe;rimLight;environment;host=null;observer=null;model=null;key="";modelWidth=.9;modelHeight=.4;raf=0;last=0;clock=0;constructor(){this.renderer=new Wf({antialias:!0,alpha:!0,powerPreference:"low-power"}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75)),this.renderer.setClearColor(0,0),this.renderer.outputColorSpace=zt,this.renderer.toneMapping=lh,this.renderer.toneMappingExposure=1.2,this.renderer.domElement.className="showcase-canvas",this.renderer.domElement.setAttribute("aria-hidden","true"),this.environment=RS(),this.scene.environment=this.environment,this.scene.add(this.turntable),this.scene.add(new qf(14216447,527121,1.55));const e=new va(16773852,3.2);e.position.set(2.4,3.4,3.2),this.scene.add(e);const t=new va(12577279,1.35);t.position.set(-2.6,1.9,2.8),this.scene.add(t),this.rimLight=new va(8837375,2.4),this.rimLight.position.set(-3.2,1.2,-2.4),this.scene.add(this.rimLight);const n=new yr(16757847,1.35,9,2);n.position.set(0,-.9,1.6),this.scene.add(n),this.camera.position.set(0,.12,2),this.camera.lookAt(0,0,0)}mount(e){this.host!==e&&(this.host=e,e.appendChild(this.renderer.domElement),this.observer?.disconnect(),this.observer=new ResizeObserver(()=>this.resize()),this.observer.observe(e),this.resize()),this.start()}show(e,t,n){const s=`${e}|${t.id}|${n?.id??""}`;if(s===this.key&&this.model)return!0;try{const a=Wx(e,t,n),r=new ls().setFromObject(a.group),o=r.getCenter(new E),l=r.getSize(new E),c=Math.max(l.x,l.y,l.z)||1,h=1.15;this.modelWidth=(Math.abs(l.x*Math.cos(h))+Math.abs(l.z*Math.sin(h)))/c,this.modelHeight=l.y/c;const d=1/c;return a.group.scale.setScalar(d),a.group.position.copy(o).multiplyScalar(-d),a.group.rotation.set(0,0,0),this.clearModel(),this.turntable.add(a.group),this.model=a,this.key=s,this.turntable.rotation.set(.05,-1.15,0),this.rimLight.color.setHex(n?n.glow:t.palette.glow),this.resize(),!0}catch(a){return console.warn("[armory] showcase unavailable",a),!1}}start(){this.raf||!this.host||(this.last=performance.now(),this.raf=requestAnimationFrame(this.tick))}stop(){this.raf&&(cancelAnimationFrame(this.raf),this.raf=0)}dispose(){this.stop(),this.observer?.disconnect(),this.observer=null,this.clearModel(),this.environment.dispose(),this.renderer.dispose(),this.renderer.domElement.remove(),this.host=null}tick=e=>{this.raf=requestAnimationFrame(this.tick);const t=Math.min((e-this.last)/1e3,.05);this.last=e,this.clock+=t,this.turntable.rotation.y=-1.15+Math.sin(this.clock*.42)*.34,this.turntable.rotation.x=.05+Math.sin(this.clock*.6)*.025,this.turntable.position.y=Math.sin(this.clock*.73)*.018,this.renderer.render(this.scene,this.camera)};resize(){if(!this.host)return;const e=Math.max(1,this.host.clientWidth),t=Math.max(1,this.host.clientHeight);this.renderer.setSize(e,t,!1);const n=e/t;this.camera.aspect=n;const a=this.host.classList.contains("wrap-stage-art")||this.host.classList.contains("wrap-unbox-art")?.8:.86,r=kt.degToRad(this.camera.fov)/2,o=this.modelWidth/a/(2*Math.tan(r)*n),l=this.modelHeight/.8/(2*Math.tan(r));this.camera.position.z=Math.max(.9,Math.max(o,l)),this.camera.updateProjectionMatrix()}clearModel(){this.model&&(this.turntable.remove(this.model.group),this.model.dispose(),this.model=null)}}function RS(){const i=document.createElement("canvas");i.width=512,i.height=256;const e=i.getContext("2d");if(e){const n=e.createLinearGradient(0,0,0,256);n.addColorStop(0,"#e9f6ff"),n.addColorStop(.34,"#6c8198"),n.addColorStop(.56,"#1a222d"),n.addColorStop(1,"#05080d"),e.fillStyle=n,e.fillRect(0,0,512,256),e.fillStyle="rgba(255, 244, 218, 0.95)",e.fillRect(44,34,118,48),e.fillStyle="rgba(151, 226, 255, 0.78)",e.fillRect(346,24,92,62),e.fillStyle="rgba(255, 184, 92, 0.45)",e.fillRect(208,148,84,26),e.fillStyle="rgba(255, 255, 255, 0.65)",e.fillRect(262,78,26,84)}const t=new _i(i);return t.mapping=ko,t.colorSpace=zt,t}const Be=i=>i.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`);function CS(i){return i>=7500?"PRIME":i>=1500?"DIAMOND":i>=250?"GOLD":i>=75?"SILVER":"BRONZE"}class PS{root;callbacks;settings;save;tab="play";lockerView="skins";lockerWeapon="all";wrapRarity="all";selectedCase="case1";selectedSkin="";selectedWrap="";caseFilter="all";wrapPanel="collection";clockTimer=0;toastTimer=0;unboxTick=0;unboxEl=null;unboxTimers=[];unboxKey=null;showcase=null;today=Ui();constructor(e,t,n,s){this.root=e,this.settings=t,this.save=n,this.callbacks=s,this.root.classList.add("home-root"),this.render(),this.bind(),this.clockTimer=window.setInterval(()=>this.tickClock(),1e3)}get coins(){return Number.isFinite(this.save.coins)?Math.max(0,Math.floor(this.save.coins)):0}get tickets(){return Number.isFinite(this.save.tickets)?Math.max(0,Math.floor(this.save.tickets)):0}get keys(){return Number.isFinite(this.save.keys)?Math.max(0,Math.floor(this.save.keys)):0}get robux(){return Number.isFinite(this.save.robux)?Math.max(0,Math.floor(this.save.robux)):0}get visibleWraps(){return this.wrapRarity==="all"?this.wraps:this.wraps.filter(e=>e.rarity===this.wrapRarity)}get wraps(){return Vi}owned(e){return this.save.ownedSkins.includes(e)||e==="standard"}shopIds(){return _p(this.today)}isBoughtToday(e){return this.save.shopDay===this.today&&this.save.shopBought.includes(e)}dailyAlreadyClaimed(){return this.save.dailyClaimed===this.today}nextClaimableTier(){const e=Ah(this.save.xp);for(const t of lr)if(t.tier<=e&&!this.save.claimedTiers.includes(t.tier))return t.tier;return null}skinEquipped(e){return e.weapon?this.save.equippedWeaponSkins?.[e.weapon]===e.id:this.save.equippedSkin===e.id}canAfford(e){return e.currency==="tickets"?this.tickets>=e.price:this.coins>=e.price}priceLabel(e){return`${Jt(e.price)} ${e.currency==="tickets"?"TICKETS":"COINS"}`}refresh(){this.today=Ui();const e=this.root.closest(".screen"),n=this.tab==="locker"||this.tab==="cases"?0:e?.scrollTop??0;this.render(),e&&(e.scrollTop=n)}setTab(e){if(this.tab===e){(e==="locker"||e==="cases")&&this.refresh();return}this.tab=e,e==="locker"&&(this.lockerView="skins"),this.refresh();const t=this.root.closest(".screen");t&&(t.scrollTop=0)}openArmory(e){e==="cases"?this.tab="cases":(this.tab="locker",this.lockerView=e),this.refresh();const t=this.root.closest(".screen");t&&(t.scrollTop=0)}render(){const e=Gu(this.save.xp),t=Dt(this.save.equippedSkin),n=this.tab==="locker"||this.tab==="cases";if(this.root.closest(".screen")?.classList.toggle("armory-screen",n),this.root.classList.toggle("armory-open",n),n){this.root.innerHTML=this.armoryHtml(),this.tickClock(),this.syncShowcase();return}this.showcase?.stop(),this.root.innerHTML=`
      ${this.topHtml(e.tier)}
      <div class="home-views">
        ${this.playHtml(t,e)}
        ${this.storeHtml()}
        ${this.passHtml(e)}
      </div>
      <footer class="home-foot">
        <span>FAN-MADE · ORIGINAL PROCEDURAL ART &amp; AUDIO · NOT AFFILIATED WITH ROBLOX OR RIVALS</span>
        <span>SEASON 01 · CLOUDBREAK <i>v2.0</i></span>
      </footer>
      <div class="home-toast" id="homeToast"></div>
    `,this.tickClock()}syncShowcase(){if(!this.unboxEl){if(this.tab!=="locker"){this.showcase?.stop();return}if(this.lockerView==="wraps"){const e=this.root.querySelector(".wrap-stage-art");if(!e){this.showcase?.stop();return}this.attachShowcase(e,"assault",Dt("standard"),this.activeWrap());return}if(this.lockerView==="skins"){const e=this.root.querySelector(".stage-weapon");if(!e){this.showcase?.stop();return}const t=this.activeSkin();this.attachShowcase(e,t.weapon??"assault",t);return}this.showcase?.stop()}}attachShowcase(e,t,n,s){try{this.showcase??=new AS,this.showcase.mount(e);const a=this.showcase.show(t,n,s);e.classList.toggle("has-showcase",a)}catch(a){console.warn("[armory] 3D stage unavailable",a),this.showcase?.stop()}}topHtml(e){const t=Gu(this.save.xp),n=(s,a)=>`<button type="button" data-home-tab="${s}" class="${this.tab===s?"on":""}">${a}</button>`;return`
      <header class="home-top">
        <div class="home-logo">RIV<span>Λ</span>LS<em>WEB</em></div>
        <nav class="home-nav" aria-label="Lobby sections">
          ${n("play","PLAY")}
          ${n("locker","LOCKER")}
          ${n("store","STORE")}
          ${n("cases","CASES")}
          ${n("pass","PASS")}
        </nav>
        <div class="home-wallet">
          <span class="wallet-pill keys" title="Keys — main currency">${Ss()}<b>${Jt(this.keys)}</b></span>
          <span class="wallet-pill robux" title="R$ — earned by playing, case currency">${ha()}<b>${Jt(this.robux)}</b></span>
          <span class="wallet-pill tickets" title="Skin tickets">${er()}<b>${Jt(this.tickets)}</b></span>
          <button type="button" class="home-level" data-home-tab="pass" title="Arena Pass progress">
            <span class="home-level-ring">${e}</span>
            <span class="home-level-copy">
              <b>${Be(this.save.name||"PLAYER")}</b>
              <i>LV ${e} · ${t.into}/${t.need} XP</i>
            </span>
          </button>
        </div>
      </header>`}playHtml(e,t){const n=this.nextClaimableTier(),s=n?Jc(n):void 0,a=wp(this.today,this.save.dailyClaimed,this.save.loginStreak),r=this.shopIds(),o=CS(this.save.elims),l=r.slice(0,4).map(c=>{const h=Dt(c);return`<div class="mini-offer">
          <span class="mini-swatch" style="--s1:${h.gradient[0]};--s2:${h.gradient[1]}">${Rn("assault",24)}</span>
          <div><b>${Be(h.name)}</b><i>${this.owned(c)?"OWNED":this.priceLabel(h)}</i></div>
        </div>`}).join("");return`
      <section class="home-view ${this.tab==="play"?"on":""}" data-view="play">
        <div class="play-grid">
          <div class="play-main">
            <div class="season-line">
              <span class="season-chip">SEASON 01</span>
              <b>CLOUDBREAK</b>
              <i>20-tier Arena Pass · daily rotating store</i>
            </div>

            <button type="button" class="hero-mode" data-act="duel">
              <img class="hero-mode-img" src="./art/home-bg.jpg" alt="" />
              <span class="hero-mode-glow"></span>
              <span class="hero-mode-copy">
                <span class="eyebrow">RANKED · FIRST TO 5</span>
                <strong>ARENA<br />DUEL</strong>
                <em>Mirrored balcony spawns. One floating Arena. Slide-jump, air-tuck and scope on the same loadout.</em>
                <span class="hero-play">PLAY <i>▶</i></span>
              </span>
              <span class="hero-mode-meta">
                <small>YOUR RANK</small>
                <b>${o}</b>
                <small>WIN REWARD</small>
                <strong>+${Rh} XP</strong>
              </span>
            </button>

            <div class="mode-duo">
              <button type="button" class="mode-tile" data-act="play">
                <span class="mode-ico">◎</span>
                <span class="mode-tile-copy"><b>TRAINING RANGE</b><i>Free aim, movement tech, endless bots</i></span>
                <em>ENTER</em>
              </button>
              <button type="button" class="mode-tile" data-act="online">
                <span class="mode-ico">⇄</span>
                <span class="mode-tile-copy"><b>ONLINE 1V1</b><i>Direct P2P or relay · static-host ready</i></span>
                <em>CONNECT</em>
              </button>
            </div>

            <div class="quick-row">
              <button type="button" data-act="loadout"><b>LOADOUT</b><i>4 slots · 10 weapons</i></button>
              <button type="button" data-home-tab="cases"><b>SKIN CASES</b><i>249 R$ · 10 tickets</i></button>
              <button type="button" data-act="theatre"><b>THEATRE</b><i>Saved match replays</i></button>
              <button type="button" data-act="settings"><b>SETTINGS</b><i>FOV · sense · crosshair</i></button>
            </div>
          </div>

          <div class="agent-card">
            <img src="./art/home-agent.jpg" alt="Equipped agent render" />
            ${e.id==="standard"?"":`<div class="agent-tint" style="background:linear-gradient(160deg, ${e.gradient[0]} 0%, ${e.gradient[1]} 100%)"></div>`}
            <div class="agent-shade"></div>
            <div class="agent-copy">
              <span>EQUIPPED OPERATOR</span>
              <b>${Be(e.name)}</b>
              <i style="color:${Tn(e.rarity)}">${e.rarity.toUpperCase()} · ${Be(e.collection)}</i>
              <em>${Be(e.tagline)}</em>
              <div class="agent-actions">
                <button type="button" data-home-tab="locker">LOCKER</button>
                <button type="button" data-home-tab="store">STORE</button>
              </div>
            </div>
          </div>

          <aside class="home-side">
            <div class="side-card pass-mini">
              <header><span>ARENA PASS</span><b>TIER ${t.tier}</b></header>
              <div class="pass-bar"><i style="width:${Math.round(t.fraction*100)}%"></i></div>
              <div class="pass-xp">
                <span>${t.tier>=An?"SEASON COMPLETE":`${t.into} / ${t.need} XP`}</span>
                <span>${An-t.tier>0?`${An-t.tier} TIERS LEFT`:"MAX TIER"}</span>
              </div>
              ${s&&n?`<div class="pass-next">
                      ${qu(s)}
                      <div><span>TIER ${n} READY</span><b>${Be(s.label)}</b></div>
                      <button type="button" data-act="claim-tier" data-tier="${n}">CLAIM</button>
                    </div>`:t.tier>=An?`<div class="pass-next empty"><div><span>SEASON COMPLETE</span><b>ALL ${An} TIERS CLAIMED</b></div></div>`:`<div class="pass-next empty"><div><span>NEXT AT TIER ${Math.min(An,t.tier+1)}</span><b>${Be(Jc(Math.min(An,t.tier+1))?.label??"MAXED")}</b></div></div>`}
              <button type="button" class="side-link" data-home-tab="pass">VIEW ALL ${An} TIERS →</button>
            </div>

            <div class="side-card shop-mini">
              <header><span>DAILY STORE</span><b data-countdown>--:--:--</b></header>
              <div class="mini-offers">${l}</div>
              <button type="button" class="side-link" data-home-tab="store">OPEN STORE →</button>
            </div>

            <button type="button" class="daily-claim ${this.dailyAlreadyClaimed()?"claimed":""}" data-act="claim-daily" ${this.dailyAlreadyClaimed()?"disabled":""}>
              <span class="daily-claim-glow"></span>
              <span class="daily-claim-copy">
                <small>DAILY DROP${this.dailyAlreadyClaimed()?"":` · DAY ${a.streak}`}</small>
                <b>${this.dailyAlreadyClaimed()?"CLAIMED TODAY":`+${a.tickets} TICKETS · +${a.coins} COINS`}</b>
                <i>${this.dailyAlreadyClaimed()?"Back at local midnight":"Free every day — keep the streak"}</i>
              </span>
              <span class="daily-claim-cta">${this.dailyAlreadyClaimed()?"✓":"CLAIM"}</span>
            </button>
          </aside>
        </div>

        <div class="career-strip">
          <div class="career-head">
            <span>CAREER PROFILE</span>
            <b>${o}</b>
            <i>${Jt(this.save.elims)} lifetime eliminations</i>
          </div>
          <div class="career-stats">
            <div><span>ELIMINATIONS</span><b>${Jt(this.save.elims)}</b></div>
            <div><span>BEST STREAK</span><b>${Jt(this.save.bestStreak)}</b></div>
            <div><span>MATCHES</span><b>${Jt(this.save.matches)}</b></div>
            <div><span>PLAYTIME</span><b>${po(this.save.playtime)}</b></div>
          </div>
          <div class="career-tip">
            <span>TECH TIP</span>
            <p>Hold crouch in the air to tuck, then land with it held for an instant slide. Jump out of that slide to keep every bit of the speed.</p>
          </div>
        </div>

        <div class="featured-strip">
          <div class="featured-copy">
            <span>SEASON 01 COLLECTION</span>
            <b>CLOUDBREAK</b>
            <i>Four pass-exclusive finishes. Every tier is earnable in-game.</i>
            <button type="button" data-home-tab="pass">VIEW THE PASS →</button>
          </div>
          <div class="featured-skins">
            ${lr.filter(c=>c.skinId).map(c=>{const h=Dt(c.skinId);return`<button type="button" class="featured-skin" data-home-tab="pass" style="--s1:${h.gradient[0]};--s2:${h.gradient[1]}">
                  <span>TIER ${c.tier}</span>
                  <b>${Be(h.name)}</b>
                  <i>${h.rarity.toUpperCase()}</i>
                  ${Qa(h,54)}
                </button>`}).join("")}
          </div>
        </div>
      </section>`}armoryHtml(){const e=this.tab==="cases"?"cases":this.lockerView,t=this.tab==="cases"?this.caseRoomHtml():this.lockerView==="wraps"?this.armoryWrapsHtml():this.lockerView==="mastery"?`<div class="armory-scroll">${this.masteryHtml()}</div>`:this.armoryLockerHtml();return`
      <section class="home-view armory-view on armory--${e}">
        ${this.armoryBgHtml()}
        ${this.armoryTopHtml(e)}
        ${t}
        <div class="home-toast" id="homeToast"></div>
      </section>`}armoryBgHtml(){return`<div class="armory-bg" aria-hidden="true">
      <span class="armory-hall"></span>
      <span class="armory-spot armory-spot-a"></span>
      <span class="armory-spot armory-spot-b"></span>
      <span class="armory-floor"></span>
      <span class="armory-vignette"></span>
      ${Array.from({length:20},(t,n)=>{const s=(n*37+11)%100,a=(n*53+7)%100,r=n*7%13/3,o=1+n%4*.6;return`<span class="armory-dust" style="--x:${s}%;--y:${a}%;--delay:${r}s;--size:${o}px"></span>`}).join("")}
    </div>`}armoryTopHtml(e){const t=(n,s,a)=>`<button type="button" class="armory-tab ${e===n?"on":""}" data-armory="${n}"><b>${s}</b><i>${a}</i></button>`;return`
      <header class="armory-top">
        <button type="button" class="armory-back" data-home-tab="play" aria-label="Back to main menu">‹</button>
        <div class="armory-brand"><b>ARMORY</b><span>SEASON 01 · CLOUDBREAK</span></div>
        <nav class="armory-tabs" aria-label="Armory sections">
          ${t("skins","LOCKER","SKINS")}
          ${t("cases","CASES","UNBOX")}
          ${t("wraps","WRAPS","PAINT")}
          ${t("mastery","MASTERY","CONTRACTS")}
        </nav>
        <div class="armory-wallet">
          <span class="aw-chip aw-key" title="Keys">${Ss()}<b>${Jt(this.keys)}</b><i>KEYS</i></span>
          <span class="aw-chip aw-robux" title="R$ — case currency">${ha()}<b>${Jt(this.robux)}</b><i>R$</i></span>
          <span class="aw-chip aw-ticket" title="Skin tickets">${er()}<b>${Jt(this.tickets)}</b><i>TICKETS</i></span>
          <button type="button" class="armory-x" data-home-tab="play" aria-label="Close armory">✕</button>
        </div>
      </header>`}armoryLockerHtml(){const e=this.armorySkinList(),t=this.activeSkin(),n=As.filter(a=>this.owned(a.id)).length,s=a=>{const r=this.lockerWeapon===a;if(a==="all")return`<button type="button" class="rail-item ${r?"on":""}" data-locker-weapon="all">
          <span class="rail-icon">✦</span>
          <span class="rail-copy"><b>ALL SKINS</b><i>${As.length} IN THE ARMORY</i></span>
          <span class="rail-count">${As.length}</span>
        </button>`;const o=As.filter(d=>d.weapon===a),l=o.filter(d=>this.owned(d.id)).length,c=this.save.equippedWeaponSkins?.[a],h=c?Dt(c):null;return`<button type="button" class="rail-item ${r?"on":""}" data-locker-weapon="${a}">
        <span class="rail-icon">${Rn(a,22)}</span>
        <span class="rail-copy"><b>${Tt[a].name.toUpperCase()}</b><i>${h?Be(h.name.toUpperCase()):`${l} / ${o.length} OWNED`}</i></span>
        <span class="rail-count">${o.length}</span>
      </button>`};return`
      <div class="armory-body armory-body--locker">
        <aside class="armory-rail">
          <header class="rail-head"><span>WEAPON FAMILY</span><b>${n} / ${As.length} COLLECTED</b></header>
          ${s("all")}
          ${el.map(a=>s(a)).join("")}
          <div class="rail-rule"></div>
          <button type="button" class="rail-cta" data-armory="cases"><span>SKIN CASES</span><i>UNBOX →</i></button>
          <button type="button" class="rail-cta" data-armory="wraps"><span>WRAP BOXES</span><i>${this.wraps.length} WRAPS</i></button>
        </aside>
        <main class="armory-stage">
          <span class="stage-ambient" style="--rarity:${Tn(t.rarity)}"></span>
          <span class="stage-floor"></span>
          <button type="button" class="stage-arrow left" data-skin-step="-1" aria-label="Previous skin">‹</button>
          <button type="button" class="stage-arrow right" data-skin-step="1" aria-label="Next skin">›</button>
          <span class="stage-live"><b></b>LIVE FINISH PREVIEW</span>
          <div class="stage-weapon" style="--rarity:${Tn(t.rarity)};--s1:${t.gradient[0]};--s2:${t.gradient[1]}">
            ${Qa(t,330)}
          </div>
          <div class="stage-info">
            <span class="stage-kicker">${Be(t.collection)} · ${t.rarity.toUpperCase()}</span>
            <h2>${Be(t.name)}</h2>
            <i>${t.weapon?Tt[t.weapon].name.toUpperCase():"UNIVERSAL OPERATOR SKIN"}</i>
            <p>${Be(t.tagline)}</p>
            <span class="stage-traits">${Be(yx(t,3,t.weapon).join(" · "))}</span>
            <div class="stage-actions">${this.stageAction(t)}</div>
          </div>
        </main>
        <aside class="armory-panel">
          <header class="panel-head">
            <div><span>${this.lockerWeapon==="all"?"FULL COLLECTION":Tt[this.lockerWeapon].name.toUpperCase()}</span><b>${e.length} SKINS</b></div>
            <button type="button" class="panel-link" data-armory="cases">OPEN CASES →</button>
          </header>
          <div class="armory-skin-grid">
            ${e.map(a=>this.armorySkinCard(a,t.id)).join("")}
          </div>
        </aside>
      </div>`}armorySkinList(){let e=As.filter(t=>t.id!=="standard");return this.lockerWeapon==="all"?e=[...e.filter(t=>!!t.weapon),...e.filter(t=>!t.weapon)]:e=e.filter(t=>t.weapon===this.lockerWeapon),e}activeSkin(){const e=this.armorySkinList(),t=e.find(s=>s.id===this.selectedSkin);return t||(e.find(s=>this.skinEquipped(s))??e[0]??Dt("standard"))}armorySkinCard(e,t){const n=this.owned(e.id),s=this.skinEquipped(e),a=e.weapon??Qc[e.id];return`<button type="button" class="armory-skin ${n?"owned":"locked"} ${s?"equipped":""} ${t===e.id?"selected":""}" data-skin-select="${e.id}" style="--rarity:${Tn(e.rarity)};--s1:${e.gradient[0]};--s2:${e.gradient[1]};--ink:${jl(e)}">
      <span class="as-art">
        ${fa(e,64,a)}
        <span class="as-rarity">${e.rarity.toUpperCase()}</span>
        ${s?'<span class="as-tag">EQUIPPED</span>':n?'<span class="as-tag owned">OWNED</span>':""}
      </span>
      <span class="as-body">
        <b>${Be(e.name)}</b>
        <i>${Be(e.weapon?Tt[e.weapon].name:e.collection)}</i>
      </span>
    </button>`}stageAction(e){if(this.skinEquipped(e))return'<span class="abtn abtn-gold is-equipped">EQUIPPED</span>';if(this.owned(e.id))return`<button type="button" class="abtn abtn-gold" data-act="equip-skin" data-skin="${e.id}">EQUIP</button>`;const t=this.caseForSkin(e);if(t){const n=Co(t);return`<button type="button" class="abtn abtn-violet" data-act="find-case" data-skin="${e.id}">FIND IN ${n?Be(n.short):"CASES"} →</button>`}return e.passOnly?'<button type="button" class="abtn abtn-cyan" data-home-tab="pass">ARENA PASS</button>':this.shopIds().includes(e.id)&&!this.isBoughtToday(e.id)?`<button type="button" class="abtn abtn-gold" data-act="buy-skin" data-skin="${e.id}" ${this.canAfford(e)?"":"disabled"}>${this.priceLabel(e)}</button>`:'<button type="button" class="abtn abtn-dark" data-home-tab="store">DAILY STORE</button>'}caseForSkin(e){return e.collection==="Skin Case"?"case1":e.collection==="Skin Case 2"?"case2":e.collection==="Skin Case 3"?"case3":null}selectedCaseDef(){return da.find(e=>e.id===this.selectedCase)??da[0]}crateSvg(e){return`<svg class="crate3d ${e}" viewBox="0 0 120 110" aria-hidden="true">
      <polygon class="crate-top" points="60,8 108,32 60,56 12,32" />
      <polygon class="crate-left" points="12,32 60,56 60,104 12,80" />
      <polygon class="crate-right" points="108,32 60,56 60,104 108,80" />
      <polygon class="crate-lid" points="60,14 100,34 60,54 20,34" />
      <path class="crate-rib" d="M60 8v48M12 32l48 24 48-24M12 80l48 24 48-24" />
      <path class="crate-brace" d="M16 52l40 20M16 68l40 20M16 84l40 20M64 68l40-20M64 84l40-20" />
      <polygon class="crate-plate" points="20,45 52,61 52,93 20,77" />
      <ellipse class="crate-mark" cx="36" cy="70" rx="13" ry="12" />
      <text x="36" y="77" text-anchor="middle" font-size="20">R</text>
      <text class="crate-label" x="36" y="87" text-anchor="middle">ARMORY</text>
      <g class="crate-corners">
        <polygon points="60,8 67,11.5 60,15 53,11.5" />
        <polygon points="12,32 19,35.5 12,39 5,35.5" />
        <polygon points="108,32 115,35.5 108,39 101,35.5" />
        <polygon points="60,104 67,100.5 60,97 53,100.5" />
      </g>
      <g class="crate-rivets">
        <circle cx="21" cy="47" r="1.2" />
        <circle cx="51" cy="62" r="1.2" />
        <circle cx="21" cy="75" r="1.2" />
        <circle cx="51" cy="91" r="1.2" />
      </g>
    </svg>`}caseRoomHtml(){const e=this.selectedCaseDef(),t=Math.max(0,Math.floor(this.save.caseCredits??0)),n=dS(),s=e.pool.filter(r=>this.caseFilter==="all"||r.rarity===this.caseFilter),a=(r,o)=>{const l=r==="all"?e.pool.length:e.pool.filter(c=>c.rarity===r).length;return`<button type="button" class="content-chip ${this.caseFilter===r?"on":""}" data-case-filter="${r}">${o} <b>${l}</b></button>`};return`
      <div class="case-room">
        <aside class="case-info">
          <span class="stage-kicker">PERMANENT CASE · ${Be(e.short)}</span>
          <h2>${Be(e.name)}</h2>
          <p>${Be(e.tagline)}</p>
          <div class="case-odds-meter" aria-label="Drop odds">
            <span class="common" style="flex:${n.Common}"><b>${Math.round(n.Common)}%</b><i>COMMON</i></span>
            <span class="rare" style="flex:${n.Rare}"><b>${Math.round(n.Rare)}%</b><i>RARE</i></span>
            <span class="legendary" style="flex:${n.Legendary}"><b>${Math.round(n.Legendary)}%</b><i>LEGENDARY</i></span>
          </div>
          <div class="case-open-actions">
            <button type="button" class="abtn abtn-gold abtn-open" data-act="open-case" data-case="${e.id}" data-pay="robux" ${this.robux<e.priceRobux?"disabled":""}>
              <span>OPEN CASE</span><b>${ha()} ${e.priceRobux}</b>
            </button>
            <button type="button" class="abtn abtn-cyan abtn-open" data-act="open-case" data-case="${e.id}" data-pay="tickets" ${this.tickets<e.priceTickets?"disabled":""}>
              <span>OPEN WITH TICKETS</span><b>${er()} ${e.priceTickets}</b>
            </button>
            ${t>0?`<button type="button" class="abtn abtn-violet" data-act="open-case" data-case="${e.id}" data-pay="credit"><span>USE CASE CREDIT</span><b>${t} LEFT</b></button>`:""}
          </div>
          <button type="button" class="case-bundle-btn" data-act="buy-case-bundle" ${this.robux<ur?"disabled":""}>
            <span>BUY 3 CASE OPENS</span><b>${ha()} ${ur}</b><i>SAVE 3% · USE ON ANY CASE</i>
          </button>
          <div class="case-highlights">
            <span class="case-highlights-head">TOP DROPS · LEGENDARY</span>
            ${e.pool.filter(r=>r.rarity==="Legendary").slice(0,5).map(r=>{const o=Dt(r.skinId);return`<button type="button" class="case-highlight" data-skin-preview="${o.id}" style="--ink:${jl(o)}">
                  <span class="ch-art">${fa(o,32,o.weapon)}</span>
                  <span class="ch-copy"><b>${Be(o.name)}</b><i>${Be(o.weapon?Tt[o.weapon].name:"UNIVERSAL")}</i></span>
                  <em>10%</em>
                </button>`}).join("")}
            <span class="case-odds-note">The rarity rolls first — 60 / 30 / 10 — then one finish from that tier.</span>
          </div>
          <div class="case-credit-line">
            <span>CASE CREDITS</span><b>${t}</b>
            <i>Duplicates refund 5 Keys.</i>
          </div>
        </aside>
        <main class="case-visual" style="--case-accent:${e.accent};--s1:${e.gradient[0]};--s2:${e.gradient[1]}">
          <span class="case-halo"></span>
          <span class="case-beams"></span>
          <span class="case-ring"></span>
          ${this.crateSvg("case-crate-big")}
          <span class="case-platform"></span>
          <span class="case-plaque"><b>${Be(e.name)}</b><i>${e.pool.length} SKINS · ONE RANDOM DROP</i></span>
        </main>
        <aside class="case-contents">
          <header class="contents-head">
            <div><span>CASE CONTENTS</span><b>${s.length} OF ${e.pool.length} SKINS</b></div>
            <button type="button" class="panel-link" data-armory="skins">LOCKER →</button>
          </header>
          <div class="contents-filters">
            ${a("all","ALL")}${a("Common","COMMON")}${a("Rare","RARE")}${a("Legendary","LEGENDARY")}
          </div>
          <div class="contents-grid">
            ${s.map(r=>{const o=Dt(r.skinId),l=this.owned(o.id),c=o.weapon??Qc[o.id];return`<button type="button" class="content-item ${l?"owned":""}" data-skin-preview="${o.id}" style="--rarity:${Tn(r.rarity)};--s1:${o.gradient[0]};--s2:${o.gradient[1]}">
                <span class="ci-art" style="--ink:${jl(o)}">${fa(o,42,c)}</span>
                <span class="ci-copy"><b>${Be(o.name)}</b><i>${Be(o.weapon?Tt[o.weapon].name:"UNIVERSAL")} · ${r.rarity}</i></span>
                ${l?'<span class="ci-own">✓</span>':""}
              </button>`}).join("")}
          </div>
        </aside>
        <div class="case-strip" aria-label="Permanent cases">
          ${da.map(r=>`<button type="button" class="case-pick ${r.id===e.id?"on":""}" data-case-select="${r.id}" style="--case-accent:${r.accent}">
            <span class="cp-crate">${this.crateSvg("")}</span>
            <span class="cp-copy"><b>${Be(r.name)}</b><i>${r.pool.length} SKINS</i></span>
            <span class="cp-price">${ha()} ${r.priceRobux}</span>
            ${r.id===e.id?'<span class="cp-on">SELECTED</span>':""}
          </button>`).join("")}
        </div>
      </div>`}activeWrap(){const e=this.wraps.find(n=>n.id===this.selectedWrap);return e||(this.wraps.find(n=>n.id===this.save.equippedWrap)??this.wraps[0])}wrapAction(e){const t=this.save.ownedWraps?.includes(e.id)??!1;if(this.save.equippedWrap===e.id)return'<span class="abtn abtn-gold is-equipped">EQUIPPED</span>';if(t)return`<button type="button" class="abtn abtn-gold" data-act="equip-wrap" data-wrap="${e.id}">EQUIP ON ALL WEAPONS</button>`;const n=pa.find(a=>a.pool.includes(e.id));if(n)return`<button type="button" class="abtn abtn-violet" data-act="open-wrap" data-box="${n.id}" ${this.keys<n.keys?"disabled":""}>UNBOX IN ${n.name} · ${n.keys} KEYS</button>`;if(jc(this.today).some(a=>a.id===e.id)){const a=Kc(e.rarity);return`<button type="button" class="abtn abtn-cyan" data-act="buy-wrap" data-wrap-buy="${e.id}" ${this.keys<a?"disabled":""}>BUY · ${Ss()} ${a}</button>`}return'<button type="button" class="abtn abtn-dark" data-wrap-panel="shop">DAILY WRAP SHOP</button>'}armoryWrapCard(e){const t=this.save.ownedWraps?.includes(e.id)??!1,n=this.save.equippedWrap===e.id;return`<button type="button" class="armory-wrap ${t?"owned":"locked"} ${n?"equipped":""} ${this.activeWrap().id===e.id?"selected":""}" data-wrap-select="${e.id}" style="--rarity:${Tn(e.rarity)};--s1:${e.gradient[0]};--s2:${e.gradient[1]}">
      <span class="aw-swatch"><span class="wrap-swatch pattern-${e.pattern}"></span></span>
      <span class="aw-body"><b>${Be(e.name)}</b><i>${e.rarity.toUpperCase()}${t?"":" · LOCKED"}</i></span>
      ${n?'<span class="aw-tag">EQUIPPED</span>':t?'<span class="aw-check">✓</span>':""}
    </button>`}armoryWrapsHtml(){const e=this.save.ownedWraps?.length??0,t=this.activeWrap(),n=this.visibleWraps;return`
      <div class="armory-body armory-body--wraps">
        <aside class="armory-rail wrap-rail">
          <header class="rail-head"><span>UNIVERSAL PAINT</span><b>${e} / ${this.wraps.length} COLLECTED</b></header>
          ${pa.map(s=>`<button type="button" class="armory-box" data-act="open-wrap" data-box="${s.id}" ${this.keys<s.keys?"disabled":""} style="--box-a:${s.accent};--box-b:${s.gradient[1]}">
            <span class="box-art">${Ss()}</span>
            <span class="box-copy"><b>${s.short}</b><i>${s.pool.length} wraps · ${s.chance.toFixed(2)}%</i></span>
            <span class="box-price">${Ss()} ${s.keys}</span>
            <em>OPEN BOX</em>
          </button>`).join("")}
          <div class="wrap-rail-note">
            <span>HOW WRAP BOXES WORK</span>
            <p>One random universal wrap per box. Every finish in a box has equal chance. Duplicates return 2 Keys.</p>
            <div class="wrap-rail-stats"><span><b>${this.wraps.length}</b>WRAPS</span><span><b>${pa.length}</b>BOXES</span><span><b>${Xc}</b>KEYS</span></div>
          </div>
          <div class="rail-rule"></div>
          <div class="wrap-shop-note"><span>WRAP SHOP</span><b>Keys only · 8 daily offers</b></div>
          <button type="button" class="rail-cta" data-wrap-panel="shop"><span>DAILY WRAP SHOP</span><i>BROWSE →</i></button>
        </aside>
        <main class="armory-stage wrap-stage">
          <span class="wrap-stage-glow" style="--s1:${t.gradient[0]};--s2:${t.gradient[1]};--rarity:${Tn(t.rarity)}"></span>
          <span class="stage-floor"></span>
          <span class="stage-live"><b></b>APPLIED TO ASSAULT RIFLE</span>
          <div class="wrap-stage-art" style="--s1:${t.gradient[0]};--s2:${t.gradient[1]};--rarity:${Tn(t.rarity)}">
            <span class="wrap-stage-swatch wrap-swatch pattern-${t.pattern}"></span>
            <span class="wrap-stage-chip"><span class="wrap-swatch pattern-${t.pattern}"></span><span><b>${Be(t.name)}</b><i>UNIVERSAL WRAP</i></span></span>
          </div>
          <div class="stage-info">
            <span class="stage-kicker">${Be(t.source)} · ${t.rarity.toUpperCase()}</span>
            <h2>${Be(t.name)}</h2>
            <i>UNIVERSAL WRAP</i>
            <p>One finish for every weapon in the armory. It paints the chassis, hardware and tracers without changing the silhouette.</p>
            <span class="stage-traits">${this.wraps.filter(s=>s.pattern===t.pattern).length} finishes use this pattern</span>
            <div class="stage-actions">${this.wrapAction(t)}</div>
          </div>
        </main>
        <aside class="armory-panel">
          <header class="panel-head">
            <div><span>${this.wrapPanel==="shop"?"KEYS ONLY · ROTATES DAILY":"WRAP COLLECTION"}</span><b>${this.wrapPanel==="shop"?`${zo} OF ${this.wraps.length}`:`${n.length} WRAPS`}</b></div>
            <div class="panel-toggle">
              <button type="button" class="${this.wrapPanel==="collection"?"on":""}" data-wrap-panel="collection">COLLECTION</button>
              <button type="button" class="${this.wrapPanel==="shop"?"on":""}" data-wrap-panel="shop">SHOP</button>
            </div>
          </header>
          ${this.wrapPanel==="shop"?this.wrapShopHtml():`<div class="wrap-filters">
                <button type="button" class="content-chip ${this.wrapRarity==="all"?"on":""}" data-wrap-rarity="all">ALL <b>${this.wraps.length}</b></button>
                ${["Common","Rare","Legendary","Mythical"].map(s=>`<button type="button" class="content-chip ${this.wrapRarity===s?"on":""}" data-wrap-rarity="${s}">${s.toUpperCase()} <b>${this.wraps.filter(a=>a.rarity===s).length}</b></button>`).join("")}
              </div>
              <div class="armory-wrap-grid">${n.map(s=>this.armoryWrapCard(s)).join("")}</div>`}
        </aside>
      </div>`}revealCase(e,t){this.closeUnbox();const n=Co(e.caseId)??da[0],s=Dt(e.skinId),a=Array.from({length:38},(h,d)=>Dt(n.pool[(d*11+e.skinId.length)%n.pool.length].skinId)),r=33;a[r]=s;const o=t==="tickets"?`${er()} ${n.priceTickets}`:t==="credit"?"1 CASE CREDIT":`${ha()} ${n.priceRobux}`,l=document.createElement("div");l.className="unbox",l.dataset.phase="charge",l.style.setProperty("--rarity",Tn(s.rarity)),l.innerHTML=`
      <div class="unbox-hall" aria-hidden="true"><span></span></div>
      <div class="unbox-head">
        <span class="unbox-kicker">${Be(n.name)} · ${Be(e.paid)}</span>
        <b>OPENING CASE</b>
      </div>
      <button type="button" class="unbox-skip" data-unbox-skip>SKIP</button>
      <div class="unbox-crate-wrap" aria-hidden="true">
        <span class="unbox-burst"></span>
        ${this.crateSvg("unbox-crate")}
      </div>
      <div class="unbox-reel-panel">
        <div class="unbox-reel-label"><span>UNBOXING</span><b>${Be(n.name)}</b></div>
        <div class="unbox-reel-mask">
          <span class="unbox-marker"></span>
          <div class="unbox-reel">
            ${a.map((h,d)=>`<div class="unbox-card ${d===r?"winner":""}" style="--rarity:${Tn(h.rarity)};--s1:${h.gradient[0]};--s2:${h.gradient[1]}">
              ${fa(h,54,h.weapon)}
              <b>${Be(h.name)}</b>
              <i>${h.rarity.toUpperCase()}</i>
            </div>`).join("")}
          </div>
        </div>
        <span class="unbox-reel-hint">THE REEL PICKS YOUR FINISH</span>
      </div>
      <div class="unbox-result">
        <span class="unbox-rays"></span>
        ${Array.from({length:14},(h,d)=>`<span class="unbox-spark" style="--i:${d}"></span>`).join("")}
        <span class="unbox-rarity">${s.rarity.toUpperCase()}</span>
        <div class="unbox-art">${Qa(s,300)}</div>
        <span class="unbox-weapon">${Be(s.weapon?Tt[s.weapon].name.toUpperCase():"UNIVERSAL")} · ${Be(s.collection.toUpperCase())}</span>
        <h2>${Be(s.name)}</h2>
        <p>${Be(s.tagline)}</p>
        <span class="unbox-note ${e.duplicate?"dup":""}">${e.duplicate?`DUPLICATE · +${e.keysRefunded} KEYS RETURNED`:"ADDED TO YOUR LOCKER"}</span>
        <div class="unbox-actions">
          <button type="button" class="abtn abtn-gold" data-unbox-equip>EQUIP NOW</button>
          <button type="button" class="abtn abtn-cyan" data-unbox-again><span>OPEN ANOTHER · ${o}</span></button>
          <button type="button" class="abtn abtn-dark" data-unbox-close>CONTINUE</button>
        </div>
        <span class="unbox-error" data-unbox-error></span>
      </div>`,document.body.appendChild(l),this.unboxEl=l,this.attachShowcase(l.querySelector(".unbox-art"),s.weapon??"assault",s),this.sfx(72,1.1,.03,"sawtooth"),this.unboxTimers.push(window.setTimeout(()=>this.startReel(l),1500)),l.addEventListener("click",h=>{const d=h.target;if(d.closest("[data-unbox-skip]")){this.showUnboxResult(l);return}if(d.closest("[data-unbox-close]")){this.closeUnbox();return}if(d.closest("[data-unbox-equip]")){this.callbacks.onEquipSkin(s.id),this.refresh();const u=d.closest("[data-unbox-equip]");u.textContent="EQUIPPED ✓",u.disabled=!0,this.sfx(880,.12,.035);return}if(d.closest("[data-unbox-again]")){const u=d.closest("[data-unbox-again]");u.disabled=!0;const f=this.callbacks.onOpenCase(n.id,t);if(typeof f=="string"){const g=l.querySelector("[data-unbox-error]");g&&(g.textContent=f),u.disabled=!1,this.sfx(140,.18,.03,"square");return}this.closeUnbox(),this.refresh(),this.revealCase(f,t)}});const c=h=>{h.key==="Escape"&&this.closeUnbox()};this.unboxKey=c,window.addEventListener("keydown",c)}startReel(e){if(this.unboxEl!==e||e.dataset.phase!=="charge")return;const t=e.querySelector(".unbox-reel"),n=e.querySelector(".unbox-reel-mask"),s=e.querySelector(".unbox-card.winner");if(e.dataset.phase="reel",this.sfx(180,.28,.022,"triangle"),!t||!n||!s){this.showUnboxResult(e);return}const a=s.offsetLeft+s.offsetWidth/2-n.clientWidth/2;requestAnimationFrame(()=>{t.style.transform=`translate3d(${-Math.max(0,a)}px, 0, 0)`}),t.addEventListener("transitionend",r=>{r.propertyName==="transform"&&this.showUnboxResult(e)},{once:!0}),this.unboxTimers.push(window.setTimeout(()=>this.showUnboxResult(e),4600)),this.unboxTick=window.setInterval(()=>{e.dataset.phase==="reel"&&this.sfx(340+Math.random()*300,.035,.012)},85)}showUnboxResult(e){if(this.unboxEl!==e||e.dataset.phase==="result")return;e.dataset.phase="result",window.clearInterval(this.unboxTick);const t=e.style.getPropertyValue("--rarity");this.sfx(523,.2,.03),window.setTimeout(()=>this.sfx(659,.22,.03),90),window.setTimeout(()=>this.sfx(784,.34,.035),180),(t==="#ffc531"||t==="#ff9d3f")&&window.setTimeout(()=>this.sfx(1046,.45,.03),300)}closeUnbox(){this.unboxEl&&(this.unboxEl.remove(),this.unboxEl=null),window.clearInterval(this.unboxTick);for(const e of this.unboxTimers)window.clearTimeout(e);this.unboxTimers=[],this.unboxKey&&(window.removeEventListener("keydown",this.unboxKey),this.unboxKey=null),this.syncShowcase()}sfx(e,t=.08,n=.03,s="square"){const a=LS();if(a)try{a.state==="suspended"&&a.resume();const r=a.createOscillator(),o=a.createGain(),l=Math.max(1e-4,n*this.settings.masterVolume*this.settings.sfxVolume);r.type=s,r.frequency.setValueAtTime(e,a.currentTime),o.gain.setValueAtTime(1e-4,a.currentTime),o.gain.exponentialRampToValueAtTime(l,a.currentTime+.006),o.gain.exponentialRampToValueAtTime(1e-4,a.currentTime+t),r.connect(o),o.connect(a.destination),r.start(),r.stop(a.currentTime+t+.03)}catch{}}revealWrap(e,t){this.closeUnbox();const n=Na(e.wrapId);if(!n)return;const s=document.createElement("div");s.className="unbox unbox--wrap",s.dataset.phase="result",s.style.setProperty("--rarity",Tn(n.rarity)),s.innerHTML=`
      <div class="unbox-hall" aria-hidden="true"><span></span></div>
      <div class="unbox-result">
        <span class="unbox-rays"></span>
        <span class="unbox-rarity">${n.rarity.toUpperCase()}</span>
        <div class="wrap-unbox-art" style="--s1:${n.gradient[0]};--s2:${n.gradient[1]}"><span class="wrap-swatch pattern-${n.pattern}"></span><span class="wrap-unbox-gun">${kS(n,230)}</span></div>
        <span class="unbox-weapon">UNIVERSAL WRAP · ${Be(e.boxName)}</span>
        <h2>${Be(n.name)}</h2>
        <span class="unbox-note ${e.duplicate?"dup":""}">${e.duplicate?`DUPLICATE · +${e.keysRefunded} KEYS RETURNED`:"ADDED TO YOUR WRAP COLLECTION"}</span>
        <div class="unbox-actions">
          <button type="button" class="abtn abtn-gold" data-unbox-equip-wrap>EQUIP NOW</button>
          <button type="button" class="abtn abtn-cyan" data-unbox-again-wrap>OPEN ANOTHER · ${Xc} KEYS</button>
          <button type="button" class="abtn abtn-dark" data-unbox-close>CONTINUE</button>
        </div>
        <span class="unbox-error" data-unbox-error></span>
      </div>`,document.body.appendChild(s),this.unboxEl=s,this.attachShowcase(s.querySelector(".wrap-unbox-art"),"assault",Dt("standard"),n),this.sfx(523,.2,.03),window.setTimeout(()=>this.sfx(784,.3,.034),100),s.addEventListener("click",r=>{const o=r.target;if(o.closest("[data-unbox-close]")){this.closeUnbox();return}if(o.closest("[data-unbox-equip-wrap]")){this.callbacks.onEquipWrap(n.id),this.refresh();const l=o.closest("[data-unbox-equip-wrap]");l.textContent="EQUIPPED ✓",l.disabled=!0;return}if(o.closest("[data-unbox-again-wrap]")){const l=o.closest("[data-unbox-again-wrap]");l.disabled=!0;const c=this.callbacks.onOpenWrapBox(t);if(typeof c=="string"){const h=s.querySelector("[data-unbox-error]");h&&(h.textContent=c),l.disabled=!1;return}this.closeUnbox(),this.refresh(),this.revealWrap(c,t)}});const a=r=>{r.key==="Escape"&&this.closeUnbox()};this.unboxKey=a,window.addEventListener("keydown",a)}previewSkin(e){const t=Dt(e);!t||t.id==="standard"||(this.selectedSkin=t.id,this.lockerWeapon=t.weapon??"all",this.tab="locker",this.lockerView="skins",this.refresh())}stepSkin(e){const t=this.armorySkinList();if(t.length===0)return;const n=t.findIndex(a=>a.id===this.activeSkin().id),s=t[(n+e+t.length)%t.length];this.selectedSkin=s.id,this.refresh(),this.sfx(620,.04,.015)}wrapsHtml(){return`
      <div class="wrap-hero">
        <div>
          <span class="eyebrow">UNIVERSAL PAINT · ${this.save.ownedWraps?.length??0} / ${this.wraps.length} COLLECTED</span>
          <h3>WRAP BOXES</h3>
          <p>Three exact RIVALS pools, 5 Keys each and equal odds per wrap. Every finish is universal here, so one pull can be equipped on all ten weapons.</p>
        </div>
        <div class="wrap-box-row">
          ${pa.map(t=>`<button type="button" class="wrap-box-card" data-act="open-wrap" data-box="${t.id}" ${this.keys<t.keys?"disabled":""} style="--box-a:${t.accent};--box-b:${t.gradient[1]}">
            <span>${t.short}</span>
            <b>${Ss()} ${t.keys}</b>
            <i>${t.pool.length} wraps · ${t.chance.toFixed(2)}% each</i>
            <em>${t.counts.Mythical} MYTHICAL · ${t.counts.Legendary} LEGENDARY</em>
          </button>`).join("")}
        </div>
      </div>
      ${this.wrapShopHtml()}
      <div class="locker-filters wrap-filters">
        <button type="button" class="filter-chip ${this.wrapRarity==="all"?"on":""}" data-wrap-rarity="all">ALL ${this.wraps.length}</button>
        ${["Common","Rare","Legendary","Mythical"].map(t=>{const n=this.wraps.filter(s=>s.rarity===t).length;return`<button type="button" class="filter-chip ${this.wrapRarity===t?"on":""}" data-wrap-rarity="${t}">${t.toUpperCase()} ${n}</button>`}).join("")}
      </div>
      <div class="wrap-grid">
        ${this.visibleWraps.map(t=>this.wrapCard(t)).join("")}
      </div>`}wrapShopHtml(){const e=jc(this.today);return`<section class="wrap-shop">
      <div class="wrap-shop-head">
        <div><span class="eyebrow">KEYS ONLY · ROTATES DAILY</span><h3>WRAP SHOP</h3></div>
        <i>${zo} OF ${this.wraps.length} · 44-DAY ROTATION</i>
      </div>
      <div class="wrap-shop-grid">
        ${e.map(t=>{const n=this.save.ownedWraps?.includes(t.id)??!1,s=Kc(t.rarity),a=n||this.keys<s;return`<article class="wrap-shop-card" style="--s1:${t.gradient[0]};--s2:${t.gradient[1]};--rarity:${Tn(t.rarity)}">
            <span class="wrap-shop-swatch"><span class="wrap-swatch pattern-${t.pattern}"></span></span>
            <div><b>${Be(t.name)}</b><i>${t.rarity.toUpperCase()}</i></div>
            ${n?'<span class="wrap-shop-owned">OWNED</span>':`<button type="button" class="wrap-shop-buy" data-act="buy-wrap" data-wrap-buy="${t.id}" ${a?"disabled":""}>${Ss()} ${s}</button>`}
          </article>`}).join("")}
      </div>
    </section>`}wrapCard(e){const t=this.save.ownedWraps?.includes(e.id)??!1,n=this.save.equippedWrap===e.id,s=n?'<span class="skin-btn equipped">EQUIPPED</span>':t?`<button type="button" class="skin-btn" data-act="equip-wrap" data-wrap="${e.id}">EQUIP</button>`:`<span class="wrap-source-tag">${Be(e.source)}</span>`;return`
      <article class="wrap-card ${t?"owned":"locked"} ${n?"active":""}" style="--s1:${e.gradient[0]};--s2:${e.gradient[1]};--rarity:${Tn(e.rarity)}">
        <div class="wrap-art">
          <span class="wrap-swatch pattern-${e.pattern}"></span>
          <span class="wrap-initial">${Be(e.name.slice(0,2).toUpperCase())}</span>
          <span class="skin-rarity">${e.rarity.toUpperCase()}</span>
          ${n?'<span class="skin-equipped-tag">EQUIPPED</span>':""}
        </div>
        <div class="skin-body">
          <span class="skin-collection">${Be(e.source)}</span>
          <b>${Be(e.name)}</b>
          ${s}
        </div>
      </article>`}masteryHtml(){const e=this.lockerWeapon==="all"?"assault":this.lockerWeapon,t=Tt[e],n=this.save.mastery[e]??0,s=this.save.weaponPlaytime?.[e]??0,a=vS(n,s),r=this.save.masteryClaimed?.[e]??[],o=mp(e),l=this.save.contractClaimed?.[e]??[],c=gp[e]??[];return`
      <div class="mastery-page">
        <div class="mastery-hero">
          <div class="mastery-weapon-icon">${Rn(e,66)}</div>
          <div class="mastery-hero-copy">
            <span class="eyebrow">WEAPON CONTRACT · ${Be(t.name.toUpperCase())}</span>
            <h3>MASTERY LV ${a.level}<i>/10</i></h3>
            <p>${Jt(n)} eliminations · ${po(s)} equipped · ${Jt(a.points)} contract points</p>
          </div>
          <div class="mastery-level-badge">${a.level}</div>
        </div>
        <div class="mastery-progress"><i style="width:${Math.round(a.fraction*100)}%"></i></div>
        <div class="mastery-progress-copy"><span>${a.level>=10?"CONTRACT COMPLETE":`${Jt(a.into)} / ${Jt(a.need)} TO LV ${a.level+1}`}</span><span>${l.length} / ${o.length} CONTRACT REWARDS</span></div>
        <div class="mastery-section-head level-head">
          <span class="eyebrow">MASTERY LEVEL REWARDS</span>
          <h3>LEVEL TRACK · BONUS</h3>
          <p>Extra Arena rewards layered on top of the contract: keys, R$, wraps and a Glorious weapon at level 10.</p>
        </div>
        <div class="mastery-track">
          ${c.map(h=>{const d=r.includes(h.level),u=a.level>=h.level,f=d?'<i class="claimed-tag">CLAIMED</i>':u?`<button type="button" class="pass-claim" data-act="claim-mastery" data-weapon="${e}" data-level="${h.level}">CLAIM</button>`:`<i class="locked-tag">LV ${h.level}</i>`;return`<article class="mastery-tier ${u?"unlocked":""} ${d?"claimed":""}">
                <span class="tier-num">LV ${h.level}</span>
                <div class="tier-icon">${Vu(h.kind)}</div>
                <b class="tier-label">${Be(h.label)}</b>
                ${f}
              </article>`}).join("")}
        </div>
        <div class="mastery-section-head">
          <span class="eyebrow">RIVALS CONTRACT · ${l.length} / ${o.length} CLAIMED</span>
          <h3>WEAPON CONTRACT</h3>
          <p>Every real RIVALS milestone. Playtime and eliminations are tracked separately; melee uses the half-length elimination track.</p>
        </div>
        <div class="contract-grid">
          ${this.contractColumn(e,"playtime",s,o,l)}
          ${this.contractColumn(e,"elims",n,o,l)}
        </div>
        <div class="pass-note">
          <span>CONTRACT POINTS</span>
          <b>+25 per elimination</b>
          <b>+1 per minute equipped</b>
          <b>Keys + R$ from every match</b>
          <b>Glorious skin at LV 10</b>
        </div>
      </div>`}contractColumn(e,t,n,s,a){const r=s.filter(l=>l.track===t);return`<div class="contract-column">
      <div class="contract-column-head"><b>${t==="playtime"?"PLAYTIME":"ELIMINATIONS"}</b><span>${t==="playtime"?"EQUIPPED TIME":"LIFETIME"}</span></div>
      ${r.map(l=>{const c=a.includes(l.id),h=n>=l.threshold,d=Math.min(1,n/l.threshold),u=c?'<i class="claimed-tag">CLAIMED</i>':h?`<button type="button" class="pass-claim" data-act="claim-contract" data-weapon="${e}" data-milestone="${l.id}">CLAIM</button>`:`<i class="contract-progress">${t==="playtime"?po(n):Jt(n)} / ${t==="playtime"?po(l.threshold):Jt(l.threshold)}</i>`;return`<div class="contract-row ${h?"unlocked":""} ${c?"claimed":""}" style="--contract-fill:${Math.round(d*100)}%">
            <span class="contract-reward-icon">${Vu(l.kind==="keys"?"keys":"wrap")}</span>
            <div class="contract-copy"><b>${Be(l.label)}</b><i>${Be(l.rewardLabel)}</i><span class="contract-bar"><em></em></span></div>
            ${u}
          </div>`}).join("")}
    </div>`}storeHtml(){return`
      <section class="home-view ${this.tab==="store"?"on":""}" data-view="store">
        <div class="view-head">
          <div>
            <span class="eyebrow">ROTATING OFFERS · ${Mp} PER DAY</span>
            <h2>DAILY STORE</h2>
            <p>Four hand-picked skins, reseeded from your local date. Pass skins never appear here.</p>
          </div>
          <div class="store-clock">
            <span>NEW OFFERS IN</span>
            <b data-countdown>--:--:--</b>
            <i>RESETS AT LOCAL MIDNIGHT</i>
          </div>
        </div>
        <div class="shop-grid">
          ${this.shopIds().map(e=>this.storeCard(Dt(e))).join("")}
        </div>
        <div class="vault-strip">
          <div class="vault-balance">
            <span>${er()}</span>
            <div><small>SKIN TICKETS</small><b>${Jt(this.tickets)}</b></div>
          </div>
          <div class="vault-balance">
            <span>${DS()}</span>
            <div><small>COINS</small><b>${Jt(this.coins)}</b></div>
          </div>
          <p>Every Arena Pass tier pays out tickets or coins, and the daily drop tops you up. Reach tier 5, 10, 15 and 20 for the exclusive season skins.</p>
          <button type="button" data-home-tab="pass">EARN TICKETS →</button>
        </div>
        ${this.seasonBand("store")}
      </section>`}seasonBand(e){const t=lr.filter(n=>n.skinId).map(n=>({reward:n,skin:Dt(n.skinId)}));return`<div class="featured-strip season-band ${e}">
      <div class="featured-copy">
        <span>${e==="store"?"THE VAULT":"SEASON 01 REWARDS"}</span>
        <b>${e==="store"?"CLOUDBREAK SET":"FOUR EXCLUSIVE FINISHES"}</b>
        <i>${e==="store"?"Pass rewards never enter the daily rotation. Earn the set on the free track.":"Reach tier 5, 10, 15 and 20. Every tier is earnable — no premium pass."}</i>
        <button type="button" data-home-tab="${e==="store"?"pass":"locker"}">${e==="store"?"OPEN THE PASS →":"PREVIEW IN LOCKER →"}</button>
      </div>
      <div class="featured-skins">
        ${t.map(({reward:n,skin:s})=>`<button type="button" class="featured-skin" data-home-tab="pass" style="--s1:${s.gradient[0]};--s2:${s.gradient[1]}">
              <span>TIER ${n.tier}</span>
              <b>${Be(s.name)}</b>
              <i>${s.rarity.toUpperCase()}</i>
              ${Qa(s,54)}
            </button>`).join("")}
      </div>
    </div>`}storeCard(e){const t=this.owned(e.id),n=this.isBoughtToday(e.id);let s;return t?s=this.save.equippedSkin===e.id?'<span class="skin-btn equipped">EQUIPPED</span>':`<button type="button" class="skin-btn" data-act="equip-skin" data-skin="${e.id}">EQUIP</button>`:n?s='<span class="skin-btn equipped">PURCHASED · EQUIP IN LOCKER</span>':s=`<button type="button" class="skin-btn buy" data-act="buy-skin" data-skin="${e.id}" ${this.canAfford(e)?"":"disabled"}>${this.priceLabel(e)}</button>`,`
      <article class="skin-card store-card ${t?"owned":""}" style="--s1:${e.gradient[0]};--s2:${e.gradient[1]};--rarity:${Tn(e.rarity)}">
        <div class="skin-art tall">
          <span class="store-badge">TODAY ONLY</span>
          <span class="skin-finish ${IS(e)}"></span>
          ${Qa(e,118)}
          <span class="skin-shine"></span>
          <span class="skin-rarity">${e.rarity.toUpperCase()}</span>
        </div>
        <div class="skin-body">
          <span class="skin-collection">${Be(e.collection)}</span>
          <b>${Be(e.name)}</b>
          <i>${Be(e.tagline)}</i>
          <div class="store-buy-row">${s}</div>
        </div>
      </article>`}passHtml(e){return`
      <section class="home-view ${this.tab==="pass"?"on":""}" data-view="pass">
        <div class="view-head">
          <div>
            <span class="eyebrow">FREE TRACK · NO PREMIUM CURRENCY</span>
            <h2>ARENA PASS</h2>
            <p>Season 01 · Cloudbreak. XP comes from eliminations, wins and the daily drop — every tier is earnable in-game.</p>
          </div>
          <div class="pass-big">
            <small>YOUR TIER</small>
            <b>${e.tier}<i>/${An}</i></b>
            <span>${e.tier>=An?"ALL TIERS UNLOCKED":`${e.into} / ${e.need} XP`}</span>
          </div>
        </div>
        <div class="pass-progress"><i style="width:${Math.round(e.fraction*100)}%"></i></div>
        <div class="pass-track">
          ${lr.map(t=>this.passTierCard(t,e.tier)).join("")}
        </div>
        <div class="pass-note">
          <span>HOW TO EARN XP</span>
          <b>+18 per elimination</b>
          <b>+150 per win</b>
          <b>+55 per loss</b>
          <b>+100 daily drop</b>
        </div>
        ${this.seasonBand("pass")}
      </section>`}passTierCard(e,t){const n=t>=e.tier,s=this.save.claimedTiers.includes(e.tier),a=e.skinId?Dt(e.skinId):null,r=s?'<i class="claimed-tag">CLAIMED</i>':n?`<button type="button" class="pass-claim" data-act="claim-tier" data-tier="${e.tier}">CLAIM</button>`:`<i class="locked-tag">${e.tier-t} TIER${e.tier-t===1?"":"S"} AWAY</i>`;return`
      <article class="pass-tier ${n?"unlocked":""} ${s?"claimed":""} ${a?"skin-tier":""}" style="${a?`--s1:${a.gradient[0]};--s2:${a.gradient[1]}`:""}">
        <span class="tier-num">TIER ${e.tier}</span>
        <div class="tier-icon ${a?"skin-mini":""}">
          ${a?`${Rn("assault",54)}<span class="mini-shine"></span>`:qu(e)}
        </div>
        <b class="tier-label">${Be(e.label)}</b>
        ${r}
      </article>`}bind(){this.root.addEventListener("click",e=>{const t=e.target,n=t.closest("[data-home-tab]");if(n){const p=n.dataset.homeTab;(p==="play"||p==="locker"||p==="store"||p==="cases"||p==="pass")&&this.setTab(p);return}const s=t.closest("[data-armory]");if(s){const p=s.dataset.armory;(p==="skins"||p==="cases"||p==="wraps"||p==="mastery")&&(this.openArmory(p),this.sfx(700,.04,.015));return}const a=t.closest("[data-case-select]");if(a){const p=a.dataset.caseSelect;p&&da.some(m=>m.id===p)&&(this.selectedCase=p,this.caseFilter="all",this.refresh(),this.sfx(560,.05,.018));return}const r=t.closest("[data-case-filter]");if(r){const p=r.dataset.caseFilter;this.caseFilter=p==="Common"||p==="Rare"||p==="Legendary"?p:"all",this.refresh();return}const o=t.closest("[data-skin-preview]");if(o){const p=o.dataset.skinPreview;p&&this.previewSkin(p);return}const l=t.closest("[data-skin-select]");if(l){const p=l.dataset.skinSelect;p&&(this.selectedSkin=p,this.refresh(),this.sfx(660,.035,.012));return}const c=t.closest("[data-skin-step]");if(c){this.stepSkin(Number(c.dataset.skinStep)>0?1:-1);return}const h=t.closest("[data-wrap-select]");if(h){const p=h.dataset.wrapSelect;p&&(this.selectedWrap=p,this.refresh(),this.sfx(600,.035,.012));return}const d=t.closest("[data-wrap-panel]");if(d){this.wrapPanel=d.dataset.wrapPanel==="shop"?"shop":"collection",this.refresh();return}const u=t.closest("[data-locker]");if(u){const p=u.dataset.locker;(p==="skins"||p==="wraps"||p==="mastery")&&(this.lockerView=p,this.refresh());return}const f=t.closest("[data-wrap-rarity]");if(f){const p=f.dataset.wrapRarity;this.wrapRarity=p==="Common"||p==="Rare"||p==="Epic"||p==="Legendary"||p==="Mythical"?p:"all",this.refresh();return}const g=t.closest("[data-locker-weapon]");if(g){const p=g.dataset.lockerWeapon;this.lockerWeapon=p==="all"||p&&Tt[p]?p:"all",this.selectedSkin="",this.refresh();return}const y=t.closest("[data-act]");if(!(!y||y.disabled))switch(y.dataset.act){case"duel":this.callbacks.onDuel();break;case"play":this.callbacks.onPlay();break;case"online":this.callbacks.onOnline();break;case"theatre":this.callbacks.onTheatre();break;case"settings":this.callbacks.onSettings();break;case"loadout":this.callbacks.onLoadout();break;case"find-case":{const p=y.dataset.skin;if(!p)break;const m=Dt(p),S=this.caseForSkin(m);if(!S)break;this.selectedCase=S,this.caseFilter="all",this.tab="cases",this.refresh(),this.toast(`SHOWING ${m.name.toUpperCase()} IN ${Co(S)?.name??"CASES"}`);break}case"equip-skin":{const p=y.dataset.skin;p&&(this.callbacks.onEquipSkin(p),this.refresh(),this.toast(`${Dt(p).name} equipped`));break}case"buy-skin":{const p=y.dataset.skin;if(p){const m=this.callbacks.onBuySkin(p);this.refresh(),this.toast(m)}break}case"claim-tier":{const p=Number(y.dataset.tier);if(Number.isFinite(p)){const m=this.callbacks.onClaimPassTier(p);this.refresh(),this.toast(m)}break}case"claim-daily":{const p=this.callbacks.onClaimDaily();this.refresh(),this.toast(p);break}case"equip-wrap":{const p=y.dataset.wrap;p&&(this.callbacks.onEquipWrap(p),this.refresh(),this.toast("WRAP EQUIPPED"));break}case"buy-wrap":{const p=y.dataset.wrapBuy;if(p){const m=this.callbacks.onBuyWrap(p);this.refresh(),this.toast(m)}break}case"open-wrap":{const p=t.closest("[data-box]")?.dataset.box??"box1",m=this.callbacks.onOpenWrapBox(p);typeof m=="string"?this.toast(m):(this.refresh(),this.revealWrap(m,p));break}case"open-case":{const p=y.dataset.case,m=y.dataset.pay??"robux";if(!p)break;const S=this.callbacks.onOpenCase(p,m);typeof S=="string"?(this.toast(S),this.refresh()):(this.refresh(),this.revealCase(S,m));break}case"buy-case-bundle":{const p=this.callbacks.onBuyCaseBundle();this.refresh(),this.toast(p);break}case"claim-contract":{const p=y.dataset.weapon,m=y.dataset.milestone;if(p&&m){const S=this.callbacks.onClaimContract(p,m);this.refresh(),this.toast(S)}break}case"claim-mastery":{const p=y.dataset.weapon,m=Number(y.dataset.level);if(p&&Number.isFinite(m)){const S=this.callbacks.onClaimMastery(p,m);this.refresh(),this.toast(S)}break}}})}toast(e){const t=this.root.querySelector("#homeToast");t&&(t.textContent=e,t.classList.add("show"),window.clearTimeout(this.toastTimer),this.toastTimer=window.setTimeout(()=>t.classList.remove("show"),2600))}tickClock(){const e=new Date,t=Ui(e);if(t!==this.today){this.today=t,this.callbacks.onNewDay(),this.refresh();return}const n=_S(MS(e));for(const s of Array.from(this.root.querySelectorAll("[data-countdown]")))s.textContent!==n&&(s.textContent=n)}destroy(){this.tab="play",this.showcase?.dispose(),this.showcase=null,this.closeUnbox(),window.clearInterval(this.clockTimer),window.clearTimeout(this.toastTimer),this.root.closest(".screen")?.classList.remove("armory-screen"),this.root.innerHTML="",this.root.classList.remove("home-root","armory-open")}}let $u=null;function LS(){if(typeof AudioContext>"u")return null;try{return $u??=new AudioContext,$u}catch{return null}}function IS(i){if(i.finish)return`finish-${i.finish}`;switch(i.collection){case"Cloudbreak":return"finish-hex";case"Redline":return"finish-chevron";case"Northwind":return"finish-frost";case"Forgeline":return"finish-ember";case"Nightfall":return"finish-stars";default:return""}}const Qc={standard:"assault",ion:"energy",toxic:"shotgun",aurora:"sniper",obsidian:"assault",crimson:"burst",void:"sniper",frost:"handgun",chrome:"revolver",molten:"shotgun",midnight:"sniper",ronin:"knife",starfall:"energy",cloud:"assault"};function jl(i){return`#${i.palette.goldLight.toString(16).padStart(6,"0")}`}function Qa(i,e){const t=`#${i.palette.gold.toString(16).padStart(6,"0")}`,n=`#${i.palette.ceramic.toString(16).padStart(6,"0")}`,s=i.weapon??Qc[i.id]??"assault";return`<span class="skin-gun" style="--gun-trim:${t};--gun-body:${n};--gun-glow:${i.gradient[0]}">
    <span class="gun-layer gun-body">${fa(i,e,s)}</span>
    <span class="gun-layer gun-trim">${fa(i,e,s)}</span>
  </span>`}function kS(i,e){const t=n=>`#${n.toString(16).padStart(6,"0")}`;return`<span class="skin-gun" style="--gun-trim:${t(i.accent)};--gun-body:${t(i.body)};--gun-glow:${t(i.glow)}">
    <span class="gun-layer gun-body">${Rn("assault",e)}</span>
    <span class="gun-layer gun-trim">${Rn("assault",e)}</span>
  </span>`}function Ss(){return'<i class="cur cur-key" aria-hidden="true">⚿</i>'}function ha(){return'<i class="cur cur-robux" aria-hidden="true">R$</i>'}function Vu(i){return i==="wrap"?'<span class="rw rw-wrap">▧</span>':i==="skin"?'<span class="rw rw-skin">✦</span>':i==="robux"?'<span class="rw rw-robux">R$</span>':'<span class="rw rw-key">⚿</span>'}function DS(){return'<i class="cur cur-coin" aria-hidden="true">◆</i>'}function er(){return'<i class="cur cur-ticket" aria-hidden="true">▤</i>'}function qu(i){return i.kind==="tickets"?'<span class="rw rw-ticket">▤</span>':i.kind==="coins"?'<span class="rw rw-coin">◆</span>':'<span class="rw rw-skin">✦</span>'}function po(i){const e=Number.isFinite(i)?Math.max(0,i):0,t=Math.floor(e/3600),n=Math.floor(e%3600/60);return t>0?`${t}h ${n}m`:`${n}m`}const Zl=[{key:"sensitivity",label:"Sensitivity",min:.1,max:3,step:.05,hint:"Mouse look speed. Rivals players usually sit around 0.8–1.4.",format:i=>i.toFixed(2)},{key:"adsSensitivity",label:"ADS sensitivity",min:.3,max:1.6,step:.05,hint:"Multiplier while aiming down sights.",format:i=>`×${i.toFixed(2)}`},{key:"fov",label:"Field of view",min:70,max:120,step:1,hint:"Rivals default is 100. 90–100 for duels, 105–110 for open arenas.",format:i=>`${i}°`},{key:"crosshairGap",label:"Crosshair gap",min:0,max:14,step:1,format:i=>`${i}px`},{key:"crosshairThickness",label:"Crosshair thickness",min:1,max:4,step:1,format:i=>`${i}px`},{key:"masterVolume",label:"Master volume",min:0,max:1,step:.01,format:i=>`${Math.round(i*100)}%`},{key:"sfxVolume",label:"SFX volume",min:0,max:1,step:.01,format:i=>`${Math.round(i*100)}%`}],NS=[{key:"autoSprint",label:"Auto sprint",hint:"Always sprint like every Rivals player does."},{key:"easySlide",label:"Easy slide",hint:"Tap crouch while running to slide."},{key:"dynamicCrosshair",label:"Dynamic crosshair",hint:"Gap follows your weapon spread."},{key:"crosshairDot",label:"Crosshair dot"},{key:"crosshairOutline",label:"Crosshair outline",hint:"Keeps the reticle readable on white walls."},{key:"cameraShake",label:"Camera shake"},{key:"viewmodelSway",label:"Viewmodel sway"},{key:"showDamageNumbers",label:"Damage numbers"},{key:"damageFlash",label:"Damage flashing"},{key:"showBlood",label:"Show blood"},{key:"showFps",label:"Show FPS / ping"},{key:"showScoreboardHints",label:"Show hotkey hints"},{key:"invertY",label:"Invert Y axis"},{key:"botsEnabled",label:"Duel bots",hint:"Turn off for a pure shooting range."}];class US{root;layer;callbacks;settings;save;screens={};returnScreen="main";current="none";scoreOpen=!1;scoreEl;home;constructor(e,t,n,s){this.root=e,this.settings=t,this.save=n,this.callbacks=s,this.layer=document.createElement("div"),this.layer.className="menu-layer",this.layer.innerHTML=this.templates(),e.appendChild(this.layer);for(const a of Array.from(this.layer.querySelectorAll(".screen")))a.id&&(this.screens[a.id.replace("scr-","")]=a);this.scoreEl=this.layer.querySelector("#scr-score"),this.home=new PS(this.layer.querySelector("#homeRoot"),t,n,{onPlay:()=>s.onPlay(),onDuel:()=>s.onDuel(),onOnline:()=>this.show("online"),onTheatre:()=>s.onTheatre(),onSettings:()=>this.show("settings","main"),onLoadout:()=>this.show("loadout","main"),onBuySkin:a=>s.onBuySkin(a),onEquipSkin:a=>s.onEquipSkin(a),onEquipWrap:a=>s.onEquipWrap(a),onBuyWrap:a=>s.onBuyWrap(a),onOpenWrapBox:a=>s.onOpenWrapBox(a),onOpenCase:(a,r)=>s.onOpenCase(a,r),onBuyCaseBundle:()=>s.onBuyCaseBundle(),onClaimMastery:(a,r)=>s.onClaimMastery(a,r),onClaimContract:(a,r)=>s.onClaimContract(a,r),onClaimPassTier:a=>s.onClaimPassTier(a),onClaimDaily:()=>s.onClaimDaily(),onNewDay:()=>s.onNewDay()}),this.bind(),this.syncSettings(),this.syncLoadout()}get isOpen(){return this.current!=="none"}get screen(){return this.current}templates(){const e=a=>`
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
      </div>`,n=(a,r)=>`<div class="wc-stat"><span>${a}</span><b>${r}</b></div>`,s=(a,r)=>{const o=Tt[r];return`
        <button class="weapon-card" data-slot="${a}" data-weapon="${r}">
          <span class="wc-cost">${o.keys===0?"FREE":`${o.keys} KEYS`}</span>
          <div class="wc-top">
            <span class="wc-icon">${Rn(r,30)}</span>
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
      <div class="screen has-art" id="scr-main">
        <div class="menu-bg" aria-hidden="true"><img src="./art/home-bg.jpg" alt="" /><i></i></div>
        <div id="homeRoot"></div>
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
                <button class="btn btn-ghost btn-small" data-act="theatre" style="flex:1">Theatre</button>
              </div>
              <div class="btn-row">
                <button class="btn btn-ghost btn-small" data-act="restart" style="flex:1">Restart session</button>
                <button class="btn btn-ghost btn-small" data-act="quit" style="flex:1">Main menu</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ONLINE LOBBY -->
      <div class="screen" id="scr-online">
        <div class="screen-inner online-shell">
          <div class="online-head">
            <button class="online-back" data-act="net-back" aria-label="Back">←</button>
            <div class="online-title">
              <span class="duel-kicker">STATIC-SITE READY · WEBRTC</span>
              <h2>ONLINE 1V1</h2>
            </div>
            <div class="online-mode-switch">
              <button class="on" data-net-mode="p2p">DIRECT P2P</button>
              <button data-net-mode="relay">RELAY</button>
            </div>
          </div>
          <p class="online-sub">Direct is truly peer-to-peer: no game server, no subscription and no server to keep alive. It works from a static GitHub&nbsp;Pages build — trade one code each way and play.</p>

          <section class="net-panel" data-net-panel="p2p">
            <label class="net-field"><span>CALLSIGN</span><input id="netName" maxlength="14" autocomplete="off" spellcheck="false" /></label>
            <div class="p2p-grid">
              <div class="p2p-half">
                <h3>HOST</h3>
                <p>Generate an invite, send it to your rival, then paste their reply.</p>
                <button class="btn btn-primary btn-small" data-act="p2p-host">CREATE INVITE</button>
                <label class="code-field">
                  <span>1 · SEND THIS INVITE</span>
                  <textarea id="p2pInvite" readonly spellcheck="false" placeholder="Your invite code appears here"></textarea>
                  <button type="button" class="net-copy" data-act="copy-invite">COPY</button>
                </label>
                <label class="code-field">
                  <span>2 · PASTE THEIR REPLY</span>
                  <textarea id="p2pAnswerIn" spellcheck="false" placeholder="Paste your rival's reply code"></textarea>
                </label>
                <button class="btn btn-ghost btn-small" data-act="p2p-answer">START MATCH</button>
              </div>
              <div class="p2p-or"><span>OR</span></div>
              <div class="p2p-half">
                <h3>JOIN</h3>
                <p>Paste the host's invite, then send your reply code back to them.</p>
                <label class="code-field">
                  <span>1 · PASTE THE INVITE</span>
                  <textarea id="p2pInviteIn" spellcheck="false" placeholder="Paste the host's invite code"></textarea>
                </label>
                <button class="btn btn-primary btn-small" data-act="p2p-join">GENERATE REPLY</button>
                <label class="code-field">
                  <span>2 · SEND THIS REPLY</span>
                  <textarea id="p2pAnswerOut" readonly spellcheck="false" placeholder="Your reply code appears here"></textarea>
                  <button type="button" class="net-copy" data-act="copy-answer">COPY</button>
                </label>
              </div>
            </div>
            <div class="net-status" id="netStatus">PICK HOST OR JOIN</div>
            <div class="net-room" id="netRoom" hidden>
              <span>DIRECT SESSION</span><b id="netRoomCode">P2P</b>
              <button class="net-copy" data-act="net-copy">COPY</button>
            </div>
          </section>

          <section class="net-panel relay-panel" data-net-panel="relay" hidden>
            <div class="relay-head"><h3>RELAY ROOM</h3><p>Server-arbitrated rooms through a Node relay. Use this when you want a four-character code instead of copy-paste signalling.</p></div>
            <label class="net-field"><span>RELAY</span><input id="netUrl" spellcheck="false" autocomplete="off" /></label>
            <label class="net-field"><span>CALLSIGN</span><input id="netRelayName" maxlength="14" autocomplete="off" spellcheck="false" /></label>
            <div class="net-actions">
              <button class="btn btn-primary btn-small" data-act="net-host">HOST ROOM</button>
              <div class="net-join">
                <input id="netCode" placeholder="CODE" maxlength="4" autocomplete="off" spellcheck="false" />
                <button class="btn btn-ghost btn-small" data-act="net-join">JOIN</button>
              </div>
            </div>
            <p class="relay-note">Self-host <code>server/index.mjs</code> and point the field at its WSS URL. Rooms hold exactly two players.</p>
          </section>

          <div class="online-foot">
            <span>DIRECT uses WebRTC with a public STUN lookup. A strict symmetric NAT can block it; fall back to the relay in that case.</span>
            <button class="btn btn-ghost btn-small" data-act="net-back">BACK TO LOBBY</button>
          </div>
        </div>
      </div>

      <!-- ONLINE MATCH MENU -->
      <div class="screen" id="scr-onlinePause">
        <div class="screen-inner" style="display:flex;justify-content:center">
          <div class="panel pause-card online-menu-card">
            <div class="duel-kicker">ONLINE DUEL · LIVE</div>
            <h2>MATCH MENU</h2>
            <p>The match does not pause. Your opponent can still move while this menu is open.</p>
            <div class="menu-actions" style="max-width:none;margin-top:12px">
              <button class="btn btn-primary" data-act="online-resume">RESUME</button>
              <button class="btn btn-ghost btn-small" data-act="online-forfeit" style="color:#ff7a70">FORFEIT MATCH</button>
            </div>
          </div>
        </div>
      </div>

      <!-- DUEL RESULT -->
      <div class="screen" id="scr-duel">
        <div class="screen-inner" style="display:flex;justify-content:center">
          <div class="panel pause-card duel-card">
            <div class="duel-kicker" id="duelKicker">1V1 DUEL · FIRST TO 5</div>
            <h2 id="duelResult">VICTORY</h2>
            <div class="duel-final">
              <div class="duel-final-side you"><span>YOU</span><b id="duelYou">5</b></div>
              <div class="duel-final-mid"><span>SET</span><b id="duelSetTarget">5</b></div>
              <div class="duel-final-side"><span id="duelThemLabel">BOT</span><b id="duelThem">0</b></div>
            </div>
            <p id="duelSub">Every round reset; every kill on the tape.</p>
            <div class="menu-actions" style="max-width:none;margin-top:14px">
              <button class="btn btn-primary" data-act="duel-rematch" id="duelRematch">REMATCH</button>
              <div class="btn-row">
                <button class="btn btn-ghost btn-small" data-act="quit" style="flex:1">Main menu</button>
                <button class="btn btn-ghost btn-small" data-act="theatre" style="flex:1">Theatre</button>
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
                ${Zl.map(e).join("")}
                <div class="setting">
                  <label>Crosshair colour</label>
                  <input type="color" data-key="crosshairColor" data-kind="color" />
                  <span class="hint">Cyan or green reads best on the white tiles.</span>
                </div>
              </div>
              <div class="settings-col">
                ${NS.map(t).join("")}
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
              <div class="loadout-col"><h3>Primary</h3>${E2.map(a=>s("primary",a)).join("")}</div>
              <div class="loadout-col"><h3>Secondary</h3>${T2.map(a=>s("secondary",a)).join("")}</div>
              <div class="loadout-col"><h3>Melee</h3>${A2.map(a=>s("melee",a)).join("")}</div>
              <div class="loadout-col"><h3>Utility</h3>${R2.map(a=>s("utility",a)).join("")}</div>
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
            <thead><tr><th>Player</th><th class="num" data-col="kills">Elims</th><th class="num" data-col="deaths">Deaths</th><th class="num">Score</th></tr></thead>
            <tbody id="scoreBody"></tbody>
          </table>
        </div>
      </div>
    `}bind(){this.layer.addEventListener("click",e=>{const t=e.target,n=t.closest("[data-act]");if(n){const r=n.dataset.act;switch(r){case"play":this.callbacks.onPlay();break;case"duel":this.callbacks.onDuel();break;case"online":this.show("online");break;case"p2p-host":{const o=this.callsign();this.setP2PInvite(""),this.setP2PAnswer(""),this.callbacks.onOnlineP2PHost(o);break}case"p2p-join":{const o=this.layer.querySelector("#p2pInviteIn")?.value??"";if(o.trim().length<20){this.setNetStatus("PASTE THE FULL HOST INVITE FIRST",!0);break}this.setP2PAnswer(""),this.callbacks.onOnlineP2PJoin(this.callsign(),o.trim());break}case"p2p-answer":{const o=this.layer.querySelector("#p2pAnswerIn")?.value??"";if(o.trim().length<20){this.setNetStatus("PASTE THE FULL REPLY CODE FIRST",!0);break}this.callbacks.onOnlineP2PAnswer(o.trim());break}case"copy-invite":case"copy-answer":{const o=r==="copy-invite"?"#p2pInvite":"#p2pAnswerOut",l=this.layer.querySelector(o)?.value??"";l&&navigator.clipboard?.writeText(l),this.setNetStatus("CODE COPIED · SEND IT TO YOUR RIVAL");break}case"net-mode":{const o=n.dataset.netMode==="relay"?"relay":"p2p";this.setOnlineMode(o);break}case"net-host":{const o=this.layer.querySelector("#netUrl")?.value??"",l=this.layer.querySelector("#netRelayName")?.value??"PLAYER";this.callbacks.onNetHost(o,l);break}case"net-join":{const o=this.layer.querySelector("#netUrl")?.value??"",l=this.layer.querySelector("#netRelayName")?.value??"PLAYER",c=this.layer.querySelector("#netCode")?.value??"";if(c.trim().length<4){this.setNetStatus("ENTER THE 4-CHARACTER ROOM CODE",!0);break}this.callbacks.onNetJoin(o,l,c.trim().toUpperCase());break}case"net-back":this.callbacks.onNetBack(),this.show("main");break;case"net-copy":{const o=this.layer.querySelector("#netRoomCode")?.textContent??"";navigator.clipboard?.writeText(o),this.setNetStatus("ROOM CODE COPIED");break}case"duel-rematch":this.callbacks.onDuelRematch();break;case"online-resume":this.callbacks.onOnlineResume();break;case"online-forfeit":this.callbacks.onOnlineForfeit();break;case"resume":this.callbacks.onResume();break;case"restart":this.callbacks.onRestart();break;case"quit":this.callbacks.onQuit();break;case"respawn":this.callbacks.onRespawn();break;case"settings-main":this.show("settings","main");break;case"settings-pause":this.show("settings","pause");break;case"loadout-main":this.show("loadout","main");break;case"loadout-pause":this.show("loadout","pause");break;case"close-settings":this.show(this.returnScreen,"main");break;case"close-loadout":this.show(this.returnScreen,"main");break;case"defaults":this.resetDefaults();break;case"theatre":this.callbacks.onTheatre();break}return}const s=t.closest(".weapon-card");if(s){const r=s.dataset.slot,o=s.dataset.weapon;r&&o&&(this.callbacks.onLoadout(r,o),this.syncLoadout());return}const a=t.closest('[data-kind="toggle"]');if(a){const r=a.dataset.key,o=!this.settings[r];this.callbacks.onSettings({[r]:o}),a.classList.toggle("on",o)}}),this.layer.addEventListener("input",e=>{const t=e.target,n=t.dataset.key,s=t.dataset.kind;if(n)if(s==="range"){const a=Number(t.value),r=this.layer.querySelector(`[data-out="${n}"]`),o=Zl.find(l=>l.key===n);r&&o?.format&&(r.textContent=o.format(a)),this.callbacks.onSettings({[n]:a})}else s==="color"&&this.callbacks.onSettings({crosshairColor:t.value})}),this.layer.addEventListener("change",e=>{const t=e.target,n=t.dataset.key;n&&(n==="quality"?this.callbacks.onSettings({quality:t.value}):this.callbacks.onSettings({[n]:Number(t.value)}))})}resetDefaults(){const e={sensitivity:1,adsSensitivity:.85,fov:100,crosshairColor:"#ffffff",crosshairGap:5,crosshairThickness:2,crosshairDot:!0,crosshairOutline:!0,dynamicCrosshair:!0,autoSprint:!0,easySlide:!0,masterVolume:.85,sfxVolume:1,cameraShake:!0,viewmodelSway:!0,showDamageNumbers:!0,damageFlash:!0,showBlood:!0,showFps:!0,showScoreboardHints:!0,invertY:!1,quality:"high"};this.callbacks.onSettings(e),this.syncSettings()}syncSettings(){for(const e of Array.from(this.layer.querySelectorAll("[data-key]"))){const t=e.dataset.key,n=e.dataset.kind,s=this.settings[t];if(n==="range"&&e instanceof HTMLInputElement){e.value=String(s);const a=Zl.find(o=>o.key===t),r=this.layer.querySelector(`[data-out="${t}"]`);r&&a?.format&&(r.textContent=a.format(Number(s)))}else n==="toggle"?e.classList.toggle("on",!!s):(n==="color"&&e instanceof HTMLInputElement||n==="select"&&e instanceof HTMLSelectElement)&&(e.value=String(s))}}syncLoadout(){for(const e of Array.from(this.layer.querySelectorAll(".weapon-card"))){const t=e.dataset.slot,n=e.dataset.weapon;e.classList.toggle("selected",this.settings.loadout[t]===n)}}updateSave(e){this.save=e,this.home.refresh()}syncProgression(){this.home.refresh()}showHomeTab(e){this.home.setTab(e)}show(e,t="main"){(e==="settings"||e==="loadout")&&(this.returnScreen=t),e!=="settings"&&e!=="loadout"&&(this.returnScreen=e),e==="settings"&&this.syncSettings(),e==="loadout"&&this.syncLoadout(),e==="main"&&this.home.refresh(),this.current=e;for(const n of Object.keys(this.screens))this.screens[n].classList.toggle("show",n===e)}hide(){this.current="none";for(const e of Object.keys(this.screens))this.screens[e].classList.remove("show");this.scoreOpen=!1,this.scoreEl.classList.remove("show")}back(){return this.current==="duel"?(this.show("main"),!0):this.current==="online"?(this.callbacks.onNetBack(),this.show("main"),!0):this.current==="onlinePause"?(this.callbacks.onOnlineResume(),!0):this.current==="settings"||this.current==="loadout"?(this.show(this.returnScreen,this.returnScreen),!0):this.current==="pause"?(this.callbacks.onResume(),!0):!1}updatePauseStats(e=0,t=0,n=0){const s=this.layer.querySelector('[data-ps="kills"]'),a=this.layer.querySelector('[data-ps="acc"]'),r=this.layer.querySelector('[data-ps="ttk"]');s&&(s.textContent=String(e)),a&&(a.textContent=t>0?`${Math.round(t*100)}%`:"—"),r&&(r.textContent=n>0?`${n.toFixed(2)}s`:"—")}showDeath(e){const t=this.layer.querySelector("#deathSub");t&&(t.textContent=e),this.show("death")}showDuelResult(e,t,n,s="BOT",a=!1,r=!1,o=5,l=0,c=0){const h=this.layer.querySelector("#duelResult"),d=this.layer.querySelector("#duelKicker"),u=this.layer.querySelector("#duelSetTarget");d&&(d.textContent=`1V1 DUEL · FIRST TO ${o}`),u&&(u.textContent=String(o));const f=this.layer.querySelector("#duelSub"),g=this.layer.querySelector("#duelYou"),y=this.layer.querySelector("#duelThem"),p=this.layer.querySelector("#duelThemLabel"),m=this.layer.querySelector("#duelRematch");h&&(h.textContent=e?"VICTORY":"DEFEAT"),h&&h.classList.toggle("lost",!e),g&&(g.textContent=String(t)),y&&(y.textContent=String(n)),p&&(p.textContent=a?s.toUpperCase().slice(0,12):"BOT"),m&&(m.textContent=a?"FIND NEW MATCH":"REMATCH"),f&&(f.textContent=a?r?e?`${s} forfeited the set. The win is yours — find another room.`:`You forfeited the online set. ${s} takes it — find another room.`:e?`First to ${o} online. ${s} takes second — find another room when you're ready.`:`${s} took the online set. Every round resets; find another room and run it back.`:e?"First to five. The range is yours — run it back or take the tape to the Theatre.":"The bot took the set. Every round resets; review the tape and queue again.",(l>0||c>0)&&(f.textContent+=` · +${l} XP · +${c} COINS`)),this.show("duel")}setNetStatus(e,t=!1){const n=this.layer.querySelector("#netStatus");n&&(n.textContent=e,n.classList.toggle("err",t))}showNetRoom(e,t){const n=this.layer.querySelector("#netRoom"),s=this.layer.querySelector("#netRoomCode");s&&(s.textContent=e),n&&(n.hidden=!1),this.setNetStatus(t?"ROOM OPEN · WAITING FOR OPPONENT":"OPPONENT FOUND · STARTING…")}hideNetRoom(){const e=this.layer.querySelector("#netRoom"),t=this.layer.querySelector("#netRoomCode");e&&(e.hidden=!0),t&&(t.textContent="----"),this.setNetStatus("HOST A ROOM OR ENTER A CODE")}setNetName(e){for(const t of["#netName","#netRelayName"]){const n=this.layer.querySelector(t);n&&(n.value=e)}}setRelayUrl(e){const t=this.layer.querySelector("#netUrl");t&&!t.value&&(t.value=e)}callsign(){return(this.layer.querySelector("#netName")?.value??"PLAYER").trim().slice(0,14)||"PLAYER"}setOnlineMode(e){for(const t of Array.from(this.layer.querySelectorAll("[data-net-mode]")))t.classList.toggle("on",t.dataset.netMode===e);for(const t of Array.from(this.layer.querySelectorAll("[data-net-panel]")))t.hidden=t.dataset.netPanel!==e;this.setNetStatus(e==="p2p"?"PICK HOST OR JOIN":"HOST A ROOM OR ENTER A CODE")}setP2PInvite(e){const t=this.layer.querySelector("#p2pInvite");t&&(t.value=e)}setP2PAnswer(e){const t=this.layer.querySelector("#p2pAnswerOut");t&&(t.value=e)}resetOnlineInputs(){const e=["#p2pInvite","#p2pInviteIn","#p2pAnswerIn","#p2pAnswerOut"];for(const t of e){const n=this.layer.querySelector(t);n&&(n.value="")}}setScoreboardMode(e){const t=this.layer.querySelector('[data-col="kills"]'),n=this.layer.querySelector('[data-col="deaths"]');t&&(t.textContent=e?"Rounds":"Elims"),n&&(n.textContent=e?"Losses":"Deaths")}setScoreboard(e){const t=this.layer.querySelector("#scoreBody");t&&(t.innerHTML=e.map(n=>`<tr class="${n.you?"you":""}${n.alive?"":" dead"}">
          <td>${OS(n.name)}</td>
          <td class="num">${n.kills}</td>
          <td class="num">${n.deaths}</td>
          <td class="num">${Math.round(n.score)}</td>
        </tr>`).join(""))}toggleScoreboard(e,t){return this.scoreOpen=t??!this.scoreOpen,this.setScoreboard(e),this.scoreEl.classList.toggle("show",this.scoreOpen),this.scoreOpen}get scoreboardOpen(){return this.scoreOpen}destroy(){this.home.destroy(),this.layer.remove()}}function OS(i){return i.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`)}const Nn=6,Ep=12,FS=120,xr=7+Nn*5,zS=Ep*FS,Bo="rivals-theatre-v1",BS=4,Yu=[10181887,16729413,6746357,16762941,7266879,16747224];function HS(i){return Yu[i%Yu.length]}const ai=(i,e)=>Math.max(-32767,Math.min(32767,Math.round(i*e)));function GS(i){const e=new Int16Array(i.length*xr);let t=0;for(const n of i)for(let s=0;s<xr;s++)e[t++]=n[s]??0;return $S(new Uint8Array(e.buffer))}function WS(i){const e=VS(i.data),t=new Int16Array(e.buffer,e.byteOffset,Math.floor(e.byteLength/2)),n=Math.min(i.frameCount,Math.floor(t.length/xr)),s=new Float32Array(n),a=new Float32Array(n*6),r=new Float32Array(n*Nn*5);for(let l=0;l<n;l++){const c=l*xr;s[l]=t[c]/100;const h=l*6;a[h]=t[c+1]/100,a[h+1]=t[c+2]/100,a[h+2]=t[c+3]/100,a[h+3]=t[c+4]/1e4,a[h+4]=t[c+5]/1e4,a[h+5]=t[c+6];const d=l*Nn*5;for(let u=0;u<Nn;u++){const f=c+7+u*5,g=d+u*5;r[g]=t[f],r[g+1]=t[f+1]/100,r[g+2]=t[f+2]/100,r[g+3]=t[f+3]/100,r[g+4]=t[f+4]/1e4}}const o=s.length>0?s[0]:0;if(o>.001)for(let l=0;l<n;l++)s[l]-=o;return{times:s,player:a,bots:r,frameCount:n}}function $S(i){let e="";for(let n=0;n<i.length;n+=32768)e+=String.fromCharCode(...i.subarray(n,n+32768));return btoa(e)}function VS(i){const e=atob(i),t=new Uint8Array(e.length);for(let n=0;n<e.length;n++)t[n]=e.charCodeAt(n);return t}class qS{frames=[];events=[];elapsed=0;sampleAccum=0;active=!1;meta=YS();botInfo=[];botIds=[];get recording(){return this.active}get time(){return this.elapsed}start(e,t,n="loading-arena",s="TRAINING"){this.frames=[],this.events=[],this.elapsed=0,this.sampleAccum=0,this.active=!0,this.botInfo=e.slice(0,Nn).map((a,r)=>({name:a.name,color:HS(r)})),this.botIds=e.slice(0,Nn).map(a=>a.id),this.meta={map:t,mode:s,date:Date.now(),duration:0,kills:0,deaths:0,accuracy:0,bestTTK:0,streak:0,bots:this.botInfo,art:n}}sample(e,t,n,s){if(!this.active)return;this.elapsed+=e,this.sampleAccum+=e;const a=1/Ep;for(;this.sampleAccum>=a;)this.sampleAccum-=a,this.frames.push(this.frame(t,n)),this.frames.length>zS&&this.frames.shift()}frame(e,t){const n=new Array(xr).fill(0);n[0]=ai(this.elapsed,100),n[1]=ai(e.pos.x,100),n[2]=ai(e.pos.y,100),n[3]=ai(e.pos.z,100),n[4]=ai(e.yaw,1e4),n[5]=ai(e.pitch,1e4),n[6]=e.alive?1:0;for(let s=0;s<Nn;s++){const a=this.botIds[s],r=t.find(l=>l.id===a),o=7+s*5;r&&(n[o]=r.alive?1:0,n[o+1]=ai(r.pos.x,100),n[o+2]=ai(r.pos.y,100),n[o+3]=ai(r.pos.z,100),n[o+4]=ai(r.faceYaw,1e4))}return n}addKill(e,t,n){if(!this.active)return;const s=this.botIds.indexOf(e.id);this.events.push({t:this.elapsed,kind:"kill",x:e.pos.x,y:e.pos.y+1.2,z:e.pos.z,slot:s>=0?s:void 0,head:t,weapon:n}),this.meta.kills+=1}addDeath(){this.active&&(this.events.push({t:this.elapsed,kind:"death",x:0,y:0,z:0}),this.meta.deaths+=1)}updateStats(e,t,n){this.meta.accuracy=e,this.meta.bestTTK=t,this.meta.streak=Math.max(this.meta.streak,n)}makeClip(e){if(!this.active||this.frames.length<8)return null;const t=e?Math.max(0,this.elapsed-e):0,n=this.frames.filter(g=>g[0]/100>=t);if(n.length<4)return null;const s=n[0][0]/100,a=n.map(g=>{const y=g.slice();return y[0]=ai(g[0]/100-s,100),y}),r=a[a.length-1][0]/100,o=this.events.filter(g=>g.t>=s).map(g=>({...g,t:g.t-s})),l=Math.max(.5,r),c=o.filter(g=>g.kind==="kill").length,h=o.filter(g=>g.kind==="death").length,d=c>0?`${this.meta.mode} · ${c} ELIM${c===1?"":"S"}`:`${this.meta.mode} HIGHLIGHT`,u=c>=2?["loading-duel","loading-arena"]:h>0?["loading-agent","loading-duel"]:["loading-hero","loading-arena","loading-duel"],f=u[Math.floor(this.elapsed)%u.length];return{...this.meta,id:`clip-${Date.now().toString(36)}-${Math.floor(Math.random()*1e4).toString(36)}`,title:d,data:GS(a),events:o,frameCount:a.length,duration:l,kills:c,deaths:h,art:f,date:Date.now(),bots:this.botInfo}}finish(){const e=this.makeClip();return this.active=!1,e}reset(){this.frames=[],this.events=[],this.elapsed=0,this.active=!1}}function YS(){return{map:"Training Range",mode:"TRAINING",date:Date.now(),duration:0,kills:0,deaths:0,accuracy:0,bestTTK:0,streak:0,bots:[],art:"loading-arena"}}function Rr(){try{const i=localStorage.getItem(Bo);if(!i)return[];const e=JSON.parse(i);return Array.isArray(e)?e.filter(t=>{if(!t||typeof t!="object")return!1;const n=t;return typeof n.id=="string"&&typeof n.data=="string"&&typeof n.title=="string"}):[]}catch{return[]}}function Tp(i){const e=Rr().filter(t=>t.id!==i.id);for(e.unshift(i);e.length>BS;)e.pop();try{localStorage.setItem(Bo,JSON.stringify(e))}catch{e.pop();try{localStorage.setItem(Bo,JSON.stringify(e))}catch{}}return e}function XS(i){const e=Rr().filter(t=>t.id!==i);try{localStorage.setItem(Bo,JSON.stringify(e))}catch{}return e}function KS(i){const e=new Date(i);return e.toLocaleDateString(void 0,{month:"short",day:"numeric"})+" · "+e.toLocaleTimeString(void 0,{hour:"2-digit",minute:"2-digit"})}function tr(i){const e=Math.max(0,Math.round(i));return`${Math.floor(e/60)}:${String(e%60).padStart(2,"0")}`}const Xu=[{id:"tour-arena",title:"Arena Flyover",subtitle:"A slow pass over the floating white-grid Arena",art:"loading-duel",map:"Arena",duration:13.5,shots:[{dur:5,from:[40,23,54],to:[14,8,19],lookFrom:[0,3,0],lookTo:[0,3,-2],fov:54,caption:"ARENA · FLOATING BOX"},{dur:4.5,from:[10,3.2,14],to:[2,4.8,2],lookFrom:[0,3,0],lookTo:[0,4.2,-2],fov:60,caption:"CENTRE · RAMP LINE"},{dur:4,from:[-22,8,18],to:[-14,7,0],lookFrom:[-4,3,0],lookTo:[0,4,-6],fov:55,caption:"HOLLOW WALL · WEST LANE"}]},{id:"tour-slide",title:"Slide Line",subtitle:"Low and fast down the west corridor",art:"loading-duel",map:"Training Range",duration:10,shots:[{dur:5,from:[-21,1.5,15],to:[-21,1.1,-4],lookFrom:[-21,1.2,10],lookTo:[-21,1.1,-14],fov:72,caption:"WEST CORRIDOR · SLIDE CHAIN"},{dur:5,from:[-15,5.5,9],to:[-25,4.4,13],lookFrom:[-27,3.4,16],lookTo:[-27,3.2,16],fov:52,caption:"HIGH PERCH · RAMP SUPER-JUMP"}]},{id:"tour-duel",title:"Duel Distance",subtitle:"The range from a competitor’s eye line",art:"loading-hero",map:"Training Range",duration:11,shots:[{dur:5.5,from:[0,1.72,21],to:[0,1.72,12],lookFrom:[0,1.7,4],lookTo:[0,1.55,-6],fov:100,caption:"SPAWN · EYE LINE"},{dur:5.5,from:[13.5,2.4,2],to:[13.5,1.9,-6],lookFrom:[20,3.6,-12],lookTo:[23,6.4,-16],fov:84,caption:"WINDOW WALL · CATWALK PEEK"}]}];function Vn(i,e,t,n,s,a,r){const o=new Ue(new yt(i,e,t),n);return o.position.set(s,a,r),o.castShadow=!1,o.receiveShadow=!0,o}function Ku(i,e,t){const n=new Oe,s=[],a=(S,M=.62)=>{const b=new Pt({color:S,roughness:M,metalness:.08,flatShading:!0});return s.push(b),b},r=a(i),o=a(i,.7),l=a(e,.4),c=a(16053752,.75),h=a(t?14264110:2829619,.32),d=Vn(.52,.56,.3,r,0,1.06,0);n.add(d),n.add(Vn(.54,.08,.315,l,0,1.24,0));const u=Vn(.34,.32,.32,c,0,1.55,0);n.add(u),n.add(Vn(.3,.09,.02,a(1448482,.35),0,1.58,-.165));const f=new Oe;f.position.set(-.13,.78,0),f.add(Vn(.18,.76,.2,o,0,-.38,0));const g=new Oe;g.position.set(.13,.78,0),g.add(Vn(.18,.76,.2,o,0,-.38,0)),n.add(f,g);const y=new Oe;y.position.set(-.33,1.27,0),y.add(Vn(.14,.5,.16,o,0,-.22,0));const p=new Oe;p.position.set(.33,1.27,0),p.add(Vn(.14,.5,.16,o,0,-.22,0)),y.rotation.set(-1.15,.18,.1),p.rotation.set(-1.28,-.2,-.1),n.add(y,p);const m=new Oe;return m.position.set(.12,1.1,-.3),m.add(Vn(.12,.15,.66,h,0,0,-.12)),m.add(Vn(.07,.07,.42,h,0,.01,-.56)),m.add(Vn(.16,.22,.1,h,0,-.12,-.05)),m.add(Vn(.09,.1,.18,l,0,.09,-.02)),n.add(m),{group:n,legL:f,legR:g,armL:y,armR:p,torso:d,head:u,mats:s,speed:0,deadSince:-1,baseY:0}}function jS(i){i.group.traverse(e=>{e instanceof Ue&&e.geometry.dispose()});for(const e of i.mats)e.dispose();i.group.removeFromParent()}class ZS{group=new Oe;time=0;paused=!1;speed=1;finished=!1;mode;title;subtitle;duration;clip;tour;onCaption=null;onFinished=null;camera;scene;world;decoded=null;ghosts=[];playerGhost=null;shotIndex=-1;caption="";camPos=new E(0,8,20);camLook=new E(0,1.5,0);roll=0;fov=60;frameIndex=0;tempPos=new E;tempLook=new E;constructor(e,t,n=null){this.scene=e,this.camera=t,this.world=n,e.add(this.group)}playClip(e){this.mode="clip",this.clip=e,this.tour=null,this.title=e.title,this.subtitle=`${e.map} · ${e.kills} KILL${e.kills===1?"":"S"} · ${e.deaths} DEATH${e.deaths===1?"":"S"}`,this.duration=Math.max(1,e.duration),this.decoded=WS(e),this.buildGhosts(e.bots),this.time=0,this.finished=!1,this.paused=!1,this.speed=1,this.shotIndex=-1,this.frameIndex=0,this.caption=e.title,this.apply(0)}playTour(e){this.mode="tour",this.clip=null,this.tour=e,this.title=e.title,this.subtitle=e.subtitle,this.duration=e.duration,this.decoded=null,this.time=0,this.finished=!1,this.paused=!1,this.speed=1,this.shotIndex=-1,this.caption="",this.computeTourCamera()}buildGhosts(e){this.clearGhosts(),this.playerGhost=Ku(15790580,16762161,!0),this.group.add(this.playerGhost.group),this.ghosts.push(this.playerGhost);for(let t=0;t<Nn;t++){const n=e[t]??{color:10181887},s=Ku(n.color,16777215,!1);s.group.visible=!1,this.group.add(s.group),this.ghosts.push(s)}}clearGhosts(){for(const e of this.ghosts)jS(e);this.ghosts=[],this.playerGhost=null}togglePause(){this.finished||(this.paused=!this.paused)}seek(e){this.time=Bt(e,0,this.duration),this.finished=!1,this.frameIndex=0,this.shotIndex=-1,this.apply(0)}cycleSpeed(){this.speed=this.speed===1?.5:this.speed===.5?1.5:1}cameraStyle=0;cycleCamera(){return this.cameraStyle=(this.cameraStyle+1)%4,this.shotIndex=-1,["DIRECTOR","WIDE","CHASE","ORBIT"][this.cameraStyle]}update(e){if(this.finished){this.apply(0);return}this.paused||(this.time=Math.min(this.duration,this.time+e*this.speed),this.time>=this.duration-1e-4&&(this.finished=!0,this.onFinished?.())),this.apply(e)}apply(e){this.mode==="tour"?this.computeTourCamera():(this.interpolateActors(),this.computeShotCamera(e)),this.camera.position.copy(this.camPos),this.camera.lookAt(this.camLook),this.camera.rotation.z+=this.roll,Math.abs(this.camera.fov-this.fov)>.01&&(this.camera.fov=bn(this.camera.fov,this.fov,6,Math.max(e,.016)),this.camera.updateProjectionMatrix()),window.__fov=this.camera.fov}interpolateActors(){const e=this.decoded;if(!e||!this.playerGhost)return;const t=this.time,n=e.times.length;let s=Math.min(this.frameIndex,n-2);for(s<0&&(s=0);s<n-2&&e.times[s+1]<t;)s++;for(;s>0&&e.times[s]>t;)s--;this.frameIndex=s;const a=e.times[s],r=e.times[Math.min(s+1,n-1)],o=r>a?Bt((t-a)/(r-a),0,1):0,l=s*6,c=Math.min(s+1,n-1)*6,h=e.player[l]+(e.player[c]-e.player[l])*o,d=e.player[l+1]+(e.player[c+1]-e.player[l+1])*o,u=e.player[l+2]+(e.player[c+2]-e.player[l+2])*o,f=Ju(e.player[l+3],e.player[c+3],o),g=e.player[l+5]>.5,y=Math.max(1e-4,r-a),p=Math.hypot(e.player[c]-h,e.player[c+2]-u)/y,m=this.playerGhost;g?(m.deadSince=-1,m.group.visible=!0,Zu(m,h,d,u,f,t,p)):ju(m,h,d,u,f,t,0);for(let S=0;S<Nn;S++){const M=this.ghosts[S+1];if(!M)continue;const b=s*Nn*5+S*5,P=Math.min(s+1,n-1)*Nn*5+S*5,A=e.bots[b]>.5,_=e.bots[b+1]+(e.bots[P+1]-e.bots[b+1])*o,I=e.bots[b+2]+(e.bots[P+2]-e.bots[b+2])*o,w=e.bots[b+3]+(e.bots[P+3]-e.bots[b+3])*o,x=Ju(e.bots[b+4],e.bots[P+4],o)+Math.PI;if(!A){ju(M,_,I,w,x,t,S);continue}M.deadSince=-1,M.group.visible=!0;const k=Math.hypot(e.bots[P+1]-_,e.bots[P+3]-w)/y;Zu(M,_,I,w,x,t,k)}}playerAt(){const e=this.decoded;if(!e)return{x:0,y:0,z:0,yaw:0};const n=Math.min(this.frameIndex,e.times.length-1)*6;return{x:e.player[n],y:e.player[n+1],z:e.player[n+2],yaw:e.player[n+3]}}botAt(e){const t=this.decoded;if(!t)return null;const s=Math.min(this.frameIndex,t.times.length-1)*Nn*5+e*5;return t.bots[s]<.5?null:{x:t.bots[s+1],y:t.bots[s+2],z:t.bots[s+3]}}nearestBot(){const e=this.playerAt();let t=null,n=1/0;for(let s=0;s<Nn;s++){const a=this.botAt(s);if(!a)continue;const r=(a.x-e.x)**2+(a.z-e.z)**2;r<n&&(n=r,t=a)}return t}computeShotCamera(e){const t=this.playerAt(),n=this.nearestBot(),s=this.clip;let a=null;if(s)for(const d of s.events){if(d.kind!=="kill")continue;const u=this.time-d.t;if(u>=0&&u<2.6){a=d;break}}let r=0;this.cameraStyle===1?r=2:this.cameraStyle===2?r=1:this.cameraStyle===3?r=0:r=Math.floor(this.time/5.2)%5,a&&this.cameraStyle===0&&(r=5);let o=!1;if(r!==this.shotIndex)this.shotIndex=r,o=!0;else{const d=Math.floor(this.time/5.2);d!==this.shotPhase&&(o=!0),this.shotPhase=d}const l=this.tempPos,c=this.tempLook;switch(r){case 1:{const d=-Math.sin(t.yaw),u=-Math.cos(t.yaw);l.set(t.x-d*3.4,t.y+2.05,t.z-u*3.4),c.set(t.x+d*4,t.y+1.45,t.z+u*4),this.fov=62;break}case 2:{const d=(t.x+(n?.x??t.x))/2,u=(t.z+(n?.z??t.z))/2,f=this.time*.22+.7,g=11+Math.sin(this.time*.17)*1.5;l.set(d+Math.cos(f)*g,Math.max(t.y,n?.y??t.y)+8.2,u+Math.sin(f)*g),c.set(d,t.y+1.15,u),this.fov=50;break}case 3:{const d=(t.x+(n?.x??t.x))/2,u=(t.z+(n?.z??t.z))/2,f=this.time*.5;l.set(d+Math.cos(f)*6.4,t.y+3.1,u+Math.sin(f)*6.4),c.set(d,t.y+1.2,u),this.fov=58;break}case 4:{const d=-Math.sin(t.yaw),u=-Math.cos(t.yaw);l.set(t.x+d*1.8-u*2.4,t.y+.55,t.z+u*1.8+d*2.4),c.set(t.x,t.y+1.1,t.z),this.fov=50;break}case 5:{const d=a?this.time-a.t:0,u=a,f=u.slot!==void 0?this.ghosts[u.slot+1]:null;f?f.torso.getWorldPosition(es):es.set(u.x,u.y,u.z);let g=t.x-es.x,y=t.z-es.z,p=Math.hypot(g,y);p<1&&(g=Math.sin(t.yaw),y=Math.cos(t.yaw),p=1);const m=4.6-Math.min(2.4,d*.6);l.set(es.x+g/p*m,es.y+.9,es.z+y/p*m),c.copy(es),this.fov=42;break}default:{const d=-Math.sin(t.yaw),u=-Math.cos(t.yaw),f=Math.cos(t.yaw),g=-Math.sin(t.yaw);l.set(t.x-d*3.4+f*.85,t.y+2.05,t.z-u*3.4+g*.85),c.set(t.x+d*5.5,t.y+1.25,t.z+u*5.5),this.fov=62;break}}this.clampCamera(l,c);const h=this.time;l.x+=Math.sin(h*1.7)*.02+Math.sin(h*.53)*.03,l.y+=Math.sin(h*1.3+2)*.02,c.x+=Math.sin(h*.9+1)*.04,c.y+=Math.sin(h*1.1+3)*.03,o||e===0?(this.camPos.copy(l),this.camLook.copy(c)):(this.camPos.lerp(l,1-Math.exp(-6*e)),this.camLook.lerp(c,1-Math.exp(-8*e))),this.roll=Math.sin(h*.7)*.012}shotPhase=0;computeTourCamera(){const e=this.tour;if(!e)return;let t=this.time,n=e.shots[0];for(const o of e.shots){if(t<=o.dur){n=o;break}t-=o.dur}const s=Math.max(1e-4,n.dur),a=vr(0,1,Bt(t/s,0,1)),r=a*a*(3-2*a);this.camPos.set(n.from[0]+(n.to[0]-n.from[0])*r,n.from[1]+(n.to[1]-n.from[1])*r,n.from[2]+(n.to[2]-n.from[2])*r),this.camLook.set(n.lookFrom[0]+(n.lookTo[0]-n.lookFrom[0])*r,n.lookFrom[1]+(n.lookTo[1]-n.lookFrom[1])*r,n.lookFrom[2]+(n.lookTo[2]-n.lookFrom[2])*r),this.fov=n.fov,this.roll=Math.sin(this.time*.4)*.008,n.caption!==this.caption&&(this.caption=n.caption,this.onCaption?.(n.caption,e.subtitle))}clampCamera(e,t){if(!this.world)return;nr.copy(e).sub(t);const n=nr.length();if(n<.02)return;nr.multiplyScalar(1/n);const s=this.world.raycast(t,nr,n+.3);s&&s.dist<n&&(e.copy(t).addScaledVector(nr,Math.max(.6,s.dist-.4)),e.y=Math.max(e.y,t.y+.45))}dispose(){this.clearGhosts(),this.scene.remove(this.group)}}function ju(i,e,t,n,s,a,r){if(i.deadSince<0){i.deadSince=a,i.baseY=t,i.group.rotation.z=0;for(const h of i.mats)h.transparent=!1,h.opacity=1}const o=a-i.deadSince;if(o>1.8){i.group.visible=!1;return}i.group.visible=!0,i.group.position.set(e,i.baseY,n),i.group.rotation.y=s;const l=1-Math.pow(1-Math.min(1,o/.42),3);i.group.rotation.z=(r%2===0?1:-1)*1.42*l,i.group.position.y-=l*.12;const c=Bt(1-(o-.7)/1.1,0,1);for(const h of i.mats)h.transparent=c<.999,h.opacity=c;i.legL.rotation.x=0,i.legR.rotation.x=0}function Zu(i,e,t,n,s,a,r){const o=Bt(r/7,0,1);i.speed+=(o-i.speed)*.22,i.group.position.set(e,t,n),i.group.rotation.y=s,i.group.rotation.z=0;for(const c of i.mats)c.transparent=!1,c.opacity=1;const l=Math.sin(a*13)*i.speed*.62;i.legL.rotation.x=l,i.legR.rotation.x=-l,i.armL.rotation.x=-1.15-l*.18,i.armR.rotation.x=-1.28+l*.14,i.torso.rotation.z=Math.sin(a*6.5)*i.speed*.03,i.head.rotation.z=-Math.sin(a*6.5)*i.speed*.04}const nr=new E,es=new E;function Ju(i,e,t){let n=(e-i)%(Math.PI*2);return n>Math.PI&&(n-=Math.PI*2),n<-Math.PI&&(n+=Math.PI*2),i+n*t}class JS{root;callbacks;clips=[];tab="clips";playing=!1;listEl;playerEl;titleEl;subEl;barEl;timeEl;pauseBtn;speedBtn;cameraBtn;endEl;seekEl;titlecardEl;titleTimer=0;fraction=0;constructor(e,t){this.callbacks=t,this.root=document.createElement("div"),this.root.className="theatre hidden",this.root.innerHTML=`
      <header class="th-head">
        <div class="th-brand">
          <span class="th-kicker">IN-ENGINE CAPTURES</span>
          <h1>THEATRE</h1>
        </div>
        <div class="th-tabs" role="tablist">
          <button class="th-tab on" data-tab="clips" role="tab" aria-selected="true">MY MATCHES</button>
          <button class="th-tab" data-tab="tours" role="tab" aria-selected="false">CINEMATICS</button>
        </div>
        <button class="th-close" data-close aria-label="Close theatre">✕</button>
      </header>
      <div class="th-body" id="thList"></div>
      <footer class="th-foot">
        <span><b>V</b> in a match saves the last 30 seconds</span>
        <span>Replays are rendered in-engine — nothing is downloaded or uploaded.</span>
      </footer>

      <div class="th-player hidden">
        <div class="th-bars"><i></i><i></i></div>
        <div class="th-titlecard">
          <span class="th-now">NOW PLAYING</span>
          <h2 data-title></h2>
          <p data-sub></p>
        </div>
        <div class="th-end hidden">
          <span>REPLAY COMPLETE</span>
          <div>
            <button class="th-btn th-btn-gold" data-p="replay">PLAY AGAIN</button>
            <button class="th-btn" data-p="back">BACK TO THEATRE</button>
          </div>
        </div>
        <div class="th-hud">
          <div class="th-progress" data-seek role="slider" aria-label="Replay position" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0"><i></i></div>
          <div class="th-controls">
            <button class="th-btn th-btn-gold" data-p="pause">PAUSE</button>
            <span class="th-time">0:00 / 0:00</span>
            <span class="th-spacer"></span>
            <button class="th-btn" data-p="camera">CAM · DIRECTOR</button>
            <button class="th-btn" data-p="speed">1.0×</button>
            <button class="th-btn" data-p="exit">EXIT ✕</button>
          </div>
        </div>
      </div>
    `,e.appendChild(this.root),this.listEl=this.root.querySelector("#thList"),this.playerEl=this.root.querySelector(".th-player"),this.titleEl=this.root.querySelector("[data-title]"),this.subEl=this.root.querySelector("[data-sub]"),this.barEl=this.root.querySelector(".th-progress i"),this.timeEl=this.root.querySelector(".th-time"),this.pauseBtn=this.root.querySelector('[data-p="pause"]'),this.speedBtn=this.root.querySelector('[data-p="speed"]'),this.cameraBtn=this.root.querySelector('[data-p="camera"]'),this.endEl=this.root.querySelector(".th-end"),this.seekEl=this.root.querySelector("[data-seek]"),this.titlecardEl=this.root.querySelector(".th-titlecard"),this.bind(),this.render()}get isOpen(){return!this.root.classList.contains("hidden")}get isPlaying(){return this.playing}open(e){this.clips=e,this.root.classList.remove("hidden"),this.showPlayer(!1),this.root.classList.remove("playing"),this.render()}close(){this.root.classList.add("hidden"),this.root.classList.remove("playing"),this.titleTimer&&window.clearTimeout(this.titleTimer),this.titleTimer=0,this.titlecardEl.classList.remove("faded"),this.playing=!1}setClips(e){this.clips=e,this.playing||this.render()}bind(){this.root.addEventListener("click",t=>{const n=t.target,s=n.closest("[data-tab]");if(s){this.tab=s.dataset.tab==="tours"?"tours":"clips",this.render();return}if(n.closest("[data-close]")){this.callbacks.onExit();return}const a=n.closest("[data-play-clip]");if(a){const c=this.clips.find(h=>h.id===a.dataset.playClip);c&&this.callbacks.onPlayClip(c);return}const r=n.closest("[data-play-tour]");if(r){const c=Xu.find(h=>h.id===r.dataset.playTour);c&&this.callbacks.onPlayTour(c);return}const o=n.closest("[data-del]");if(o){const c=o.dataset.del;window.confirm("Delete this replay?")&&this.callbacks.onDelete(c);return}switch(n.closest("[data-p]")?.dataset.p){case"pause":this.callbacks.onTogglePause();break;case"speed":this.callbacks.onCycleSpeed();break;case"camera":this.callbacks.onCycleCamera();break;case"exit":this.callbacks.onExit();break;case"replay":this.callbacks.onReplay();break;case"back":this.callbacks.onExit();break}});const e=t=>{const n=this.seekEl.getBoundingClientRect();n.width<=0||this.callbacks.onSeek(Math.max(0,Math.min(1,(t.clientX-n.left)/n.width)))};this.seekEl.addEventListener("click",e),this.seekEl.addEventListener("keydown",t=>{if(t.key!=="ArrowLeft"&&t.key!=="ArrowRight")return;t.preventDefault();const n=Math.max(0,Math.min(1,this.fraction+(t.key==="ArrowLeft"?-.05:.05)));this.callbacks.onSeek(n)})}render(){for(const e of Array.from(this.root.querySelectorAll(".th-tab"))){const t=e.dataset.tab===this.tab;e.classList.toggle("on",t),e.setAttribute("aria-selected",t?"true":"false")}this.tab==="clips"?this.listEl.innerHTML=this.clips.length?this.clips.map(e=>this.clipCard(e)).join(""):`<div class="th-empty">
            <div class="th-empty-icon">◉</div>
            <h3>NO REPLAYS YET</h3>
            <p>Play a match, then press <b>V</b> to save the last 30 seconds. Every session is also recorded automatically and kept here when you leave the range.</p>
          </div>`:this.listEl.innerHTML=Xu.map(e=>this.tourCard(e)).join("")}clipCard(e){const t=e.accuracy>0?`${Math.round(e.accuracy*100)}%`:"—";return`
      <article class="th-card">
        <div class="th-thumb">
          <img src="./art/${e.art}.jpg" alt="" loading="lazy" />
          <span class="th-dur">${tr(e.duration)}</span>
          <span class="th-tag">REPLAY</span>
          <button class="th-play" data-play-clip="${e.id}" aria-label="Play replay">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>
          </button>
        </div>
        <div class="th-card-body">
          <h3>${mo(e.title)}</h3>
          <div class="th-meta">${mo(e.map)} · ${KS(e.date)}</div>
          <div class="th-stats">
            <span>KILLS <b>${e.kills}</b></span>
            <span>DEATHS <b>${e.deaths}</b></span>
            <span>SESS ACC <b>${t}</b></span>
            <span>SESS TTK <b>${e.bestTTK>0?`${e.bestTTK.toFixed(2)}s`:"—"}</b></span>
          </div>
          <div class="th-card-actions">
            <button class="th-btn th-btn-gold" data-play-clip="${e.id}">WATCH REPLAY</button>
            <button class="th-btn th-btn-ghost" data-del="${e.id}">DELETE</button>
          </div>
        </div>
      </article>`}tourCard(e){return`
      <article class="th-card">
        <div class="th-thumb">
          <img src="./art/${e.art}.jpg" alt="" loading="lazy" />
          <span class="th-dur">${tr(e.duration)}</span>
          <span class="th-tag">CINEMATIC</span>
          <button class="th-play" data-play-tour="${e.id}" aria-label="Play cinematic">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>
          </button>
        </div>
        <div class="th-card-body">
          <h3>${mo(e.title)}</h3>
          <div class="th-meta">${mo(e.map)} · DIRECTORED CAMERA</div>
          <div class="th-stats">
            <span>SHOTS <b>${e.shots.length}</b></span>
            <span>LENGTH <b>${tr(e.duration)}</b></span>
            <span>ENGINE <b>IN-GAME</b></span>
          </div>
          <div class="th-card-actions">
            <button class="th-btn th-btn-gold" data-play-tour="${e.id}">PLAY CINEMATIC</button>
          </div>
        </div>
      </article>`}showPlayer(e){this.playing=e,this.playerEl.classList.toggle("hidden",!e),this.root.classList.toggle("playing",e),this.listEl.style.display=e?"none":"",this.root.querySelector(".th-head").style.display=e?"none":"",this.root.querySelector(".th-foot").style.display=e?"none":"",e?(this.endEl.classList.add("hidden"),this.pauseBtn.textContent="PAUSE",this.titlecardEl.classList.remove("faded"),this.titleTimer&&window.clearTimeout(this.titleTimer),this.titleTimer=window.setTimeout(()=>{this.titleTimer=0,this.titlecardEl.classList.add("faded")},4500)):(this.titleTimer&&window.clearTimeout(this.titleTimer),this.titleTimer=0,this.titlecardEl.classList.remove("faded"))}setTitle(e,t){this.titleEl.textContent=e,this.subEl.textContent=t}setProgress(e,t,n){const s=t>0?Math.min(1,e/t):0;this.fraction=s,this.barEl.style.width=`${s*100}%`,this.seekEl.setAttribute("aria-valuenow",String(Math.round(s*100))),this.timeEl.textContent=`${tr(e)} / ${tr(t)}`,this.pauseBtn.textContent=n?"RESUME":"PAUSE"}setSpeed(e){this.speedBtn.textContent=`${e.toFixed(1)}×`}setCamera(e){this.cameraBtn.textContent=`CAM · ${e}`}showEnd(e){this.endEl.classList.toggle("hidden",!e)}setPaused(e){this.pauseBtn.textContent=e?"RESUME":"PAUSE"}destroy(){this.root.remove()}}function mo(i){return i.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`)}const Qu=9e4,it=(i,e=0)=>{const t=Number(i);return Number.isFinite(t)?t:e},Dn=(i,e="")=>typeof i=="string"?i.slice(0,64):e;function QS(i){const e=typeof location<"u"?location.host:"localhost:3000",t=typeof location<"u"&&location.protocol==="https:"?"wss:":"ws:";let n=i.trim();n||(n=`${t}//${e}/ws`),n.startsWith("http://")?n=`ws://${n.slice(7)}`:n.startsWith("https://")?n=`wss://${n.slice(8)}`:/^wss?:\/\//i.test(n)||(n=`${t}//${n}`);try{const s=new URL(n);return(s.pathname==="/"||s.pathname==="")&&(s.pathname="/ws"),s.toString()}catch{return`${t}//${e}/ws`}}class eM{callbacks;ws=null;lastStateAt=0;lastPongAt=0;pingTimer=0;closed=!1;onVisible=()=>{document.hidden||(this.lastPongAt=performance.now())};closeReported=!1;_ping=0;room=null;constructor(e){this.callbacks=e}get ping(){return this._ping}connect(e,t){this.close(),this.closed=!1,this.closeReported=!1,this.callbacks.onStatus("CONNECTING TO RELAY…");let n;try{n=new WebSocket(QS(e))}catch{this.callbacks.onStatus("INVALID RELAY ADDRESS",!0),this.callbacks.onError("INVALID RELAY ADDRESS");return}this.ws=n,n.onopen=()=>{this.closed||this.ws!==n||(this.callbacks.onStatus(t.create?"CREATING ROOM…":"JOINING ROOM…"),this.send({t:t.create?"create":"join",name:t.name,code:t.code}),this.lastPongAt=performance.now(),document.addEventListener("visibilitychange",this.onVisible),this.pingTimer=window.setInterval(()=>{const s=performance.now();if(document.visibilityState==="visible"&&s-this.lastPongAt>9e3){this.callbacks.onStatus("RELAY TIMEOUT",!0),n.close();return}this.send({t:"ping",at:s})},1800))},n.onmessage=s=>{if(this.closed||this.ws!==n)return;let a;try{a=JSON.parse(String(s.data))}catch{return}this.handle(a)},n.onerror=()=>{this.closed||this.ws!==n||this.callbacks.onStatus("RELAY UNREACHABLE — RUN NPM RUN SERVER",!0)},n.onclose=()=>{this.ws===n&&(window.clearInterval(this.pingTimer),this.pingTimer=0,document.removeEventListener("visibilitychange",this.onVisible),this.ws=null,!(this.closed||this.closeReported)&&(this.closeReported=!0,this.callbacks.onClosed("DISCONNECTED FROM RELAY")))}}close(){this.closed=!0,window.clearInterval(this.pingTimer),this.pingTimer=0,document.removeEventListener("visibilitychange",this.onVisible);const e=this.ws;if(this.ws=null,e&&e.readyState<=WebSocket.OPEN){try{e.send(JSON.stringify({t:"leave"}))}catch{}e.close()}this.room=null}send(e){if(!(!this.ws||this.ws.readyState!==WebSocket.OPEN))try{this.ws.send(JSON.stringify(e))}catch{}}sendState(e){const t=performance.now();t-this.lastStateAt<45||(this.lastStateAt=t,this.send({t:"state",...e}))}sendShot(e,t,n){this.send({t:"shot",ox:e.x,oy:e.y,oz:e.z,dx:t.x,dy:t.y,dz:t.z,weapon:n})}sendHit(e,t){this.send({t:"hit",damage:Math.max(1,Math.min(150,Math.round(e))),head:!!t})}sendEmote(e){this.send({t:"emote",text:e.slice(0,32)})}sendForfeit(){this.send({t:"forfeit"})}sendAction(e){this.send({t:"action",kind:e})}sendBoom(e){this.send({t:"boom",x:e.x,y:e.y,z:e.z})}handle(e){switch(Dn(e.t)){case"hello":break;case"welcome":this.callbacks.onStatus("CONNECTED · WAITING FOR OPPONENT");break;case"room":{const n=Array.isArray(e.slots)?e.slots.map(a=>Dn(a.name,"PLAYER")):[],s=Array.isArray(e.slots)?e.slots.map(a=>it(a.slot,0)):[];this.room={code:Dn(e.code,"----"),slot:it(e.slot),names:n,slots:s,waiting:!!e.waiting,target:it(e.target,5)},this.callbacks.onRoom(this.room);break}case"start":this.callbacks.onStart(Array.isArray(e.names)?e.names.map(n=>Dn(n,"PLAYER")):[],it(e.target,5));break;case"roundStart":{const n=Array.isArray(e.scores)?e.scores:[],s=Array.isArray(e.spawns)?e.spawns.map(a=>({x:it(a.x),y:it(a.y),z:it(a.z),yaw:it(a.yaw)})):void 0;this.callbacks.onRoundStart(it(e.round,1),[it(n[0]),it(n[1])],it(e.freezeMs,2500),s,it(e.roundMs,Qu));break}case"live":this.callbacks.onLive(it(e.round,1),it(e.roundMs,Qu));break;case"state":this.callbacks.onState({x:it(e.x),y:it(e.y),z:it(e.z),yaw:it(e.yaw),pitch:it(e.pitch),moving:!!e.moving,sliding:!!e.sliding,sprinting:!!e.sprinting,alive:e.alive!==!1,weapon:Dn(e.weapon),reloading:!!e.reloading,skin:Dn(e.skin)});break;case"action":(e.kind==="melee"||e.kind==="grenade")&&this.callbacks.onAction(e.kind);break;case"boom":this.callbacks.onBoom({x:it(e.x),y:it(e.y),z:it(e.z)});break;case"shot":this.callbacks.onShot({slot:it(e.slot),weapon:Dn(e.weapon),ox:it(e.ox),oy:it(e.oy),oz:it(e.oz),dx:it(e.dx),dy:it(e.dy),dz:it(e.dz)});break;case"damaged":this.callbacks.onDamaged(it(e.hp),it(e.damage),!!e.head,Dn(e.name,"OPPONENT"));break;case"confirmed":this.callbacks.onHitmark(it(e.damage),!!e.head,it(e.hp));break;case"roundEnd":{const n=Array.isArray(e.scores)?e.scores:[];this.callbacks.onRoundEnd(it(e.winner),[it(n[0]),it(n[1])],Dn(e.reason,"elimination"));break}case"matchEnd":{const n=Array.isArray(e.scores)?e.scores:[];this.callbacks.onMatchEnd(it(e.winner),[it(n[0]),it(n[1])],!!e.forfeit);break}case"peerLeft":this.callbacks.onPeerLeft(Dn(e.name,"OPPONENT"));break;case"emote":this.callbacks.onEmote(Dn(e.name,"OPPONENT"),Dn(e.text));break;case"pong":{const n=it(e.at);if(this.lastPongAt=performance.now(),n>0){const s=this.lastPongAt-n;s>=0&&s<5e3&&(this._ping=Math.round(s))}break}case"error":this.callbacks.onError(Dn(e.message,"RELAY ERROR"));break}}}const tM=16101915,nM=2764860,iM=1843498,sM=15265269;class aM{group=new Oe;hitboxes=[];bodyRoot=new Oe;headGroup=new Oe;armR=new Oe;armL=new Oe;legR=new Oe;legL=new Oe;rifle=new Oe;knife=new Oe;frag=new Ue;bodyHit;headHit;camera;weapon="";actionT=0;throwT=0;reloading=!1;equipT=0;nameSprite;nameTexture;healthFill;healthBg;nameplateParts=[];ray=new Sb;bodyMat;darkMat;trimMat;goldMat;gunMat;skinId="";target=new E;current=new E;targetYaw=0;currentYaw=0;targetPitch=0;currentPitch=0;moving=!1;sliding=!1;sprinting=!1;_alive=!0;deathT=0;walkPhase=0;hp=100;constructor(e,t,n){this.camera=n,this.group.name=`remote-${t}`,this.group.add(this.bodyRoot);const s=(W,$=.6,V=.05)=>new Pt({color:W,roughness:$,metalness:V}),a=this.bodyMat=s(nM,.58),r=this.darkMat=s(iM,.62),o=this.trimMat=s(sM,.55),l=this.goldMat=s(tM,.32,.5),c=this.gunMat=s(1514274,.4,.6),h=new Ue(new yt(.58,.68,.34),a);h.position.y=1.06,h.castShadow=!1,this.bodyRoot.add(h);const d=new Ue(new yt(.44,.16,.36),r);d.position.set(0,1.13,-.01),this.bodyRoot.add(d);const u=new Ue(new yt(.5,.06,.36),l);u.position.y=1.26,this.bodyRoot.add(u);const f=new Ue(new yt(.6,.08,.36),r);f.position.y=.75,this.bodyRoot.add(f),this.headGroup.position.set(0,1.4,0),this.bodyRoot.add(this.headGroup);const g=new Ue(new yt(.36,.36,.36),o);g.position.y=.18,g.castShadow=!1,this.headGroup.add(g);const y=new Ue(new yt(.28,.12,.03),r);y.position.set(0,.19,-.19),this.headGroup.add(y);const p=new Ue(new yt(.38,.08,.38),l);p.position.y=.37,this.headGroup.add(p);const m=W=>{const $=new Oe;$.position.set(W*.39,1.35,0);const V=new Ue(new yt(.19,.56,.2),a);V.position.y=-.28,V.castShadow=!1,$.add(V);const J=new Ue(new yt(.21,.16,.22),l);return J.position.y=-.63,$.add(J),this.bodyRoot.add($),$};this.armR=m(1),this.armL=m(-1);const S=W=>{const $=new Oe;$.position.set(W*.15,.72,0);const V=new Ue(new yt(.22,.72,.24),r);V.position.y=-.36,V.castShadow=!1,$.add(V);const J=new Ue(new yt(.24,.12,.34),o);return J.position.set(0,-.7,-.03),$.add(J),this.bodyRoot.add($),$};this.legR=S(1),this.legL=S(-1);const M=new Ue(new yt(.08,.11,.52),c);M.position.z=-.16;const b=new Ue(new yt(.045,.045,.44),c);b.position.z=-.56;const P=new Ue(new yt(.07,.1,.22),c);P.position.z=.16;const A=new Ue(new yt(.06,.2,.12),l);A.position.set(0,-.14,-.16);const _=new Ue(new yt(.035,.05,.16),o);_.position.set(0,.075,-.2),this.rifle.add(M,b,P,A,_),this.rifle.position.set(0,-.46,-.08),this.rifle.rotation.x=.62,this.armR.add(this.rifle),this.armR.rotation.x=-.64,this.armR.rotation.z=.08,this.armL.rotation.x=-1,this.armL.rotation.z=-.35,this.armL.position.z=-.12;const I=new Ue(new yt(.045,.035,.28),o);I.position.z=-.18;const w=new Ue(new yt(.13,.03,.035),l);w.position.z=-.02;const x=new Ue(new yt(.05,.05,.12),r);x.position.z=.06,this.knife.add(I,w,x),this.knife.position.set(0,-.58,-.04),this.knife.rotation.x=-.35,this.knife.visible=!1,this.armR.add(this.knife),this.frag.geometry=new Os(.095,8,6),this.frag.material=s(5069365,.7),this.frag.position.set(0,-.62,-.06),this.frag.visible=!1,this.armR.add(this.frag);const k=new fn({transparent:!0,opacity:0,depthWrite:!1,colorWrite:!1});this.bodyHit=new Ue(new yt(.64,1.32,.44),k),this.bodyHit.position.y=.94,this.bodyHit.userData.head=!1,this.headHit=new Ue(new yt(.4,.4,.4),k),this.headHit.position.y=1.58,this.headHit.userData.head=!0,this.group.add(this.bodyHit,this.headHit),this.hitboxes.push(this.bodyHit,this.headHit),this.nameTexture=rM(t),this.nameSprite=new Oo(new gr({map:this.nameTexture,transparent:!0,depthWrite:!1})),this.nameSprite.position.y=2.22,this.nameSprite.scale.set(1.7,.42,1),this.nameSprite.renderOrder=3,this.nameplateParts.push(this.nameSprite),this.group.add(this.nameSprite);const O=new fn({color:724242,transparent:!0,opacity:.72,depthWrite:!1}),N=new fn({color:15747903,depthWrite:!1});this.healthBg=new Ue(new Pn(.92,.09),O),this.healthBg.position.y=1.94,this.healthFill=new Ue(new Pn(.86,.055),N),this.healthFill.position.set(0,1.94,.001),this.nameplateParts.push(this.healthBg,this.healthFill),this.group.add(this.healthBg,this.healthFill),this.current.set(-21,0,-7),this.target.copy(this.current),this.group.position.copy(this.current),e.add(this.group),this.setNameplateVisible(!1)}get position(){return this.current}get faceYaw(){return this.currentYaw+Math.PI}get alive(){return this._alive}get isMoving(){return this.moving}setState(e){e.weapon&&this.setWeapon(e.weapon),e.skin&&this.setSkin(e.skin),this.target.set(e.x,e.y,e.z),this.targetYaw=e.yaw,this.targetPitch=Bt(e.pitch,-1.1,1.1),this.moving=e.moving,this.sliding=e.sliding,this.sprinting=e.sprinting,this.reloading=e.reloading,!this._alive&&e.alive&&(this._alive=!0,this.deathT=0,this.group.rotation.z=0,this.bodyRoot.position.y=0),e.alive===!1&&this._alive&&this.setAlive(!1),this.current.distanceToSquared(this.target)>36&&this.current.copy(this.target)}setSkin(e){if(e===this.skinId)return;const t=Dt(e);this.skinId=t.id,this.bodyMat.color.setHex(t.palette.ceramicShade),this.darkMat.color.setHex(t.palette.ceramic),this.trimMat.color.setHex(t.palette.metal),this.goldMat.color.setHex(t.palette.gold),this.gunMat.color.setHex(t.palette.goldDark),this.gunMat.metalness=.55}setWeapon(e){if(e===this.weapon)return;this.weapon=e,this.equipT=.22;const t=["assault","sniper","shotgun","burst","handgun","revolver","energy"].includes(e);this.rifle.visible=t,this.knife.visible=e==="knife",this.frag.visible=e==="grenade"}playMelee(){this._alive&&(this.actionT=.34)}playThrow(){this._alive&&(this.throwT=.5)}spawn(e,t){this.actionT=0,this.throwT=0,this.reloading=!1,this.equipT=0,this.setWeapon("assault"),this.current.set(e.x,e.y,e.z),this.target.copy(this.current),this.currentYaw=t,this.targetYaw=t,this.currentPitch=0,this.targetPitch=0,this._alive=!0,this.deathT=0,this.hp=100,this.group.position.copy(this.current),this.group.rotation.set(0,t,0),this.bodyRoot.position.set(0,0,0),this.bodyRoot.rotation.set(0,0,0),this.walkPhase=0,this.setHealth(100),this.setNameplateVisible(!1)}setAlive(e){this._alive=e,e||(this.deathT=0,this.setNameplateVisible(!1))}setHealth(e){this.hp=Bt(e,0,100);const t=this.hp/100;this.healthFill.scale.x=Math.max(.001,t),this.healthFill.position.x=-.43+.43*t,this.healthFill.material.color.setHex(t>.5?6674554:t>.25?16101915:15747903)}get health(){return this.hp}setNameplateVisible(e){for(const t of this.nameplateParts)t.visible=e}update(e){if(!this._alive){this.deathT=Math.min(1,this.deathT+e*2.2);const c=1-Math.pow(1-this.deathT,3);this.group.position.copy(this.current),this.group.rotation.z=-c*Math.PI*.48,this.bodyRoot.position.y=-c*.18,this.updateBillboards();return}const t=this.sprinting?20:17,n=1-Math.exp(-t*e);this.current.lerp(this.target,n);const s=Math.atan2(Math.sin(this.targetYaw-this.currentYaw),Math.cos(this.targetYaw-this.currentYaw));this.currentYaw+=s*Math.min(1,e*15),this.currentPitch+=(this.targetPitch-this.currentPitch)*Math.min(1,e*14),this.group.position.copy(this.current),this.group.rotation.set(0,this.currentYaw,0),this.group.rotation.z=0;const a=this.sprinting?1.5:this.moving?1:.25;this.walkPhase+=e*8.5*a;const r=Math.sin(this.walkPhase)*(this.moving?this.sprinting?.78:.48:.04);this.legR.rotation.x=r,this.legL.rotation.x=-r,this.bodyRoot.position.y=this.moving?Math.abs(Math.sin(this.walkPhase))*.035:0,this.bodyRoot.rotation.set(0,0,0),this.sliding?(this.bodyRoot.position.y=-.42,this.bodyRoot.rotation.x=-.55,this.legR.rotation.x=-.7,this.legL.rotation.x=-.35):this.bodyRoot.rotation.x=0,this.armR.rotation.x=-.64+r*.08,this.armR.rotation.z=.08,this.armL.rotation.x=-1-r*.08,this.armL.rotation.z=-.35,this.armL.position.z=-.12,this.rifle.rotation.x=.62,this.rifle.rotation.z=0,this.rifle.position.y=-.46,this.equipT=Math.max(0,this.equipT-e);const o=this.equipT>0?Math.sin((1-this.equipT/.22)*Math.PI):0;if(o>0&&(this.rifle.position.y=-.46-o*.22),this.reloading&&this.actionT<=0&&this.throwT<=0){const c=Math.sin(performance.now()*.012)*.1;this.armL.rotation.x=-.35+c,this.armL.rotation.z=-.75,this.armL.position.z=-.02,this.rifle.rotation.x=.82,this.rifle.rotation.z=.45}if(this.actionT>0){this.actionT=Math.max(0,this.actionT-e);const c=Math.sin((1-this.actionT/.34)*Math.PI);this.armR.rotation.x=-.64-c*1.45,this.armR.rotation.z=.08+c*.55,this.armL.rotation.x=-1+c*.25}else if(this.throwT>0){this.throwT=Math.max(0,this.throwT-e);const c=Math.sin((1-this.throwT/.5)*Math.PI);this.armR.rotation.x=-.64-c*1.7,this.armR.rotation.z=.08-c*.22}this.headGroup.rotation.x=this.currentPitch;const l=this.sliding;this.bodyHit.position.y=l?.62:.94,this.bodyHit.position.z=l?-.06:0,this.headHit.position.y=l?1.12:1.58,this.headHit.position.z=l?-.14:0,this.nameSprite.position.y=l?1.9:2.22,this.healthBg.position.y=l?1.62:1.94,this.healthFill.position.y=l?1.62:1.94,this.updateBillboards()}updateBillboards(){this.camera&&(this.healthBg.quaternion.copy(this.camera.quaternion),this.healthFill.quaternion.copy(this.camera.quaternion))}muzzle(e=new E){return this.rifle.localToWorld(e.set(0,0,-.8))}raycast(e,t,n){if(!this._alive)return null;this.ray.set(e,t),this.ray.near=0,this.ray.far=n;const s=this.ray.intersectObjects(this.hitboxes,!1);if(!s.length)return null;const a=s[0];return{dist:a.distance,point:a.point.clone(),head:a.object.userData.head===!0}}explode(e,t,n){if(!this._alive)return 0;const s=this.current.x-e.x,a=this.current.y+1-e.y,r=this.current.z-e.z,o=Math.hypot(s,a,r);if(o>t)return 0;const l=1-Bt(o/t,0,1);return n*(.35+.65*l)}dispose(){this.group.removeFromParent(),this.nameTexture.dispose(),this.nameSprite.material.dispose(),this.group.traverse(e=>{if(e instanceof Ue){e.geometry.dispose();const t=Array.isArray(e.material)?e.material:[e.material];for(const n of t)n.dispose()}})}}function rM(i){const e=document.createElement("canvas");e.width=512,e.height=128;const t=e.getContext("2d");t.clearRect(0,0,512,128),t.fillStyle="rgba(9, 11, 16, 0.72)",ef(t,8,18,496,92,16),t.fill(),t.strokeStyle="rgba(245, 178, 27, 0.55)",t.lineWidth=3,ef(t,8,18,496,92,16),t.stroke(),t.fillStyle="#f5b21b",t.font="900 54px Inter, system-ui, sans-serif",t.textAlign="center",t.textBaseline="middle",t.fillText(i.toUpperCase().slice(0,14),256,64,450);const n=new _i(e);return n.anisotropy=4,n}function ef(i,e,t,n,s,a){i.beginPath(),i.moveTo(e+a,t),i.arcTo(e+n,t,e+n,t+s,a),i.arcTo(e+n,t+s,e,t+s,a),i.arcTo(e,t+s,e,t,a),i.arcTo(e,t,e+n,t,a),i.closePath()}const qn=5,go=2600,Ms=9e4,oM=3200,lM=2400,tf=150,eh="RVS1.",nf=[{x:-10.6,y:2.05,z:-10.4,yaw:Math.PI+.315},{x:10.6,y:2.05,z:10.4,yaw:.315}],cM={iceServers:[{urls:["stun:stun.l.google.com:19302","stun:stun1.l.google.com:19302"]}]},Sr=i=>typeof i=="object"&&i!==null&&!Array.isArray(i);function Rs(i){return String(i??"").replace(/[\u0000-\u001f<>]/g,"").trim().slice(0,14)||"PLAYER"}function pi(i,e,t){return Number.isFinite(i)?Math.min(t,Math.max(e,i)):e}function Qe(i,e=0){const t=Number(i);return Number.isFinite(t)?t:e}function sf(i){const e=JSON.stringify({type:i.type,sdp:i.sdp}),t=new TextEncoder().encode(e);let n="";for(let a=0;a<t.length;a+=32768)n+=String.fromCharCode(...t.subarray(a,a+32768));const s=btoa(n).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");return`${eh}${s}`}function af(i){const e=i.trim();if(!e.startsWith(eh))throw new Error("That is not a RIVALS invite code.");const t=e.slice(eh.length).replace(/-/g,"+").replace(/_/g,"/"),n=t+"=".repeat((4-t.length%4)%4);let s="";try{const r=atob(n),o=new Uint8Array(r.length);for(let l=0;l<r.length;l++)o[l]=r.charCodeAt(l);s=new TextDecoder().decode(o)}catch{throw new Error("That invite code is damaged — copy the whole code again.")}let a;try{a=JSON.parse(s)}catch{throw new Error("That invite code is damaged — copy the whole code again.")}if(!Sr(a)||typeof a.sdp!="string")throw new Error("That invite code is incomplete — copy the whole code again.");if(a.type!=="offer"&&a.type!=="answer")throw new Error("That invite code has the wrong type.");return{type:a.type,sdp:a.sdp}}function rf(i,e=4e3){return i.iceGatheringState==="complete"?Promise.resolve():new Promise(t=>{let n=!1;const s=()=>{n||(n=!0,clearTimeout(r),i.removeEventListener("icegatheringstatechange",a),t())},a=()=>{i.iceGatheringState==="complete"&&s()},r=window.setTimeout(s,e);i.addEventListener("icegatheringstatechange",a)})}function hM(i){const e=Array.isArray(i.slots)?i.slots:[],t=e.map(s=>Sr(s)?Rs(s.name):"PLAYER"),n=e.map(s=>Sr(s)?Qe(s.slot):0);return{code:typeof i.code=="string"?i.code.slice(0,8):"P2P",slot:Qe(i.slot),names:t,slots:n,waiting:i.waiting===!0,target:Qe(i.target,qn)}}class Ap{callbacks;room=null;pc=null;reliable=null;fast=null;role=null;hostName="PLAYER";guestName="PLAYER";connected=!1;closed=!1;deliberateClose=!1;peerGone=!1;helloReceived=!1;connectTimer=0;pingTimer=0;disconnectTimer=0;freezeTimer=0;roundTimer=0;liveTimer=0;matchTimer=0;startTimer=0;settleTimer=0;settlement=null;lastStateAt=0;lastShotAt=0;lastHitAt=0;lastIncomingHitAt=0;_ping=0;phase="idle";round=1;scores=[0,0];hp=[100,100];matchWinner=null;constructor(e){this.callbacks=e}get ping(){return this._ping}async host(e){this.reset(),this.role="host",this.hostName=Rs(e),this.callbacks.onStatus("OPENING A DIRECT ROOM…");try{const t=this.createPeer();this.attachChannel(t.createDataChannel("rivals",{ordered:!0})),this.attachChannel(t.createDataChannel("fast",{ordered:!1,maxRetransmits:0}));const n=await t.createOffer();if(await t.setLocalDescription(n),await rf(t),!t.localDescription)throw new Error("The browser did not produce an invite.");return this.callbacks.onStatus("INVITE READY — SEND IT TO YOUR OPPONENT"),sf(t.localDescription)}catch(t){throw this.callbacks.onStatus(this.errorText(t),!0),this.close(),t instanceof Error?t:new Error("Could not create the room.")}}async join(e,t){this.reset(),this.role="guest",this.guestName=Rs(t),this.callbacks.onStatus("READING INVITE…");try{const n=af(e);if(n.type!=="offer")throw new Error("That is a reply code, not an invite. Paste the HOST code.");const s=this.createPeer();s.ondatachannel=r=>{this.attachChannel(r.channel)},await s.setRemoteDescription(n);const a=await s.createAnswer();if(await s.setLocalDescription(a),await rf(s),!s.localDescription)throw new Error("The browser did not produce a reply.");return this.callbacks.onStatus("REPLY READY — SEND IT BACK TO THE HOST"),sf(s.localDescription)}catch(n){throw this.callbacks.onStatus(this.errorText(n),!0),this.close(),n instanceof Error?n:new Error("Could not join the room.")}}async acceptAnswer(e){if(this.role!=="host"||!this.pc)throw new Error("Host a room before pasting a reply.");try{const t=af(e);if(t.type!=="answer")throw new Error("Paste the reply code your opponent sent back.");await this.pc.setRemoteDescription(t),this.callbacks.onStatus("CONNECTING DIRECTLY…")}catch(t){throw this.callbacks.onStatus(this.errorText(t),!0),t instanceof Error?t:new Error("That reply code did not work.")}}close(){this.deliberateClose=!0,this.cleanup()}send(e){this.sendOn("reliable",e)}sendState(e){const t=performance.now();t-this.lastStateAt<45||(this.lastStateAt=t,this.sendOn("fast",{t:"state",...e}))}sendShot(e,t,n){const s=performance.now();s-this.lastShotAt<40||(this.lastShotAt=s,this.sendOn("fast",{t:"shot",weapon:n.slice(0,16),ox:e.x,oy:e.y,oz:e.z,dx:t.x,dy:t.y,dz:t.z}))}sendHit(e,t){const n=performance.now();if(n-this.lastHitAt<70)return;this.lastHitAt=n;const s=pi(Math.round(e),1,tf);if(this.role==="guest"){this.sendOn("reliable",{t:"hit",damage:s,head:!!t});return}this.role!=="host"||this.phase!=="live"||(this.hp[1]=Math.max(0,this.hp[1]-s),this.sendOn("reliable",{t:"damaged",hp:this.hp[1],damage:s,head:!!t,name:this.hostName}),this.callbacks.onHitmark(s,!!t,this.hp[1]),this.hp[1]<=0&&this.finishRound(0))}sendEmote(e){this.sendOn("reliable",{t:"emote",name:this.role==="host"?this.hostName:this.guestName,text:e.replace(/[\u0000-\u001f<>]/g,"").slice(0,32)})}sendForfeit(){if(this.role==="host"){this.forfeitMatch(0);return}this.sendOn("reliable",{t:"forfeit"})}sendAction(e){this.sendOn("fast",{t:"action",kind:e})}sendBoom(e){this.sendOn("fast",{t:"boom",x:e.x,y:e.y,z:e.z})}reset(){this.cleanup(),this.settlement=null,this.closed=!1,this.deliberateClose=!1,this.peerGone=!1,this.connected=!1,this.helloReceived=!1,this.room=null,this.phase="idle",this.round=1,this.scores=[0,0],this.hp=[100,100],this.matchWinner=null,this._ping=0,this.role=null}createPeer(){const e=new RTCPeerConnection(cM);return this.pc=e,e.onconnectionstatechange=()=>{!this.pc||this.pc!==e||this.deliberateClose||(e.connectionState==="failed"?this.reportClosed("THE DIRECT CONNECTION FAILED"):e.connectionState==="disconnected"&&(window.clearTimeout(this.disconnectTimer),this.disconnectTimer=window.setTimeout(()=>{e.connectionState==="disconnected"&&this.reportClosed("THE DIRECT CONNECTION DROPPED")},5e3)))},e}attachChannel(e){e.label==="fast"?this.fast=e:this.reliable=e,e.onmessage=t=>{typeof t.data=="string"&&this.receive(t.data)},e.onopen=()=>this.maybeConnect(),e.onclose=()=>{e===this.reliable&&this.reportPeerGone()},e.onerror=()=>{},e.label==="rivals"&&e.readyState==="open"&&this.maybeConnect()}maybeConnect(){if(!(this.closed||this.deliberateClose||!this.role)&&!(!this.reliable||this.reliable.readyState!=="open")){if(this.fast&&this.fast.readyState==="open"){this.finishConnect();return}this.connectTimer||(this.connectTimer=window.setTimeout(()=>this.finishConnect(),700))}}finishConnect(){this.connected||this.closed||this.deliberateClose||!this.role||(window.clearTimeout(this.connectTimer),this.connectTimer=0,!(!this.reliable||this.reliable.readyState!=="open")&&(this.connected=!0,this.callbacks.onStatus("CONNECTED · STARTING MATCH"),this.pingTimer=window.setInterval(()=>{this.sendOn("reliable",{t:"ping",at:performance.now()})},1500),this.role==="guest"?(this.sendOn("reliable",{t:"hello",name:this.guestName}),this.callbacks.onStatus("CONNECTED · WAITING FOR THE HOST")):this.maybeStartAuthority()))}maybeStartAuthority(){this.role!=="host"||!this.connected||this.phase!=="idle"||!this.reliable||this.reliable.readyState!=="open"||this.helloReceived&&this.startAuthority()}startAuthority(){this.phase="freeze",this.scores=[0,0],this.hp=[100,100],this.round=1,this.matchWinner=null,this.room={code:"P2P",slot:0,names:[this.hostName,this.guestName],slots:[0,1],waiting:!1,target:qn},this.callbacks.onRoom(this.room),this.sendOn("reliable",{t:"room",code:"P2P",slots:[{slot:0,name:this.hostName},{slot:1,name:this.guestName}],waiting:!1,slot:1,target:qn}),this.callbacks.onStart([this.hostName,this.guestName],qn),this.sendOn("reliable",{t:"start",target:qn,names:[this.hostName,this.guestName],slots:[0,1]}),this.startTimer=window.setTimeout(()=>this.beginRound(1),300)}beginRound(e){this.role!=="host"||this.closed||this.deliberateClose||(this.clearRoundTimers(),this.phase="freeze",this.round=e,this.hp=[100,100],this.callbacks.onRoundStart(e,this.scores,go,nf,Ms),this.sendOn("reliable",{t:"roundStart",round:e,scores:this.scores,target:qn,freezeMs:go,roundMs:Ms,spawns:nf}),this.freezeTimer=window.setTimeout(()=>{this.phase==="freeze"&&(this.phase="live",this.callbacks.onLive(e,Ms),this.sendOn("reliable",{t:"live",round:e,roundMs:Ms}),this.liveTimer=window.setTimeout(()=>this.endRoundByTime(),Ms))},go))}finishRound(e,t="elimination"){if(!(this.role!=="host"||this.phase!=="live"&&this.phase!=="freeze")){if(this.clearRoundTimers(),this.phase="end",this.hp[1-e]=0,this.scores[e]+=1,this.callbacks.onRoundEnd(e,[...this.scores],t),this.sendOn("reliable",{t:"roundEnd",round:this.round,winner:e,scores:this.scores,target:qn,reason:t}),this.scores[e]>=qn){this.matchWinner=e,this.phase="over",this.matchTimer=window.setTimeout(()=>{this.phase==="over"&&this.broadcastMatchEnd(e,!1)},lM);return}this.roundTimer=window.setTimeout(()=>{this.phase==="end"&&this.beginRound(this.round+1)},oM)}}endRoundByTime(){if(this.role!=="host"||this.phase!=="live")return;const[e,t]=this.hp,n=e===t?Math.random()<.5?0:1:e>t?0:1;this.finishRound(n,"time")}forfeitMatch(e){if(this.role!=="host"||this.matchWinner!==null||this.phase!=="freeze"&&this.phase!=="live"&&this.phase!=="end")return;this.clearRoundTimers();const t=1-e;this.matchWinner=t,this.phase="over",this.scores[t]=qn,this.broadcastMatchEnd(t,!0)}broadcastMatchEnd(e,t){this.clearRoundTimers();const n=[...this.scores];this.settlement={winner:e,scores:n,forfeit:t},this.sendOn("reliable",{t:"matchEnd",winner:e,scores:n,target:qn,forfeit:t}),this.settleTimer=window.setTimeout(()=>this.flushSettlement(),900)}flushSettlement(){const e=this.settlement;e&&(this.settlement=null,window.clearTimeout(this.settleTimer),this.settleTimer=0,this.callbacks.onMatchEnd(e.winner,e.scores,e.forfeit))}receive(e){if(this.closed)return;let t;try{t=JSON.parse(e)}catch{return}if(!Sr(t))return;switch(typeof t.t=="string"?t.t:""){case"hello":{if(this.role!=="host")return;this.guestName=Rs(t.name),this.helloReceived=!0,this.maybeStartAuthority();break}case"ping":this.sendOn("reliable",{t:"pong",at:Qe(t.at)});break;case"pong":{const s=Qe(t.at),a=performance.now()-s;s>0&&a>=0&&a<5e3&&(this._ping=Math.round(a));break}case"state":{if(this.role==="host"&&this.phase!=="live"&&this.phase!=="freeze"||this.role==="guest"&&this.phase!=="live"&&this.phase!=="freeze")return;this.callbacks.onState({x:pi(Qe(t.x),-40,40),y:pi(Qe(t.y),-6,30),z:pi(Qe(t.z),-40,40),yaw:pi(Qe(t.yaw),-20,20),pitch:pi(Qe(t.pitch),-2,2),moving:t.moving===!0,sliding:t.sliding===!0,sprinting:t.sprinting===!0,alive:t.alive!==!1,weapon:typeof t.weapon=="string"?t.weapon.slice(0,16):"",reloading:t.reloading===!0,skin:typeof t.skin=="string"?t.skin.slice(0,24):""});break}case"shot":{const s=typeof t.weapon=="string"?t.weapon.slice(0,16):"",a={slot:Qe(t.slot,0),weapon:s,ox:Qe(t.ox),oy:Qe(t.oy),oz:Qe(t.oz),dx:Qe(t.dx),dy:Qe(t.dy),dz:Qe(t.dz)};this.callbacks.onShot(a);break}case"hit":{if(this.role!=="host"||this.phase!=="live")return;const s=performance.now();if(s-this.lastIncomingHitAt<70)return;this.lastIncomingHitAt=s;const a=pi(Math.round(Qe(t.damage)),1,tf),r=t.head===!0;this.hp[0]=Math.max(0,this.hp[0]-a),this.sendOn("reliable",{t:"confirmed",damage:a,head:r,hp:this.hp[0]}),this.callbacks.onDamaged(this.hp[0],a,r,this.guestName),this.hp[0]<=0&&this.finishRound(1);break}case"confirmed":this.callbacks.onHitmark(Qe(t.damage),t.head===!0,Qe(t.hp));break;case"damaged":this.callbacks.onDamaged(Qe(t.hp),Qe(t.damage),t.head===!0,Rs(t.name));break;case"action":(t.kind==="melee"||t.kind==="grenade")&&this.callbacks.onAction(t.kind);break;case"boom":this.callbacks.onBoom({x:pi(Qe(t.x),-100,100),y:pi(Qe(t.y),-20,40),z:pi(Qe(t.z),-100,100)});break;case"emote":this.callbacks.onEmote(Rs(t.name),String(t.text??"").slice(0,32));break;case"forfeit":this.role==="host"&&this.forfeitMatch(1);break;case"leave":this.reportPeerGone();break;case"room":this.room=hM(t),this.callbacks.onRoom(this.room);break;case"start":if(Array.isArray(t.names)){const s=t.names.map(a=>Rs(a));s[0]&&(this.hostName=s[0]),s[1]&&(this.guestName=s[1]),this.callbacks.onStart(s,Qe(t.target,qn))}break;case"roundStart":{const s=Array.isArray(t.scores)?t.scores:[];this.phase="freeze",this.callbacks.onRoundStart(Qe(t.round,1),[Qe(s[0]),Qe(s[1])],Qe(t.freezeMs,go),Array.isArray(t.spawns)?t.spawns.filter(Sr).map(a=>({x:Qe(a.x),y:Qe(a.y),z:Qe(a.z),yaw:Qe(a.yaw)})):void 0,Qe(t.roundMs,Ms));break}case"live":this.phase="live",this.callbacks.onLive(Qe(t.round,1),Qe(t.roundMs,Ms));break;case"roundEnd":{this.phase="end";const s=Array.isArray(t.scores)?t.scores:[];this.callbacks.onRoundEnd(Qe(t.winner),[Qe(s[0]),Qe(s[1])],typeof t.reason=="string"?t.reason:"elimination");break}case"matchEnd":{this.phase="over",this.sendOn("reliable",{t:"matchAck"}),this.callbacks.onMatchEnd(Qe(t.winner),[Qe(Array.isArray(t.scores)?t.scores[0]:0),Qe(Array.isArray(t.scores)?t.scores[1]:0)],t.forfeit===!0);break}case"matchAck":this.role==="host"&&this.flushSettlement();break}}sendOn(e,t){const n=this.reliable,s=this.fast,a=e==="fast"&&s&&s.readyState==="open"?s:n&&n.readyState==="open"?n:null;if(a)try{a.send(JSON.stringify(t))}catch{}}reportPeerGone(){if(this.closed||this.deliberateClose||this.peerGone)return;if(this.peerGone=!0,this.settlement){this.flushSettlement(),this.cleanup();return}if(this.matchWinner!==null){this.settlement||this.broadcastMatchEnd(this.matchWinner,!1);return}const e=this.role==="host"?0:1;if((this.phase==="freeze"||this.phase==="live"||this.phase==="end")&&this.matchWinner===null){this.scores[e]=qn,this.phase="over",this.callbacks.onMatchEnd(e,[...this.scores],!0),this.cleanup();return}this.role==="host"?this.callbacks.onPeerLeft(this.guestName):this.callbacks.onPeerLeft(this.hostName),this.cleanup()}reportClosed(e){this.closed||this.deliberateClose||(this.closed=!0,this.callbacks.onClosed(e))}clearRoundTimers(){window.clearTimeout(this.freezeTimer),window.clearTimeout(this.roundTimer),window.clearTimeout(this.liveTimer),window.clearTimeout(this.matchTimer),window.clearTimeout(this.startTimer),window.clearTimeout(this.settleTimer),this.freezeTimer=0,this.roundTimer=0,this.liveTimer=0,this.matchTimer=0,this.startTimer=0,this.settleTimer=0}cleanup(){window.clearTimeout(this.connectTimer),window.clearTimeout(this.disconnectTimer),window.clearInterval(this.pingTimer),this.settlement=null,this.clearRoundTimers(),this.connectTimer=0,this.disconnectTimer=0,this.pingTimer=0,this.connected=!1;const e=[this.reliable,this.fast];this.reliable=null,this.fast=null;for(const t of e)if(t){t.onmessage=null,t.onopen=null,t.onclose=null,t.onerror=null;try{t.close()}catch{}}if(this.pc){const t=this.pc;this.pc=null,t.onconnectionstatechange=null,t.ondatachannel=null;try{t.close()}catch{}}this.room=null,this.phase="idle"}errorText(e){return e instanceof Error?e.message.toUpperCase():"CONNECTION FAILED"}}const Pa=document.getElementById("app");if(!Pa)throw new Error("Missing #app");const _s=document.getElementById("loader"),U=wb(),Me=U.settings;function dM(){U.ownedSkins=Array.isArray(U.ownedSkins)?U.ownedSkins.filter(e=>typeof e=="string"):[],U.ownedSkins.includes("standard")||U.ownedSkins.unshift("standard"),U.ownedSkins.includes(U.equippedSkin)||(U.equippedSkin="standard"),U.claimedTiers=Array.isArray(U.claimedTiers)?U.claimedTiers.filter(e=>Number.isFinite(e)):[],U.shopBought=Array.isArray(U.shopBought)?U.shopBought.filter(e=>typeof e=="string"):[],U.coins=Number.isFinite(U.coins)?Math.max(0,Math.floor(U.coins)):0,U.tickets=Number.isFinite(U.tickets)?Math.max(0,Math.floor(U.tickets)):0,U.keys=Number.isFinite(U.keys)?Math.max(0,Math.floor(U.keys)):0,U.robux=Number.isFinite(U.robux)?Math.max(0,Math.floor(U.robux)):0,U.caseCredits=Number.isFinite(U.caseCredits)?Math.max(0,Math.floor(U.caseCredits)):0,U.ownedWraps=Array.isArray(U.ownedWraps)?U.ownedWraps.filter(e=>typeof e=="string"&&!!Na(e)):[],U.equippedWrap&&!U.ownedWraps.includes(U.equippedWrap)&&(U.equippedWrap=""),U.equippedWeaponSkins=U.equippedWeaponSkins&&typeof U.equippedWeaponSkins=="object"?Object.fromEntries(Object.entries(U.equippedWeaponSkins).filter(([e,t])=>{const n=typeof t=="string"?Dt(t):void 0;return!!n&&n.weapon===e&&U.ownedSkins.includes(n.id)})):{},U.weaponPlaytime=U.weaponPlaytime&&typeof U.weaponPlaytime=="object"?Object.fromEntries(Object.entries(U.weaponPlaytime).filter(([e])=>Tt[e]!==void 0).map(([e,t])=>[e,Number.isFinite(t)?Math.max(0,Number(t)):0])):{},U.masteryClaimed=U.masteryClaimed&&typeof U.masteryClaimed=="object"?Object.fromEntries(Object.entries(U.masteryClaimed).filter(([e])=>Tt[e]!==void 0).map(([e,t])=>[e,Array.isArray(t)?t.filter(n=>Number.isFinite(n)):[]])):{},U.contractClaimed=U.contractClaimed&&typeof U.contractClaimed=="object"?Object.fromEntries(Object.entries(U.contractClaimed).filter(([e])=>Tt[e]!==void 0).map(([e,t])=>[e,Array.isArray(t)?t.filter(n=>typeof n=="string"):[]])):{},U.xp=Number.isFinite(U.xp)?Math.max(0,Math.floor(U.xp)):0,U.loginStreak=Number.isFinite(U.loginStreak)?Math.max(0,Math.floor(U.loginStreak)):0;const i=Ui();U.shopDay!==i&&(U.shopDay=i,U.shopBought=[])}dM();const on=new Wf({antialias:!1,powerPreference:"high-performance"});on.setPixelRatio(Math.min(window.devicePixelRatio||1,2));on.setSize(window.innerWidth,window.innerHeight);on.toneMapping=lh;on.toneMappingExposure=.82;on.outputColorSpace=zt;on.domElement.setAttribute("tabindex","0");on.domElement.setAttribute("aria-label","RIVALS Arena");Pa.insertBefore(on.domElement,Pa.firstChild);const Fn=new qo,Ce=new Cn(Me.fov,window.innerWidth/window.innerHeight,.02,1400);Ce.rotation.order="YXZ";Fn.add(Ce);window.__camera=Ce;Qb(Fn,on);const xi=ex(Fn),Bi=sx(Fn);Bi.group.visible=!1;const Ch=new ip(xi.boxes),Ph=new ip(Bi.boxes);let Ii=xi,zs=Ch;function il(i,e){Ii=i,zs=e,xi.group.visible=i===xi,Bi.group.visible=i===Bi;const[t,n,s]=i.spawn;ce.setWorld(e,new E(t,n,s)),St.setWorld(e)}const ce=new lx(zs,new E(xi.spawn[0],xi.spawn[1],xi.spawn[2]));ce.yaw=0;const Vt=Gx();Ce.add(Vt.group);Vt.group.visible=!1;Vt.setSkin(Dt(U.equippedSkin));let of="";const Qt=r2(Fn),gt=f2(),Ve=_2(Fn,xi.botSpawns,{count:Me.botCount,difficulty:Me.botDifficulty});Ve.setEnabled(Me.botsEnabled);const lf=new E,uM=new E(0,-1,0);Ve.setGroundSampler((i,e,t)=>{lf.set(i,t+2.5,e);const n=zs.raycast(lf,uM,14);return n?n.point.y:null});Ve.setWorldRaycast((i,e,t)=>{const n=zs.raycast(i,e,t);return n?n.dist:null});const sl=Math.PI,Lh=0,Cr=-.03,bi=[{x:ba[0],y:ba[1],z:ba[2],yaw:sl},{x:xa[0],y:xa[1],z:xa[2],yaw:Lh}];let Ht=null,Si=0,Ih=null,at=null;const fM=new E,Xn={id:9901,pos:new E(...xa),vel:new E,hp:100,maxHp:100,alive:!0,name:"OPPONENT",bodyCenterY:1,headY:1.58,radius:.35,height:1.8,hitFlash:0,moving:!1,deadT:0,aggro:!1,faceYaw:0};function Is(){at&&(Xn.pos.copy(at.position),Xn.faceYaw=at.faceYaw,Xn.alive=at.alive,Xn.hp=at.health,Xn.moving=at.isMoving)}let Hi=!1;const Y={active:!1,result:!1,phase:"idle",room:"",slot:0,opponent:"OPPONENT",ownName:"PLAYER",round:1,target:5,scores:[0,0],hp:100,killWeapon:"assault",roundEndsAt:0},pM={get position(){return at?.position??fM},get faceYaw(){return at?.faceYaw??0},get alive(){return!!at?.alive},raycast:(i,e,t)=>at?.raycast(i,e,t)??null,explode:(i,e,t)=>at?.explode(i,e,t)??0},St=new C2({camera:Ce,player:ce,bots:Ve,effects:Qt,audio:gt,viewmodel:Vt,world:zs,scene:Fn,remote:pM,skinPitch:i=>{const e=Op(i);return e.id==="standard"?1:Tr(e,i).audioPitch},onRemoteHit:(i,e)=>{Y.killWeapon=St.snapshot().weapon.id,Ht?.sendHit(i,e)}},Me.loadout);St.onShot=(i,e,t)=>{Y.active&&Ht&&Ht.sendShot(i,e,t.id)};St.onAction=i=>{Y.active&&Ht?.sendAction(i)};St.onGrenadeExplode=i=>{Y.active&&Ht?.sendBoom(i)};const te=new j2(Pa);te.show(!1);te.setMeta("ARENA",U.elims);let qe="menu";const os=5,al=90,Rp=2.6,Cp=new E(...ba),Pp=new E(...xa),re={active:!1,round:1,playerWins:0,botWins:0,phase:"idle",freezeT:0,roundTimer:0,roundEndsAt:0,playerDied:!1};let oi=0,Po=0;const Lp=2.9,Ip=2.8;let xn=0,zn=0,Gi=!1,kp=new E,Dp="THE RANGE";const Zn=new qS;let mt=null,ks=null,Oi=0,Np="menu",Lo=null,Io=null;const Up=new E;let th=0;const rt={elims:0,deaths:0,streak:0,bestStreak:U.bestStreak,startTime:0,elapsed:0,bestTTK:0},nh=new Map;function kh(i){let e=nh.get(i);return e||(e={kills:0,deaths:0},nh.set(i,e)),e}function Jn(){U.settings=Me,hs(U),Ee.syncProgression()}function Op(i){const e=U.equippedWeaponSkins[i],t=e?Dt(e):void 0;return t?.weapon===i&&U.ownedSkins.includes(t.id)?t:Dt(U.equippedSkin)}function Dh(i=!1){const e=St.weapon.id,t=Op(e),n=U.equippedWrap,s=`${e}|${t.id}|${n}`;!i&&s===of||(of=s,Vt.setSkin(t),Vt.setWrap(Na(n)))}function mM(i){if(!U.ownedSkins.includes(i))return;const e=Dt(i);e.weapon?U.equippedWeaponSkins[e.weapon]=e.id:U.equippedSkin=e.id,Dh(!0),Jn()}function gM(i){!i||!U.ownedWraps.includes(i)||(U.equippedWrap=U.equippedWrap===i?"":i,Dh(!0),Jn())}function yM(i="box1"){const e=hp(i);if(!e)return"UNKNOWN WRAP BOX";if(U.keys<e.keys)return`NOT ENOUGH KEYS (${e.keys} REQUIRED)`;U.keys-=e.keys;const t=up(e.id),n=U.ownedWraps.includes(t.id);n||U.ownedWraps.push(t.id);const s=n?2:0;return U.keys+=s,Jn(),{wrapId:t.id,name:t.name,rarity:t.rarity,duplicate:n,keysRefunded:s,boxName:e.name}}function vM(i,e){const t=Co(i);if(!t)return"UNKNOWN CASE";let n="";if(e==="credit"){if(U.caseCredits<1)return"NO CASE CREDITS LEFT";U.caseCredits-=1,n="CASE CREDIT"}else if(e==="tickets"){if(U.tickets<t.priceTickets)return`NOT ENOUGH TICKETS (${t.priceTickets} REQUIRED)`;U.tickets-=t.priceTickets,n=`${t.priceTickets} TICKETS`}else{if(U.robux<t.priceRobux)return`NOT ENOUGH R$ (${t.priceRobux} REQUIRED)`;U.robux-=t.priceRobux,n=`R$ ${t.priceRobux}`}const s=uS(t),a=Dt(s),r=U.ownedSkins.includes(a.id);r||U.ownedSkins.push(a.id);const o=r?5:0;return U.keys+=o,Jn(),{caseId:t.id,skinId:a.id,name:a.name,rarity:a.rarity,duplicate:r,paid:n,keysRefunded:o}}function bM(){return U.robux<ur?`NOT ENOUGH R$ (${ur} REQUIRED)`:(U.robux-=ur,U.caseCredits+=3,Jn(),"3 CASE OPENS ADDED · OPEN ANY CASE")}function xM(i,e){const t=i;if(!Tt[t])return"UNKNOWN WEAPON";if(!Number.isFinite(e)||e<1||e>10)return"UNKNOWN MASTERY LEVEL";const n=U.mastery[t]??0,s=U.weaponPlaytime[t]??0;if(vp(yp(n,s))<e)return`MASTERY ${e} IS STILL LOCKED`;if(e===1&&s<300)return"MASTERY 1 REQUIRES 5 MINUTES PLAYED";const a=U.masteryClaimed[t]??(U.masteryClaimed[t]=[]);if(a.includes(e))return"THAT REWARD IS ALREADY CLAIMED";const r=gp[t]?.[e-1];return r?(a.push(e),r.kind==="keys"?U.keys+=r.amount:r.kind==="robux"?U.robux+=r.amount:r.kind==="wrap"&&r.id?U.ownedWraps.includes(r.id)?U.keys+=2:U.ownedWraps.push(r.id):r.kind==="skin"&&r.id&&(U.ownedSkins.includes(r.id)||U.ownedSkins.push(r.id)),Jn(),`${Tt[t].name.toUpperCase()} MASTERY ${e} · ${r.label}`):"UNKNOWN MASTERY REWARD"}function SM(i,e){const t=i;if(!Tt[t])return"UNKNOWN WEAPON";const n=yS(t,e);if(!n)return"UNKNOWN CONTRACT MILESTONE";U.contractClaimed??={};const s=U.contractClaimed[t]??(U.contractClaimed[t]=[]);if(s.includes(n.id))return"THAT CONTRACT REWARD IS ALREADY CLAIMED";if((n.track==="playtime"?U.weaponPlaytime[t]??0:U.mastery[t]??0)<n.threshold)return`CONTRACT LOCKED · ${n.label} REQUIRED`;if(s.push(n.id),n.kind==="keys")U.keys+=n.amount;else if(n.kind==="wrap"&&n.wrapId)U.ownedWraps.includes(n.wrapId)?U.keys+=2:U.ownedWraps.push(n.wrapId);else if(n.kind==="wrapbox")for(let r=0;r<n.amount;r++){const o=up(n.boxId??"box1");U.ownedWraps.includes(o.id)?U.keys+=2:U.ownedWraps.push(o.id)}return Jn(),`${Tt[t].name.toUpperCase()} CONTRACT · ${n.rewardLabel}`}function MM(i){const e=Na(i);if(!e)return"UNKNOWN WRAP";if(!jc(Ui()).some(n=>n.id===i))return"THAT WRAP LEFT THE DAILY SHOP";if(U.ownedWraps.includes(i))return"ALREADY IN YOUR WRAP COLLECTION";const t=Kc(e.rarity);return U.keys<t?`NOT ENOUGH KEYS (${t} REQUIRED)`:(U.keys-=t,U.ownedWraps.push(i),Jn(),`${e.name.toUpperCase()} BOUGHT · EQUIP IT IN THE LOCKER`)}function _M(i){const e=Dt(i);return e.id!==i||i==="standard"?"THAT SKIN IS NOT FOR SALE":U.ownedSkins.includes(i)?"ALREADY IN YOUR LOCKER":e.passOnly?"THIS SKIN IS ARENA PASS ONLY":_p(Ui()).includes(i)?(e.currency==="tickets"?U.tickets:U.coins)<e.price?`NOT ENOUGH ${e.currency.toUpperCase()}`:(e.currency==="tickets"?U.tickets-=e.price:U.coins-=e.price,U.ownedSkins.push(i),U.shopBought.includes(i)||U.shopBought.push(i),Jn(),`${e.name.toUpperCase()} BOUGHT · EQUIP IT IN THE LOCKER`):"THAT OFFER LEFT THE STORE"}function wM(i){const e=Jc(i);if(!e)return"UNKNOWN PASS TIER";if(Ah(U.xp)<i)return`TIER ${i} IS STILL LOCKED`;if(U.claimedTiers.includes(i))return"THAT REWARD IS ALREADY CLAIMED";if(U.claimedTiers.push(i),e.kind==="tickets")U.tickets+=e.amount;else if(e.kind==="coins")U.coins+=e.amount;else if(e.skinId)return U.ownedSkins.includes(e.skinId)||U.ownedSkins.push(e.skinId),Jn(),`TIER ${i} · ${Dt(e.skinId).name.toUpperCase()} UNLOCKED`;return Jn(),`TIER ${i} · ${e.label} CLAIMED`}function EM(){const i=Ui();if(U.dailyClaimed===i)return"ALREADY CLAIMED TODAY";const e=wp(i,U.dailyClaimed,U.loginStreak);return U.tickets+=e.tickets,U.coins+=e.coins,U.xp+=100,U.dailyClaimed=i,U.loginStreak=e.streak,Jn(),`DAILY DROP · +${e.tickets} TICKETS · +${e.coins} COINS`}function TM(){const i=Ui();U.shopDay!==i&&(U.shopDay=i,U.shopBought=[],U.settings=Me,hs(U))}const Ee=new US(Pa,Me,U,{onPlay:()=>ih(!0,"range"),onDuel:()=>Jl(),onDuelRematch:()=>{if(Y.result){Y.result=!1,Ee.hideNetRoom(),Ee.setNetStatus("HOST A ROOM OR ENTER A CODE"),Ee.show("online");return}Jl()},onNetHost:(i,e)=>hf(!0,i,e),onNetJoin:(i,e,t)=>hf(!1,i,e,t),onNetBack:()=>Nh(),onOnlineResume:()=>Gp(),onOnlineForfeit:()=>OM(),onResume:()=>Wp(),onRestart:()=>re.active?Jl():ih(!1),onQuit:()=>_a(),onRespawn:()=>Uh(),onSettings:i=>AM(i),onLoadout:(i,e)=>RM(i,e),onTheatre:()=>VM(),onBuySkin:i=>_M(i),onEquipSkin:i=>mM(i),onEquipWrap:i=>gM(i),onBuyWrap:i=>MM(i),onOpenWrapBox:i=>yM(i),onOpenCase:(i,e)=>vM(i,e),onBuyCaseBundle:()=>bM(),onClaimMastery:(i,e)=>xM(i,e),onClaimContract:(i,e)=>SM(i,e),onClaimPassTier:i=>wM(i),onClaimDaily:()=>EM(),onNewDay:()=>TM(),onOnlineP2PHost:i=>df(!0,i),onOnlineP2PJoin:(i,e)=>df(!1,i,e),onOnlineP2PAnswer:i=>kM(i)});Ee.setNetName(U.name||"PLAYER");Ee.setRelayUrl(IM());const Ut=new JS(Pa,{onPlayClip:i=>ff(i),onPlayTour:i=>ff(i),onDelete:i=>Ut.setClips(XS(i)),onExit:()=>Yp(),onSeek:i=>{mt&&(mt.seek(i*mt.duration),qM(),Ut.showEnd(!1))},onTogglePause:()=>{mt&&(mt.togglePause(),Ut.setPaused(mt.paused))},onCycleSpeed:()=>{mt&&(mt.cycleSpeed(),Ut.setSpeed(mt.speed))},onCycleCamera:()=>{mt&&Ut.setCamera(mt.cycleCamera())},onReplay:()=>{mt&&(mt.seek(0),mt.paused=!1,Oi=0,Ut.showEnd(!1),Ut.setPaused(!1))}});Ut.setClips(Rr());Ee.show("main");Qt.setBloodEnabled(Me.showBlood);Qt.setNumbersEnabled(Me.showDamageNumbers);Vt.setSwayScale(Me.viewmodelSway?1:0);document.querySelector("#gearBtn")?.addEventListener("click",()=>{if(qe!=="theatre"){if(Y.active){Hp();return}qe==="playing"&&ol(),Ee.show("settings",qe==="paused"?"pause":"main")}});function AM(i){Object.assign(Me,i),U.settings=Me,rl(),Fp(),te.setStyleSettings({color:Me.crosshairColor,gap:Me.crosshairGap,thickness:Me.crosshairThickness,dot:Me.crosshairDot,outline:Me.crosshairOutline,dynamic:Me.dynamicCrosshair,showFps:Me.showFps,showHints:Me.showScoreboardHints}),Ve.setDifficulty(Me.botDifficulty),!re.active&&!Y.active&&(Ve.setEnabled(Me.botsEnabled),i.botCount!==void 0&&Ve.setCount(i.botCount)),Qt.setBloodEnabled(Me.showBlood),Qt.setNumbersEnabled(Me.showDamageNumbers),Vt.setSwayScale(Me.viewmodelSway?1:0),Wi(()=>U)}function RM(i,e){Me.loadout[i]=e,U.settings=Me,St.setLoadout(i,e),Ee.syncLoadout(),Wi(()=>U)}function rl(){gt.setMasterVolume(Me.masterVolume),gt.setSfxVolume(Me.sfxVolume),gt.setMusicVolume(Me.musicVolume)}function Fp(){BM()}rl();Fp();te.setStyleSettings({color:Me.crosshairColor,gap:Me.crosshairGap,thickness:Me.crosshairThickness,dot:Me.crosshairDot,outline:Me.crosshairOutline,dynamic:Me.dynamicCrosshair,showFps:Me.showFps,showHints:Me.showScoreboardHints});const ct=new Mb(on.domElement);let ws=0,Ua=0;ct.onLockChange=i=>{if(i){te.setPrompt(null),ws&&(window.clearTimeout(ws),ws=0);return}qe!=="playing"||xn>0||(te.setPrompt("CLICK TO AIM"),!(performance.now()<Ua)&&(ws&&window.clearTimeout(ws),ws=window.setTimeout(()=>{ws=0,qe==="playing"&&!ct.isLocked&&ol()},320)))};on.domElement.addEventListener("click",()=>{qe==="playing"&&!ct.isLocked&&ct.requestLock()});ce.events={onJump:()=>gt.jump(),onDoubleJump:()=>gt.doubleJump(),onLand:i=>gt.land(i),onSlide:()=>gt.slide(),onFootstep:i=>gt.footstep(i)};let Ds=0;St.onShake=i=>{Me.cameraShake&&(Ds=Math.min(1.4,Ds+i))};St.onKill=(i,e,t)=>{rt.elims+=1,rt.streak+=1,rt.bestStreak=Math.max(rt.bestStreak,rt.streak),U.elims+=1,U.kills+=1,U.coins+=4,U.xp+=SS;const n=t.id;U.mastery[n]=(U.mastery[n]??0)+1,U.robux+=2,U.mastery[n]%5===0&&(U.keys+=1),U.bestStreak=Math.max(U.bestStreak,rt.bestStreak),kh(i.id).deaths+=1,te.toast(e?"HEADSHOT ELIMINATED":`ELIMINATED ${i.name}`,e),te.killfeed(`<b>You</b> · ${t.name} → <b>${t_(i.name)}</b>${e?" ✦":""}`,e),rt.bestTTK=St.snapshot().bestTTK,Zn.addKill(i,e,t.name),re.active&&sh(),e&&rt.streak>=3&&gt.hitmarkerKill(),Wi(()=>U)};Ve.onBotShot=(i,e)=>{Qt.tracer(i,e,16764792,.012);const t=ce.eye(XM),n=KM.copy(e).sub(i),s=n.length();if(s>.01){n.multiplyScalar(1/s);const a=Bt(jM.copy(t).sub(i).dot(n),0,s);ZM.copy(i).addScaledVector(n,a).distanceTo(t)<1.9&&gt.whizz()}gt.shot("handgun")};Ve.onPlayerHit=(i,e)=>{if(qe!=="playing"||oi>0)return;ce.takeDamage(i),te.damageFlash(.35+i/100),Me.damageFlash&&te.hitFlash(),gt.damageTaken();let n=Math.atan2(e.x-ce.pos.x,e.z-ce.pos.z)-(ce.yaw+Math.PI);for(;n>Math.PI;)n-=Math.PI*2;for(;n<-Math.PI;)n+=Math.PI*2;if(te.damageDirection(n),!ce.alive){let s=null,a=1/0;for(const r of Ve.bots){const o=r.pos.distanceTo(e);o<a&&(s=r,a=o)}s&&(kh(s.id).kills+=1),$p(s?.name??"THE RANGE",s?.pos)}};function ih(i,e="range"){Zn.recording&&Lr(),Y.active&&Ma(),Y.result=!1,te.setPing(null);const t=e==="duel",n=t?Bi:xi;il(n,t?Ph:Ch),Ve.setSpawns(n.botSpawns,t?ix:void 0),re.active=t,t?(re.round=1,re.playerWins=0,re.botWins=0,re.phase="intro",re.freezeT=0,re.roundTimer=0,re.roundEndsAt=0,re.playerDied=!1):(re.phase="idle",re.freezeT=0,re.roundTimer=0,re.roundEndsAt=0,re.playerDied=!1),gt.unlock(),gt.ambient(!0),rl(),qe="playing",rt.startTime=performance.now(),rt.elapsed=0,rt.bestTTK=0,oi=1.6,xn=t?Rp:Lp,Gi=!1,Ua=performance.now()+2500,ct.resetButtons(),i&&(rt.elims=0,rt.deaths=0,rt.streak=0),St.resetStats(),nh.clear(),t?(Ve.setCount(1),Ve.setEnabled(!0),ce.respawn(Cp.clone()),Ve.placeBot(0,Pp,Lh)):(Ve.setCount(Me.botCount),Ve.setEnabled(Me.botsEnabled),ce.respawn(new E(n.spawn[0],n.spawn[1]+.2,n.spawn[2])),Ve.reset()),ce.yaw=t?sl:0,ce.pitch=t?Cr:0,ce.respawnYaw=ce.yaw,St.respawnReset(),Ve.setNameplatesVisible(!1),Zn.start(Ve.bots,n.name,t?"loading-duel":i?"loading-arena":"loading-hero",t?"DUEL":"TRAINING"),te.setDuelMode(t),te.setDuelOpponent("BOT"),te.setDuelScore(re.playerWins,re.botWins),te.setMeta(t?"ARENA":"SHOOTING RANGE",U.elims),te.show(!0),te.setGameplayVisible(!1),te.showCinematic(!0,t?"1V1 DUEL":"THE TRAINING RANGE",t?"FIRST TO 5 · ROUND 1":"SLIDE · JUMP · AIM",t?"ARENA":"MATCH START"),Ee.hide(),Ee.toggleScoreboard([],!1),Vt.group.visible=!1,ct.requestLock()}function Jl(){ih(!0,"duel")}function CM(){if(re.playerWins>=os||re.botWins>=os){zp();return}re.phase="freeze",re.freezeT=1.5,re.roundEndsAt=0,te.setDuelTarget(os),te.setDuelTimer(al),re.playerDied=!1,ce.respawn(Cp.clone()),ce.yaw=sl,ce.pitch=Cr,ce.respawnYaw=ce.yaw,St.respawnReset(),Ve.setEnabled(!0),Ve.setCount(1),Ve.placeBot(0,Pp,Lh),Ve.setNameplatesVisible(!1),oi=1,Ua=performance.now()+2200,qe="playing",te.show(!0),te.setDuelMode(!0),te.setDuelScore(re.playerWins,re.botWins),te.showCinematic(!0,`ROUND ${re.round}`,`${re.playerWins} — ${re.botWins}`,"ARENA"),te.setGameplayVisible(!1),Vt.group.visible=!0,ct.resetButtons(),ct.requestLock()}function PM(){if(re.playerWins>=os||re.botWins>=os){zp();return}re.round+=1,CM()}function sh(i="elimination"){!re.active||re.phase!=="live"||(re.phase="roundEnd",re.playerWins+=1,U.robux+=10,U.keys+=1,Wi(()=>U),re.roundTimer=1.8,re.roundEndsAt=0,re.playerDied=!1,qe="roundOver",te.setDuelScore(re.playerWins,re.botWins),te.setDuelTimer(0),te.showCinematic(!0,`ROUND ${re.round} WON`,`${re.playerWins} — ${re.botWins}`,i==="time"?"ARENA · TIME UP":"ARENA"),te.setGameplayVisible(!1),Ve.setNameplatesVisible(!1),i!=="time"&&gt.hitmarkerKill())}function cf(){!re.active||re.phase!=="live"||(re.phase="roundEnd",re.botWins+=1,re.roundTimer=1.8,re.roundEndsAt=0,re.playerDied=!1,qe="roundOver",te.setDuelScore(re.playerWins,re.botWins),te.setDuelTimer(0),te.showCinematic(!0,`ROUND ${re.round} LOST`,`${re.playerWins} — ${re.botWins}`,"ARENA · TIME UP"),te.setGameplayVisible(!1),Ve.setNameplatesVisible(!1))}function LM(){if(!re.active||re.phase!=="live")return;const i=Ve.bots[0],e=i?.alive?i.hp:0;if(ce.health===e){Math.random()<.5?sh("time"):cf();return}ce.health>e?sh("time"):cf()}function zp(){const i=re.playerWins>=os;re.phase="matchEnd",qe="menu",xn=0,zn=0,Gi=!1,ct.exitLock(),te.show(!1),te.showCinematic(!1),te.setDuelMode(!1),te.setGameplayVisible(!0),Vt.group.visible=!1,gt.ambient(!1),Lr(),Ve.setEnabled(Me.botsEnabled),Ve.setCount(Me.botCount),re.active=!1,U.matches+=1;const e=i?Rh:Sp,t=i?140:45;U.xp+=e,U.coins+=t,hs(U),Ee.showDuelResult(i,re.playerWins,re.botWins,"BOT",!1,!1,os,e,t)}function IM(){return`${typeof location<"u"&&location.protocol==="https:"?"wss:":"ws:"}//${location.host}/ws`}function Bp(i){const e=()=>i===Si;return{onStatus:(t,n)=>{e()&&Ee.setNetStatus(t,n)},onRoom:t=>{if(!e())return;Y.room=t.code,Y.slot=t.slot;const n=t.slot===0?1:0,s=t.names[n];s&&(Y.opponent=s),Ee.setNetName(Y.ownName),Ee.showNetRoom(t.code,t.waiting)},onStart:(t,n)=>{if(!e())return;Y.target=n;const s=Y.slot===0?1:0;t[s]&&(Y.opponent=t[s]),Ee.setNetStatus("OPPONENT FOUND · STARTING…")},onRoundStart:(t,n,s,a,r)=>{e()&&(Y.active||DM(),NM(t,n,a,r))},onLive:(t,n)=>{!e()||!Y.active||(Y.phase="live",Y.roundEndsAt=performance.now()+n,te.showCinematic(!1),te.setGameplayVisible(!0),te.setPrompt(null),at?.setNameplateVisible(!0),oi=1.1)},onState:t=>{!e()||!Y.active||Y.phase!=="live"&&Y.phase!=="freeze"||at?.setState(t)},onShot:t=>{if(!e()||!Y.active||!at)return;const n=t.weapon in Tt?t.weapon:"assault",s=at.muzzle(),a=new E(t.dx,t.dy,t.dz);if(a.lengthSq()<.001)return;a.normalize();const r=s.clone().addScaledVector(a,70);Qt.tracer(s,r,16773560,.018),Qt.muzzleFlash(s,a,1),gt.shot(n)},onAction:t=>{!e()||!Y.active||!at||(gt.meleeSwing(),t==="melee"?at.playMelee():at.playThrow())},onBoom:t=>{if(!e()||!Y.active)return;const n=new E(t.x,t.y,t.z);Qt.explosion(n,le.grenadeRadius),gt.explosion();const s=n.distanceTo(ce.eye(new E));Me.cameraShake&&(Ds=Math.min(1.4,Ds+Math.max(0,.9-s*.05)))},onDamaged:(t,n,s,a)=>{if(!e()||!Y.active||Y.phase!=="live")return;Y.hp=Math.max(0,t),ce.health=Y.hp,te.damageFlash(.35+n/130),Me.damageFlash&&te.hitFlash(),gt.damageTaken();const r=at?.position??ce.pos;let l=Math.atan2(r.x-ce.pos.x,r.z-ce.pos.z)-(ce.yaw+Math.PI);for(;l>Math.PI;)l-=Math.PI*2;for(;l<-Math.PI;)l+=Math.PI*2;te.damageDirection(l),Y.hp<=0&&(Y.phase="roundEnd",ce.alive=!1,at?.setNameplateVisible(!1),te.killfeed(`<b>${a.toUpperCase().slice(0,12)}</b> eliminated <b>YOU</b>${s?" · HEADSHOT":""}`,s),$p(a,new E(r.x,r.y,r.z)))},onHitmark:(t,n,s)=>{!e()||!Y.active||at?.setHealth(s)},onRoundEnd:(t,n,s)=>{if(!e()||!Y.active)return;Hi&&Pr(),Y.roundEndsAt=0,te.setDuelTimer(0),Y.scores=n;const a=n[Y.slot]??0,r=n[Y.slot===0?1:0]??0;if(te.setDuelScore(a,r),Y.phase="roundEnd",t===Y.slot){if(s==="time")Is();else{rt.elims+=1,rt.streak+=1,U.elims+=1,U.kills+=1;const l=Y.killWeapon;U.mastery[l]=(U.mastery[l]??0)+1,Wi(()=>U),at?.setHealth(0),at?.setAlive(!1),at?.setNameplateVisible(!1),Is(),Zn.addKill(Xn,!1,Y.killWeapon),gt.hitmarkerKill(),at&&(Qt.killBurst(at.position.clone().add(new E(0,1.35,0))),te.killfeed(`<b>YOU</b> eliminated <b>${Y.opponent.toUpperCase().slice(0,12)}</b>`,!0))}qe="roundOver",te.showCinematic(!0,`ROUND ${Y.round} WON`,`${a} — ${r}`,s==="time"?"ONLINE DUEL · TIME UP":"ONLINE DUEL"),te.setGameplayVisible(!1)}else rt.streak=0,qe!=="dead"&&(qe="roundOver",te.showCinematic(!0,`ROUND ${Y.round} LOST`,`${a} — ${r}`,s==="time"?"ONLINE DUEL · TIME UP":"ONLINE DUEL"),te.setGameplayVisible(!1))},onMatchEnd:(t,n,s)=>{!e()||!Y.active||(Y.scores=n,UM(t===Y.slot,s))},onPeerLeft:t=>{if(!e())return;const n=Y.active;Ma(),n?(_a(),Ee.hideNetRoom(),Ee.setNetStatus(`${t.toUpperCase().slice(0,12)} LEFT THE MATCH`,!0),Ee.show("online")):(Ee.hideNetRoom(),Ee.setNetStatus("OPPONENT LEFT · HOST A NEW ROOM",!0))},onEmote:(t,n)=>{e()&&(at?.playMelee(),te.toast(`${t.toUpperCase().slice(0,12)}: ${n}`,!1))},onClosed:t=>{if(!e())return;const n=Y.active;Ht=null,n?(Ma(),_a(),Ee.hideNetRoom(),Ee.setNetStatus(t,!0),Ee.show("online")):(Ee.hideNetRoom(),Ee.setNetStatus(t,!0))},onError:t=>{if(!e())return;const n=Y.active;if(Si+=1,Ht?.close(),Ht=null,n){Ma(),_a(),Ee.setNetStatus(t,!0),Ee.show("online");return}Ee.hideNetRoom(),Ee.setNetStatus(t,!0)}}}function hf(i,e,t,n=""){Nh(),Y.ownName=(t||U.name||"PLAYER").trim().slice(0,14)||"PLAYER",Y.opponent="OPPONENT",Y.result=!1,U.name=Y.ownName,Ee.setNetName(Y.ownName),Wi(()=>U);const s=Si,a=new eM(Bp(s));Ht=a,a.connect(e,{create:i,code:n,name:Y.ownName})}function df(i,e,t=""){Nh(),Y.ownName=(e||U.name||"PLAYER").trim().slice(0,14)||"PLAYER",Y.opponent="OPPONENT",Y.result=!1,U.name=Y.ownName,Ee.setNetName(Y.ownName),Wi(()=>U);const n=Si,s=new Ap(Bp(n));Ht=s,Ih=i?"host":"guest",i?s.host(Y.ownName).then(a=>{n===Si&&Ee.setP2PInvite(a)}).catch(()=>{}):s.join(t,Y.ownName).then(a=>{n===Si&&(Ee.setP2PAnswer(a),Ee.setNetStatus("REPLY READY · SEND IT BACK TO THE HOST"))}).catch(()=>{})}function kM(i){if(Ih!=="host"||!(Ht instanceof Ap)){Ee.setNetStatus("CREATE AN INVITE FIRST",!0);return}Ht.acceptAnswer(i).catch(()=>{})}function Nh(){Ma(),Ih=null,Ee.hideNetRoom(),Ee.resetOnlineInputs(),Ee.setNetStatus("PICK HOST OR JOIN")}function DM(){if(Y.active)return;il(Bi,Ph),Y.active=!0,Y.result=!1,Y.phase="waiting",Y.hp=100,re.active=!1,te.setDuelMode(!0),te.setDuelOpponent(Y.opponent),te.setDuelScore(0,0),te.setPing(0),te.setMeta(`ONLINE · ${Y.room||"ROOM"}`,U.elims),te.show(!0),te.setGameplayVisible(!1),Vt.group.visible=!1,Ve.setEnabled(!1),Ve.setCount(0),Ve.setNameplatesVisible(!1),rt.elims=0,rt.deaths=0,rt.streak=0,rt.bestTTK=0,rt.elapsed=0,rt.startTime=performance.now(),St.resetStats(),at||(at=new aM(Fn,Y.opponent,Ce));const i=bi[Y.slot]??bi[0],e=bi[Y.slot===0?1:0]??bi[1];at.spawn(e,e.yaw),Y.roundEndsAt=0,te.setDuelTimer(al),Xn.name=Y.opponent,Xn.alive=!0,Is(),ce.respawn(new E(i.x,i.y,i.z)),ce.yaw=i.yaw,ce.pitch=Cr,ce.respawnYaw=i.yaw,te.setDuelTarget(Y.target),St.respawnReset(),gt.unlock(),gt.ambient(!0),rl(),Zn.start([Xn],`ARENA · ${Y.room||"ONLINE"}`,"loading-duel","ONLINE DUEL"),Ee.hide(),Ee.toggleScoreboard([],!1),ct.resetButtons()}function NM(i,e,t,n=al*1e3){Hi&&Pr(),Y.round=i,Y.scores=e,Y.hp=100,Y.phase="freeze",Y.roundEndsAt=0,te.setDuelTimer(n/1e3);const s=e[Y.slot]??0,a=e[Y.slot===0?1:0]??0,r=t?.[Y.slot]??bi[Y.slot]??bi[0],o=t?.[Y.slot===0?1:0]??bi[Y.slot===0?1:0]??bi[1];ce.respawn(new E(r.x,r.y,r.z)),ce.yaw=r.yaw,ce.respawnYaw=r.yaw,ce.pitch=Cr,ce.health=100,ce.alive=!0,St.respawnReset(),at?.spawn(o,o.yaw),at?.setNameplateVisible(!1),at?.setAlive(!0),Xn.alive=!0,Xn.hp=100,Is(),qe="playing",xn=0,zn=0,Gi=!1,oi=1.1,Ua=performance.now()+2400,te.show(!0),te.setDuelMode(!0),te.setDuelOpponent(Y.opponent),te.setDuelScore(s,a),te.showCinematic(!0,`ROUND ${i}`,`${s} — ${a}`,"ONLINE DUEL"),te.setGameplayVisible(!1),te.setPrompt(null),Vt.group.visible=!0,ct.resetButtons(),ct.requestLock()}function uf(){if(!Y.active||!Ht)return;const i=Math.hypot(ce.vel.x,ce.vel.z),e=St.snapshot();Ht.sendState({x:ce.pos.x,y:ce.pos.y,z:ce.pos.z,yaw:ce.yaw,pitch:ce.pitch,moving:i>.6,sliding:ce.sliding,sprinting:ce.sprinting,alive:ce.alive&&Y.hp>0,weapon:e.weapon.id,reloading:e.reloading,skin:U.equippedSkin})}function Ma(){Hi=!1,ct.enabled=!0,Si+=1,Ht&&(Ht.close(),Ht=null),at?.dispose(),at=null,Y.active=!1,Y.phase="idle",Y.hp=100,Y.scores=[0,0],Y.roundEndsAt=0,te.setDuelMode(!1),te.setDuelOpponent("BOT"),te.setPing(null),te.setMeta("ARENA",U.elims),Ve.setEnabled(Me.botsEnabled),Ve.setCount(Me.botCount)}function UM(i,e=!1){if(Y.phase==="matchEnd")return;Hi=!1,ct.enabled=!0;const t=Y.opponent,n=Y.scores[Y.slot]??0,s=Y.scores[Y.slot===0?1:0]??0;Y.phase="matchEnd",Y.active=!1,Y.result=!0,Si+=1,Ht&&(Ht.close(),Ht=null),at?.dispose(),at=null,qe="menu",xn=0,zn=0,Gi=!1,ct.exitLock(),te.show(!1),te.showCinematic(!1),te.setDuelMode(!1),te.setDuelOpponent("BOT"),te.setPing(null),te.setDuelTimer(0),te.setDuelTarget(os),te.setGameplayVisible(!0),Ee.hideNetRoom(),te.setMeta("ARENA",U.elims),Vt.group.visible=!1,gt.ambient(!1),Lr(),Y.room="",Y.roundEndsAt=0,Ve.setEnabled(Me.botsEnabled),Ve.setCount(Me.botCount),U.matches+=1;const a=i?Rh:Sp,r=i?140:45;U.xp+=a,U.coins+=r,hs(U),Ee.showDuelResult(i,n,s,t,!0,e,Y.target,a,r)}function Hp(){!Y.active||qe!=="playing"||Y.phase!=="live"&&Y.phase!=="freeze"||(Hi=!0,ct.enabled=!1,ct.exitLock(),Ee.show("onlinePause"),te.setPrompt(null))}function Pr(){Hi&&(Hi=!1,ct.enabled=!0,Ee.hide())}function Gp(){if(!Y.active){Ee.hide();return}Pr(),qe="playing",ct.requestLock()}function OM(){if(!Y.active){Ee.hide();return}Pr(),qe="playing";const i=Si;Ht?Ht.sendForfeit():_a(),window.setTimeout(()=>{i===Si&&Y.active&&_a()},2600)}function Wp(){qe==="paused"&&(qe="playing",re.active&&re.phase==="live"&&re.roundEndsAt>0&&Po>0&&(re.roundEndsAt+=performance.now()-Po),Po=0,Ua=performance.now()+2e3,Ee.hide(),ct.resetButtons(),ct.requestLock())}function ol(){if(Y.active){Hp();return}if(qe!=="playing")return;qe="paused",Po=performance.now(),ct.exitLock(),te.setPrompt(null);const i=St.snapshot(),e=i.shots>0?i.hits/i.shots:0;Ee.show("pause"),Ee.updatePauseStats(rt.elims,e,i.bestTTK),Vt.group.visible=!0,gt.ambient(!1),U.playtime+=rt.elapsed,rt.elapsed=0,Wi(()=>U)}function _a(){qe==="playing"&&(U.playtime+=rt.elapsed,rt.elapsed=0),Y.active&&Ma(),Y.result=!1,Lr(),qe="menu",xn=0,zn=0,ct.exitLock(),Ee.hide(),Ee.hideNetRoom(),Ee.show("main"),te.show(!1),te.showCinematic(!1),te.setGameplayVisible(!0),Vt.group.visible=!1,re.active&&(re.active=!1,re.phase="idle",te.setDuelMode(!1),Ve.setEnabled(Me.botsEnabled),Ve.setCount(Me.botCount)),gt.ambient(!1),hs(U)}function $p(i="THE RANGE",e){qe!=="dead"&&(qe="dead",Ve.setNameplatesVisible(!1),Y.active&&(ce.health=0,Y.phase="roundEnd",Hi&&Pr()),re.active&&(re.phase="roundEnd",re.playerDied=!0,re.botWins+=1,re.roundTimer=1.2,re.roundEndsAt=0,te.setDuelScore(re.playerWins,re.botWins),te.setDuelTimer(0)),rt.deaths+=1,rt.streak=0,U.deaths+=1,U.bestStreak=Math.max(U.bestStreak,rt.bestStreak),Zn.addDeath(),gt.damageTaken(),kp.copy(e??ce.pos),Dp=i,zn=Ip,Gi=!1,ct.exitLock(),Vt.group.visible=!1,te.show(!0),te.setGameplayVisible(!1),te.showCinematic(!0,`ELIMINATED BY ${i.toUpperCase()}`,"SPECTATING · KILL CAM","KILL CAM"),Wi(()=>U))}function Uh(){ce.respawn(new E(Ii.spawn[0],Ii.spawn[1]+.2,Ii.spawn[2])),ce.yaw=Ii===Bi?sl:0,ce.pitch=Ii===Bi?Cr:0,ce.respawnYaw=ce.yaw,St.respawnReset(),Ve.reset(),Ve.setNameplatesVisible(!0),oi=2.6,zn=0,Ua=performance.now()+2200,ct.resetButtons(),qe="playing",Ee.hide(),te.show(!0),te.setGameplayVisible(!0),te.showCinematic(!1),Vt.group.visible=!0,ct.requestLock()}window.addEventListener("keydown",i=>{if(qe==="theatre"){i.code==="Escape"?(i.preventDefault(),Yp()):i.code==="Space"&&mt?(i.preventDefault(),mt.togglePause(),Ut.setPaused(mt.paused)):i.code==="KeyC"&&mt&&Ut.setCamera(mt.cycleCamera());return}if(i.code==="Tab"){if(i.preventDefault(),i.repeat)return;(qe==="playing"||qe==="paused")&&Ee.toggleScoreboard(Oh());return}if(i.code==="Escape"){if(Hi||Ee.screen==="onlinePause"){Gp(),i.preventDefault();return}if(qe==="playing"&&xn<=0){ol(),i.preventDefault();return}qe==="dead"&&!Gi?(zn=0,i.preventDefault()):Ee.screen==="settings"||Ee.screen==="loadout"?(Ee.back(),i.preventDefault()):Ee.screen==="pause"&&(Wp(),i.preventDefault())}i.code==="Enter"&&qe==="dead"&&Gi&&Uh()});window.addEventListener("keyup",i=>{i.code==="Tab"&&Ee.scoreboardOpen&&Ee.toggleScoreboard(Oh(),!1)});function Oh(){Ee.setScoreboardMode(Y.active);const i=FM(),e=[{name:`${U.name}`,kills:rt.elims,deaths:rt.deaths,score:rt.elims*100+i*50,you:!0,alive:ce.alive}];if(Y.active){const t=Y.scores[Y.slot]??0,n=Y.scores[Y.slot===0?1:0]??0;return e[0].kills=t,e[0].deaths=n,e[0].score=t*100,e.push({name:Y.opponent,kills:n,deaths:t,score:n*100,you:!1,alive:!!at?.alive}),e}for(const t of Ve.bots){const n=kh(t.id);e.push({name:t.name,kills:n.kills,deaths:n.deaths,score:n.kills*100+(t.alive?25:0),you:!1,alive:t.alive})}return e.sort((t,n)=>n.score-t.score),e}function FM(){const i=St.snapshot();return i.shots>0?i.hits/i.shots:0}let cr=Me.fov,Ql=0,yo=0;function ec(i){const e=St.adsAmount,t=Math.max(0,(ce.speed-le.sprintSpeed)*.3)*(1-e),n=jo(Me.fov,St.weapon.adsFov,e)+t;cr=bn(cr,n,14,i),Math.abs(Ce.fov-cr)>.005&&(Ce.fov=cr,Ce.updateProjectionMatrix()),window.__fov=Ce.fov,ce.eyePosition(Ce.position),Ds=bn(Ds,0,7.5,i);const s=Me.cameraShake?Ds:0,a=(Math.random()*2-1)*s*.007,r=(Math.random()*2-1)*s*.009,o=(Math.random()*2-1)*s*.012;yo=bn(yo,St.scopeActive?1:0,11,i);const l=performance.now()/1e3;ce.breathYaw=Math.sin(l*1.05)*.0015*yo,ce.breathPitch=Math.cos(l*.82)*.0011*yo,Ce.rotation.y=ce.yaw+ce.recoilYaw+a+ce.breathYaw,Ce.rotation.x=Bt(ce.pitch+ce.recoilPitch+r+ce.breathPitch,-le.pitchLimit,le.pitchLimit);const h=-ct.snapshot().right*.008-(ce.sliding?.045:0)-(ce.sprinting?.008:0)-(ce.airCrouching?.012:0)+o;Ql=bn(Ql,h,9,i),Ce.rotation.z=Ql}function zM(){const i=Me.quality==="low"?1:Me.quality==="medium"?1.3:2;return Math.min(window.devicePixelRatio||1,i)}function BM(){on.setPixelRatio(zM()),on.setSize(window.innerWidth,window.innerHeight)}const Ho=new E,Mr=new E,Vp=new E,fr=new E,qp=new E;function HM(i){if(re.active){GM(i);return}const e=Bt(1-xn/Lp,0,1),t=vr(.06,.72,e),n=vr(.54,1,e),s=Ii.spawn[0],a=Ii.spawn[2];fr.copy(ce.pos).add(Ho.set(0,ce.eyeHeight,0));const r=ce.aimDirection(qp).multiplyScalar(30).add(fr),o=Ho.set(s+16,17,a+6).lerp(Mr.set(s+4,5.6,a+5),t).lerp(fr,n),l=Vp.set(0,5.4,-8).lerp(Mr.set(s,4,a-5),t).lerp(r,n);Ce.position.copy(o),Ce.lookAt(l),Ce.rotation.z=(1-n)*.03,Ce.fov=bn(Ce.fov,jo(44,Me.fov,n),5,i),Ce.updateProjectionMatrix(),window.__fov=Ce.fov}function GM(i){const e=Bt(1-xn/Rp,0,1),t=vr(.04,.66,e),n=vr(.58,1,e),s=ce.eye(fr),a=ce.aimDirection(qp).multiplyScalar(28).add(s),r=Ho.set(50,36,70).lerp(Mr.set(15,8,22),t).lerp(s,n),o=Vp.set(0,2,0).lerp(Mr.set(0,2.6,-2),t).lerp(a,n);Ce.position.copy(r),Ce.lookAt(o),Ce.rotation.z=Math.sin(e*Math.PI)*.015,Ce.fov=bn(Ce.fov,jo(52,Me.fov,n),5,i),Ce.updateProjectionMatrix(),window.__fov=Ce.fov}function WM(){if(xn=0,cr=Me.fov,Ce.fov=Me.fov,Ce.updateProjectionMatrix(),re.active){re.phase="freeze",re.freezeT=1.5,Ve.setNameplatesVisible(!1),te.showCinematic(!0,`ROUND ${re.round}`,`${re.playerWins} — ${re.botWins}`,"ARENA"),te.setGameplayVisible(!1),Vt.group.visible=!0,oi=1,ct.resetButtons();return}Ve.setNameplatesVisible(!0),te.setGameplayVisible(!0),te.showCinematic(!1),Vt.group.visible=!0,oi=2.6,ct.resetButtons(),te.toast("PRESS V TO SAVE A CLIP",!1)}function $M(i){const e=Bt(1-zn/Ip,0,1),t=ce.eye(fr),n=Ho.copy(kp);n.y+=1.15;let s=t.x-n.x,a=t.z-n.z,r=Math.hypot(s,a);r<.35&&(s=0,a=1,r=1),s/=r,a/=r;const o=-a,l=s,c=2.7+(1-e)*.9;let h=t.x+s*c+o*(.9-e*.5),d=t.z+a*c+l*(.9-e*.5),u=t.y+1.9-e*.25+Math.sin(e*Math.PI)*.35;const f=Mr.set(h-n.x,0,d-n.z),g=f.length();if(g>.001){f.multiplyScalar(1/g);const y=zs.raycast(n,f,g+.5);if(y&&y.dist<g){const p=Math.max(.7,y.dist-.3);h=n.x+f.x*p,d=n.z+f.z*p,u=Math.max(u,n.y+.45)}}Ce.position.set(h,u,d),Ce.lookAt(n),Ce.rotation.z=.03*(1-e),Ce.fov=bn(Ce.fov,58,3.5,i),Ce.updateProjectionMatrix(),window.__fov=Ce.fov}function VM(){qe!=="theatre"&&(Np=qe==="paused"?"paused":"menu",qe="theatre",xn=0,zn=0,Ee.hide(),te.show(!1),te.showCinematic(!1),Vt.group.visible=!1,ct.exitLock(),gt.ambient(!1),Ut.open(Rr()))}function Yp(){if(mt){ah();return}Ut.close(),qe=Np,qe==="paused"?Ee.show("pause"):Ee.show("main"),te.show(!1),Vt.group.visible=!1,gt.ambient(!1)}function ff(i){ah(!1);const e=(i.map??"").toLowerCase().includes("arena"),t=e?Bi:xi,n=e?Ph:Ch;Lo=Ii,Io=zs,Up.copy(ce.pos),th=ce.yaw,il(t,n);const s=new ZS(Fn,Ce,n);mt=s,window.__replay=s,ks="shots"in i?null:i,Oi=0,Ve.setEnabled(!1),s.onFinished=()=>Ut.showEnd(!0),s.onCaption=(a,r)=>Ut.setTitle(a,r),Ut.showPlayer(!0),Ut.showEnd(!1),Ut.setSpeed(1),Ut.setCamera("DIRECTOR");try{"shots"in i?s.playTour(i):s.playClip(i)}catch(a){console.warn("[theatre] replay failed:",a),ah();return}Ut.setTitle(s.title,s.subtitle),Ut.setProgress(0,s.duration,!1),gt.uiClick()}function ah(i=!0){mt&&(mt.dispose(),mt=null,window.__replay=void 0,ks=null,Oi=0,Lo&&Io&&(il(Lo,Io),ce.pos.copy(Up),ce.yaw=th,ce.respawnYaw=th),Lo=null,Io=null,Ve.setEnabled(Me.botsEnabled),Ut.showPlayer(!1),i&&Ut.setClips(Rr()),Ce.fov=Me.fov,Ce.updateProjectionMatrix(),Ce.rotation.z=0,window.__fov=Ce.fov)}function qM(){if(!mt||!ks)return;const i=ks.events;Oi=i.findIndex(e=>e.t>mt.time),Oi<0&&(Oi=i.length)}function YM(){const i=Zn.makeClip(30);if(!i){te.toast("NO CLIP YET",!1);return}Ut.setClips(Tp(i)),te.toast("CLIP SAVED · THEATRE",!1)}function Lr(){const i=Zn.finish();i&&i.duration>=2&&i.frameCount>20&&Ut.setClips(Tp(i)),Zn.reset()}let vo=0;function pf(i){vo+=i*.055;const e=26,t=Math.sin(vo)*e,n=Math.cos(vo)*e+6,s=8.5+Math.sin(vo*.7)*1.4;Ce.position.set(t,s,n),Ce.lookAt(0,2.4,0),Ce.rotation.z=0,Math.abs(Ce.fov-Me.fov)>.01&&(Ce.fov=Me.fov,Ce.updateProjectionMatrix()),window.__fov=Ce.fov}let mf=performance.now(),bo=0,tc=0,xo=0,Xp=60;const XM=new E,KM=new E,jM=new E,ZM=new E;let nc=!1;function Kp(){nc||(nc=!0,requestAnimationFrame(i=>{nc=!1,JM(i)}))}function JM(i){Kp();const e=(i-mf)/1e3;mf=i;const t=Math.min(Math.max(e,0),le.maxFrameDelta);if(qe==="playing"&&t>0){const s=St.weapon.id;U.weaponPlaytime[s]=(U.weaponPlaytime[s]??0)+t}Dh(),tc++,xo+=e,xo>.5&&(Xp=Math.round(tc/xo),tc=0,xo=0);const n=ct.snapshot();if(window.__frameDt=t,qe==="playing"){if(xn>0){xn=Math.max(0,xn-t),HM(t),Qt.update(t,Ce),rt.elapsed+=t,xn<=0&&WM(),on.render(Fn,Ce),ct.endFrame();return}if(Y.active&&Y.phase==="freeze"){at?.update(t),Is(),St.update(t,{...n,fire:!1,firePressed:!1,fireReleased:!1,aim:!1,reloadPressed:!1,quickMeleePressed:!1,quickUtilityPressed:!1,slotPressed:null,wheel:0,mouseDX:0,mouseDY:0},1),ec(t),Qt.update(t,Ce),uf(),te.update(So()),te.setPrompt(ct.isLocked?null:"CLICK TO AIM"),te.setPing(Ht?.ping??null),on.render(Fn,Ce),ct.endFrame();return}if(re.active&&re.freezeT>0){re.freezeT=Math.max(0,re.freezeT-t),St.update(t,{...n,fire:!1,firePressed:!1,fireReleased:!1,aim:!1,reloadPressed:!1,quickMeleePressed:!1,quickUtilityPressed:!1,slotPressed:null,wheel:0,mouseDX:0,mouseDY:0},1),ec(t),Qt.update(t,Ce),te.update(So()),te.setPrompt(ct.isLocked?null:"CLICK TO AIM"),re.freezeT<=0&&(re.phase="live",re.roundEndsAt=performance.now()+al*1e3,te.showCinematic(!1),te.setGameplayVisible(!0),Ve.setNameplatesVisible(!0),oi=1.2),on.render(Fn,Ce),ct.endFrame();return}const s=jo(1,Me.adsSensitivity,St.adsAmount);if(ce.applyLook(n.mouseDX,n.mouseDY,le.sensBase*Me.sensitivity,s,Me.invertY),n.emotePressed){const h=["GG!","NICE SHOT!","EZ","ON TOP!","TOO FAST!"],d=h[Math.floor(Math.random()*h.length)];te.toast(d,!0),Y.active&&Ht?.sendEmote(d),Vt.melee(),gt.meleeSwing()}const a={moveMult:St.weapon.moveMult,doubleJump:St.weapon.doubleJump,autoSprint:Me.autoSprint,easySlide:Me.easySlide};bo+=t;let r=0;const o={...n};for(;bo>=le.fixedStep&&r<8;)ce.update(le.fixedStep,o,a),bo-=le.fixedStep,r++,o.jumpPressed=!1,o.crouchPressed=!1;if(r===8&&(bo=0),Y.active&&(at?.update(t),Is()),re.active&&re.phase==="live"&&re.roundEndsAt>0){const h=(re.roundEndsAt-performance.now())/1e3;te.setDuelTimer(h),h<=0&&LM()}St.update(t,n,s);const l=ce.sliding?.55:ce.crouching?.75:1.15;Ve.update(t,ce.pos,ce.alive,l),Y.active&&uf(),oi=Math.max(0,oi-t),ec(t),Qt.update(t,Ce),rt.elapsed+=t;const c=St.snapshot();if(Zn.sample(t,ce,Y.active?[Xn]:Ve.bots,c.weapon.id),Zn.updateStats(c.shots>0?c.hits/c.shots:0,c.bestTTK,rt.streak),n.clipPressed&&YM(),te.update(So()),te.setPrompt(ct.isLocked?null:"CLICK TO AIM"),te.setPing(Y.active?Ht?.ping??null:null),Y.active&&Y.phase==="live"&&Y.roundEndsAt>0&&te.setDuelTimer((Y.roundEndsAt-performance.now())/1e3),Ee.scoreboardOpen&&Ee.setScoreboard(Oh()),ce.pos.y<-20)if(Y.active){const h=bi[Y.slot]??bi[0];ce.respawn(new E(h.x,h.y,h.z)),ce.yaw=h.yaw,ce.respawnYaw=h.yaw}else Uh()}else if(qe==="dead"){if(Y.active&&te.update(So()),zn>0&&(zn=Math.max(0,zn-t),$M(t)),Qt.update(t,Ce),zn<=0&&!Gi){if(Gi=!0,Y.active){Y.phase="roundEnd";const s=Y.scores[Y.slot]??0,a=Y.scores[Y.slot===0?1:0]??0;te.showCinematic(!0,`ROUND ${Y.round} LOST`,`${s} — ${a}`,"ONLINE DUEL"),te.setGameplayVisible(!1),qe="roundOver";return}if(re.active){re.phase="roundEnd",re.roundTimer=1.2,te.showCinematic(!0,`ROUND ${re.round} LOST`,`${re.playerWins} — ${re.botWins}`,"DUEL"),te.setGameplayVisible(!1),qe="roundOver";return}te.show(!1),te.showCinematic(!1),Ee.showDeath(`Eliminated by ${Dp}. Respawn and keep the streak alive.`)}}else if(qe==="roundOver")Y.active?(at?.update(t),Is(),Qt.update(t,Ce)):(re.roundTimer=Math.max(0,re.roundTimer-t),re.playerDied||Ve.update(t,ce.pos,!1,1.15),Qt.update(t,Ce),re.roundTimer<=0&&PM());else if(qe==="theatre"){if(mt){const s=!mt.paused&&!mt.finished;if(mt.update(t),Ut.setProgress(mt.time,mt.duration,mt.paused),mt.finished&&Ut.showEnd(!0),s&&ks)for(;Oi<ks.events.length;Oi++){const a=ks.events[Oi];if(a.t>mt.time)break;a.kind==="kill"?gt.hitmarkerKill():a.kind==="death"&&gt.damageTaken()}}else pf(t);Qt.update(t,Ce)}else pf(t),Qt.update(t,Ce),qe==="menu"&&(Vt.group.visible=!1);on.render(Fn,Ce),ct.endFrame()}function So(i){const e=St.snapshot(),t=U.mastery[e.weapon.id]??0,n=e.shots>0?e.hits/e.shots:0;return{health:Y.active?Y.hp:ce.health,maxHealth:le.maxHealth,weapon:e.weapon,ammo:e.ammo,reserve:e.reserve,reloading:e.reloading,reloadT:e.reloadT,slots:e.slots,elims:t,masteryTarget:1e4,playtime:U.playtime+rt.elapsed,playtimeTarget:172800,rank:QM(t),xpMult:1,fps:Xp,ping:8,region:"ARENA",eliminationsSession:rt.elims,streak:rt.streak,scoped:e.scoped,spread:e.spread,hitmarker:e.hitmarker,hitmarkerCrit:e.hitmarkerCrit,killToast:null,damageNumbersEnabled:Me.showDamageNumbers,accuracy:n,dps:0,bestTTK:e.bestTTK,sessionTime:rt.elapsed,showFps:Me.showFps}}function QM(i){return i>=7500?"Prime":i>=1500?"Diamond":i>=250?"Gold":i>=75?"Silver":"Bronze"}window.addEventListener("resize",()=>{Ce.aspect=window.innerWidth/window.innerHeight,Ce.updateProjectionMatrix(),on.setSize(window.innerWidth,window.innerHeight)});window.addEventListener("beforeunload",()=>{U.settings=Me,Zn.recording&&Lr(),hs(U)});document.addEventListener("visibilitychange",()=>{document.hidden&&(qe==="playing"&&ol(),hs(U))});Kp();e_();function e_(){if(!_s)return;const i=_s.querySelector("#ldBar"),e=_s.querySelector("#ldPct"),t=_s.querySelector("#ldStatus"),n=_s.querySelector("#ldTip"),s=["Slide-jump: sprint, slide, then jump at the end of the slide — it keeps your momentum.","Fists grant a double jump. Swap to your rifle and back mid-air for a triple jump.","Your own grenades never hurt you. Ride the blast to reach the catwalk.","The Assault Rifle deals 12 damage up close and 6 at range. Headshots are ×1.25.","Tap crouch again mid-slide to cancel into a hop and keep your speed.","Press V at any time to save the last 30 seconds to the Theatre.","Ads-ing tightens the cone but slows your strafe. Hip-fire up close, ADS at range."];let a=Math.floor(Math.random()*s.length);n&&(n.textContent=s[a]);const r=window.setInterval(()=>{a=(a+1)%s.length,n&&(n.style.opacity="0",window.setTimeout(()=>{n.textContent=s[a],n.style.opacity="1"},220))},3200),o=["loading-hero","loading-duel","loading-arena","loading-agent"];let l=!1,c=o.length;for(const p of o){const m=new Image,S=()=>{c-=1,c<=0&&(l=!0)};m.onload=S,m.onerror=S,m.src=`./art/${p}.jpg`}const h=[[0,"BUILDING THE ARENA"],[.3,"STREAMING TEXTURES"],[.56,"COMPILING SHADERS"],[.8,"WARMING THE RANGE"]],d=performance.now();let u=0,f=-1,g=!1;const y=()=>{if(g)return;const p=performance.now()-d;p>6e3&&(l=!0);const m=Math.min(1,p/2400)*(l?1:.9);u=bn(u,m,4.5,1/60);let S=0;for(let M=0;M<h.length;M++)u>=h[M][0]&&(S=M);if(S!==f&&t&&(f=S,t.textContent=h[S][1]),i&&(i.style.width=`${Math.round(u*100)}%`),e&&(e.textContent=`${Math.round(u*100)}%`),u>=.994&&p>2200||p>7e3){g=!0,window.clearInterval(r),i&&(i.style.width="100%"),e&&(e.textContent="100%"),t&&(t.textContent="READY"),window.setTimeout(()=>{_s?.classList.add("done"),window.setTimeout(()=>_s?.remove(),750)},360);return}requestAnimationFrame(y)};requestAnimationFrame(y)}function t_(i){return i.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`)}U.bestTTK;
